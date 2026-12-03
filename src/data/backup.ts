import { MGE_CONFIG } from '../core/memory/config';
import {
  applyReview,
  compareReviews,
  gradeEvidence,
  markContact,
  newProgress,
  type RecallEvidence,
  type ReviewLog,
  type SenseProgress,
} from '../core/memory/progress';
import { legacyProgress, type LearningDb } from './learningDb';
import type { StudyRecord } from './studyDb';

const format = 'eighth-day-backup';
const version = 2;
const maxBackupCharacters = 64 * 1024 * 1024;
const scheduler = {
  schedulerModel: MGE_CONFIG.schedulerModel,
  schedulerConfigVersion: MGE_CONFIG.schedulerConfigVersion,
};
type Metadata = Pick<SenseProgress, 'senseId' | 'introducedAt' | 'markedKnownAt'>;
interface Payload {
  senseMetadata: Metadata[];
  reviewLogs: ReviewLog[];
  studyRecords: StudyRecord[];
}

function invalid(detail: string): never {
  throw new Error(`Invalid learning backup: ${detail}`);
}

function object(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) invalid('expected an object');
  return value as Record<string, unknown>;
}

function list(value: unknown): unknown[] {
  if (!Array.isArray(value)) invalid('expected an array');
  return value;
}

function identifier(value: unknown, sense = false): string {
  const pattern = sense ? /^w_[a-z0-9_]+\.s[1-9][0-9]*$/ : /^[\w.:-]+$/;
  if (typeof value !== 'string' || value.length > 160 || !pattern.test(value))
    invalid('invalid identifier');
  return value;
}

function integer(value: unknown, min: number, max: number): number {
  if (typeof value !== 'number' || !Number.isSafeInteger(value) || value < min || value > max) {
    invalid('invalid number');
  }
  return value;
}

function time(value: unknown): number {
  // Leave space for the scheduler's maximum interval within ECMAScript Date range.
  return integer(value, 0, 8_639_000_000_000_000);
}

function boolean(value: unknown): boolean {
  if (typeof value !== 'boolean') invalid('expected a boolean');
  return value;
}

function checkScheduler(value: Record<string, unknown>) {
  if (
    value.schedulerModel !== scheduler.schedulerModel ||
    value.schedulerConfigVersion !== scheduler.schedulerConfigVersion
  )
    invalid('unsupported scheduler version');
}

function readMetadata(value: unknown): Metadata {
  const row = object(value);
  const introducedAt = row.introducedAt === null ? null : time(row.introducedAt);
  const markedKnownAt = row.markedKnownAt === null ? null : time(row.markedKnownAt);
  if (markedKnownAt !== null && introducedAt === null) invalid('invalid contact timeline');
  // Verify older clock-skewed backups as written. markContact normalizes the timeline on import.
  return { senseId: identifier(row.senseId, true), introducedAt, markedKnownAt };
}

function readLegacy(value: unknown): StudyRecord {
  const { wordId, rating, ratedAt } = object(value);
  if (rating !== 'recalled' && rating !== 'forgot') invalid('unknown legacy rating');
  return { wordId: identifier(wordId), rating, ratedAt: time(ratedAt) };
}

function readEvidence(value: unknown): RecallEvidence {
  const { kind, grade, task, correct } = object(value);
  if (kind === 'subjective' && (grade === 'again' || grade === 'hard' || grade === 'good'))
    return { kind, grade };
  if (kind === 'objective' && (task === 'meaning_choice_check' || task === 'context_cloze')) {
    return { kind, task, correct: boolean(correct) };
  }
  return invalid('unknown review evidence');
}

function readReview(value: unknown): ReviewLog {
  const row = object(value);
  checkScheduler(row);
  const evidence = readEvidence(row.evidence);
  const grade = gradeEvidence(evidence);
  const observedAt = time(row.observedAt);
  const reviewedAt = time(row.reviewedAt);
  const clockSkew = boolean(row.clockSkew);
  if (grade !== row.grade || reviewedAt < observedAt || clockSkew !== observedAt < reviewedAt) {
    invalid('inconsistent review evidence');
  }
  const id = identifier(row.id);
  const sessionId = identifier(row.sessionId);
  if (!id.startsWith(`${sessionId}:`) || !/^[0-9]+$/.test(id.slice(sessionId.length + 1))) {
    invalid('review ID must identify a session attempt');
  }
  return {
    ...scheduler,
    id,
    sessionId,
    grade,
    observedAt,
    reviewedAt,
    clockSkew,
    evidence,
    senseId: identifier(row.senseId, true),
    ordinal: integer(row.ordinal, 1, Number.MAX_SAFE_INTEGER),
    utcOffsetMinutes: integer(row.utcOffsetMinutes, -840, 840),
    sameSessionFailures: integer(row.sameSessionFailures, 0, MGE_CONFIG.maxSameSessionFailures),
  };
}

function canonicalJson(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(canonicalJson).join(',')}]`;
  if (value !== null && typeof value === 'object') {
    return `{${Object.entries(value)
      .sort(([a], [b]) => (a < b ? -1 : Number(a > b)))
      .filter(([, child]) => child !== undefined)
      .map(([key, child]) => `${JSON.stringify(key)}:${canonicalJson(child)}`)
      .join(',')}}`;
  }
  return JSON.stringify(value);
}

async function checksum(payload: Payload) {
  const bytes = new TextEncoder().encode(canonicalJson(payload));
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join('');
}

async function decode(text: string): Promise<Payload> {
  if (text.length > maxBackupCharacters) invalid('backup is too large');
  const envelope = object(JSON.parse(text) as unknown);
  if (envelope.format !== format) invalid('unknown format');
  if (envelope.backupVersion === 1) {
    return {
      senseMetadata: [],
      reviewLogs: [],
      studyRecords: list(envelope.studyRecords).map(readLegacy),
    };
  }
  if (envelope.backupVersion !== version) invalid('unsupported format version');
  checkScheduler(envelope);
  const fields = object(envelope.payload);
  const payload = {
    senseMetadata: list(fields.senseMetadata).map(readMetadata),
    reviewLogs: list(fields.reviewLogs).map(readReview),
    studyRecords: list(fields.studyRecords).map(readLegacy),
  };
  if (envelope.checksum !== (await checksum(payload))) invalid('checksum mismatch');
  return payload;
}

export async function exportBackup(db: LearningDb): Promise<string> {
  const payload = await db.transaction(
    'r',
    db.senseProgress,
    db.reviewLogs,
    db.studyRecords,
    async () => ({
      senseMetadata: (await db.senseProgress.toArray()).map(
        ({ senseId, introducedAt, markedKnownAt }) => ({
          senseId,
          introducedAt,
          markedKnownAt,
        }),
      ),
      reviewLogs: await db.reviewLogs.toArray(),
      studyRecords: await db.studyRecords.toArray(),
    }),
  );
  return JSON.stringify({
    format,
    backupVersion: version,
    ...scheduler,
    payload,
    checksum: await checksum(payload),
  });
}

function earlier(a: number | null, b: number | null) {
  return a === null ? b : b === null ? a : Math.min(a, b);
}

export async function importBackup(db: LearningDb, text: string) {
  const payload = await decode(text);
  return db.transaction('rw', db.senseProgress, db.reviewLogs, db.studyRecords, async () => {
    const metadata = new Map<string, Metadata>();
    const affected = new Set<string>();
    for (const row of payload.senseMetadata) {
      const previous = metadata.get(row.senseId);
      metadata.set(row.senseId, {
        ...row,
        introducedAt: earlier(row.introducedAt, previous?.introducedAt ?? null),
        markedKnownAt: earlier(row.markedKnownAt, previous?.markedKnownAt ?? null),
      });
      affected.add(row.senseId);
    }

    const legacy = new Map<string, NonNullable<SenseProgress['legacy']>>();
    for (const record of payload.studyRecords) {
      const local = await db.studyRecords.get(record.wordId);
      const incomingWins =
        !local ||
        record.ratedAt > local.ratedAt ||
        (record.ratedAt === local.ratedAt &&
          record.rating === 'forgot' &&
          local.rating !== 'forgot');
      const latest = incomingWins ? record : local;
      if (incomingWins) await db.studyRecords.put(record);
      const migrated = legacyProgress(latest);
      if (migrated) {
        legacy.set(migrated.senseId, migrated.legacy!);
        affected.add(migrated.senseId);
      }
    }

    const importedReviews = new Map<string, ReviewLog>();
    for (const event of payload.reviewLogs) {
      const duplicate = importedReviews.get(event.id);
      if (duplicate && canonicalJson(duplicate) !== canonicalJson(event))
        invalid('conflicting review ID');
      importedReviews.set(event.id, event);
      affected.add(event.senseId);
    }
    const incoming = [...importedReviews.values()];
    const stored = await db.reviewLogs.bulkGet(incoming.map(({ id }) => id));
    const additions = incoming.filter((event, index) => {
      const existing = stored[index];
      if (existing && canonicalJson(existing) !== canonicalJson(event))
        invalid('conflicting review ID');
      return !existing;
    });
    await db.reviewLogs.bulkAdd(additions);

    const affectedIds = [...affected];
    const storedProgress = await db.senseProgress.bulkGet(affectedIds);
    const historyBySense = new Map<string, ReviewLog[]>();
    for (const event of await db.reviewLogs.where('senseId').anyOf(affectedIds).toArray()) {
      const history = historyBySense.get(event.senseId);
      if (history) history.push(event);
      else historyBySense.set(event.senseId, [event]);
    }
    const rebuilt = affectedIds.map((senseId, index) => {
      const local = storedProgress[index];
      const imported = metadata.get(senseId);
      const contact = earlier(local?.introducedAt ?? null, imported?.introducedAt ?? null);
      const known = earlier(local?.markedKnownAt ?? null, imported?.markedKnownAt ?? null);
      const previousRating = legacy.get(senseId) ?? local?.legacy;
      let progress = newProgress(senseId);
      if (previousRating)
        progress = { ...progress, legacy: previousRating, updatedAt: previousRating.ratedAt };
      if (contact !== null) progress = markContact(progress, contact);
      if (known !== null) progress = markContact(progress, known, true);
      const history = historyBySense.get(senseId) ?? [];
      for (const event of history.sort(compareReviews)) progress = applyReview(progress, event);
      return progress;
    });
    await db.senseProgress.bulkPut(rebuilt);
    return { addedReviews: additions.length, affectedSenses: affected.size };
  });
}
