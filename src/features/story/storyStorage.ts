import type { Story } from '../../content/stories/types';

export const STORY_STORAGE_KEY = 'vocablab.story.v1';

export type CompletedStoryRecord = {
  storyId: string;
  completedAt: number;
  correctCount: number;
  totalCount: number;
  masteredSenseIds: readonly string[];
};

export type SavedCustomReadingTask = {
  id: string;
  bookId: string;
  wordIds: readonly string[];
  createdAt: number;
  completedAt?: number;
  correctCount?: number;
  totalCount?: number;
};

export type StoryStoreState = {
  version: 1;
  completedStories: Record<string, CompletedStoryRecord>;
  customTasks: SavedCustomReadingTask[];
  importedStories: Story[];
};

type ReadableStorage = Pick<Storage, 'getItem'>;
type WritableStorage = Pick<Storage, 'setItem'>;
type ReadWriteStorage = ReadableStorage & WritableStorage;

const MAX_CUSTOM_TASKS = 20;
const MAX_IMPORTED_STORIES = 30;

export function emptyStoryStore(): StoryStoreState {
  return {
    version: 1,
    completedStories: {},
    customTasks: [],
    importedStories: [],
  };
}

function defaultStorage(): Storage | null {
  try {
    return typeof window !== 'undefined' ? window.localStorage : null;
  } catch {
    return null;
  }
}

function isFiniteNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value);
}

function stringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const item of value) {
    if (typeof item === 'string' && item.trim() && !seen.has(item)) {
      seen.add(item);
      out.push(item);
    }
  }
  return out;
}

function parseCompletedStory(value: unknown): CompletedStoryRecord | null {
  if (!value || typeof value !== 'object') return null;
  const record = value as Record<string, unknown>;
  if (
    typeof record.storyId !== 'string' ||
    !record.storyId ||
    !isFiniteNumber(record.completedAt) ||
    !isFiniteNumber(record.correctCount) ||
    !isFiniteNumber(record.totalCount)
  ) {
    return null;
  }
  return {
    storyId: record.storyId,
    completedAt: record.completedAt,
    correctCount: Math.max(0, Math.floor(record.correctCount)),
    totalCount: Math.max(0, Math.floor(record.totalCount)),
    masteredSenseIds: stringArray(record.masteredSenseIds),
  };
}

function parseCustomTask(value: unknown): SavedCustomReadingTask | null {
  if (!value || typeof value !== 'object') return null;
  const record = value as Record<string, unknown>;
  const wordIds = stringArray(record.wordIds);
  if (
    typeof record.id !== 'string' ||
    !record.id ||
    typeof record.bookId !== 'string' ||
    !record.bookId ||
    wordIds.length === 0 ||
    !isFiniteNumber(record.createdAt)
  ) {
    return null;
  }
  const task: SavedCustomReadingTask = {
    id: record.id,
    bookId: record.bookId,
    wordIds,
    createdAt: record.createdAt,
  };
  if (isFiniteNumber(record.completedAt)) task.completedAt = record.completedAt;
  if (isFiniteNumber(record.correctCount)) {
    task.correctCount = Math.max(0, Math.floor(record.correctCount));
  }
  if (isFiniteNumber(record.totalCount)) {
    task.totalCount = Math.max(0, Math.floor(record.totalCount));
  }
  return task;
}

function parseImportedStory(value: unknown): Story | null {
  if (!value || typeof value !== 'object') return null;
  const s = value as Record<string, unknown>;
  if (
    typeof s.id !== 'string' ||
    !s.id ||
    typeof s.title !== 'string' ||
    !s.title ||
    !Array.isArray(s.paragraphs) ||
    s.paragraphs.length === 0 ||
    !s.cloze ||
    typeof s.cloze !== 'object'
  ) {
    return null;
  }
  return s as unknown as Story;
}

export function readStoryStore(
  storage: ReadableStorage | null = defaultStorage(),
): StoryStoreState {
  if (!storage) return emptyStoryStore();
  let raw: string | null;
  try {
    raw = storage.getItem(STORY_STORAGE_KEY);
  } catch {
    return emptyStoryStore();
  }
  if (!raw) return emptyStoryStore();

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return emptyStoryStore();
  }
  if (!parsed || typeof parsed !== 'object') return emptyStoryStore();
  const data = parsed as Record<string, unknown>;
  if (data.version !== 1) return emptyStoryStore();

  const completedStories: Record<string, CompletedStoryRecord> = {};
  if (data.completedStories && typeof data.completedStories === 'object') {
    for (const [key, value] of Object.entries(data.completedStories as Record<string, unknown>)) {
      const record = parseCompletedStory(value);
      if (record && record.storyId === key) {
        completedStories[key] = record;
      }
    }
  }

  const customTasks: SavedCustomReadingTask[] = [];
  if (Array.isArray(data.customTasks)) {
    for (const item of data.customTasks) {
      const task = parseCustomTask(item);
      if (task) customTasks.push(task);
    }
  }
  customTasks.sort((a, b) => b.createdAt - a.createdAt);

  const importedStories: Story[] = [];
  if (Array.isArray(data.importedStories)) {
    for (const item of data.importedStories) {
      const story = parseImportedStory(item);
      if (story) importedStories.push(story);
    }
  }

  return {
    version: 1,
    completedStories,
    customTasks: customTasks.slice(0, MAX_CUSTOM_TASKS),
    importedStories: importedStories.slice(0, MAX_IMPORTED_STORIES),
  };
}

export function writeStoryStore(
  state: StoryStoreState,
  storage: WritableStorage | null = defaultStorage(),
): boolean {
  if (!storage) return false;
  try {
    storage.setItem(STORY_STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

export function recordCompletedStory(
  record: CompletedStoryRecord,
  storage: ReadWriteStorage | null = defaultStorage(),
): StoryStoreState {
  const current = readStoryStore(storage);
  const previous = current.completedStories[record.storyId];
  const mergedSenses = Array.from(
    new Set([...(previous?.masteredSenseIds ?? []), ...record.masteredSenseIds]),
  );
  const next: StoryStoreState = {
    version: 1,
    completedStories: {
      ...current.completedStories,
      [record.storyId]: {
        storyId: record.storyId,
        completedAt: record.completedAt,
        correctCount: record.correctCount,
        totalCount: record.totalCount,
        masteredSenseIds: mergedSenses,
      },
    },
    customTasks: current.customTasks,
    importedStories: current.importedStories,
  };
  writeStoryStore(next, storage);
  return next;
}

export function saveCustomReadingTask(
  task: SavedCustomReadingTask,
  storage: ReadWriteStorage | null = defaultStorage(),
): StoryStoreState {
  const current = readStoryStore(storage);
  const remaining = current.customTasks.filter((item) => item.id !== task.id);
  const next: StoryStoreState = {
    version: 1,
    completedStories: current.completedStories,
    customTasks: [task, ...remaining]
      .sort((a, b) => b.createdAt - a.createdAt)
      .slice(0, MAX_CUSTOM_TASKS),
    importedStories: current.importedStories,
  };
  writeStoryStore(next, storage);
  return next;
}

export function completeCustomReadingTask(
  taskId: string,
  result: { completedAt: number; correctCount: number; totalCount: number },
  storage: ReadWriteStorage | null = defaultStorage(),
): StoryStoreState {
  const current = readStoryStore(storage);
  const next: StoryStoreState = {
    version: 1,
    completedStories: current.completedStories,
    customTasks: current.customTasks.map((task) =>
      task.id === taskId
        ? {
            ...task,
            completedAt: result.completedAt,
            correctCount: result.correctCount,
            totalCount: result.totalCount,
          }
        : task,
    ),
    importedStories: current.importedStories,
  };
  writeStoryStore(next, storage);
  return next;
}

export function saveImportedStory(
  story: Story,
  storage: ReadWriteStorage | null = defaultStorage(),
): StoryStoreState {
  const current = readStoryStore(storage);
  const remaining = current.importedStories.filter((item) => item.id !== story.id);
  const next: StoryStoreState = {
    version: 1,
    completedStories: current.completedStories,
    customTasks: current.customTasks,
    importedStories: [story, ...remaining].slice(0, MAX_IMPORTED_STORIES),
  };
  writeStoryStore(next, storage);
  return next;
}

export function deleteImportedStory(
  storyId: string,
  storage: ReadWriteStorage | null = defaultStorage(),
): StoryStoreState {
  const current = readStoryStore(storage);
  const next: StoryStoreState = {
    version: 1,
    completedStories: current.completedStories,
    customTasks: current.customTasks,
    importedStories: current.importedStories.filter((item) => item.id !== storyId),
  };
  writeStoryStore(next, storage);
  return next;
}
