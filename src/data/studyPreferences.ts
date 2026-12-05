import type { Mode } from '../core/session/types';
import type { ExamBook, LearningPath } from './lexicon/types';

export type Theme = 'art' | 'focus' | 'night';
export type Motion = 'standard' | 'static';
export type StudyPreferences = {
  bookId: string;
  mode: Mode;
  path: LearningPath;
  theme: Theme;
  motion: Motion;
};

const key = 'eighth-day-study-preferences-v1';

export function normalizePreferences(value: unknown, books: readonly ExamBook[]): StudyPreferences {
  const saved = value && typeof value === 'object' ? (value as Partial<StudyPreferences>) : {};
  return {
    bookId: books.find(({ bookId }) => bookId === saved.bookId)?.bookId ?? books[0]?.bookId ?? '',
    mode: saved.mode === 'deep' ? 'deep' : 'quick',
    path: saved.path === 'core_first' || saved.path === 'foundation_boost' ? saved.path : 'full',
    theme: saved.theme === 'focus' || saved.theme === 'night' ? saved.theme : 'art',
    motion: saved.motion === 'static' ? 'static' : 'standard',
  };
}

export function readStudyPreferences(books: readonly ExamBook[]) {
  try {
    const raw = window.localStorage.getItem(key);
    const saved = raw ? (JSON.parse(raw) as unknown) : null;
    const value = normalizePreferences(saved, books);
    const savedBook =
      saved && typeof saved === 'object' && 'bookId' in saved ? saved.bookId : undefined;
    return {
      value,
      configured: raw !== null,
      retiredBookId:
        typeof savedBook === 'string' && savedBook !== value.bookId ? savedBook : undefined,
    };
  } catch {
    return { value: normalizePreferences(null, books), configured: false };
  }
}

export function saveStudyPreferences(value: StudyPreferences) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}
