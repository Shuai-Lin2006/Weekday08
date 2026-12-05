import type { ExamBook, LexiconWord, WordSense } from '../../src/data/lexicon/types';

export const contentVersion = 'r2-a-fixtures-v1';

export function word(
  headword: string,
  senses: readonly (Omit<WordSense, 'senseId' | 'order'> &
    Required<Pick<WordSense, 'basicExample' | 'primaryCollocation'>>)[],
  extra?: Pick<LexiconWord, 'syllableBreaks' | 'inflections'>,
): LexiconWord & {
  senses: readonly (WordSense & Required<Pick<WordSense, 'basicExample' | 'primaryCollocation'>>)[];
} {
  const wordId = `w_${headword}`;
  return {
    wordId,
    headword,
    ...extra,
    frequencyMeta: { source: 'unverified', rank: null },
    provenance: {
      source: 'VocabLab development examples, authored in project',
      license: 'project content; publication review pending',
      contentVersion,
      reviewStatus: 'draft',
    },
    senses: senses.map((sense, index) => ({
      ...sense,
      order: index + 1,
      senseId: `${wordId}.s${index + 1}`,
    })),
  };
}

export function book(
  bookId: `book_${ExamBook['category']}`,
  category: ExamBook['category'],
  title: string,
  groups: ReadonlyArray<
    readonly [LexiconWord, ExamBook['entries'][number]['tier'], (readonly number[])?]
  >,
): ExamBook {
  return {
    bookId,
    category,
    title,
    edition: category === 'free_trial' ? 'free' : 'full',
    syllabusReference: 'pending_verification',
    contentVersion,
    entries: groups.map(([entry, tier, required = [1]]) => ({
      wordId: entry.wordId,
      tier,
      selectionBasis: 'pedagogical_curated',
      requiredSenseIds: required.map((index) => `${entry.wordId}.s${index}`),
      optionalSenseIds: entry.senses
        .filter(({ order }) => !required.includes(order))
        .map(({ senseId }) => senseId),
    })),
  };
}
