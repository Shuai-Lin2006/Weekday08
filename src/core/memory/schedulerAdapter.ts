import { dateChrono, defineScheduler, Rating } from 'ts-fsrs';
import {
  schedulerDesiredRetentionMiddleware,
  schedulerFuzzingMiddleware,
  schedulerLearningStepsMiddleware,
  schedulerMaximumIntervalMiddleware,
  schedulerMonotonicIntervalMiddleware,
  schedulerScheduledDaysMiddleware,
  schedulerStatsMiddleware,
} from 'ts-fsrs/middlewares';
import { FSRS6_DEFAULT_WEIGHTS, FSRS6Model } from 'ts-fsrs/models/fsrs-6';
import { Reschedule } from 'ts-fsrs/reschedule';
import { DAY_MS, MGE_CONFIG } from './config';

type FsrsCard = ReturnType<typeof scheduler.newCard>;

export type MemoryCard = Omit<FsrsCard, 'dueAt' | 'lastReviewAt'> & {
  dueAt: number;
  lastReviewAt: number | null;
};

export const grades = { again: Rating.Again, hard: Rating.Hard, good: Rating.Good } as const;
export type RecallGrade = keyof typeof grades;

const scheduler = defineScheduler({ model: FSRS6Model, chrono: dateChrono })
  .use(
    schedulerDesiredRetentionMiddleware,
    schedulerFuzzingMiddleware,
    schedulerStatsMiddleware,
    schedulerScheduledDaysMiddleware,
    schedulerLearningStepsMiddleware,
    schedulerMaximumIntervalMiddleware,
    schedulerMonotonicIntervalMiddleware,
  )
  .create({
    config: {
      weights: [...FSRS6_DEFAULT_WEIGHTS],
      fractionalDays: false,
      enableShortTerm: false,
      numRelearningSteps: 0,
      desiredRetention: MGE_CONFIG.desiredRetention,
      learningSteps: [],
      relearningSteps: [],
      allowModelOverride: false,
      enableFuzz: false,
      maximumInterval: MGE_CONFIG.maximumIntervalDays,
    },
  });
const rescheduler = new Reschedule(scheduler);

function encode(card: FsrsCard): MemoryCard {
  return {
    ...card,
    dueAt: card.dueAt.getTime(),
    lastReviewAt: card.lastReviewAt?.getTime() ?? null,
  };
}

function decode(card: MemoryCard): FsrsCard {
  return {
    ...card,
    dueAt: new Date(card.dueAt),
    lastReviewAt: card.lastReviewAt === null ? null : new Date(card.lastReviewAt),
  };
}

function capFirstSuccess(card: FsrsCard) {
  const days = Math.min(card.scheduledDays, MGE_CONFIG.firstSuccessMaxDays);
  return {
    ...card,
    scheduledDays: days,
    dueAt: new Date(card.lastReviewAt!.getTime() + days * DAY_MS),
  };
}

type SchedulingEvent = { reviewedAt: number; grade: RecallGrade };

export function scheduleRecall(
  senseId: string,
  card: MemoryCard | null,
  event: SchedulingEvent,
  firstSuccess: boolean,
): MemoryCard {
  const now = new Date(event.reviewedAt);
  const input = card ? decode(card) : scheduler.newCard({ now, cardId: senseId });
  const next = scheduler.review({ card: input, grade: grades[event.grade], now }).card;
  return encode(firstSuccess ? capFirstSuccess(next) : next);
}

export function replayHistory(
  senseId: string,
  events: readonly SchedulingEvent[],
): MemoryCard | null {
  if (!events.length) return null;
  const initialCard = scheduler.newCard({ now: new Date(events[0]!.reviewedAt), cardId: senseId });
  const history = events.map(({ reviewedAt, grade }) => ({
    reviewTime: new Date(reviewedAt),
    rating: grades[grade],
  }));
  const firstSuccess = events.findIndex(({ grade }) => grade !== 'again');
  const split = firstSuccess < 0 ? history.length : firstSuccess + 1;
  const initial = rescheduler.reschedule(
    { initialCard, history: history.slice(0, split) },
    { sortHistory: false },
  ).card;
  if (firstSuccess < 0) return encode(initial);
  const capped = capFirstSuccess(initial);
  if (split === history.length) return encode(capped);
  return encode(
    rescheduler.reschedule(
      { initialCard: capped, history: history.slice(split) },
      { sortHistory: false },
    ).card,
  );
}

export function retrievability(card: MemoryCard, now: number): number {
  if (card.lastReviewAt === null) return 1;
  return scheduler.model.forgettingCurve(card, Math.max(0, now - card.lastReviewAt) / DAY_MS);
}
