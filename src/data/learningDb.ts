import type { EntityTable } from 'dexie';
import { newProgress, type ReviewLog, type SenseProgress } from '../core/memory/progress';
import type { SessionSnapshot } from '../core/session/types';
import { StudyDb, type StudyRecord } from './studyDb';

const r0Ids = new Set(['pledge', 'obstacle', 'achieve', 'maintain', 'progress']);
export function legacySenseId(wordId: string) {
  return r0Ids.has(wordId) ? `w_${wordId}.s1` : undefined;
}

export function legacyProgress(record: StudyRecord): SenseProgress | undefined {
  const senseId = legacySenseId(record.wordId);
  return senseId
    ? {
        ...newProgress(senseId),
        legacy: { rating: record.rating, ratedAt: record.ratedAt },
        updatedAt: record.ratedAt,
      }
    : undefined;
}

export class LearningDb extends StudyDb {
  senseProgress!: EntityTable<SenseProgress, 'senseId'>;
  reviewLogs!: EntityTable<ReviewLog, 'id'>;
  sessionSnapshots!: EntityTable<SessionSnapshot, 'id'>;

  constructor(name?: string, onStorageEvent?: (event: 'blocked' | 'versionchange') => void) {
    super(name);
    this.version(2)
      .stores({
        senseProgress: 'senseId',
        reviewLogs: 'id,senseId,sessionId',
        sessionSnapshots: 'id,updatedAt',
      })
      .upgrade(async (transaction) => {
        const records = await transaction.table<StudyRecord>('studyRecords').toArray();
        const migrated = records.map(legacyProgress).filter((record) => record !== undefined);
        await transaction.table<SenseProgress>('senseProgress').bulkAdd(migrated);
      });

    this.on('versionchange', () => {
      this.close({ disableAutoOpen: true });
      onStorageEvent?.('versionchange');
      return false;
    });
    this.on('blocked', () => onStorageEvent?.('blocked'));
  }
}
