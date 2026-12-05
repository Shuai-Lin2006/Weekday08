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
      ['gaokao', 3863],
      ['cet4', 4424],
      ['cet6', 5549],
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
    expect(candidates.length).toBe(5549);
    expect(run.items.length).toBe(4);
    expect(run.items.every(({ band }) => band === 'new')).toBe(true);
  });
});
