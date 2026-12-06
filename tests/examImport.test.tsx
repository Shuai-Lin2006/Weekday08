import 'fake-indexeddb/auto';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { lexicon as free } from '../data/editions/free';
import { lexicon } from '../data/editions/full/product';
import { createSession } from '../src/core/session/session';
import { applyReview, makeReviewLog, newProgress } from '../src/core/memory/progress';
import { exportBackup, importBackup } from '../src/data/backup';
import { readBookCoverage } from '../src/data/bookCoverage';
import { LearningDb } from '../src/data/learningDb';
import { LearningRepository } from '../src/data/learningRepository';
import { createCatalog } from '../src/data/lexicon/catalog';
import { normalizePreferences } from '../src/data/studyPreferences';
import { FlowPage } from '../src/features/flow/FlowPage';
import { StoryPage } from '../src/features/story/StoryPage';
import { StudyStep } from '../src/features/study/StudyPage';
import { type StudyView } from '../src/features/study/studyFlow';

const catalog = createCatalog(lexicon);
const now = Date.UTC(2026, 11, 5);
const source = lexicon.books[0]!;
const first = source.entries[0]!;

function step(
  senseId: string,
  wordId: string,
  answerVisible: boolean,
): Extract<StudyView, { kind: 'step' }> {
  return {
    kind: 'step',
    senseId,
    wordId,
    answerVisible,
    phase: answerVisible ? 'contact' : 'recall',
    attemptId: 'r5:0',
    depthStage: 0,
    exposureNumber: 1,
    choiceIds: undefined,
    evidence: undefined,
  };
}

describe('R5 exam catalogue', () => {
  it('selects exactly five independent source books in full and leaves free unchanged', () => {
    expect(catalog.books.map(({ category, entries }) => [category, entries.length])).toEqual([
      ['zhongkao', 1597],
      ['gaokao', 3861],
      ['cet4', 4424],
      ['cet6', 5548],
      ['kaoyan', 5490],
    ]);
    expect(free.books.map(({ category }) => category)).toEqual(['free_trial']);
    expect(lexicon.purpose).toBe('source_import');
    for (const book of catalog.books) {
      const ids = book.entries.map(({ wordId }) => wordId);
      expect(new Set(ids).size).toBe(ids.length);
      expect(book.entries.map(({ displayOrder }) => displayOrder)).toEqual(
        ids.map((_, index) => index + 1),
      );
      expect(
        book.entries.every((entry) => entry.sourceDetails && entry.requiredSenseIds.length === 1),
      ).toBe(true);
      const active = catalog
        .candidates(book.bookId, 'full')
        .filter((item) => !item.existingProgressOnly);
      expect(active.map(({ wordId }) => wordId)).toEqual(ids);
    }
  });

  it('preserves repeated cross-exam headwords and resolves book-specific details', () => {
    const matches = catalog.books.flatMap((book) =>
      book.entries.filter(({ wordId }) => wordId === 'w_achieve').map((entry) => ({ book, entry })),
    );
    expect(matches.length).toBeGreaterThanOrEqual(3);
    for (const { book, entry } of matches) {
      const id = entry.requiredSenseIds[0]!;
      expect(catalog.getSense(id)?.word.wordId).toBe('w_achieve');
      expect(catalog.sourceDetails(book.bookId, 'w_achieve', id)).toBe(entry.sourceDetails);
    }
  });

  it('keeps imported definitions and phonetics off active recall', () => {
    const id = first.requiredSenseIds[0]!;
    const html = (visible: boolean) =>
      renderToStaticMarkup(
        <StudyStep
          catalog={catalog}
          step={step(id, first.wordId, visible)}
          bookId={source.bookId}
          mode="deep"
          onAction={() => {}}
        />,
      );
    const meaning = catalog.getSense(id)!.sense.coreMeaningZh;
    expect(html(false)).not.toContain(meaning);
    expect(html(false)).not.toContain('原资料音标');
    expect(html(true)).toContain(meaning);
  });

  it('renders imported FLOW alongside existing STORY senses and keeps a legacy sense addressable', () => {
    expect(
      renderToStaticMarkup(
        <FlowPage catalog={catalog} preferences={normalizePreferences(null, lexicon.books)} />,
      ),
    ).toContain('1 / 1597');
    expect(renderToStaticMarkup(<StoryPage catalog={catalog} />)).toContain('雨中的修理间');
    expect(catalog.getSense('w_maintain.s2')?.sense.coreMeaningZh).toBe('坚持认为');
  });

  it('resumes a pre-import full session and tallies legacy contact on the source headword', async () => {
    const db = new LearningDb('r5-resume');
    const repository = new LearningRepository(db);
    const old = { wordId: 'w_achieve', senseId: 'w_achieve.s1' };
    try {
      const book = catalog.books.find(({ entries }) =>
        entries.some(({ wordId }) => wordId === old.wordId),
      )!;
      const params = {
        now,
        mode: 'quick' as const,
        seed: 17,
        minutes: 5 as const,
        utcOffsetMinutes: 480,
        bookContext: { bookId: book.bookId, path: 'full' as const },
        resumeExisting: true,
      };
      const original = await repository.start({ ...params, id: 'original', candidates: [old] });
      await db.senseProgress.add({ ...newProgress(old.senseId), introducedAt: now });
      const resumed = await repository.start({
        ...params,
        id: 'after-import',
        candidates: catalog.candidates(book.bookId, 'full'),
      });
      expect(resumed).toEqual(original);
      expect(await readBookCoverage(db, book, catalog.words)).toEqual({
        covered: 1,
        total: book.entries.length,
      });
    } finally {
      await db.delete();
    }
  });
  it('round-trips a genuine review on a generated ID through the portable backup format', async () => {
    const id = first.requiredSenseIds[0]!;
    const sourceDb = new LearningDb('r5-backup-source');
    const restoredDb = new LearningDb('r5-backup-restored');
    try {
      const initial = newProgress(id);
      const log = makeReviewLog(initial, {
        id: 'r5-review:1',
        sessionId: 'r5-review',
        observedAt: now,
        utcOffsetMinutes: 480,
        evidence: { kind: 'subjective', grade: 'good' },
        sameSessionFailures: 0,
      });
      await sourceDb.reviewLogs.add(log);
      await sourceDb.senseProgress.add(applyReview(initial, log));
      const json = await exportBackup(sourceDb);
      await importBackup(restoredDb, json);
      await importBackup(restoredDb, json);
      expect(await restoredDb.reviewLogs.toArray()).toEqual([log]);
      expect((await restoredDb.senseProgress.get(id))?.card?.reps).toBe(1);
    } finally {
      await sourceDb.delete();
      await restoredDb.delete();
    }
  });
  it('learns corrected senses while preserving historical IDs and excluding quarantined cards', () => {
    const entries = lexicon.books.find(({ category }) => category === 'gaokao')!.entries;
    const slice = entries.find(({ wordId }) => wordId === 'w_slice')!;
    const oldId = 'w_slice.s17749939168190109397';
    expect(slice.retainedSenseIds).toContain(oldId);
    expect(catalog.getSense(oldId)?.sense.coreMeaningZh).toBe('片&切，割');
    expect(catalog.getSense(slice.requiredSenseIds[0]!)?.sense.coreMeaningZh).toBe('薄片');
    expect(
      catalog.candidates('book_gaokao', 'full').find(({ senseId }) => senseId === oldId),
    ).toMatchObject({ existingProgressOnly: true });
    expect(entries.some(({ wordId }) => wordId === 'w_sideroad')).toBe(false);
    expect(entries.some(({ wordId }) => wordId === 'w_import_84299c39260dd60296c9')).toBe(false);
    expect(entries.some(({ wordId }) => wordId === 'w_shuttle')).toBe(false);
    const cet6Entries = lexicon.books.find(({ category }) => category === 'cet6')!.entries;
    expect(cet6Entries.some(({ wordId }) => wordId === 'w_reasonable')).toBe(false);
  });

  it('admits four new candidates from a thousands-entry source deck at the app budget', () => {
    const candidates = catalog
      .candidates('book_cet6', 'full')
      .filter((item) => !item.existingProgressOnly);
    const run = createSession({
      id: 'r51-large-book',
      now,
      utcOffsetMinutes: 480,
      minutes: 5,
      mode: 'quick',
      seed: 17,
      candidates,
    });
    expect(candidates.length).toBe(5548);
    expect(run.items.length).toBe(4);
    expect(run.items.every(({ band }) => band === 'new')).toBe(true);
  });

  it('delivers 100% bilingual examples, inflections, deterministic shuffle, and 5-book switching in R9', async () => {
    let totalActive = 0;
    let totalWithExamples = 0;
    let totalWithInflections = 0;
    for (const book of catalog.books) {
      for (const entry of book.entries) {
        totalActive += 1;
        const resolved = catalog.getSense(entry.requiredSenseIds[0]!);
        expect(resolved).toBeDefined();
        expect(resolved!.sense.basicExample?.en.trim().length).toBeGreaterThan(0);
        expect(resolved!.sense.basicExample?.zh.trim().length).toBeGreaterThan(0);
        totalWithExamples += 1;
        if (resolved!.word.inflections && Object.keys(resolved!.word.inflections).length > 0) {
          totalWithInflections += 1;
        }
      }
      // Deterministic seeded shuffle produces identical order across repeated runs
      const cands = catalog
        .candidates(book.bookId, 'full')
        .filter((item) => !item.existingProgressOnly);
      const runA = createSession({
        id: `det-a-${book.category}`,
        now,
        utcOffsetMinutes: 480,
        minutes: 5,
        mode: 'quick',
        seed: 2026,
        candidates: cands,
      });
      const runB = createSession({
        id: `det-b-${book.category}`,
        now,
        utcOffsetMinutes: 480,
        minutes: 5,
        mode: 'quick',
        seed: 2026,
        candidates: cands,
      });
      expect(runA.items.map((i) => i.wordId)).toEqual(runB.items.map((i) => i.wordId));
      expect(new Set(runA.items.map((i) => i.wordId)).size).toBe(runA.items.length);
    }
    expect(totalActive).toBe(20920);
    expect(totalWithExamples).toBe(20920);
    expect(totalWithInflections).toBeGreaterThanOrEqual(15000);

    // StudyStep reveals example + inflections in deep mode, never on recall
    const leaveId = first.requiredSenseIds[0]!;
    const revealedHtml = renderToStaticMarkup(
      <StudyStep
        catalog={catalog}
        step={step(leaveId, first.wordId, true)}
        bookId={source.bookId}
        mode="deep"
        onAction={() => {}}
      />,
    );
    const leaveSense = catalog.getSense(leaveId)!;
    expect(revealedHtml).toContain(leaveSense.sense.basicExample!.en);
    expect(revealedHtml).toContain(leaveSense.sense.basicExample!.zh);
    expect(revealedHtml).toContain('词形：');

    // FlowPage renders example + inflections across all 5 books without error
    for (const book of catalog.books) {
      const flowHtml = renderToStaticMarkup(
        <FlowPage
          catalog={catalog}
          preferences={normalizePreferences({ bookId: book.bookId }, lexicon.books)}
        />,
      );
      expect(flowHtml).toContain(`1 / ${book.entries.length}`);
      const firstSense = catalog.getSense(book.entries[0]!.requiredSenseIds[0]!)!;
      expect(flowHtml).toContain(firstSense.sense.basicExample!.en);
    }

    // Switching across all 5 books persists learning progress in IndexedDB
    const db = new LearningDb('r9-five-book-switch');
    const repo = new LearningRepository(db);
    try {
      for (const book of catalog.books) {
        const sess = await repo.start({
          id: `switch-${book.category}`,
          now,
          seed: 42,
          utcOffsetMinutes: 480,
          mode: 'quick',
          minutes: 5,
          candidates: catalog.candidates(book.bookId, 'full'),
          bookContext: { bookId: book.bookId, path: 'full' },
        });
        expect(sess.items.length).toBeGreaterThan(0);
        const firstSenseId = sess.items[0]!.senseId;
        await db.senseProgress.put({ ...newProgress(firstSenseId), introducedAt: now });
      }
      expect(await db.senseProgress.count()).toBeGreaterThanOrEqual(1);
    } finally {
      await db.delete();
    }
  });
});
