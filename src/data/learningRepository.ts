import { MGE_CONFIG } from '../core/memory/config';
import { applyReview, makeReviewLog, markContact, newProgress } from '../core/memory/progress';
import { pickNext, rankCandidates } from '../core/session/queue';
import { createSession, transition } from '../core/session/session';
import type { Candidate, SessionCommand } from '../core/session/types';
import { LearningDb, type BookContext, type StoredSession } from './learningDb';

type CandidateSource = readonly (Omit<Candidate, 'progress'> & {
  existingProgressOnly?: boolean;
})[];

type StartOptions = Omit<Parameters<typeof createSession>[0], 'candidates'> & {
  candidates: CandidateSource;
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
              (!options.continuous && options.now - saved.updatedAt >= MGE_CONFIG.sessionTtlMs)
            )
              return false;
            if (saved.bookContext) {
              return (
                saved.mode === options.mode &&
                saved.bookContext.bookId === bookContext.bookId &&
                saved.bookContext.path === bookContext.path &&
                saved.items.every(({ senseId }) => eligible.has(senseId))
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
          if (resume.bookContext && (!options.continuous || resume.continuous)) return resume;
          const scoped = {
            ...(options.continuous ? continuousSnapshot(resume) : resume),
            bookContext,
          };
          await db.sessionSnapshots.put(scoped);
          return scoped;
        }
      }

      if (options.continuous) {
        const snapshot = { ...createSession({ ...sessionOptions, candidates: [] }), bookContext };
        await db.sessionSnapshots.add(snapshot);
        return snapshot;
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

  async enableContinuous(id: string) {
    const { db } = this;
    return db.transaction('rw', db.sessionSnapshots, async () => {
      const current = await db.sessionSnapshots.get(id);
      if (!current || current.continuous) return current;
      const next = continuousSnapshot(current);
      await db.sessionSnapshots.put(next);
      return next;
    });
  }

  private async prepareContinuous(snapshot: StoredSession, at: number, source: CandidateSource) {
    const policy = snapshot.continuous!;
    const items = snapshot.items.filter(({ status }) => status === 'pending');
    const compact = Math.max(0, snapshot.wordTrail.length - 24);
    const staged: StoredSession = {
      ...snapshot,
      items,
      wordTrail: snapshot.wordTrail.slice(compact),
      continuous: { ...policy, stepOffset: policy.stepOffset + compact },
    };
    const pool = policy.pool;
    const strict = pickNext(staged, at);
    const unstartedNew = items.filter(
      (item) => item.band === 'new' && item.lastStep === null,
    ).length;
    const pendingReviews = items.filter(
      (item) => item.band !== 'new' && item.lastStep === null,
    ).length;
    const { maxWorkingSet, budgets } = MGE_CONFIG;
    if (
      pool &&
      !(pool.moreNew && (unstartedNew === 0 || strict.kind !== 'step')) &&
      !(pool.moreReviews && (pendingReviews === 0 || strict.kind !== 'step')) &&
      !(pool.nextDueAt !== null && pool.nextDueAt <= at)
    )
      return staged;

    const progress = new Map(
      (await this.db.senseProgress.toArray()).map((row) => [row.senseId, row]),
    );
    const admitted = new Set(items.map(({ senseId }) => senseId));
    let nextDueAt = Infinity;
    const available: Candidate[] = [];
    for (const candidate of source) {
      if (admitted.has(candidate.senseId)) continue;
      const saved = progress.get(candidate.senseId);
      const requirement = candidate.requiresDepthOf;
      if (
        !saved?.card &&
        (candidate.existingProgressOnly ||
          (requirement && (progress.get(requirement.senseId)?.depthStage ?? 0) < requirement.stage))
      )
        continue;
      if (saved?.card && saved.card.dueAt > at) {
        nextDueAt = Math.min(nextDueAt, saved.card.dueAt);
      } else {
        available.push({ ...candidate, progress: saved });
      }
    }
    const { reviews, newItems } = rankCandidates(
      available,
      at,
      snapshot.mode,
      budgets[snapshot.minutes].reserved,
    );
    const reviewRoom = Math.max(strict.kind !== 'step' ? 1 : 0, maxWorkingSet - pendingReviews);
    const newRoom = Math.max(strict.kind !== 'step' ? 1 : 0, maxWorkingSet - unstartedNew);
    return {
      ...staged,
      items: [...items, ...reviews.slice(0, reviewRoom), ...newItems.slice(0, newRoom)],
      continuous: {
        ...staged.continuous!,
        pool: {
          moreNew: newItems.length > newRoom,
          moreReviews: reviews.length > reviewRoom,
          nextDueAt: Number.isFinite(nextDueAt) ? nextDueAt : null,
        },
      },
    };
  }

  async recentActive() {
    return this.db.sessionSnapshots
      .orderBy('updatedAt')
      .reverse()
      .filter(({ status }) => status === 'active')
      .first();
  }

  async dispatch(
    id: string,
    command: SessionCommand,
    advanceNext = false,
    source?: CandidateSource,
  ): Promise<StoredSession> {
    const { db } = this;
    return db.transaction('rw', db.sessionSnapshots, db.senseProgress, db.reviewLogs, async () => {
      const current = await db.sessionSnapshots.get(id);
      if (!current) throw new Error('Unknown session');
      if (current.continuous && !source) throw new Error('Missing continuous wordbook');
      const validAdvance =
        current.continuous &&
        source &&
        command.type === 'advance' &&
        current.status === 'active' &&
        !current.current &&
        current.revision === command.revision &&
        Number.isSafeInteger(command.at) &&
        command.at >= 0;
      const prepared = validAdvance
        ? await this.prepareContinuous(current, Math.max(command.at, current.updatedAt), source)
        : current;
      const result = transition(prepared, command);
      if (!result && prepared !== current) {
        await db.sessionSnapshots.put(prepared);
        return prepared;
      }
      if (!result) return current;

      const { effect } = result;
      let snapshot: StoredSession = { ...result.snapshot, bookContext: current.bookContext };
      if (effect) {
        const previous =
          (await db.senseProgress.get(effect.senseId)) ?? newProgress(effect.senseId);
        if (effect.type === 'contact') {
          await db.senseProgress.put(markContact(previous, effect.at, effect.known));
        } else {
          if (previous.lastReviewId !== effect.priorReviewId) {
            if (!current.continuous) throw new SessionConflictError();
            // Retire only the obsolete attempt. Refill from the winning card in this transaction.
            snapshot = {
              ...current,
              revision: snapshot.revision,
              updatedAt: snapshot.updatedAt,
              elapsedMs: snapshot.elapsedMs,
              wordTrail: snapshot.wordTrail,
              current: null,
              items: current.items.filter((item) => item.senseId !== effect.senseId),
              continuous: { ...current.continuous, pool: undefined },
              skippedStaleReview: effect.id,
            };
          } else {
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
            const pool = snapshot.continuous?.pool;
            if (pool && progress.card && item.status !== 'pending') {
              snapshot.continuous = {
                ...snapshot.continuous!,
                pool: {
                  ...pool,
                  nextDueAt: Math.min(pool.nextDueAt ?? Infinity, progress.card.dueAt),
                },
              };
            }
          }
        }
      }
      // Open the next due step in the same transaction when spacing already permits it.
      let saved = snapshot;
      if (
        (advanceNext || snapshot.continuous) &&
        command.type !== 'advance' &&
        !snapshot.current &&
        snapshot.status === 'active'
      ) {
        saved =
          snapshot.continuous && source
            ? await this.prepareContinuous(snapshot, snapshot.updatedAt, source)
            : snapshot;
        const next = transition(saved, {
          type: 'advance',
          revision: saved.revision,
          at: saved.updatedAt,
        });
        if (next) saved = { ...saved, ...next.snapshot };
      }
      await db.sessionSnapshots.put(saved);
      return saved;
    });
  }
}

function continuousSnapshot(snapshot: StoredSession): StoredSession {
  if (snapshot.continuous) return snapshot;
  return {
    ...snapshot,
    revision: snapshot.revision + 1,
    continuous: { stepOffset: 0 },
    status: 'active',
    finishReason: undefined,
    items: snapshot.items.map((item) =>
      item.status === 'deferred' && item.failures < MGE_CONFIG.maxSameSessionFailures
        ? { ...item, status: 'pending' }
        : item,
    ),
  };
}
