import { describe, expect, it } from 'vitest';
import { DAY_MS } from '../src/core/memory/config';
import {
  applyReview,
  isCrossDay,
  makeReviewLog,
  markContact,
  newProgress,
  summarizeReviews,
  type RecallEvidence,
} from '../src/core/memory/progress';
import { grades, replayHistory, scheduleRecall } from '../src/core/memory/schedulerAdapter';

const start = Date.UTC(2026, 11, 3, 4);
const subjective = (grade: 'again' | 'hard' | 'good'): RecallEvidence => ({
  kind: 'subjective',
  grade,
});
const objective = (correct: boolean): RecallEvidence => ({
  kind: 'objective',
  correct,
  task: 'meaning_choice_check',
});

function run(
  evidence: RecallEvidence[],
  times = evidence.map((_, index) => start + index * 7 * DAY_MS),
) {
  let progress = markContact(newProgress('w_pledge.s1'), start);
  const logs = evidence.map((input, index) => {
    const log = makeReviewLog(progress, {
      id: String(index),
      sessionId: 'session',
      observedAt: times[index]!,
      utcOffsetMinutes: 480,
      evidence: input,
      sameSessionFailures: 0,
    });
    progress = applyReview(progress, log);
    return log;
  });
  return { progress, logs };
}

describe('FSRS-6 and sense progress', () => {
  it('records initial and repeat contact without a card or recall credit', () => {
    const first = markContact(newProgress('w_pledge.s1'), start);
    const second = markContact(first, start + 20_000);
    expect(second).toMatchObject({ card: null, introducedAt: start, depthStage: 1, successes: 0 });
  });

  it('maps Again / Hard / Good exactly and caps first successful graduation', () => {
    expect(grades).toEqual({ again: 1, hard: 2, good: 3 });
    const again = run([subjective('again')]).progress;
    const hard = run([subjective('hard')]).progress;
    const good = run([subjective('good')]).progress;
    expect(again.memoryState).toBe('learning');
    expect(again.card!.stability).toBeLessThan(hard.card!.stability);
    expect(hard.card!.stability).toBeLessThan(good.card!.stability);
    expect(good.card!.dueAt).toBe(start + DAY_MS);
    expect(good).toMatchObject({
      schedulerModel: 'FSRS-6',
      schedulerConfigVersion: 'mge-fsrs6-v1',
      depthStage: 1,
    });
  });

  it.each(['hard', 'good'] as const)(
    'caps only the first %s after misses and preserves every other FSRS field',
    (grade) => {
      const times = [
        start,
        start + 15_000,
        start + 5 * DAY_MS,
        start + 12 * DAY_MS,
        start + 200 * DAY_MS,
        start + 400 * DAY_MS,
      ];
      const evidence = [
        subjective('again'),
        subjective('again'),
        subjective(grade),
        subjective('good'),
        subjective('again'),
        objective(true),
      ];
      const { progress, logs } = run(evidence, times);
      let previous = null;
      let expected = null;
      for (const [index, log] of logs.entries()) {
        const raw = scheduleRecall(progress.senseId, previous, log, false);
        const actual = replayHistory(progress.senseId, logs.slice(0, index + 1));
        const live = run(evidence.slice(0, index + 1), times.slice(0, index + 1)).progress.card;
        if (index === 2) {
          expect(raw.scheduledDays).toBeGreaterThan(1);
          expected = { ...raw, scheduledDays: 1, dueAt: log.reviewedAt + DAY_MS };
        } else {
          expected = raw;
        }
        expect(live).toEqual(expected);
        expect(actual).toEqual(expected);
        previous = expected;
      }
      expect(expected!.scheduledDays).toBeGreaterThan(1);
    },
  );

  it('requires elapsed hours and the 04:00 study-day boundary', () => {
    expect(isCrossDay(Date.UTC(2026, 11, 3, 15, 55), Date.UTC(2026, 11, 3, 16, 5), 480)).toBe(
      false,
    );
    const localFour = Date.UTC(2026, 11, 3, 20);
    expect(isCrossDay(localFour - 16 * 3_600_000, localFour - 1, 480)).toBe(false);
    expect(isCrossDay(localFour - 16 * 3_600_000, localFour, 480)).toBe(true);
  });

  it('clamps a backwards clock and bounds extreme forward scheduling', () => {
    const { progress, logs } = run(
      [subjective('good'), subjective('again'), subjective('good')],
      [start, start - 5_000, start + 4000 * DAY_MS],
    );
    expect(logs[1]).toMatchObject({ clockSkew: true, reviewedAt: start });
    expect(progress.card!.scheduledDays).toBeLessThanOrEqual(3650);
    expect(progress.card!.scheduledDays).toBeGreaterThan(0);
  });

  it('gates advanced depth on cross-day wins and objective evidence, then regresses on failure', () => {
    const wins = Array.from({ length: 6 }, () => subjective('good'));
    expect(run(wins).progress.depthStage).toBe(2);
    expect(run([...wins, objective(true)]).progress.depthStage).toBe(3);
    expect(run([...wins, objective(true), objective(false)]).progress).toMatchObject({
      memoryState: 'relearning',
      depthStage: 2,
      objectivePasses: 1,
    });
  });

  it('marks a difficult sense after repeated misses and clears it after cross-day recovery', () => {
    const misses = [subjective('again'), subjective('again'), subjective('again')];
    expect(run(misses).progress.isLeech).toBe(true);
    expect(run([...misses, subjective('good'), subjective('hard')]).progress.isLeech).toBe(false);
  });

  it('TC-16 replays successful graduation, equal timestamps and later reviews through the library', () => {
    const { progress, logs } = run(
      [subjective('again'), subjective('good'), objective(true)],
      [start, start, start + 7 * DAY_MS],
    );
    expect(replayHistory(progress.senseId, logs)).toEqual(progress.card);
  });

  it('TC-17 separates evidence sources from longitudinal counts', () => {
    const { logs } = run([subjective('hard'), objective(false), objective(true)]);
    expect(summarizeReviews(logs)).toEqual({
      subjective: { again: 0, hard: 1, good: 0 },
      objective: { correct: 1, attempted: 2 },
      crossDay: { correct: 1, attempted: 2 },
    });
  });
});
