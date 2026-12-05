import { MGE_CONFIG } from '../core/memory/config';
import { applyReview, makeReviewLog, markContact, newProgress } from '../core/memory/progress';
import { createSession, transition } from '../core/session/session';
import type { Candidate, SessionCommand } from '../core/session/types';
import { LearningDb, type BookContext, type StoredSession } from './learningDb';

type StartOptions = Omit<Parameters<typeof createSession>[0], 'candidates'> & {
  candidates: readonly (Omit<Candidate, 'progress'> & { existingProgressOnly?: boolean })[];
  bookContext?: BookContext;
  resumeExisting?: boolean;
  acceptLegacyMode?: boolean;
};

export class SessionConflictError extends Error {
  constructor() {
    super(
      'This sense was reviewed in another session. Start a fresh session to use current progress.',
    );
    this.name = 'SessionConflictError';
  }
}

export class LearningRepository {
  constructor(readonly db: LearningDb) {}

  async start(options: StartOptions): Promise<StoredSession> {
    if (
      !/^[\w.:-]{1,120}$/.test(options.id) ||
      !Number.isSafeInteger(options.now) ||
      options.now < 0 ||
      options.now > 8_639_000_000_000_000 ||
      !Number.isInteger(options.utcOffsetMinutes) ||
      Math.abs(options.utcOffsetMinutes) > 840
    ) {
      throw new Error('Invalid session metadata');
    }
    const { db } = this;
    return db.transaction('rw', db.senseProgress, db.sessionSnapshots, async () => {
      const { bookContext, resumeExisting, acceptLegacyMode, ...sessionOptions } = options;
      if (resumeExisting && bookContext) {
        const eligible = new Set(options.candidates.map(({ senseId }) => senseId));
        const resume = await db.sessionSnapshots
          .orderBy('updatedAt')
          .reverse()
          .filter((saved) => {
            if (
              saved.status !== 'active' ||
              options.now - saved.updatedAt >= MGE_CONFIG.sessionTtlMs
            )
              return false;
            if (saved.bookContext) {
              return (
                saved.mode === options.mode &&
                saved.bookContext.bookId === bookContext.bookId &&
                saved.bookContext.path === bookContext.path
              );
            }
            return (
              saved.items.length > 0 &&
              (acceptLegacyMode || saved.mode === options.mode) &&
              saved.items.every(({ senseId }) => eligible.has(senseId))
            );
          })
          .first();
        if (resume) {
          if (resume.bookContext) return resume;
          const scoped = { ...resume, bookContext };
          await db.sessionSnapshots.put(scoped);
          return scoped;
        }
      }

      const ids = Array.from(
        new Set(
          options.candidates.flatMap((candidate) =>
            candidate.requiresDepthOf
              ? [candidate.senseId, candidate.requiresDepthOf.senseId]
              : [candidate.senseId],
          ),
        ),
      );
      const saved = await db.senseProgress.bulkGet(ids);
      const progress = new Map(ids.map((id, index) => [id, saved[index]]));
      const candidates = options.candidates
        .filter(
          ({ senseId, existingProgressOnly }) =>
            !existingProgressOnly || Boolean(progress.get(senseId)?.card),
        )
        .filter(
          ({ senseId, requiresDepthOf }) =>
            !requiresDepthOf ||
            !!progress.get(senseId)?.card ||
            (progress.get(requiresDepthOf.senseId)?.depthStage ?? 0) >= requiresDepthOf.stage,
        )
        .map((candidate) => ({ ...candidate, progress: progress.get(candidate.senseId) }));
      const snapshot: StoredSession = {
        ...createSession({ ...sessionOptions, candidates }),
        bookContext,
      };
      await db.sessionSnapshots.add(snapshot);
      return snapshot;
    });
  }

  load(id: string) {
    return this.db.sessionSnapshots.get(id);
  }

  async recentActive() {
    return this.db.sessionSnapshots
      .orderBy('updatedAt')
      .reverse()
      .filter(({ status }) => status === 'active')
      .first();
  }

  async dispatch(id: string, command: SessionCommand): Promise<StoredSession> {
    const { db } = this;
    return db.transaction('rw', db.sessionSnapshots, db.senseProgress, db.reviewLogs, async () => {
      const current = await db.sessionSnapshots.get(id);
      if (!current) throw new Error('Unknown session');
      const result = transition(current, command);
      if (!result) return current;

      const { effect } = result;
      const snapshot: StoredSession = { ...result.snapshot, bookContext: current.bookContext };
      if (effect) {
        const previous =
          (await db.senseProgress.get(effect.senseId)) ?? newProgress(effect.senseId);
        if (effect.type === 'contact') {
          await db.senseProgress.put(markContact(previous, effect.at, effect.known));
        } else {
          if (previous.lastReviewId !== effect.priorReviewId) throw new SessionConflictError();
          const log = makeReviewLog(previous, {
            id: effect.id,
            sessionId: current.id,
            evidence: effect.evidence,
            observedAt: effect.observedAt,
            utcOffsetMinutes: current.utcOffsetMinutes,
            sameSessionFailures: effect.failures,
          });
          const progress = applyReview(previous, log);
          await db.reviewLogs.add(log);
          await db.senseProgress.put(progress);
          const item = snapshot.items[current.current!.itemIndex]!;
          item.depthStage = progress.depthStage;
        }
      }
      await db.sessionSnapshots.put(snapshot);
      return snapshot;
    });
  }
}
