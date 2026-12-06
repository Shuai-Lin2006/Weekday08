import 'fake-indexeddb/auto';
import { readFileSync } from 'node:fs';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { lexicon as fullLexicon } from '../data/editions/full/minimal';
import { lexicon as publicLexicon } from '../data/editions/public';
import { sessionMatchesCatalog } from '../src/app/MinimalApp';
import { applyReview, makeReviewLog, newProgress } from '../src/core/memory/progress';
import { exportBackup, importBackup } from '../src/data/backup';
import { readGoodBookCoverage } from '../src/data/bookCoverage';
import { LearningDb } from '../src/data/learningDb';
import { LearningRepository } from '../src/data/learningRepository';
import { createCatalog } from '../src/data/lexicon/catalog';

const expectedCounts = [
  ['cet4', 'book_cet4', '大学英语四级', 4424],
  ['cet6', 'book_cet6', '大学英语六级', 5548],
  ['kaoyan', 'book_kaoyan', '考研英语', 5490],
] as const;

describe('full r9 exam lexicons completeness and public-to-full compatibility', () => {
  let db: LearningDb;

  beforeEach(() => {
    db = new LearningDb(`weekday08-full-completeness-${crypto.randomUUID()}`);
  });

  afterEach(async () => {
    db.close();
    await db.delete();
  });

  it('loads 100% of CET-4 (4,424), CET-6 (5,548), and Kaoyan (5,490) source entries with zero duplicates or empty fields', () => {
    const catalog = createCatalog(fullLexicon);
    expect(fullLexicon.books.map((book) => [book.bookId, book.title, book.entries.length])).toEqual(
      expectedCounts.map(([, bookId, title, count]) => [bookId, title, count]),
    );

    for (const [slug, bookId, , expected] of expectedCounts) {
      const source = JSON.parse(
        readFileSync(new URL(`../data/editions/full/r9/${slug}.json`, import.meta.url), 'utf8'),
      ) as unknown[];
      expect(source.length).toBe(expected);

      const book = fullLexicon.books.find((item) => item.bookId === bookId)!;
      expect(book.entries.length).toBe(source.length);

      const headwords = new Set<string>();
      const wordIds = new Set<string>();
      const primarySenseIds = new Set<string>();

      for (const entry of book.entries) {
        const headword = entry.sourceDetails?.headword.trim().toLowerCase() ?? '';
        expect(headword.length).toBeGreaterThan(0);
        expect(headwords.has(headword)).toBe(false);
        headwords.add(headword);

        expect(wordIds.has(entry.wordId)).toBe(false);
        wordIds.add(entry.wordId);

        const primarySenseId = entry.requiredSenseIds[0]!;
        expect(primarySenseIds.has(primarySenseId)).toBe(false);
        primarySenseIds.add(primarySenseId);

        const resolved = catalog.getSense(primarySenseId);
        expect(resolved).toBeDefined();
        expect(resolved!.sense.coreMeaningZh.trim().length).toBeGreaterThan(0);

        const ipa =
          entry.sourceDetails?.pronunciation.find((values) => values.length > 0)?.[0] ??
          resolved!.word.pronunciation?.ipaUs ??
          '';
        expect(ipa.trim().length).toBeGreaterThan(0);
        expect(ipa).not.toMatch(/undefined|null|NaN/);
      }

      // Full learning queue covers 100% of primary entries without truncation or demo limits.
      const candidates = catalog.candidates(bookId, 'full');
      const primaryCandidates = candidates.filter((item) => !item.existingProgressOnly);
      expect(primaryCandidates.length).toBe(expected);
    }
  });

  it('preserves progress, active sessions, and JSON backups when upgrading from the 2,063-word public edition (.s1) to full r9', async () => {
    const publicCatalog = createCatalog(publicLexicon);
    const fullCatalog = createCatalog(fullLexicon);
    const repo = new LearningRepository(db);

    const publicCet4 = publicCatalog.books.find((book) => book.bookId === 'book_cet4')!;
    const fullCet4 = fullCatalog.books.find((book) => book.bookId === 'book_cet4')!;
    const fullWordIds = new Set(fullCet4.entries.map((entry) => entry.wordId));
    const sharedEntry = publicCet4.entries.find((entry) => fullWordIds.has(entry.wordId))!;
    const publicSenseId = sharedEntry.requiredSenseIds[0]!;
    expect(publicSenseId.endsWith('.s1')).toBe(true);

    // 1. User completes a word and keeps an active unfinished session on the public edition.
    const now = Date.UTC(2026, 11, 6, 12, 0, 0);
    const initial = newProgress(publicSenseId);
    const log = makeReviewLog(initial, {
      id: 'public-upgrade-session:1',
      sessionId: 'public-upgrade-session',
      observedAt: now,
      utcOffsetMinutes: 480,
      evidence: { kind: 'subjective', grade: 'good' },
      sameSessionFailures: 0,
    });
    const reviewed = applyReview(initial, log);
    await db.senseProgress.put(reviewed);
    await db.reviewLogs.put(log);

    const publicCandidates = publicCatalog.candidates(publicCet4.bookId, 'full');
    const started = await repo.start({
      id: 'public-upgrade-active',
      now: now + 1000,
      utcOffsetMinutes: 480,
      seed: 19,
      mode: 'quick',
      minutes: 5,
      candidates: [{ wordId: sharedEntry.wordId, senseId: publicSenseId }],
      bookContext: { bookId: publicCet4.bookId, path: 'full' },
      continuous: true,
    });
    const activePublicSession = await repo.dispatch(
      started.id,
      { type: 'advance', revision: started.revision, at: now + 1500 },
      true,
      publicCandidates,
    );

    // 2. After upgrading to full r9: Good progress is mapped and preserved without clearing IndexedDB.
    const coverageOnFull = await readGoodBookCoverage(db, fullCet4);
    expect(coverageOnFull).toEqual({ covered: 1, total: 4424 });

    // 3. Unfinished active session from public edition stays resolvable and resumable on full catalog.
    expect(sessionMatchesCatalog(activePublicSession, fullCatalog)).toBe(true);
    const resumed = await repo.start({
      id: 'should-resume-existing',
      now: now + 5000,
      utcOffsetMinutes: 480,
      seed: 29,
      mode: 'quick',
      minutes: 5,
      candidates: fullCatalog.candidates(fullCet4.bookId, 'full'),
      bookContext: { bookId: fullCet4.bookId, path: 'full' },
      resumeExisting: true,
      continuous: true,
    });
    expect(resumed.id).toBe(activePublicSession.id);

    // 4. Backup exported from public edition imports cleanly into a brand-new full-edition DB.
    const backupText = await exportBackup(db);
    const restoredDb = new LearningDb(`weekday08-full-restore-${crypto.randomUUID()}`);
    try {
      await importBackup(restoredDb, backupText);
      const restoredCoverage = await readGoodBookCoverage(restoredDb, fullCet4);
      expect(restoredCoverage).toEqual({ covered: 1, total: 4424 });
      expect(await restoredDb.reviewLogs.count()).toBe(1);
    } finally {
      restoredDb.close();
      await restoredDb.delete();
    }
  });
});
