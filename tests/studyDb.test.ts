import 'fake-indexeddb/auto';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { StudyDb } from '../src/data/studyDb';

const testDbName = 'vocablab-study-test';
let db: StudyDb;

beforeEach(() => {
  db = new StudyDb(testDbName);
});

afterEach(async () => {
  await db.delete();
});

describe('R0 study records', () => {
  it('reads a saved rating after reopening the versioned database', async () => {
    const saved = await db.saveRating('pledge', 'recalled');
    expect(saved.ratedAt).toBeGreaterThan(0);
    db.close();

    db = new StudyDb(testDbName);
    expect(await db.studyRecords.get('pledge')).toEqual(saved);
    expect(db.verno).toBe(1);
  });

  it('replaces the latest rating for one word while preserving other words', async () => {
    await db.saveRating('pledge', 'recalled');
    const other = await db.saveRating('obstacle', 'forgot');
    const revised = await db.saveRating('pledge', 'forgot');

    expect(await db.studyRecords.toArray()).toEqual([other, revised]);
  });

  it('rejects a failed transaction without overwriting the saved rating', async () => {
    const saved = await db.saveRating('pledge', 'recalled');
    await expect(
      db.transaction('r', db.studyRecords, () => db.saveRating('pledge', 'forgot')),
    ).rejects.toMatchObject({ name: 'ReadOnlyError' });
    expect(await db.studyRecords.get('pledge')).toEqual(saved);
  });
});
