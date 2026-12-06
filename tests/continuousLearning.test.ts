import 'fake-indexeddb/auto';
import { describe, expect, it } from 'vitest';
import { DAY_MS, MGE_CONFIG } from '../src/core/memory/config';
import { applyReview, makeReviewLog, newProgress } from '../src/core/memory/progress';
import { sessionView } from '../src/core/session/session';
import type { SessionAction } from '../src/core/session/types';
import { LearningDb } from '../src/data/learningDb';
import { LearningRepository } from '../src/data/learningRepository';

const now = Date.UTC(2026, 11, 7, 4);
const words = Array.from({ length: 64 }, (_, i) => ({
  senseId: `word-${i}.s1`,
  wordId: `word-${i}`,
}));
const bookContext = { bookId: 'practice', path: 'full' } as const;
const options = {
  now,
  mode: 'quick',
  minutes: 5,
  seed: 29,
  utcOffsetMinutes: 480,
  candidates: words,
  bookContext,
} as const;

function reviewed(senseId: string, dueAt: number) {
  const fresh = newProgress(senseId);
  const log = makeReviewLog(fresh, {
    id: 'older:0',
    sessionId: 'older',
    observedAt: now - DAY_MS,
    utcOffsetMinutes: 480,
    evidence: { kind: 'subjective', grade: 'good' },
    sameSessionFailures: 0,
  });
  const record = applyReview(fresh, log);
  return { ...record, card: { ...record.card!, dueAt } };
}

describe('持续速记', () => {
  it('64 词连续切换 180 次，交错到期、补触和新词，跨越旧预算与刷新', async () => {
    const db = new LearningDb('continuous-180');
    try {
      const repo = new LearningRepository(db);
      await db.senseProgress.bulkPut([
        reviewed(words[0]!.senseId, now),
        reviewed(words[1]!.senseId, now + 10_000),
      ]);
      let s = await repo.start({ ...options, id: 'continuous', continuous: true });
      let at = now;
      const send = async (action: SessionAction) => {
        s = await repo.dispatch(s.id, { ...action, revision: s.revision, at }, true, words);
      };
      await send({ type: 'advance' });
      const seen = new Set<string>();
      const attempts = new Set<string>();
      let failed: string | undefined;
      let repaired = false;
      let sawNewBeforeNextDue = false;
      let sawNewlyDue = false;
      const contacts = new Map<string, number>();
      for (let index = 0; index < 180; index++) {
        const view = sessionView(s, at);
        expect(view.kind, ` at switch ${index}`).toBe('step');
        if (view.kind !== 'step') throw Error('No task');
        const { attemptId, senseId, phase } = view;
        expect(attempts.has(attemptId)).toBe(false);
        attempts.add(attemptId);
        seen.add(senseId);
        if (index === 0)
          expect(view).toMatchObject({ senseId: words[0]!.senseId, phase: 'recall' });
        if (senseId === words[1]!.senseId && phase === 'recall') {
          expect(at).toBeGreaterThanOrEqual(now + 10_000);
          sawNewlyDue = true;
        }
        at += 2_100;
        if (phase === 'recall') {
          if (senseId !== words[0]!.senseId && senseId !== words[1]!.senseId)
            expect(contacts.get(senseId)).toBe(2);
          const grade =
            !failed && senseId !== words[0]!.senseId && senseId !== words[1]!.senseId
              ? 'again'
              : 'good';
          if (grade === 'again') failed = senseId;
          await send({ type: 'revealRecall', attemptId });
          await send({ type: 'revise', attemptId, grade });
          if (index % 11 === 0) s = (await new LearningRepository(db).load(s.id))!;
          await send({ type: 'confirm', attemptId });
        } else {
          if (phase === 'contact') {
            if (!sawNewlyDue) sawNewBeforeNextDue = true;
            contacts.set(senseId, (contacts.get(senseId) ?? 0) + 1);
          }
          if (phase === 'remediation' && failed === senseId) repaired = true;
          await send({ type: 'continue', attemptId });
        }
      }
      expect(seen.size).toBeGreaterThanOrEqual(50);
      expect(s.continuous?.stepOffset).toBeGreaterThan(0);
      expect(s.wordTrail.length).toBeLessThanOrEqual(24);
      expect(s.elapsedMs).toBeGreaterThan(5 * 60_000);
      expect(sawNewBeforeNextDue && sawNewlyDue && repaired).toBe(true);
      expect(
        await repo.start({
          ...options,
          id: 'unused',
          continuous: true,
          resumeExisting: true,
          now: at + DAY_MS,
        }),
      ).toEqual(s);
      expect((await db.reviewLogs.toArray()).filter((log) => log.grade === 'again')).toHaveLength(
        1,
      );
      console.info(`180 task switches across ${seen.size} distinct words`);
    } finally {
      await db.delete();
    }
  });

  it('只有未来复习时安静留在当前词书，到期后唤醒；真空词书才能完成', async () => {
    const db = new LearningDb('continuous-idle');
    try {
      const repo = new LearningRepository(db);
      const source = words.slice(0, 1);
      const due = now + DAY_MS;
      await db.senseProgress.put(reviewed(source[0]!.senseId, due));
      const s = await repo.start({ ...options, id: 'idle', continuous: true, candidates: source });
      const waiting = await repo.dispatch(
        s.id,
        { type: 'advance', revision: s.revision, at: now },
        true,
        source,
      );
      expect(sessionView(waiting, now)).toEqual({ kind: 'idle', until: due });
      expect(await repo.load(waiting.id)).toEqual(waiting);
      const ready = await repo.dispatch(
        s.id,
        { type: 'advance', revision: waiting.revision, at: due },
        true,
        source,
      );
      expect(sessionView(ready, due)).toMatchObject({ phase: 'recall', answerVisible: false });
      const empty = await repo.start({ ...options, id: 'empty', continuous: true, candidates: [] });
      const complete = await repo.dispatch(
        empty.id,
        { type: 'advance', revision: empty.revision, at: now },
        true,
        [],
      );
      expect(sessionView(complete, now)).toMatchObject({ kind: 'finished' });
    } finally {
      await db.delete();
    }
  });

  it('旧版结束的学习链接原地恢复，保留已写入的复习与尝试编号', async () => {
    const db = new LearningDb('continuous-legacy');
    try {
      const repo = new LearningRepository(db);
      const s = await repo.start({ ...options, id: 'old', candidates: words.slice(0, 1) });
      const first = await repo.dispatch(s.id, { type: 'advance', revision: s.revision, at: now });
      const next = await repo.dispatch(s.id, {
        type: 'continue',
        attemptId: first.current!.attemptId,
        revision: first.revision,
        at: now,
      });
      const ended = await repo.dispatch(s.id, {
        type: 'advance',
        revision: next.revision,
        at: now + MGE_CONFIG.sessionTtlMs,
      });
      expect(ended.status).toBe('expired');
      const migrated = (await repo.enableContinuous(s.id))!;
      expect(migrated.items[0]).toMatchObject({ status: 'pending', exposures: 1 });
      const open = await repo.dispatch(
        s.id,
        { type: 'advance', revision: migrated.revision, at: ended.updatedAt },
        true,
        words,
      );
      expect(open.current?.attemptId).toBe('old:1');
      expect((await db.senseProgress.get(words[0]!.senseId))?.introducedAt).toBe(now);
    } finally {
      await db.delete();
    }
  });

  it('120 词模拟时间连续学习：交错调度、记住/忘记动态间隔、防重复提交、刷新恢复与跨书隔离', async () => {
    const db = new LearningDb('continuous-120-stress');
    try {
      const repo = new LearningRepository(db);
      const bookA = Array.from({ length: 120 }, (_, i) => ({
        senseId: `cet4-w${i}.s1`,
        wordId: `cet4-w${i}`,
      }));
      const bookB = Array.from({ length: 20 }, (_, i) => ({
        senseId: `kaoyan-w${i}.s1`,
        wordId: `kaoyan-w${i}`,
      }));

      let sA = await repo.start({
        now,
        mode: 'quick',
        minutes: 5,
        seed: 101,
        utcOffsetMinutes: 480,
        id: 'stress-cet4',
        continuous: true,
        candidates: bookA,
        bookContext: { bookId: 'book_cet4', path: 'full' },
      });

      let at = now;
      const sendA = async (action: SessionAction) => {
        sA = await repo.dispatch(sA.id, { ...action, revision: sA.revision, at }, true, bookA);
      };
      await sendA({ type: 'advance' });

      const seenWords = new Set<string>();
      const attemptIds = new Set<string>();
      let goodCount = 0;
      let againCount = 0;
      let staleRejected = 0;

      for (let step = 0; step < 340; step += 1) {
        const view = sessionView(sA, at);
        expect(view.kind, `step ${step}`).toBe('step');
        if (view.kind !== 'step') throw new Error('Stalled session');
        const { attemptId, senseId, phase } = view;
        expect(attemptIds.has(attemptId)).toBe(false);
        attemptIds.add(attemptId);
        seenWords.add(senseId);

        at += 1_800;
        if (phase === 'recall') {
          const grade = step % 7 === 0 ? 'again' : 'good';
          await sendA({ type: 'revealRecall', attemptId });
          await sendA({ type: 'revise', attemptId, grade });

          // Verify rapid duplicate / stale-revision submission is safely ignored without double-logging
          const staleRevision = sA.revision - 1;
          const beforeLogs = await db.reviewLogs.count();
          await repo.dispatch(
            sA.id,
            { type: 'confirm', attemptId, revision: staleRevision, at },
            true,
            bookA,
          );
          if ((await db.reviewLogs.count()) === beforeLogs) staleRejected += 1;

          await sendA({ type: 'confirm', attemptId });
          if (grade === 'good') goodCount += 1;
          else againCount += 1;

          // Simulate browser refresh mid-session
          if (step % 25 === 0) {
            const reloaded = await new LearningRepository(db).load(sA.id);
            expect(reloaded).toEqual(sA);
            sA = reloaded!;
          }
        } else {
          await sendA({ type: 'continue', attemptId });
        }
      }

      // Over 100 distinct words covered with both good and again feedback and dynamic intervals
      expect(seenWords.size).toBeGreaterThanOrEqual(100);
      expect(goodCount).toBeGreaterThan(20);
      expect(againCount).toBeGreaterThan(3);
      expect(staleRejected).toBeGreaterThan(0);

      const allProgress = await db.senseProgress.toArray();
      const reviewedCards = allProgress.filter((p) => p.card && p.card.dueAt > now);
      expect(reviewedCards.length).toBeGreaterThan(20);

      // Start an independent book_kaoyan session and verify strict cross-book isolation
      const sB = await repo.start({
        now: at + 5_000,
        mode: 'quick',
        minutes: 5,
        seed: 202,
        utcOffsetMinutes: 480,
        id: 'stress-kaoyan',
        continuous: true,
        candidates: bookB,
        bookContext: { bookId: 'book_kaoyan', path: 'full' },
      });
      const bAdvanced = await repo.dispatch(
        sB.id,
        { type: 'advance', revision: sB.revision, at: at + 5_000 },
        true,
        bookB,
      );
      expect(bAdvanced.items.every((item) => item.senseId.startsWith('kaoyan-'))).toBe(true);
      expect((await repo.load(sA.id))?.revision).toBe(sA.revision);
    } finally {
      await db.delete();
    }
  });
});
