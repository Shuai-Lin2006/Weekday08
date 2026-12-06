import type { StudyCatalog } from '../study/studyFlow';
import type { FlowBookmark } from './flowStorage';

export type FlowViewFilter = 'all' | 'bookmarked';

export function flowWords(catalog: Pick<StudyCatalog, 'books' | 'getSense'>, bookId: string) {
  const book = catalog.books.find((entry) => entry.bookId === bookId);
  const browsable = new Map<string, NonNullable<ReturnType<StudyCatalog['getSense']>>>();
  for (const entry of book?.entries ?? []) {
    if (browsable.has(entry.wordId)) continue;
    for (const id of [...entry.requiredSenseIds, ...(entry.optionalSenseIds ?? [])]) {
      const match = catalog.getSense(id);
      if (match?.word.wordId === entry.wordId) {
        browsable.set(entry.wordId, match);
        break;
      }
    }
  }
  return [...browsable.values()];
}

export type FlowItem = ReturnType<typeof flowWords>[number];

export function filterFlowWords(
  items: readonly FlowItem[],
  filter: FlowViewFilter,
  bookmarks: Readonly<Record<string, FlowBookmark>>,
): FlowItem[] {
  if (filter === 'all') return [...items];
  return items.filter((item) => Boolean(bookmarks[item.word.wordId]));
}

export function moveFlow(cursor: number, offset: -1 | 1, count: number) {
  return Math.max(0, Math.min(cursor + offset, count - 1));
}

export function remainingFlowCount(cursor: number, count: number): number {
  if (count <= 0) return 0;
  return Math.max(0, count - (Math.min(cursor, count - 1) + 1));
}
