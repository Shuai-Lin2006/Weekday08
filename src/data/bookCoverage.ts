import type { SenseProgress } from '../core/memory/progress';
import type { LearningDb } from './learningDb';
import type { ExamBook, LexiconWord } from './lexicon/types';

export function countBookCoverage(
  book: ExamBook,
  words: readonly LexiconWord[],
  progress: ReadonlyMap<string, Pick<SenseProgress, 'introducedAt' | 'card'>>,
) {
  const heads = new Set(book.entries.map(({ wordId }) => wordId));
  const touched = new Set<string>();
  for (const word of words) {
    if (!heads.has(word.wordId)) continue;
    if (
      word.senses.some(({ senseId }) => {
        const record = progress.get(senseId);
        return record !== undefined && (record.introducedAt !== null || record.card !== null);
      })
    )
      touched.add(word.wordId);
  }
  return { covered: touched.size, total: heads.size };
}

export async function readBookCoverage(
  db: LearningDb,
  book: ExamBook,
  words: readonly LexiconWord[],
) {
  const headIds = new Set(book.entries.map(({ wordId }) => wordId));
  const bookWords = words.filter(({ wordId }) => headIds.has(wordId));
  const records = await db.senseProgress.bulkGet(
    bookWords.flatMap(({ senses }) => senses.map(({ senseId }) => senseId)),
  );
  const progress = new Map(records.flatMap((row) => (row ? [[row.senseId, row] as const] : [])));
  return countBookCoverage(book, bookWords, progress);
}
