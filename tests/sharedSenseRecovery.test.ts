import 'fake-indexeddb/auto';
import { expect, it } from 'vitest';
import { sessionView } from '../src/core/session/session';
import type { SessionAction } from '../src/core/session/types';
import { exportBackup, importBackup } from '../src/data/backup';
import { readGoodBookCoverage } from '../src/data/bookCoverage';
import { LearningDb, type StoredSession } from '../src/data/learningDb';
import { LearningRepository } from '../src/data/learningRepository';
import { createCatalog } from '../src/data/lexicon/catalog';
import { studyMeaning } from '../src/data/lexicon/studyMeaning';
import { lexicon, studyGlossOverrides } from '../data/editions/full/minimal';

const now = Date.UTC(2026, 11, 6, 6);
const shared = 'w_actress.s18067685002303599258';
const catalog = createCatalog(lexicon);
const books = ['book_cet4', 'book_cet6'] as const;
const sources = new Map(
  books.map((id) => {
    const candidates = catalog.candidates(id, 'full');
    return [id, [candidates.find((item) => item.senseId === shared)!, candidates[0]!]];
  }),
);

function send(
  repo: LearningRepository,
  state: StoredSession,
  action: SessionAction,
  ms: number,
  refill = false,
) {
  const source = sources.get(state.bookContext!.bookId as (typeof books)[number])!;
  return repo.dispatch(
    state.id,
    { ...action, at: now + ms, revision: state.revision },
    true,
    refill ? source : source.slice(0, 1),
  );
}

async function draft(
  repo: LearningRepository,
  bookId: (typeof books)[number],
  grade: 'good' | 'again',
  id = bookId as string,
) {
  let state = await repo.start({
    id,
    now,
    continuous: true,
    mode: 'quick',
    minutes: 5,
    seed: 1,
    utcOffsetMinutes: 480,
    candidates: sources.get(bookId)!.slice(0, 1),
    bookContext: { bookId, path: 'full' },
  });
  state = await send(repo, state, { type: 'advance' }, 0);
  expect(state.items[state.current!.itemIndex]?.senseId).toBe(shared);
  state = await send(repo, state, { type: 'known', attemptId: state.current!.attemptId }, 0);
  state = await send(repo, state, { type: 'advance' }, 10_000);
  const attemptId = state.current!.attemptId;
  state = await send(repo, state, { type: 'revealRecall', attemptId }, 12_000);
  return send(repo, state, { type: 'revise', attemptId, grade }, 13_000);
}

const confirm = (repo: LearningRepository, s: StoredSession) =>
  send(repo, s, { type: 'confirm', attemptId: s.current!.attemptId }, 14_000, true);

it.each([
  { winner: 'book_cet6', loser: 'book_cet4', grade: 'good' },
  { winner: 'book_cet4', loser: 'book_cet6', grade: 'again' },
] as const)(
  'preserves $winner $grade when $loser reloads a stale draft and confirms twice',
  async ({ winner, loser, grade }) => {
    const db = new LearningDb('cross-book-' + winner);
    const otherTab = new LearningDb(db.name);
    try {
      const first = new LearningRepository(db);
      const second = new LearningRepository(otherTab);
      const stale = await draft(second, loser, grade === 'good' ? 'again' : 'good');
      const winning = await draft(first, winner, grade);
      await confirm(first, winning);
      const persisted = (await second.load(stale.id))!;
      expect(
        await second.start({
          id: 'return-to-' + loser,
          now: now + 14_000,
          continuous: true,
          mode: 'quick',
          minutes: 5,
          seed: 1,
          utcOffsetMinutes: 480,
          candidates: sources.get(loser)!,
          bookContext: { bookId: loser, path: 'full' },
          resumeExisting: true,
        }),
      ).toEqual(persisted);
      const cardBefore = (await db.senseProgress.get(shared))!.card;
      const [recovered, duplicate] = await Promise.all([
        confirm(second, persisted),
        confirm(first, persisted),
      ]);
      expect(recovered).toEqual(duplicate);
      expect(recovered.skippedStaleReview).toBe(stale.current!.attemptId);
      expect(recovered.totalReviews).toBe(stale.totalReviews);
      expect(sessionView(recovered, now + 14_000)).toMatchObject({
        kind: 'step',
        senseId: sources.get(loser)![1]!.senseId,
      });
      expect(recovered.current?.attemptId).not.toBe(stale.current!.attemptId);
      expect(await db.reviewLogs.toArray()).toMatchObject([
        { id: winning.current!.attemptId, grade },
      ]);
      expect((await second.load(stale.id))?.current).toEqual(recovered.current);
      expect((await db.senseProgress.get(shared))?.card).toEqual(cardBefore);
      for (const id of books) {
        const coverage = await readGoodBookCoverage(
          db,
          catalog.books.find((b) => b.bookId === id)!,
        );
        expect(coverage.covered).toBe(grade === 'good' ? 1 : 0);
      }
    } finally {
      otherTab.close();
      await db.delete();
    }
  },
);

it('serializes truly concurrent Good and Again from separate connections', async () => {
  const db = new LearningDb('cross-book-race');
  const other = new LearningDb(db.name);
  try {
    const a = new LearningRepository(db),
      b = new LearningRepository(other);
    const good = await draft(a, 'book_cet4', 'good');
    const again = await draft(b, 'book_cet6', 'again');
    const results = await Promise.all([confirm(a, good), confirm(b, again)]);
    const [log] = await db.reviewLogs.toArray();
    expect(await db.reviewLogs.count()).toBe(1);
    expect(results.filter((s) => s.skippedStaleReview)).toHaveLength(1);
    const progress = (await db.senseProgress.get(shared))!;
    expect(progress.lastReviewId).toBe(log!.id);
    expect(progress.card?.reps).toBe(1);
    expect(progress.recentGrades).toEqual([log!.grade]);
  } finally {
    other.close();
    await db.delete();
  }
});

it('reconciles an existing draft after importing a newer backup and preserves log history', async () => {
  const source = new LearningDb('cross-book-backup-source');
  const destination = new LearningDb('cross-book-backup-target');
  try {
    const a = new LearningRepository(source),
      b = new LearningRepository(destination);
    const older = await draft(b, 'book_cet4', 'again');
    await confirm(a, await draft(a, 'book_cet6', 'good'));
    await importBackup(destination, await exportBackup(source));
    const progress = await destination.senseProgress.get(shared);
    const logs = await destination.reviewLogs.toArray();
    const recovered = await confirm(b, (await b.load(older.id))!);
    expect(recovered.skippedStaleReview).toBe(older.current!.attemptId);
    expect(sessionView(recovered, now + 14_000)).toMatchObject({ kind: 'step' });
    expect(await destination.senseProgress.get(shared)).toEqual(progress);
    expect(await destination.reviewLogs.toArray()).toEqual(logs);
    expect(logs).toHaveLength(1);
  } finally {
    await source.delete();
    await destination.delete();
  }
});

it.each([
  ['book_cet4', 'w_naturally.s7629873876818523273', ['自然地', '当然']],
  ['book_cet6', 'w_anticipate.s5794468679742528586', ['预料', '预期']],
  ['book_cet6', 'w_tool.s17488818144492245971', ['工具', '手段']],
] as const)(
  'keeps the original ID and displays the corrected glosses for %s %s',
  (book, id, glosses) => {
    expect(studyMeaning(book, catalog.getSense(id)!.sense, studyGlossOverrides).glosses).toEqual(
      glosses,
    );
  },
);
