import type { StudyCatalog } from '../study/studyFlow';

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

export function moveFlow(cursor: number, offset: -1 | 1, count: number) {
  return Math.max(0, Math.min(cursor + offset, count - 1));
}
