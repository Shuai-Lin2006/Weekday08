import 'fake-indexeddb/auto';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { lexicon } from '../data/editions/public';
import { sessionMatchesCatalog } from '../src/app/MinimalApp';
import { exportBackup, importBackup } from '../src/data/backup';
import { readGoodBookCoverage } from '../src/data/bookCoverage';
import { LearningDb } from '../src/data/learningDb';
import { LearningRepository } from '../src/data/learningRepository';
import { createCatalog } from '../src/data/lexicon/catalog';

describe('open-source public edition', () => {
  let db: LearningDb;

  beforeEach(() => {
    db = new LearningDb(`weekday08-public-test-${crypto.randomUUID()}`);
  });

  afterEach(async () => {
    db.close();
    await db.delete();
  });

  it('provides 3 clean original preview books with 100% US IPA and verifiable provenance', () => {
    expect(lexicon.contentVersion).toBe('open-preview-v1.0.0');
    expect(lexicon.words.length).toBe(2063);
    expect(lexicon.books.map((book) => [book.bookId, book.title, book.entries.length])).toEqual([
      ['book_cet4', '大学英语四级', 1630],
      ['book_cet6', '大学英语六级', 1389],
      ['book_kaoyan', '考研英语', 2063],
    ]);
    for (const book of lexicon.books) {
      expect(book.title).not.toMatch(/开源体验|免费体验|免费开源|开源免费/);
    }

    for (const word of lexicon.words) {
      expect(word.pronunciation?.ipaUs.length).toBeGreaterThan(0);
      expect(word.provenance.license).toContain('MIT');
      expect(word.provenance.source).not.toContain('R5');
      expect(word.senses[0]?.coreMeaningZh.length).toBeGreaterThan(0);
    }
  });

  it('completes study, persistence, and JSON backup round-trip cleanly on the public edition', async () => {
    const catalog = createCatalog(lexicon);
    const repo = new LearningRepository(db);
    const cet4 = catalog.books.find((book) => book.bookId === 'book_cet4')!;
    const candidates = catalog.candidates(cet4.bookId, 'full');

    const now = Date.UTC(2026, 11, 6, 12, 0, 0);
    const started = await repo.start({
      id: 'public-session-1',
      now,
      utcOffsetMinutes: 480,
      seed: 42,
      mode: 'quick',
      minutes: 5,
      candidates,
      bookContext: { bookId: cet4.bookId, path: 'full' },
      resumeExisting: true,
      continuous: true,
    });
    const session = await repo.dispatch(
      started.id,
      { type: 'advance', revision: started.revision, at: now + 500 },
      true,
      candidates,
    );

    const first = session.current!;
    expect(first.phase).toBe('contact');
    const next = await repo.dispatch(
      session.id,
      { type: 'continue', attemptId: first.attemptId, revision: session.revision, at: now + 1000 },
      true,
      candidates,
    );
    expect(next.revision).toBeGreaterThan(session.revision);
    expect(next.current).not.toBeNull();

    const exported = await exportBackup(db);
    const restoreDb = new LearningDb(`weekday08-public-restore-${crypto.randomUUID()}`);
    try {
      await importBackup(restoreDb, exported);
      const coverage = await readGoodBookCoverage(restoreDb, cet4);
      expect(coverage.total).toBe(1630);
    } finally {
      restoreDb.close();
      await restoreDb.delete();
    }
  });

  it('starts a fresh session when a stored active snapshot references legacy senseIds absent from the public catalog', async () => {
    const catalog = createCatalog(lexicon);
    const repo = new LearningRepository(db);
    const cet4 = catalog.books.find((book) => book.bookId === 'book_cet4')!;
    const candidates = catalog.candidates(cet4.bookId, 'full');
    const now = Date.UTC(2026, 11, 6, 12, 0, 0);

    const staleStarted = await repo.start({
      id: 'legacy-cet4-session',
      now,
      utcOffsetMinutes: 480,
      seed: 7,
      mode: 'quick',
      minutes: 5,
      candidates: [{ wordId: 'w_combination', senseId: 'w_combination.s10338333770651545476' }],
      bookContext: { bookId: cet4.bookId, path: 'full' },
      continuous: true,
    });
    const stale = await repo.dispatch(
      staleStarted.id,
      { type: 'advance', revision: staleStarted.revision, at: now + 500 },
      true,
      [{ wordId: 'w_combination', senseId: 'w_combination.s10338333770651545476' }],
    );
    expect(stale.items.length).toBeGreaterThan(0);
    expect(sessionMatchesCatalog(stale, catalog)).toBe(false);

    const fresh = await repo.start({
      id: 'fresh-public-cet4-session',
      now: now + 5000,
      utcOffsetMinutes: 480,
      seed: 11,
      mode: 'quick',
      minutes: 5,
      candidates,
      bookContext: { bookId: cet4.bookId, path: 'full' },
      resumeExisting: true,
      continuous: true,
    });
    expect(fresh.id).toBe('fresh-public-cet4-session');
    expect(sessionMatchesCatalog(fresh, catalog)).toBe(true);
  });
});
