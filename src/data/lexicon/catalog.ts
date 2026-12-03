import type { Candidate } from '../../core/session/types';
import type { LearningPath, LexiconBundle, WordSense } from './types';

const tierOrder = {
  full: { foundation: 0, core: 0, extended: 0 },
  core_first: { core: 0, foundation: 1, extended: 2 },
  foundation_boost: { foundation: 0, core: 1, extended: 2 },
};

export function choiceLabels(sense: WordSense): Readonly<Record<string, string>> {
  const alternatives = sense.distractorMeaningsZh;
  return alternatives
    ? { 'option-a': alternatives[0], 'option-b': sense.coreMeaningZh, 'option-c': alternatives[1] }
    : {};
}

export function createCatalog(bundle: LexiconBundle) {
  const words = new Map(bundle.words.map((word) => [word.wordId, word]));
  const senses = new Map(
    bundle.words.flatMap((word) =>
      word.senses.map((sense) => [sense.senseId, { word, sense }] as const),
    ),
  );

  return {
    ...bundle,
    getSense(senseId: string) {
      return senses.get(senseId);
    },
    candidates(bookId: string, path: LearningPath): Candidate[] {
      const book = bundle.books.find((candidate) => candidate.bookId === bookId);
      if (!book) throw new Error('Unknown book');
      const rank = tierOrder[path];
      return [...book.entries]
        .sort((a, b) => rank[a.tier] - rank[b.tier])
        .flatMap((entry) => {
          const word = words.get(entry.wordId)!;
          const primary = word.senses[0]!;
          return [...entry.requiredSenseIds, ...(entry.optionalSenseIds ?? [])].map((senseId) => {
            const { sense } = senses.get(senseId)!;
            const optional = !entry.requiredSenseIds.includes(senseId);
            return {
              senseId,
              wordId: entry.wordId,
              newGroup: rank[entry.tier],
              requiresDepthOf:
                senseId !== primary.senseId
                  ? { senseId: primary.senseId, stage: optional ? 3 : 2 }
                  : undefined,
              probe: sense.distractorMeaningsZh
                ? { optionIds: ['option-a', 'option-b', 'option-c'], correctId: 'option-b' }
                : undefined,
            };
          });
        });
    },
  };
}

export const informationByDepth = [
  'core',
  'core-and-primary-context',
  'expanded-context',
  'advanced-senses',
] as const;
