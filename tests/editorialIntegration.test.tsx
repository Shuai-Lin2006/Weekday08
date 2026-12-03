import 'fake-indexeddb/auto';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, describe, expect, it } from 'vitest';
import { lexicon as free } from '../data/editions/free';
import { lexicon as full } from '../data/editions/full';
import { DAY_MS } from '../src/core/memory/config';
import { applyReview, makeReviewLog, markContact, newProgress } from '../src/core/memory/progress';
import { countBookCoverage, readBookCoverage } from '../src/data/bookCoverage';
import { LearningDb } from '../src/data/learningDb';
import { LearningRepository } from '../src/data/learningRepository';
import { createCatalog } from '../src/data/lexicon/catalog';
import { normalizePreferences } from '../src/data/studyPreferences';
import { StudyStep } from '../src/features/study/StudyPage';
import { projectStudyContent, type StudyView } from '../src/features/study/studyFlow';

const catalog = createCatalog(full);
const now = Date.UTC(2026, 11, 3, 12);
const books = catalog.books;
const cet4 = books.find(({ category }) => category === 'cet4')!;
const cet6 = books.find(({ category }) => category === 'cet6')!;
const openDatabases: LearningDb[] = [];

function openDb(name: string) {
  const db = new LearningDb(`r2c-${name}`);
  openDatabases.push(db);
  return db;
}

afterEach(async () => {
  for (const db of openDatabases.splice(0)) await db.delete();
});

describe('editorial integration', () => {
  it('counts each headword once across senses, scope and repeat contacts', async () => {
    const db = openDb('coverage');
    const first = markContact(newProgress('w_maintain.s1'), now);
    const secondSense = markContact(newProgress('w_maintain.s2'), now + 1);
    const unrelated = markContact(newProgress('w_rain.s1'), now);
    const legacyOnly = {
      ...newProgress('w_estimate.s1'),
      legacy: { rating: 'recalled' as const, ratedAt: now },
    };
    await db.senseProgress.bulkPut([first, secondSense, unrelated, legacyOnly]);
    await db.senseProgress.put(markContact(first, now + 100));
    expect(await readBookCoverage(db, cet4, full.words)).toEqual({ covered: 1, total: 4 });
    expect(await readBookCoverage(db, cet6, full.words)).toEqual({ covered: 1, total: 4 });
    expect(
      countBookCoverage(
        { ...cet4, entries: [...cet4.entries, cet4.entries[0]!] },
        full.words,
        new Map(),
      ),
    ).toEqual({ covered: 0, total: 4 });
  });

  it('falls back to available edition defaults and retains valid persistent choices', () => {
    const saved = {
      bookId: cet4.bookId,
      mode: 'deep',
      path: 'foundation_boost',
      theme: 'night',
      motion: 'static',
    };
    expect(normalizePreferences(saved, books)).toEqual(saved);
    expect(normalizePreferences(saved, free.books)).toEqual({
      ...saved,
      bookId: 'book_free_trial',
    });
    expect(normalizePreferences({ mode: 'invalid', theme: 'invalid' }, free.books)).toEqual({
      bookId: 'book_free_trial',
      mode: 'quick',
      path: 'full',
      theme: 'art',
      motion: 'standard',
    });
  });

  it('starts one automatic session across connections and keeps book context through dispatch', async () => {
    const db = openDb('resume');
    const second = new LearningDb(db.name);
    const a = new LearningRepository(db);
    const b = new LearningRepository(second);
    const options = {
      now,
      seed: 28,
      mode: 'quick' as const,
      utcOffsetMinutes: 480,
      minutes: 5 as const,
      resumeExisting: true,
      bookContext: { bookId: cet4.bookId, path: 'full' as const },
      candidates: catalog.candidates(cet4.bookId, 'full'),
    };
    try {
      const sessions = await Promise.all([
        a.start({ ...options, id: 'first' }),
        b.start({ ...options, id: 'second' }),
      ]);
      expect(sessions[0].id).toBe(sessions[1].id);
      expect(await db.sessionSnapshots.count()).toBe(1);
      const snapshot = await a.dispatch(sessions[0].id, { type: 'advance', revision: 0, at: now });
      expect(snapshot.bookContext).toEqual(options.bookContext);
      expect(await b.load(snapshot.id)).toEqual(snapshot);
      const switched = await b.start({
        ...options,
        id: 'different',
        bookContext: { bookId: cet6.bookId, path: 'full' },
        candidates: catalog.candidates(cet6.bookId, 'full'),
      });
      expect(switched.id).toBe('different');
      const expired = await a.start({ ...options, id: 'next-day', now: now + DAY_MS });
      expect(expired.id).toBe('next-day');
    } finally {
      second.close();
    }
  });

  it('reuses an eligible legacy snapshot and persists its scope without changing steps', async () => {
    const db = openDb('legacy');
    const repository = new LearningRepository(db);
    const options = {
      now,
      seed: 16,
      utcOffsetMinutes: 0,
      minutes: 5 as const,
      candidates: catalog.candidates(cet4.bookId, 'full'),
    };
    const old = await repository.start({ ...options, id: 'legacy', mode: 'deep' });
    const resumed = await repository.start({
      ...options,
      id: 'new',
      mode: 'quick',
      resumeExisting: true,
      acceptLegacyMode: true,
      bookContext: { bookId: cet4.bookId, path: 'full' },
    });
    expect(resumed).toEqual({ ...old, bookContext: { bookId: cet4.bookId, path: 'full' } });
    expect(await db.sessionSnapshots.count()).toBe(1);
  });

  it('ends an exhausted round without inventing candidates or reopening itself', async () => {
    const db = openDb('finite');
    const repository = new LearningRepository(db);
    const senseId = 'w_pledge.s1';
    const blank = newProgress(senseId);
    const card = applyReview(
      blank,
      makeReviewLog(blank, {
        id: 'before:0',
        sessionId: 'before',
        observedAt: now,
        utcOffsetMinutes: 0,
        evidence: { kind: 'subjective', grade: 'good' },
        sameSessionFailures: 0,
      }),
    );
    await db.senseProgress.put(card);
    const empty = await repository.start({
      id: 'empty',
      now,
      mode: 'quick',
      minutes: 5,
      seed: 1,
      utcOffsetMinutes: 0,
      candidates: [{ senseId, wordId: 'w_pledge' }],
    });
    expect(empty.items).toEqual([]);
    const ended = await repository.dispatch(empty.id, {
      type: 'advance',
      at: now,
      revision: empty.revision,
    });
    expect(ended).toMatchObject({
      status: 'completed',
      finishReason: 'all-items',
      totalReviews: 0,
    });
    expect(await db.sessionSnapshots.count()).toBe(1);
  });

  it('only mounts licensed artwork in revealed art mode and uses no art in recall or objective', () => {
    const step: Extract<StudyView, { kind: 'step' }> = {
      kind: 'step',
      senseId: 'w_sunlight.s1',
      wordId: 'w_sunlight',
      phase: 'contact',
      attemptId: 'real:0',
      depthStage: 0,
      answerVisible: true,
      choiceIds: undefined,
      evidence: undefined,
      exposureNumber: 1,
    };
    const markup = (
      next: typeof step,
      theme: 'art' | 'focus' = 'art',
      motion: 'standard' | 'static' = 'standard',
    ) =>
      renderToStaticMarkup(
        <StudyStep
          step={next}
          catalog={catalog}
          mode="quick"
          onAction={() => {}}
          theme={theme}
          motion={motion}
        />,
      );
    expect(projectStudyContent(catalog, step, 'quick')).toMatchObject({ artwork: 'forest' });
    expect(markup(step)).toMatch(/data-semantic-art[\s\S]+<canvas/);
    expect(markup(step, 'art', 'static')).toMatch(/data-semantic-art/);
    expect(markup(step, 'art', 'static')).not.toContain('<canvas');
    expect(markup(step, 'focus')).not.toMatch(/data-semantic-art|<canvas/);
    expect(markup({ ...step, phase: 'recall', answerVisible: false })).not.toMatch(
      /data-semantic-art|<canvas|阳光|sunlight-trees/,
    );
    expect(
      markup({
        ...step,
        phase: 'objective',
        answerVisible: false,
        choiceIds: ['option-a', 'option-c', 'option-b'],
      }),
    ).not.toMatch(/data-semantic-art|<canvas|sunlight-trees/);
    expect(
      projectStudyContent(
        catalog,
        { ...step, senseId: 'w_tension.s1', wordId: 'w_tension' },
        'quick',
      ),
    ).toMatchObject({ artwork: 'suspension' });
    expect(
      projectStudyContent(
        catalog,
        { ...step, senseId: 'w_achieve.s1', wordId: 'w_achieve' },
        'quick',
      ),
    ).toMatchObject({ artwork: undefined });
  });
});
