import type { RecallEvidence, SenseProgress } from '../memory/progress';
import type { RecallGrade } from '../memory/schedulerAdapter';
import type { MGE_CONFIG } from '../memory/config';

export type Mode = 'quick' | 'deep';
export type Minutes = keyof typeof MGE_CONFIG.budgets;
export type Probe = { optionIds: readonly [string, string, string]; correctId: string };
export interface Candidate {
  wordId: string;
  senseId: string;
  progress?: SenseProgress;
  probe?: Probe;
  newGroup?: number;
  requiresDepthOf?: { senseId: string; stage: 2 | 3 };
}

export interface SessionItem {
  wordId: string;
  senseId: string;
  probe?: Probe;
  priorReviewId: string | null;
  depthStage: SenseProgress['depthStage'];
  band: 'reserved' | 'rescue' | 'due' | 'new';
  priority: number;
  exposures: number;
  needsRemediation: boolean;
  failures: number;
  lastStep: number | null;
  lastSeenAt: number | null;
  known: boolean;
  status: 'pending' | 'passed' | 'deferred';
}

export type StepPhase = 'contact' | 'remediation' | 'recall' | 'objective' | 'verify' | 'peeked';
export interface SessionStep {
  attemptId: string;
  phase: StepPhase;
  itemIndex: number;
  shownAt: number;
  choiceIds?: string[];
  evidence?: RecallEvidence;
  responseMs?: number;
  respondedAt?: number;
}

export interface SessionSnapshot {
  id: string;
  revision: number;
  policyVersion: typeof MGE_CONFIG.policyVersion;
  mode: Mode;
  minutes: Minutes;
  startedAt: number;
  updatedAt: number;
  elapsedMs: number;
  utcOffsetMinutes: number;
  seed: number;
  items: SessionItem[];
  wordTrail: string[];
  continuous?: {
    stepOffset: number;
    pool?: { moreNew: boolean; moreReviews: boolean; nextDueAt: number | null };
  };
  totalReviews: number;
  fastStreak: number;
  probePending: boolean;
  current: SessionStep | null;
  skippedStaleReview?: string;
  status: 'active' | 'completed' | 'expired';
  finishReason?: 'budget' | 'all-items' | 'user' | 'expired';
}

type StepAction =
  | { type: 'continue' | 'known' | 'peek' | 'revealRecall' | 'confirm'; attemptId: string }
  | { type: 'assess' | 'revise'; attemptId: string; grade: RecallGrade }
  | { type: 'choose'; attemptId: string; optionId: string };

export type SessionAction = StepAction | { type: 'advance' | 'end' };
export type SessionCommand = SessionAction & { revision: number; at: number };

export type Effect =
  | { type: 'contact'; senseId: string; at: number; known: boolean }
  | {
      type: 'review';
      id: string;
      senseId: string;
      priorReviewId: string | null;
      observedAt: number;
      evidence: RecallEvidence;
      failures: number;
    };

export type Transition = { snapshot: SessionSnapshot; effect?: Effect };
