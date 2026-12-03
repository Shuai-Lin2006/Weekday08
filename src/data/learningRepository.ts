import { applyReview, makeReviewLog, markContact, newProgress } from '../core/memory/progress';
import { createSession, transition } from '../core/session/session';
import type { Candidate, SessionCommand, SessionSnapshot } from '../core/session/types';
import { LearningDb } from './learningDb';

type StartOptions = Omit<Parameters<typeof createSession>[0], 'candidates'> & {
  candidates: readonly Omit<Candidate, 'progress'>[];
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

  async start(options: StartOptions): Promise<SessionSnapshot> {
    const { db } = this;
    return db.transaction('rw', db.senseProgress, db.sessionSnapshots, async () => {
      const saved = await db.senseProgress.bulkGet(
        options.candidates.map(({ senseId }) => senseId),
      );
      const candidates = options.candidates.map((candidate, index) => ({
        ...candidate,
        progress: saved[index],
      }));
      const snapshot = createSession({ ...options, candidates });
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

  async dispatch(id: string, command: SessionCommand): Promise<SessionSnapshot> {
    const { db } = this;
    return db.transaction('rw', db.sessionSnapshots, db.senseProgress, db.reviewLogs, async () => {
      const current = await db.sessionSnapshots.get(id);
      if (!current) throw new Error('Unknown session');
      const result = transition(current, command);
      if (!result) return current;

      const { snapshot, effect } = result;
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
