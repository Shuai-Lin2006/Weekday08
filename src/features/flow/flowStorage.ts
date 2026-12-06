export const FLOW_STORAGE_KEY = 'vocablab.flow.v1';

export interface FlowBookmark {
  wordId: string;
  senseId: string;
  bookId: string;
  savedAt: number;
}

export interface FlowState {
  version: 1;
  cursors: Record<string, number>;
  bookmarks: Record<string, FlowBookmark>;
}

export function emptyFlowState(): FlowState {
  return {
    version: 1,
    cursors: {},
    bookmarks: {},
  };
}

function defaultStorage(): Storage | null {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return null;
    return window.localStorage;
  } catch {
    return null;
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function sanitizeCursors(raw: unknown): Record<string, number> {
  if (!isRecord(raw)) return {};
  const cursors: Record<string, number> = {};
  for (const [bookId, value] of Object.entries(raw)) {
    if (typeof value === 'number' && Number.isFinite(value) && value >= 0) {
      cursors[bookId] = Math.floor(value);
    }
  }
  return cursors;
}

function sanitizeBookmarks(raw: unknown): Record<string, FlowBookmark> {
  if (!isRecord(raw)) return {};
  const bookmarks: Record<string, FlowBookmark> = {};
  for (const [key, value] of Object.entries(raw)) {
    if (!isRecord(value)) continue;
    const { wordId, senseId, bookId, savedAt } = value;
    if (
      typeof wordId === 'string' &&
      wordId.length > 0 &&
      typeof senseId === 'string' &&
      senseId.length > 0 &&
      typeof bookId === 'string' &&
      bookId.length > 0 &&
      typeof savedAt === 'number' &&
      Number.isFinite(savedAt)
    ) {
      bookmarks[key] = { wordId, senseId, bookId, savedAt };
    }
  }
  return bookmarks;
}

export function loadFlowState(
  storage: Pick<Storage, 'getItem'> | null = defaultStorage(),
): FlowState {
  if (!storage) return emptyFlowState();
  try {
    const raw = storage.getItem(FLOW_STORAGE_KEY);
    if (!raw) return emptyFlowState();
    const parsed: unknown = JSON.parse(raw);
    if (!isRecord(parsed) || parsed.version !== 1) return emptyFlowState();
    return {
      version: 1,
      cursors: sanitizeCursors(parsed.cursors),
      bookmarks: sanitizeBookmarks(parsed.bookmarks),
    };
  } catch {
    return emptyFlowState();
  }
}

export function saveFlowState(
  state: FlowState,
  storage: Pick<Storage, 'setItem'> | null = defaultStorage(),
): boolean {
  if (!storage) return false;
  try {
    storage.setItem(FLOW_STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

export function getBookCursor(state: FlowState, bookId: string, itemCount: number): number {
  if (itemCount <= 0) return 0;
  const saved = state.cursors[bookId];
  if (typeof saved !== 'number' || !Number.isFinite(saved) || saved < 0) return 0;
  return Math.min(Math.floor(saved), itemCount - 1);
}

export function setBookCursor(state: FlowState, bookId: string, cursor: number): FlowState {
  const safeCursor = Number.isFinite(cursor) && cursor > 0 ? Math.floor(cursor) : 0;
  return {
    ...state,
    cursors: {
      ...state.cursors,
      [bookId]: safeCursor,
    },
  };
}

export function isFlowBookmarked(state: FlowState, wordId: string): boolean {
  return Boolean(state.bookmarks[wordId]);
}

export function toggleFlowBookmark(
  state: FlowState,
  bookmark: Omit<FlowBookmark, 'savedAt'>,
  now: number = Date.now(),
): FlowState {
  const nextBookmarks = { ...state.bookmarks };
  if (nextBookmarks[bookmark.wordId]) {
    delete nextBookmarks[bookmark.wordId];
  } else {
    nextBookmarks[bookmark.wordId] = {
      ...bookmark,
      savedAt: now,
    };
  }
  return {
    ...state,
    bookmarks: nextBookmarks,
  };
}
