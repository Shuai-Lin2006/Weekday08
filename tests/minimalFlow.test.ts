import 'fake-indexeddb/auto';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { sessionView } from '../src/core/session/session';
import type { SessionAction } from '../src/core/session/types';
import { readGoodBookCoverage } from '../src/data/bookCoverage';
import { LearningDb, type StoredSession } from '../src/data/learningDb';
import { LearningRepository } from '../src/data/learningRepository';
import { lexicon } from '../data/editions/full/minimal';

const now = Date.UTC(2026, 11, 5, 10);
const formal = lexicon.books[0]!;
const entry = formal.entries[0]!;
const senseId = entry.requiredSenseIds[0]!;
const book = { ...formal, entries: [entry] };
let db: LearningDb;
let repo: LearningRepository;
let sequence = 0;

beforeEach(() => {
  db = new LearningDb(`minimal-flow-${++sequence}`);
  repo = new LearningRepository(db);
});
afterEach(async () => {
  await db.delete();
});

const start = (id: string, at = now) =>
  repo.start({
    id,
    now: at,
    mode: 'quick',
    minutes: 5,
    utcOffsetMinutes: 480,
    seed: 23,
    candidates: [{ wordId: entry.wordId, senseId }],
  });

function send(snapshot: StoredSession, action: SessionAction, seconds: number) {
  return repo.dispatch(snapshot.id, {
    ...action,
    revision: snapshot.revision,
    at: now + seconds * 1000,
  });
}

async function contactAndRecall() {
  let s = await send(await start('new'), { type: 'advance' }, 0);
  expect(sessionView(s, now)).toMatchObject({
    phase: 'contact',
    exposureNumber: 1,
    answerVisible: true,
  });
  s = await send(s, { type: 'continue', attemptId: s.current!.attemptId }, 0);
  expect(await db.reviewLogs.count()).toBe(0);
  expect(await readGoodBookCoverage(db, book)).toEqual({ covered: 0, total: 1 });
  s = await send(s, { type: 'advance' }, 10);
  expect(sessionView(s, now)).toMatchObject({
    phase: 'contact',
    exposureNumber: 2,
    answerVisible: true,
  });
  s = await send(s, { type: 'continue', attemptId: s.current!.attemptId }, 10);
  expect(await db.reviewLogs.count()).toBe(0);
  expect((await db.senseProgress.get(senseId))?.card).toBeNull();
  s = await send(s, { type: 'advance' }, 20);
  expect(sessionView(s, now)).toMatchObject({ phase: 'recall', answerVisible: false });
  return s;
}

describe('速记界面使用的真实会话命令', () => {
  it('两触后隐藏释义，恢复核对草稿，确认 Good 只写一次，到期直接检测', async () => {
    const s = await contactAndRecall();
    const attemptId = s.current!.attemptId;
    const draft = await send(s, { type: 'assess', attemptId, grade: 'good' }, 21);
    expect(await repo.load(s.id)).toEqual(draft);
    expect(sessionView(draft, now)).toMatchObject({ phase: 'verify', answerVisible: true });
    expect(await db.reviewLogs.count()).toBe(0);
    expect((await readGoodBookCoverage(db, book)).covered).toBe(0);
    await Promise.all([
      send(draft, { type: 'confirm', attemptId }, 22),
      send(draft, { type: 'confirm', attemptId }, 22),
    ]);
    expect((await db.reviewLogs.toArray()).map(({ grade }) => grade)).toEqual(['good']);
    expect((await readGoodBookCoverage(db, book)).covered).toBe(1);
    const due = (await db.senseProgress.get(senseId))!.card!.dueAt;
    const next = await start('due', due);
    const opened = await repo.dispatch(next.id, {
      type: 'advance',
      revision: next.revision,
      at: due,
    });
    expect(sessionView(opened, due)).toMatchObject({ phase: 'recall', answerVisible: false });
  });

  it('提前看答案不写日志，纠错及两次忘了记 Again，失败补触后三次延期', async () => {
    let s = await contactAndRecall();
    s = await send(s, { type: 'peek', attemptId: s.current!.attemptId }, 21);
    expect(sessionView(s, now)).toMatchObject({ phase: 'peeked', answerVisible: true });
    s = await send(s, { type: 'continue', attemptId: s.current!.attemptId }, 22);
    expect(await db.reviewLogs.count()).toBe(0);
    expect((await db.senseProgress.get(senseId))?.card).toBeNull();
    expect(s.items[0]?.status).toBe('pending');
    s = await send(s, { type: 'advance' }, 32);
    for (let miss = 0; miss < 3; miss++) {
      const time = 33 + miss * 22;
      const attemptId = s.current!.attemptId;
      s = await send(s, { type: 'assess', attemptId, grade: miss === 0 ? 'good' : 'again' }, time);
      if (miss === 0) s = await send(s, { type: 'revise', attemptId, grade: 'again' }, time);
      expect(sessionView(s, now)).toMatchObject({ phase: 'verify', answerVisible: true });
      s = await send(s, { type: 'confirm', attemptId }, time + 1);
      expect((await db.reviewLogs.toArray()).map(({ grade }) => grade)).toEqual(
        Array(miss + 1).fill('again'),
      );
      expect((await readGoodBookCoverage(db, book)).covered).toBe(0);
      if (miss < 2) {
        expect(sessionView(s, now + (time + 10) * 1000).kind).toBe('wait');
        s = await send(s, { type: 'advance' }, time + 11);
        expect(sessionView(s, now)).toMatchObject({ phase: 'remediation', answerVisible: true });
        s = await send(s, { type: 'continue', attemptId: s.current!.attemptId }, time + 11);
        expect(await db.reviewLogs.count()).toBe(miss + 1);
        s = await send(s, { type: 'advance' }, time + 21);
        expect(sessionView(s, now)).toMatchObject({ phase: 'recall', answerVisible: false });
      }
    }
    expect(s.items[0]?.status).toBe('deferred');
    expect((await db.senseProgress.get(senseId))?.isLeech).toBe(true);
  });
});
