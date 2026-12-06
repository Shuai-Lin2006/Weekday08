import 'fake-indexeddb/auto';
import { describe, expect, it } from 'vitest';
import { createSession, sessionView, transition } from '../src/core/session/session';
import { markContact, newProgress } from '../src/core/memory/progress';
import { LearningDb } from '../src/data/learningDb';
import { LearningRepository } from '../src/data/learningRepository';
import { readGoodBookCoverage } from '../src/data/bookCoverage';
import { createCatalog } from '../src/data/lexicon/catalog';
import { studyMeaning } from '../src/data/lexicon/studyMeaning';
import { lexicon, studyGlossOverrides } from '../data/editions/full/minimal';

const now = Date.UTC(2026, 11, 6, 4);
const catalog = createCatalog(lexicon);
const [book, cet6, kaoyan] = catalog.books;
const options = {
  id: 'release',
  now,
  utcOffsetMinutes: 480,
  mode: 'quick' as const,
  minutes: 5 as const,
  seed: 123,
  candidates: catalog.candidates(book!.bookId, 'full').slice(0, 12),
};

describe('发布前速记回归', () => {
  it('下一轮优先引入未接触词，仍遵守词书优先级和每轮预算', () => {
    const first = createSession(options);
    const seen = new Set(first.items.map(({ senseId }) => senseId));
    const next = createSession({
      ...options,
      candidates: options.candidates.map((item) =>
        seen.has(item.senseId)
          ? { ...item, progress: markContact(newProgress(item.senseId), now) }
          : item,
      ),
    });
    expect(first.items).toHaveLength(4);
    expect(next.items).toHaveLength(4);
    expect(next.items.every(({ senseId }) => !seen.has(senseId))).toBe(true);
  });

  it('一次事务保存接触并打开可用下一词，重复提交不推进两次', async () => {
    const db = new LearningDb('release-next-step-test');
    try {
      const repo = new LearningRepository(db);
      const created = await repo.start(options);
      const opened = await repo.dispatch(created.id, { type: 'advance', at: now, revision: 0 });
      const action = {
        type: 'continue' as const,
        attemptId: opened.current!.attemptId,
        at: now,
        revision: opened.revision,
      };
      const [next, duplicate] = await Promise.all([
        repo.dispatch(created.id, action, true),
        repo.dispatch(created.id, action, true),
      ]);
      expect(next).toEqual(duplicate);
      expect(sessionView(next, now)).toMatchObject({ phase: 'contact', exposureNumber: 1 });
      expect(next.current?.itemIndex).not.toBe(opened.current?.itemIndex);
      expect(await db.senseProgress.count()).toBe(1);
      expect(await db.reviewLogs.count()).toBe(0);
    } finally {
      await db.delete();
    }
  });

  it.each(['good', 'again'] as const)('先结束回忆再揭晓，随后确认 %s 仅保存一次', async (grade) => {
    const db = new LearningDb('release-grade-' + grade);
    try {
      const repo = new LearningRepository(db);
      const fresh = await repo.start({ ...options, candidates: options.candidates.slice(0, 1) });
      const first = await repo.dispatch(fresh.id, { type: 'advance', at: now, revision: 0 });
      const introduced = await repo.dispatch(fresh.id, {
        type: 'known',
        attemptId: first.current!.attemptId,
        at: now,
        revision: first.revision,
      });
      const recall = await repo.dispatch(fresh.id, {
        type: 'advance',
        at: now + 10_000,
        revision: introduced.revision,
      });
      const attemptId = recall.current!.attemptId;
      const revealAt = now + 11_000;
      const revealed = await repo.dispatch(fresh.id, {
        type: 'revealRecall',
        attemptId,
        at: revealAt,
        revision: recall.revision,
      });
      expect(sessionView(revealed, now)).toMatchObject({
        phase: 'verify',
        answerVisible: true,
        evidence: undefined,
      });
      expect(await repo.load(fresh.id)).toEqual(revealed);
      expect(
        transition(revealed, {
          type: 'confirm',
          attemptId,
          at: revealAt,
          revision: revealed.revision,
        }),
      ).toBeNull();
      expect(await db.reviewLogs.count()).toBe(0);
      const rated = await repo.dispatch(fresh.id, {
        type: 'revise',
        attemptId,
        grade,
        at: revealAt + 3000,
        revision: revealed.revision,
      });
      const confirm = {
        type: 'confirm' as const,
        attemptId,
        at: revealAt + 4000,
        revision: rated.revision,
      };
      await Promise.all([
        repo.dispatch(fresh.id, confirm, true),
        repo.dispatch(fresh.id, confirm, true),
      ]);
      expect(await db.reviewLogs.toArray()).toMatchObject([{ grade, observedAt: revealAt }]);
      expect((await readGoodBookCoverage(db, book!)).covered).toBe(grade === 'good' ? 1 : 0);
    } finally {
      await db.delete();
    }
  });

  it('覆盖进度按各书关联义项和唯一词头统计', async () => {
    const db = new LearningDb('release-book-coverage');
    try {
      const entry4 = book!.entries.find(({ wordId }) => wordId === 'w_workshop')!;
      const entry6 = cet6!.entries.find(({ wordId }) => wordId === 'w_workshop')!;
      const id4 = entry4.requiredSenseIds[0]!;
      const id6 = entry6.requiredSenseIds[0]!;
      expect(id4).not.toBe(id6);
      const sameHeadIn4 = { ...book!, entries: [entry4] };
      const sameHeadIn6 = { ...cet6!, entries: [entry6] };
      await db.senseProgress.put({ ...newProgress(id4), recentGrades: ['good', 'good'] });
      expect((await readGoodBookCoverage(db, sameHeadIn4)).covered).toBe(1);
      expect((await readGoodBookCoverage(db, sameHeadIn6)).covered).toBe(0);
      await db.senseProgress.put({ ...newProgress(id4), recentGrades: ['good', 'again'] });
      expect((await readGoodBookCoverage(db, sameHeadIn4)).covered).toBe(0);
      expect((await readGoodBookCoverage(db, sameHeadIn6)).covered).toBe(0);
    } finally {
      await db.delete();
    }
  });

  it('三书释义覆盖按稳定 ID 生效，对同词不同义项无跨书覆盖', () => {
    for (const current of [book!, cet6!, kaoyan!]) {
      for (const [word, expected] of [
        ['workshop', ['车间', '研讨会']],
        ['tractor', ['拖拉机']],
      ] as const) {
        const entry = current.entries.find(({ wordId }) => wordId === 'w_' + word)!;
        const sense = catalog.getSense(entry.requiredSenseIds[0]!)!.sense;
        expect(studyMeaning(current.bookId, sense, studyGlossOverrides)).toEqual({
          pos: 'n.',
          glosses: expected,
        });
      }
    }
    const entry6 = cet6!.entries.find(({ wordId }) => wordId === 'w_workshop')!;
    const sense6 = catalog.getSense(entry6.requiredSenseIds[0]!)!.sense;
    expect(studyMeaning(book!.bookId, sense6, studyGlossOverrides).glosses).not.toEqual([
      '车间',
      '研讨会',
    ]);
  });
});
