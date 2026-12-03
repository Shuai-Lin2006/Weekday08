import { describe, expect, it } from 'vitest';
import { DAY_MS, MGE_CONFIG } from '../src/core/memory/config';
import { applyReview, makeReviewLog, newProgress } from '../src/core/memory/progress';
import { createSession, sessionView, transition } from '../src/core/session/session';
import type { Candidate, SessionAction, SessionSnapshot } from '../src/core/session/types';

const now = Date.UTC(2026, 11, 3, 4);
const pool = Array.from({ length: 12 }, (_, i) => ({ wordId: `w_${i}`, senseId: `w_${i}.s1` }));

function start(candidates: Candidate[], mode: 'quick' | 'deep' = 'quick', seed = 202608) {
  return createSession({
    id: 'test',
    now,
    utcOffsetMinutes: 480,
    mode,
    minutes: 15,
    seed,
    candidates,
  });
}

function harness(initial: SessionSnapshot) {
  let snapshot = initial;
  let at = snapshot.updatedAt;
  return {
    get snapshot() {
      return snapshot;
    },
    get at() {
      return at;
    },
    set at(value: number) {
      at = value;
    },
    send(action: SessionAction) {
      const outcome = transition(snapshot, { ...action, revision: snapshot.revision, at });
      if (outcome) snapshot = outcome.snapshot;
      return outcome;
    },
    open() {
      const view = sessionView(snapshot, at);
      if (view.kind === 'wait') at = view.until;
      this.send({ type: 'advance' });
      return sessionView(snapshot, at);
    },
  };
}

function runQuick(candidates: Candidate[], seed = 202608) {
  const run = harness(start(candidates, 'quick', seed));
  const trace: { word: string; phase: string; at: number }[] = [];
  for (let i = 0; i < 45; i++) {
    const view = run.open();
    if (view.kind === 'finished') break;
    if (view.kind !== 'step') throw new Error('Expected a step');
    trace.push({ word: view.wordId, phase: view.phase, at: run.at });
    if (view.phase === 'recall') {
      expect(view.answerVisible).toBe(false);
      expect(
        run.send({ type: 'assess', attemptId: view.attemptId, grade: 'good' })?.effect,
      ).toBeUndefined();
      expect(run.send({ type: 'confirm', attemptId: view.attemptId })?.effect?.type).toBe('review');
    } else {
      expect(run.send({ type: 'continue', attemptId: view.attemptId })?.effect?.type).toBe(
        'contact',
      );
    }
    run.at += 4_000;
  }
  expect(run.snapshot.status).toBe('completed');
  return trace;
}

describe('dynamic MGE session', () => {
  it('quick uses two spaced contacts and a neutral recall, interleaved with different stages', () => {
    const trace = runQuick(pool);
    expect(trace.length).toBeGreaterThanOrEqual(24);
    for (const word of new Set(trace.map((step) => step.word))) {
      const indices = trace.flatMap((step, index) => (step.word === word ? [index] : []));
      expect(indices.map((index) => trace[index]!.phase)).toEqual(['contact', 'contact', 'recall']);
      if (indices[1]! - indices[0]! === 1) {
        expect(trace.slice(indices[0]!).every((step) => step.word === word)).toBe(true);
        expect(trace[indices[1]!]!.at - trace[indices[0]!]!.at).toBeGreaterThanOrEqual(
          MGE_CONFIG.singleWordGapMs,
        );
      }
      expect(trace[indices[1]!]!.at - trace[indices[0]!]!.at).toBeGreaterThanOrEqual(
        MGE_CONFIG.minGapMs,
      );
    }
    const firstRecall = trace.findIndex(({ phase }) => phase === 'recall');
    const distinctBefore = new Set(trace.slice(0, firstRecall).map(({ word }) => word));
    expect(distinctBefore.size).toBeLessThan(new Set(trace.map(({ word }) => word)).size);
    expect(trace.slice(0, 4).map(({ word }) => word)).not.toEqual(
      trace.slice(4, 8).map(({ word }) => word),
    );
    expect(runQuick(pool)).toEqual(trace);
    expect(runQuick(pool, 997)).not.toEqual(trace);
  });

  it.each([1, 2])('TC-14 completes a %i-word pack without instant successful recall', (size) => {
    const trace = runQuick(pool.slice(0, size));
    expect(trace).toHaveLength(size * 3);
    if (size === 1) {
      expect(trace[1]!.at - trace[0]!.at).toBeGreaterThanOrEqual(MGE_CONFIG.singleWordGapMs);
    } else {
      expect(
        trace.every((step, index) => index === 0 || trace[index - 1]!.word !== step.word),
      ).toBe(true);
    }
  });

  it('corrects an unconfirmed rating, reintroduces the answer, and defers after three failed attempts', () => {
    const run = harness(start(pool.slice(0, 1), 'deep'));
    let first = run.open();
    if (first.kind !== 'step') throw new Error('Expected a step');
    run.send({ type: 'continue', attemptId: first.attemptId });
    for (let failure = 1; failure <= 3; failure++) {
      first = run.open();
      if (first.kind !== 'step') throw new Error('Expected a recall');
      expect(first.phase).toBe('recall');
      const { attemptId } = first;
      run.send({ type: 'assess', attemptId, grade: 'hard' });
      expect(run.send({ type: 'revise', attemptId, grade: 'again' })?.effect).toBeUndefined();
      expect(run.send({ type: 'confirm', attemptId })?.effect).toMatchObject({
        type: 'review',
        failures: failure,
        evidence: { grade: 'again' },
      });
      expect(run.send({ type: 'confirm', attemptId })).toBeNull();
      if (failure < 3) {
        expect(sessionView(run.snapshot, run.at).kind).toBe('wait');
        const remedial = run.open();
        if (remedial.kind !== 'step') throw new Error('Expected remediation');
        expect(remedial.phase).toBe('remediation');
        run.send({ type: 'continue', attemptId: remedial.attemptId });
      }
    }
    expect(run.open()).toMatchObject({ kind: 'finished' });
    expect(run.snapshot.items[0]).toMatchObject({ status: 'deferred', failures: 3 });
  });

  it('known skips the second contact, while peeking disables scoring and requires fresh recall', () => {
    const run = harness(start(pool.slice(0, 1)));
    const contact = run.open();
    if (contact.kind !== 'step') throw new Error('Expected contact');
    run.send({ type: 'known', attemptId: contact.attemptId });
    const recall = run.open();
    if (recall.kind !== 'step') throw new Error('Expected recall');
    expect(recall.phase).toBe('recall');
    expect(run.send({ type: 'assess', attemptId: recall.attemptId, grade: 'hard' })).toBeNull();
    run.send({ type: 'peek', attemptId: recall.attemptId });
    expect(run.send({ type: 'assess', attemptId: recall.attemptId, grade: 'good' })).toBeNull();
    expect(run.send({ type: 'continue', attemptId: recall.attemptId })?.effect).toBeUndefined();
    expect(run.open()).toMatchObject({ kind: 'step', phase: 'recall', answerVisible: false });
  });

  it('TC-13 reserves a severe-overdue slot among a 60-word review backlog', () => {
    const candidate = (index: number, days: number) => {
      const senseId = `w_test_${index}.s1`;
      const progress = newProgress(senseId);
      const review = makeReviewLog(progress, {
        id: senseId,
        sessionId: 'old',
        observedAt: now - days * DAY_MS,
        utcOffsetMinutes: 0,
        evidence: { kind: 'subjective', grade: 'good' },
        sameSessionFailures: 0,
      });
      return { wordId: `w_test_${index}`, senseId, progress: applyReview(progress, review) };
    };
    const candidates = Array.from({ length: 60 }, (_, index) =>
      candidate(index, index < 50 ? 2 : 21),
    );
    const snapshot = createSession({
      id: 'backlog',
      now,
      utcOffsetMinutes: 0,
      seed: 1,
      mode: 'quick',
      minutes: 5,
      candidates,
    });
    expect(snapshot.items.filter(({ band }) => band === 'reserved')).toHaveLength(1);
    const run = harness(snapshot);
    expect(run.open()).toMatchObject({ senseId: snapshot.items[0]!.senseId, phase: 'recall' });
    expect(snapshot.items[0]!.band).toBe('reserved');
  });

  it('persists a pending objective probe and never accepts a self-rating for it', () => {
    const [item] = pool;
    const run = harness({
      ...start([{ ...item!, probe: { optionIds: ['a', 'b', 'c'], correctId: 'c' } }]),
      probePending: true,
    });
    const contact = run.open();
    if (contact.kind !== 'step') throw new Error('Expected contact');
    run.send({ type: 'known', attemptId: contact.attemptId });
    const probe = run.open();
    if (probe.kind !== 'step') throw new Error('Expected probe');
    expect(probe).toMatchObject({ phase: 'objective', answerVisible: false });
    expect(probe.choiceIds).toHaveLength(3);
    expect(run.send({ type: 'assess', attemptId: probe.attemptId, grade: 'good' })).toBeNull();
    run.send({ type: 'choose', attemptId: probe.attemptId, optionId: 'a' });
    expect(run.send({ type: 'confirm', attemptId: probe.attemptId })?.effect).toMatchObject({
      evidence: { kind: 'objective', correct: false },
    });
  });

  it('keeps a single-word contact pending through the exact cutoff without emitting a review', () => {
    const run = harness(start(pool.slice(0, 1)));
    const first = run.open();
    if (first.kind !== 'step') throw new Error('Expected contact');
    run.send({ type: 'continue', attemptId: first.attemptId });
    expect(sessionView(run.snapshot, now)).toEqual({ kind: 'wait', until: now + 10_000 });
    run.at = now + 9_999;
    expect(run.send({ type: 'advance' })).toBeNull();
    run.at += 1;
    expect(run.open()).toMatchObject({ kind: 'step', phase: 'contact', exposureNumber: 2 });
  });

  it('uses an available second word immediately and waits only for the remaining time gap', () => {
    const run = harness(start(pool.slice(0, 2)));
    const first = run.open();
    if (first.kind !== 'step') throw new Error('Expected first word');
    run.send({ type: 'continue', attemptId: first.attemptId });
    const second = run.open();
    if (second.kind !== 'step') throw new Error('Expected second word');
    expect(second.wordId).not.toBe(first.wordId);
    run.at += 1_000;
    run.send({ type: 'continue', attemptId: second.attemptId });
    expect(sessionView(run.snapshot, run.at)).toEqual({ kind: 'wait', until: now + 3_000 });
    expect(run.open()).toMatchObject({ wordId: first.wordId, exposureNumber: 2 });
    expect(run.at).toBe(now + 3_000);
  });

  it('honors the 8-second failure gap in both directions while another word can advance', () => {
    const run = harness(start(pool.slice(0, 2)));
    const one = run.open();
    if (one.kind !== 'step') throw new Error('Expected first contact');
    run.send({ type: 'known', attemptId: one.attemptId });
    const two = run.open();
    if (two.kind !== 'step') throw new Error('Expected second contact');
    run.send({ type: 'known', attemptId: two.attemptId });
    const firstRecall = run.open();
    if (firstRecall.kind !== 'step') throw new Error('Expected recall');
    run.send({ type: 'assess', attemptId: firstRecall.attemptId, grade: 'again' });
    run.send({ type: 'confirm', attemptId: firstRecall.attemptId });
    const failedAt = run.at;
    const otherRecall = run.open();
    if (otherRecall.kind !== 'step') throw new Error('Expected other recall');
    expect(otherRecall.wordId).not.toBe(firstRecall.wordId);
    expect(run.at).toBe(failedAt);
    run.send({ type: 'assess', attemptId: otherRecall.attemptId, grade: 'again' });
    run.send({ type: 'confirm', attemptId: otherRecall.attemptId });
    const remedial = run.open();
    if (remedial.kind !== 'step') throw new Error('Expected remediation');
    expect(remedial).toMatchObject({ phase: 'remediation', answerVisible: true });
    expect(run.at - failedAt).toBe(8_000);
    const remedialAt = run.at;
    run.send({ type: 'continue', attemptId: remedial.attemptId });
    const spacer = run.open();
    if (spacer.kind !== 'step') throw new Error('Expected intervening remediation');
    run.send({ type: 'continue', attemptId: spacer.attemptId });
    expect(run.open()).toMatchObject({ phase: 'recall', wordId: remedial.wordId });
    expect(run.at - remedialAt).toBe(8_000);
  });

  it('opens a due review without fresh contacts, including the exact due time', () => {
    const candidate = pool[0]!;
    const blank = newProgress(candidate.senseId);
    const log = makeReviewLog(blank, {
      id: 'prior:0',
      sessionId: 'prior',
      observedAt: now - DAY_MS,
      utcOffsetMinutes: 480,
      evidence: { kind: 'subjective', grade: 'good' },
      sameSessionFailures: 0,
    });
    const progress = applyReview(blank, log);
    expect(progress.card?.dueAt).toBe(now);
    expect(
      createSession({
        id: 'before',
        now: now - 1,
        utcOffsetMinutes: 480,
        seed: 1,
        mode: 'quick',
        minutes: 5,
        candidates: [{ ...candidate, progress }],
      }).items,
    ).toHaveLength(0);
    const run = harness(start([{ ...candidate, progress }]));
    expect(run.open()).toMatchObject({ kind: 'step', phase: 'recall', answerVisible: false });
  });

  it('resume preserves the current attempt and applies soft budget and expiration', () => {
    const run = harness(start(pool.slice(0, 1)));
    const contact = run.open();
    const snapshot = JSON.parse(JSON.stringify(run.snapshot)) as SessionSnapshot;
    expect(sessionView(snapshot, now + 3_600_000)).toEqual(contact);
    expect(
      transition(
        { ...snapshot, current: null, elapsedMs: 899_500 },
        {
          type: 'advance',
          at: now + 600,
          revision: snapshot.revision,
        },
      )?.snapshot.finishReason,
    ).toBe('budget');
    expect(
      transition(snapshot, { type: 'advance', at: now + DAY_MS, revision: snapshot.revision })
        ?.snapshot.status,
    ).toBe('expired');
  });
});
