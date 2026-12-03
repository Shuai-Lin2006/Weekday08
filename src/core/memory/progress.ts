import { DAY_MS, MGE_CONFIG } from './config';
import { scheduleRecall, type MemoryCard, type RecallGrade } from './schedulerAdapter';

const versions = {
  schedulerModel: MGE_CONFIG.schedulerModel,
  schedulerConfigVersion: MGE_CONFIG.schedulerConfigVersion,
};

export interface LegacyRating {
  rating: 'recalled' | 'forgot';
  ratedAt: number;
}

export interface SenseProgress {
  senseId: string;
  schedulerModel: typeof versions.schedulerModel;
  schedulerConfigVersion: typeof versions.schedulerConfigVersion;
  memoryState: 'new' | 'learning' | 'review' | 'relearning' | 'known_manual';
  depthStage: 0 | 1 | 2 | 3;
  card: MemoryCard | null;
  introducedAt: number | null;
  markedKnownAt: number | null;
  legacy?: LegacyRating;
  updatedAt: number;
  lastReviewId: string | null;
  successes: number;
  crossDaySuccesses: number;
  crossDayStreak: number;
  recentGrades: RecallGrade[];
  objectivePasses: number;
  isLeech: boolean;
}

export type RecallEvidence =
  | { kind: 'subjective'; grade: RecallGrade }
  | { kind: 'objective'; task: 'meaning_choice_check' | 'context_cloze'; correct: boolean };

export interface ReviewLog {
  id: string;
  senseId: string;
  sessionId: string;
  observedAt: number;
  reviewedAt: number;
  ordinal: number;
  utcOffsetMinutes: number;
  clockSkew: boolean;
  grade: RecallGrade;
  evidence: RecallEvidence;
  schedulerModel: SenseProgress['schedulerModel'];
  schedulerConfigVersion: SenseProgress['schedulerConfigVersion'];
  sameSessionFailures: number;
}

export function newProgress(senseId: string): SenseProgress {
  return {
    ...versions,
    senseId,
    memoryState: 'new',
    depthStage: 0,
    card: null,
    introducedAt: null,
    markedKnownAt: null,
    updatedAt: 0,
    lastReviewId: null,
    successes: 0,
    crossDaySuccesses: 0,
    crossDayStreak: 0,
    recentGrades: [],
    objectivePasses: 0,
    isLeech: false,
  };
}

export function markContact(progress: SenseProgress, at: number, known = false): SenseProgress {
  const introducedAt = progress.introducedAt ?? at;
  const markedKnownAt = progress.markedKnownAt ?? (known ? at : null);
  return {
    ...progress,
    memoryState: progress.card ? progress.memoryState : known ? 'known_manual' : 'learning',
    depthStage: progress.depthStage || 1,
    introducedAt,
    markedKnownAt: markedKnownAt === null ? null : Math.max(introducedAt, markedKnownAt),
    updatedAt: Math.max(at, progress.updatedAt),
  };
}

export function gradeEvidence(evidence: RecallEvidence): RecallGrade {
  return evidence.kind === 'subjective' ? evidence.grade : evidence.correct ? 'good' : 'again';
}

export function makeReviewLog(
  progress: SenseProgress,
  input: Pick<
    ReviewLog,
    'id' | 'sessionId' | 'observedAt' | 'utcOffsetMinutes' | 'evidence' | 'sameSessionFailures'
  >,
): ReviewLog {
  const previous = progress.card?.lastReviewAt ?? input.observedAt;
  return {
    ...input,
    ...versions,
    senseId: progress.senseId,
    reviewedAt: Math.max(previous, input.observedAt),
    ordinal: (progress.card?.reps ?? 0) + 1,
    clockSkew: input.observedAt < previous,
    grade: gradeEvidence(input.evidence),
  };
}

export function isCrossDay(previous: number, now: number, utcOffsetMinutes: number): boolean {
  const offset = (utcOffsetMinutes - MGE_CONFIG.dayRolloverHour * 60) * 60_000;
  return (
    now - previous >= MGE_CONFIG.minCrossDayHours * 3_600_000 &&
    Math.floor((now + offset) / DAY_MS) > Math.floor((previous + offset) / DAY_MS)
  );
}

export function applyReview(progress: SenseProgress, event: ReviewLog): SenseProgress {
  if (event.senseId !== progress.senseId || event.reviewedAt < (progress.card?.lastReviewAt ?? 0)) {
    throw new Error('Review does not belong to this sense or follows an invalid time order');
  }
  const success = event.grade !== 'again';
  const crossDay =
    progress.card?.lastReviewAt == null
      ? false
      : isCrossDay(progress.card.lastReviewAt, event.reviewedAt, event.utcOffsetMinutes);
  const card = scheduleRecall(
    progress.senseId,
    progress.card,
    event,
    success && progress.successes === 0,
  );
  const recentGrades = [...progress.recentGrades, event.grade].slice(-MGE_CONFIG.leechWindow);
  const recentFails = recentGrades.filter((grade) => grade === 'again').length;
  const crossDaySuccesses = progress.crossDaySuccesses + Number(crossDay && success);
  const crossDayStreak = success ? progress.crossDayStreak + Number(crossDay) : 0;
  const objectivePasses =
    progress.objectivePasses +
    Number(event.evidence.kind === 'objective' && event.evidence.correct);
  let depthStage: SenseProgress['depthStage'] = progress.depthStage || 1;
  if (!success) depthStage = depthStage === 3 ? 2 : 1;
  else if (event.grade === 'good' && recentFails === 0) {
    if (
      crossDaySuccesses >= MGE_CONFIG.stage2MinCrossDaySuccess &&
      card.stability >= MGE_CONFIG.stage2MinStabilityDays
    )
      depthStage = Math.max(2, depthStage) as 2 | 3;
    if (
      depthStage >= 2 &&
      card.stability >= MGE_CONFIG.stage3MinStabilityDays &&
      objectivePasses > 0
    )
      depthStage = 3;
  }
  const triggeredLeech =
    card.lapses >= MGE_CONFIG.leechLapses ||
    recentFails >= MGE_CONFIG.leechRecentFails ||
    event.sameSessionFailures >= MGE_CONFIG.maxSameSessionFailures;

  return {
    ...progress,
    memoryState: success ? 'review' : progress.successes ? 'relearning' : 'learning',
    depthStage,
    card,
    updatedAt: Math.max(progress.updatedAt, event.reviewedAt),
    lastReviewId: event.id,
    successes: progress.successes + Number(success),
    crossDaySuccesses,
    crossDayStreak,
    recentGrades,
    objectivePasses,
    isLeech:
      crossDayStreak < MGE_CONFIG.leechClearCrossDayStreak &&
      (progress.isLeech || (!success && triggeredLeech)),
  };
}

export function compareReviews(a: ReviewLog, b: ReviewLog) {
  return (
    a.reviewedAt - b.reviewedAt || a.ordinal - b.ordinal || (a.id < b.id ? -1 : Number(a.id > b.id))
  );
}

export function summarizeReviews(history: readonly ReviewLog[]) {
  const subjective = { again: 0, hard: 0, good: 0 };
  const objective = { correct: 0, attempted: 0 };
  const crossDay = { correct: 0, attempted: 0 };
  const latestBySense = new Map<string, number>();
  for (const event of [...history].sort(compareReviews)) {
    if (event.evidence.kind === 'subjective') subjective[event.grade]++;
    else {
      objective.attempted++;
      objective.correct += Number(event.evidence.correct);
    }
    const previous = latestBySense.get(event.senseId);
    if (previous !== undefined && isCrossDay(previous, event.reviewedAt, event.utcOffsetMinutes)) {
      crossDay.attempted++;
      crossDay.correct += Number(event.grade !== 'again');
    }
    latestBySense.set(event.senseId, event.reviewedAt);
  }
  return { subjective, objective, crossDay };
}
