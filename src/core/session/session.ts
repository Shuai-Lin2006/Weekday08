import { MGE_CONFIG } from '../memory/config';
import { gradeEvidence, type RecallEvidence } from '../memory/progress';
import { orderedChoices, pickNext } from './queue';
import type { Effect, SessionCommand, SessionSnapshot, SessionStep, Transition } from './types';

export { createSession } from './queue';

function finish(
  snapshot: SessionSnapshot,
  reason: NonNullable<SessionSnapshot['finishReason']>,
): Transition {
  return {
    snapshot: {
      ...snapshot,
      current: null,
      status: reason === 'expired' ? 'expired' : 'completed',
      finishReason: reason,
      items: snapshot.items.map((item) =>
        item.status === 'pending' ? { ...item, status: 'deferred' } : item,
      ),
    },
  };
}

function completeStep(
  snapshot: SessionSnapshot,
  step: SessionStep,
  at: number,
  known = false,
): Transition {
  const items = [...snapshot.items];
  const item = { ...items[step.itemIndex]! };
  items[step.itemIndex] = item;
  item.lastStep = stepNumber(snapshot);
  item.lastSeenAt = at;
  let effect: Effect | undefined;

  if (step.phase === 'contact' || step.phase === 'remediation') {
    item.known ||= known;
    if (step.phase === 'contact' && !known) item.exposures++;
    item.depthStage ||= 1;
    item.needsRemediation = false;
    effect = { type: 'contact', senseId: item.senseId, at, known };
  } else if (step.evidence) {
    const grade = gradeEvidence(step.evidence);
    if (grade === 'again') {
      item.failures++;
      item.status = item.failures >= MGE_CONFIG.maxSameSessionFailures ? 'deferred' : 'pending';
      item.needsRemediation = item.status === 'pending';
    } else {
      item.status = 'passed';
    }
    effect = {
      type: 'review',
      id: step.attemptId,
      senseId: item.senseId,
      priorReviewId: item.priorReviewId,
      observedAt: step.respondedAt!,
      evidence: step.evidence,
      failures: item.failures,
    };
    item.priorReviewId = step.attemptId;

    snapshot.totalReviews++;
    if (step.evidence.kind === 'objective') {
      snapshot.probePending = false;
      snapshot.fastStreak = 0;
    } else {
      const fast =
        grade === 'good' &&
        step.responseMs !== undefined &&
        step.respondedAt! >= step.shownAt &&
        step.responseMs < MGE_CONFIG.fastResponseMs;
      snapshot.fastStreak = fast ? snapshot.fastStreak + 1 : 0;
      snapshot.probePending ||=
        snapshot.fastStreak >= MGE_CONFIG.fastStreakToProbe ||
        snapshot.totalReviews % MGE_CONFIG.probeEveryNReviews === 0;
    }
  }

  return {
    snapshot: {
      ...snapshot,
      items,
      current: null,
      wordTrail: [...snapshot.wordTrail, item.wordId],
    },
    effect,
  };
}

function stepNumber(snapshot: SessionSnapshot) {
  return (snapshot.continuous?.stepOffset ?? 0) + snapshot.wordTrail.length;
}

function answer(step: SessionStep, evidence: RecallEvidence, at: number): SessionStep {
  return {
    ...step,
    phase: 'verify',
    evidence,
    responseMs: Math.max(0, at - step.shownAt),
    respondedAt: at,
  };
}

function activeElapsed(snapshot: SessionSnapshot, at: number) {
  return snapshot.elapsedMs + Math.min(at - snapshot.updatedAt, MGE_CONFIG.maxActiveGapMs);
}

function overBudget(snapshot: SessionSnapshot, at: number) {
  const budget = MGE_CONFIG.budgets[snapshot.minutes];
  return (
    snapshot.wordTrail.length >= budget.steps ||
    activeElapsed(snapshot, at) >= snapshot.minutes * 60_000
  );
}

export function transition(session: SessionSnapshot, command: SessionCommand): Transition | null {
  if (
    !Number.isSafeInteger(command.at) ||
    command.at < 0 ||
    session.status !== 'active' ||
    command.revision !== session.revision
  )
    return null;
  const at = Math.max(command.at, session.updatedAt);
  const snapshot = {
    ...session,
    revision: session.revision + 1,
    updatedAt: at,
    elapsedMs: activeElapsed(session, at),
  };
  if (!session.continuous && at - session.updatedAt >= MGE_CONFIG.sessionTtlMs)
    return finish(snapshot, 'expired');
  if (command.type === 'end') return finish(snapshot, 'user');
  const step = snapshot.current;

  if (command.type === 'advance') {
    if (step) return null;
    if (!snapshot.continuous && overBudget(snapshot, at)) return finish(snapshot, 'budget');
    const strict = pickNext(session, at);
    const next =
      strict.kind !== 'step' && snapshot.continuous ? pickNext(session, at, true) : strict;
    if (next.kind === 'wait') return null;
    if (next.kind === 'done') {
      const pool = snapshot.continuous?.pool;
      if (
        snapshot.continuous &&
        (!pool || pool.moreNew || pool.moreReviews || pool.nextDueAt !== null)
      )
        return null;
      return finish(snapshot, 'all-items');
    }
    const { index, phase } = next.choice;
    const item = snapshot.items[index]!;
    return {
      snapshot: {
        ...snapshot,
        current: {
          attemptId: `${snapshot.id}:${stepNumber(snapshot)}`,
          itemIndex: index,
          phase,
          shownAt: at,
          choiceIds:
            phase === 'objective'
              ? orderedChoices(item.probe!.optionIds, snapshot.seed, stepNumber(snapshot))
              : undefined,
        },
      },
    };
  }

  if (!step || !('attemptId' in command) || step.attemptId !== command.attemptId) return null;
  if (command.type === 'continue' && ['contact', 'remediation', 'peeked'].includes(step.phase)) {
    return completeStep(snapshot, step, at);
  }
  if (command.type === 'known' && step.phase === 'contact')
    return completeStep(snapshot, step, at, true);
  if (command.type === 'peek' && (step.phase === 'recall' || step.phase === 'objective')) {
    return { snapshot: { ...snapshot, current: { ...step, phase: 'peeked' } } };
  }
  if (command.type === 'revealRecall' && step.phase === 'recall') {
    return {
      snapshot: {
        ...snapshot,
        current: {
          ...step,
          phase: 'verify',
          responseMs: Math.max(0, at - step.shownAt),
          respondedAt: at,
        },
      },
    };
  }
  if (
    command.type === 'choose' &&
    step.phase === 'objective' &&
    step.choiceIds?.includes(command.optionId)
  ) {
    const correct = command.optionId === snapshot.items[step.itemIndex]!.probe!.correctId;
    return {
      snapshot: {
        ...snapshot,
        current: answer(
          step,
          { kind: 'objective', correct, task: 'meaning_choice_check' },
          command.at,
        ),
      },
    };
  }
  if (
    (command.type === 'assess' || command.type === 'revise') &&
    (session.mode === 'deep' || command.grade !== 'hard')
  ) {
    const evidence = { kind: 'subjective', grade: command.grade } as const;
    if (command.type === 'assess' && step.phase === 'recall') {
      return { snapshot: { ...snapshot, current: answer(step, evidence, command.at) } };
    }
    if (
      command.type === 'revise' &&
      step.phase === 'verify' &&
      (step.evidence?.kind === 'subjective' || (!step.evidence && step.respondedAt !== undefined))
    ) {
      return { snapshot: { ...snapshot, current: { ...step, evidence } } };
    }
  }
  if (command.type === 'confirm' && step.phase === 'verify' && step.evidence) {
    // Record the time of the unhinted response, independent of a later confirmation or clock change.
    return completeStep(snapshot, step, at);
  }
  return null;
}

export function sessionView(session: SessionSnapshot, now: number) {
  const at = Math.max(now, session.updatedAt);
  const { current } = session;
  if (session.status !== 'active')
    return { kind: 'finished', reason: session.finishReason } as const;
  if (!session.continuous && at - session.updatedAt >= MGE_CONFIG.sessionTtlMs)
    return { kind: 'ready' } as const;
  if (!current) {
    if (session.continuous) {
      const pool = session.continuous.pool;
      const strict = pickNext(session, at);
      if (!pool || strict.kind === 'step' || pool.moreNew || pool.moreReviews)
        return { kind: 'ready' } as const;
      const tail = pickNext(session, at, true);
      if (tail.kind === 'step') return { kind: 'ready' } as const;
      const until = Math.min(
        strict.kind === 'wait' ? strict.until : Infinity,
        tail.kind === 'wait' ? tail.until : Infinity,
        pool.nextDueAt ?? Infinity,
      );
      return Number.isFinite(until)
        ? ({ kind: 'idle', until } as const)
        : ({ kind: 'ready' } as const);
    }
    if (overBudget(session, at)) return { kind: 'ready' } as const;
    const next = pickNext(session, at);
    return next.kind === 'wait'
      ? ({
          kind: 'wait',
          until: next.until,
        } as const)
      : ({ kind: 'ready' } as const);
  }
  const item = session.items[current.itemIndex]!;
  return {
    kind: 'step',
    attemptId: current.attemptId,
    senseId: item.senseId,
    wordId: item.wordId,
    depthStage: item.depthStage,
    phase: current.phase,
    answerVisible: current.phase !== 'recall' && current.phase !== 'objective',
    choiceIds: current.phase === 'objective' ? current.choiceIds : undefined,
    evidence: current.evidence,
    exposureNumber: item.exposures + 1,
  } as const;
}
