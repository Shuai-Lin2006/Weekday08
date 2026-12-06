import { DAY_MS, MGE_CONFIG } from '../memory/config';
import { retrievability } from '../memory/schedulerAdapter';
import type { Candidate, Minutes, Mode, SessionItem, SessionSnapshot, StepPhase } from './types';

export function rankCandidates(
  candidates: readonly Candidate[],
  now: number,
  mode: Mode,
  reserved: number,
) {
  const items: SessionItem[] = [];
  const seen = new Set<string>();
  const priorExposure = new Map<string, number>();

  for (const candidate of candidates) {
    const { wordId, senseId, progress, probe } = candidate;
    if (seen.has(senseId)) continue;
    seen.add(senseId);
    if (progress && (progress.introducedAt !== null || progress.card)) {
      priorExposure.set(wordId, Math.max(priorExposure.get(wordId) ?? 0, progress.updatedAt));
    }
    if (progress?.card && progress.card.dueAt > now) continue;
    const overdue = progress?.card ? (now - progress.card.dueAt) / DAY_MS : 0;
    const retention = progress?.card ? retrievability(progress.card, now) : 1;
    const severe =
      overdue >= MGE_CONFIG.starvationOverdueDays ||
      retention < MGE_CONFIG.starvationRetrievability;
    const rescue =
      retention >= MGE_CONFIG.rescueRetrievability[0] &&
      retention <= MGE_CONFIG.rescueRetrievability[1];
    items.push({
      wordId,
      senseId,
      probe,
      priorReviewId: progress?.lastReviewId ?? null,
      depthStage: progress?.depthStage ?? 0,
      band: !progress?.card ? 'new' : severe ? 'reserved' : rescue ? 'rescue' : 'due',
      priority: progress?.card
        ? Math.min(10_000, (10 * overdue) / Math.max(1, progress.card.scheduledDays))
        : -(candidate.newGroup ?? 0) * (MGE_CONFIG.tieBand + 1),
      exposures: progress?.card ? MGE_CONFIG.exposures[mode] : 0,
      needsRemediation: false,
      failures: 0,
      lastStep: null,
      lastSeenAt: null,
      known: progress?.memoryState === 'known_manual',
      status: 'pending',
    });
  }

  const reviews = items.filter((item) => item.band !== 'new');
  const severe = reviews
    .filter((item) => item.band === 'reserved')
    .sort((a, b) => b.priority - a.priority);
  for (const item of severe.slice(reserved)) item.band = 'due';
  const priority = { reserved: 0, rescue: 1, due: 2, new: 3 };
  const newItems = items.filter((item) => item.band === 'new');
  if (mode === 'quick') {
    newItems.sort(
      (a, b) =>
        b.priority - a.priority ||
        (priorExposure.get(a.wordId) ?? -1) - (priorExposure.get(b.wordId) ?? -1),
    );
  }
  reviews.sort((a, b) => priority[a.band] - priority[b.band] || b.priority - a.priority);

  return { reviews, newItems };
}

export function createSession(input: {
  id: string;
  now: number;
  utcOffsetMinutes: number;
  seed: number;
  mode: Mode;
  minutes: Minutes;
  candidates: readonly Candidate[];
  continuous?: boolean;
}): SessionSnapshot {
  const { id, now, mode, minutes, seed, utcOffsetMinutes, candidates, continuous } = input;
  const budget = MGE_CONFIG.budgets[minutes];
  const { reviews, newItems } = rankCandidates(candidates, now, mode, budget.reserved);
  return {
    id,
    mode,
    minutes,
    seed: seed >>> 0,
    utcOffsetMinutes,
    revision: 0,
    policyVersion: MGE_CONFIG.policyVersion,
    startedAt: now,
    updatedAt: now,
    elapsedMs: 0,
    items: continuous
      ? []
      : [...reviews.slice(0, budget.steps), ...newItems.slice(0, budget.newWords)],
    ...(continuous ? { continuous: { stepOffset: 0 } } : {}),
    wordTrail: [],
    totalReviews: 0,
    fastStreak: 0,
    probePending: false,
    current: null,
    status: 'active',
  };
}

// Mulberry32. Derive a draw from the persisted seed and step index.
function draw(seed: number, step: number): number {
  let value = (seed + Math.imul(step + 1, 0x6d2b79f5)) | 0;
  value = Math.imul(value ^ (value >>> 15), value | 1);
  value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
  return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
}

type Choice = { index: number; phase: StepPhase; rank: number; score: number };
type Next = { kind: 'step'; choice: Choice } | { kind: 'wait'; until: number } | { kind: 'done' };

export function pickNext(session: SessionSnapshot, at: number, allowTail = false): Next {
  const { items, wordTrail } = session;
  const pending = items.filter((item) => item.status === 'pending');
  if (!pending.length) return { kind: 'done' };
  const pendingWords = new Set(pending.map((item) => item.wordId));
  const active = new Set(
    pending
      .filter((item) => item.band === 'new' && item.lastStep !== null)
      .map((item) => item.wordId),
  );
  const lastWordTimes = new Map<string, number>();
  for (const item of items) {
    if (item.lastSeenAt !== null) {
      lastWordTimes.set(
        item.wordId,
        Math.max(lastWordTimes.get(item.wordId) ?? 0, item.lastSeenAt),
      );
    }
  }
  const choices: Choice[] = [];
  const overflow: Choice[] = [];
  let earliest = Infinity;

  for (const [index, item] of items.entries()) {
    if (item.status !== 'pending') continue;
    const firstContact =
      item.exposures === 0 && !item.known && item.band === 'new' && item.lastStep === null;
    const exceedsWorkingSet =
      firstContact && !active.has(item.wordId) && active.size >= MGE_CONFIG.maxWorkingSet;
    if (exceedsWorkingSet && !session.continuous) continue;
    const previousWordStep = wordTrail.lastIndexOf(item.wordId);
    const wordGap = new Set(wordTrail.slice(previousWordStep + 1)).size;
    const minWords =
      pendingWords.size <= 2
        ? Math.min(MGE_CONFIG.smallQueueInterveningWords, pendingWords.size - 1)
        : MGE_CONFIG.distinctInterveningWords;

    const spacingBlocked = previousWordStep >= 0 && wordGap < minWords;
    if (spacingBlocked && !allowTail) continue;
    const lastWordAt = lastWordTimes.get(item.wordId);
    if (lastWordAt !== undefined || spacingBlocked) {
      const minDelay = Math.max(
        item.failures > 0 || item.needsRemediation ? MGE_CONFIG.failureGapMs : MGE_CONFIG.minGapMs,
        pendingWords.size === 1 || spacingBlocked ? MGE_CONFIG.singleWordGapMs : 0,
      );
      const readyAt = (lastWordAt ?? session.updatedAt) + minDelay;
      if (readyAt > at) {
        earliest = Math.min(earliest, readyAt);
        continue;
      }
    }

    const contact = !item.known && item.exposures < MGE_CONFIG.exposures[session.mode];
    const phase = item.needsRemediation
      ? 'remediation'
      : contact
        ? 'contact'
        : session.probePending && item.probe
          ? 'objective'
          : 'recall';
    const firstReview = item.lastStep === null && item.band !== 'new';
    const rank = firstReview
      ? item.band === 'reserved'
        ? 0
        : item.band === 'rescue'
          ? 1
          : 2
      : phase === 'remediation' && active.size < MGE_CONFIG.maxWorkingSet
        ? 6
        : firstContact
          ? 5
          : phase === 'contact'
            ? 4
            : 3;
    const score = item.priority + (item.lastStep === null ? 0 : wordGap * 6);
    (exceedsWorkingSet ? overflow : choices).push({ index, phase, rank, score });
  }

  if (choices.length === 0) choices.push(...overflow);
  if (choices.length === 0)
    return Number.isFinite(earliest) ? { kind: 'wait', until: earliest } : { kind: 'done' };
  choices.sort((a, b) => a.rank - b.rank || b.score - a.score);
  const first = choices[0]!;
  const tied = choices.filter(
    ({ rank, score }) => rank === first.rank && first.score - score <= MGE_CONFIG.tieBand,
  );
  return {
    kind: 'step',
    choice:
      tied[
        Math.floor(
          draw(session.seed, (session.continuous?.stepOffset ?? 0) + wordTrail.length) *
            tied.length,
        )
      ]!,
  };
}

export function orderedChoices(optionIds: readonly string[], seed: number, step: number): string[] {
  const result = [...optionIds];
  for (let index = result.length - 1; index > 0; index--) {
    const other = Math.floor(draw(seed ^ 0x81fe4a39, step * result.length + index) * (index + 1));
    [result[index], result[other]] = [result[other]!, result[index]!];
  }
  return result;
}
