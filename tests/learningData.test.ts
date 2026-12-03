import 'fake-indexeddb/auto';
import { afterEach, describe, expect, it } from 'vitest';
import { exportBackup, importBackup } from '../src/data/backup';
import { markContact, newProgress } from '../src/core/memory/progress';
import { LearningDb } from '../src/data/learningDb';
import { LearningRepository, SessionConflictError } from '../src/data/learningRepository';
import { StudyDb } from '../src/data/studyDb';
import type { SessionAction, SessionSnapshot } from '../src/core/session/types';

const now = Date.UTC(2026, 11, 3, 4);
const senseId = 'w_maintain.s1';
let sequence = 0;
const opened: StudyDb[] = [];

function db() {
  const connection = new LearningDb(`r2-test-${++sequence}`);
  opened.push(connection);
  return connection;
}

afterEach(async () => {
  for (const connection of opened.splice(0)) connection.close();
  for (let index = 1; index <= sequence; index++) await new LearningDb(`r2-test-${index}`).delete();
  sequence = 0;
});

function options(id: string) {
  return {
    id,
    now,
    utcOffsetMinutes: 480,
    mode: 'quick' as const,
    minutes: 5 as const,
    seed: 202608,
    candidates: [{ wordId: 'w_maintain', senseId }],
  };
}

function issue(
  repo: LearningRepository,
  session: SessionSnapshot,
  action: SessionAction,
  at = now,
) {
  return repo.dispatch(session.id, { ...action, at, revision: session.revision });
}

async function verified(repo: LearningRepository, id: string, rating: 'good' | 'again' = 'good') {
  let session = await repo.start(options(id));
  session = await issue(repo, session, { type: 'advance' });
  session = await issue(repo, session, { type: 'known', attemptId: session.current!.attemptId });
  session = await issue(repo, session, { type: 'advance' }, now + 11_000);
  return issue(
    repo,
    session,
    { type: 'assess', attemptId: session.current!.attemptId, grade: rating },
    now + 12_000,
  );
}

function approve(repo: LearningRepository, session: SessionSnapshot) {
  return issue(
    repo,
    session,
    { type: 'confirm', attemptId: session.current!.attemptId },
    now + 13_000,
  );
}

describe('versioned Dexie repository and portable backups', () => {
  it('migrates the actual R0 table with a second tab open, preserving raw ratings without invented reviews', async () => {
    const connection = db();
    const old = new StudyDb(connection.name);
    opened.push(old);
    await old.saveRating('maintain', 'recalled');
    await old.saveRating('obstacle', 'forgot');
    let closed = false;
    old.on('versionchange', () => {
      closed = true;
      old.close();
      return false;
    });
    await connection.open();
    expect(closed).toBe(true);
    expect(connection.verno).toBe(2);
    const raw = await connection.studyRecords.get('maintain');
    expect(await connection.senseProgress.get(senseId)).toMatchObject({
      legacy: { rating: raw!.rating, ratedAt: raw!.ratedAt },
      card: null,
      depthStage: 0,
      successes: 0,
    });
    expect(await connection.senseProgress.count()).toBe(2);
    expect(await connection.reviewLogs.count()).toBe(0);
  });

  it('round-trips a known marker created after the device clock went backwards', async () => {
    const source = db();
    const restored = db();
    const introduced = markContact(newProgress(senseId), now);
    const known = markContact(introduced, now - 1_000, true);
    await source.senseProgress.put(known);
    await importBackup(restored, await exportBackup(source));
    expect(known.markedKnownAt).toBe(now);
    expect(await restored.senseProgress.get(senseId)).toEqual(known);

    // Current installations may already have exported this shape before the fix.
    await source.senseProgress.put({ ...known, markedKnownAt: now - 1_000 });
    const olderBackup = await exportBackup(source);
    const empty = db();
    await importBackup(empty, olderBackup);
    expect(await empty.senseProgress.get(senseId)).toEqual(known);
  });

  it('preserves all five R0 mappings and keeps unmapped rows through migration and export', async () => {
    const source = db();
    const old = new StudyDb(source.name);
    opened.push(old);
    const ids = ['pledge', 'obstacle', 'achieve', 'maintain', 'progress', 'old-experiment'];
    const rows = ids.map(
      (wordId, index) =>
        ({
          wordId,
          rating: index % 2 ? 'forgot' : 'recalled',
          ratedAt: now + index,
        }) as const,
    );
    await old.studyRecords.bulkAdd(rows);
    old.close();
    expect(await source.studyRecords.toArray()).toEqual(expect.arrayContaining(rows));
    expect(await source.senseProgress.count()).toBe(5);
    for (const { wordId, rating, ratedAt } of rows.slice(0, 5)) {
      expect(await source.senseProgress.get(`w_${wordId}.s1`)).toMatchObject({
        legacy: { rating, ratedAt },
        card: null,
        successes: 0,
      });
    }
    const restored = db();
    await importBackup(restored, await exportBackup(source));
    expect(await restored.studyRecords.toArray()).toEqual(await source.studyRecords.toArray());
    expect(await restored.reviewLogs.count()).toBe(0);
  });

  it('keeps the most recent R0 record and rejects unsupported backup versions atomically', async () => {
    const destination = db();
    const backup = (ratedAt: number, rating: string, backupVersion = 1) =>
      JSON.stringify({
        format: 'eighth-day-backup',
        backupVersion,
        studyRecords: [{ wordId: 'maintain', rating, ratedAt }],
      });
    await importBackup(destination, backup(now, 'recalled'));
    await importBackup(destination, backup(now - 1, 'forgot'));
    await importBackup(destination, backup(now, 'forgot'));
    const before = await exportBackup(destination);
    await expect(importBackup(destination, backup(now + 1, 'recalled', 99))).rejects.toThrow(
      'unsupported',
    );
    await expect(importBackup(destination, backup(now + 1, 'invalid'))).rejects.toThrow(
      'unknown legacy rating',
    );
    expect(await exportBackup(destination)).toBe(before);
    expect(await destination.senseProgress.get(senseId)).toMatchObject({
      legacy: { rating: 'forgot', ratedAt: now },
      card: null,
    });
  });

  it('TC-15 serializes three confirmations across two open connections and resumes a draft', async () => {
    const first = db();
    const second = new LearningDb(first.name);
    opened.push(second);
    const repo = new LearningRepository(first);
    const other = new LearningRepository(second);
    const draft = await verified(repo, 'duplicate');
    expect(await other.load(draft.id)).toEqual(draft);
    const results = await Promise.all([
      approve(repo, draft),
      approve(other, draft),
      approve(repo, draft),
    ]);
    expect(results.map(({ revision }) => revision)).toEqual(Array(3).fill(draft.revision + 1));
    expect(await first.reviewLogs.count()).toBe(1);
    expect((await first.senseProgress.get(senseId))?.card?.reps).toBe(1);
  });

  it('rolls back an overlapping session instead of applying a stale review', async () => {
    const connection = db();
    const repo = new LearningRepository(connection);
    const first = await verified(repo, 'first');
    const second = await verified(repo, 'second');
    await approve(repo, first);
    await expect(approve(repo, second)).rejects.toBeInstanceOf(SessionConflictError);
    expect(await connection.reviewLogs.count()).toBe(1);
    expect(await repo.load(second.id)).toEqual(second);
  });

  it('exports and restores both kinds of records, preserving progress on repeated import', async () => {
    const source = db();
    const repo = new LearningRepository(source);
    await approve(repo, await verified(repo, 'portable'));
    const old = {
      format: 'eighth-day-backup',
      backupVersion: 1,
      studyRecords: [{ wordId: 'pledge', ratedAt: now, rating: 'recalled' }],
    };
    await importBackup(source, JSON.stringify(old));
    const json = await exportBackup(source);
    const restored = db();
    expect(await importBackup(restored, json)).toMatchObject({
      addedReviews: 1,
      affectedSenses: 2,
    });
    expect(await importBackup(restored, json)).toMatchObject({ addedReviews: 0 });
    expect(await restored.reviewLogs.toArray()).toEqual(await source.reviewLogs.toArray());
    expect(await restored.senseProgress.toArray()).toEqual(await source.senseProgress.toArray());
    expect(await restored.studyRecords.toArray()).toEqual(await source.studyRecords.toArray());
    expect(await restored.sessionSnapshots.count()).toBe(0);
  });

  it('merges two independent same-time reviews and rejects checksum mismatches', async () => {
    const one = db();
    const two = db();
    const first = new LearningRepository(one);
    const second = new LearningRepository(two);
    await approve(first, await verified(first, 'offline-a'));
    await approve(second, await verified(second, 'offline-b', 'again'));
    const invalid = JSON.parse(await exportBackup(one)) as { checksum: string };
    invalid.checksum = 'wrong';
    await expect(importBackup(two, JSON.stringify(invalid))).rejects.toThrow('checksum');
    expect(await two.reviewLogs.count()).toBe(1);
    const fromOne = await exportBackup(one);
    const fromTwo = await exportBackup(two);
    await importBackup(one, fromTwo);
    await importBackup(two, fromOne);
    expect(await one.reviewLogs.count()).toBe(2);
    expect(await two.senseProgress.toArray()).toEqual(await one.senseProgress.toArray());
  });

  it('rolls back newly imported rows on an ID conflict after processing earlier rows', async () => {
    const destination = db();
    const source = db();
    const a = new LearningRepository(destination);
    const b = new LearningRepository(source);
    await approve(a, await verified(a, 'zzz-conflict'));
    await approve(b, await verified(b, 'zzz-conflict', 'again'));
    const independent = {
      ...options('aaa-independent'),
      candidates: [{ senseId: 'w_achieve.s1', wordId: 'w_achieve' }],
    };
    let snapshot = await b.start(independent);
    snapshot = await issue(b, snapshot, { type: 'advance' });
    snapshot = await issue(b, snapshot, { type: 'known', attemptId: snapshot.current!.attemptId });
    snapshot = await issue(b, snapshot, { type: 'advance' }, now + 11_000);
    snapshot = await issue(
      b,
      snapshot,
      { type: 'assess', attemptId: snapshot.current!.attemptId, grade: 'good' },
      now + 12_000,
    );
    await approve(b, snapshot);
    const prior = {
      format: 'eighth-day-backup',
      backupVersion: 1,
      studyRecords: [{ wordId: 'pledge', ratedAt: now, rating: 'forgot' }],
    };
    await importBackup(source, JSON.stringify(prior));
    const backupBefore = await exportBackup(destination);
    await expect(importBackup(destination, await exportBackup(source))).rejects.toThrow(
      'conflicting review ID',
    );
    expect(await exportBackup(destination)).toBe(backupBefore);
  });
});
