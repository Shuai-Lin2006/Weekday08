import type {
  Bilingual,
  ExamBook,
  LexiconBundle,
  LexiconWord,
  SourceDetails,
  WordSense,
} from '../../../src/data/lexicon/types';
import { lexicon as compatibility } from './index';
type ImportedRecord = readonly [
  headword: string,
  normalizedWord: string,
  displayOrder: number,
  pos: string,
  meaning: string,
  expanded: SourceDetails['expanded'],
  pronunciation: SourceDetails['pronunciation'],
  wordId: string,
  senseId: string,
  previous?: readonly (readonly [pos: string, meaning: string, senseId: string])[],
  basicExample?: readonly [en: string, zh: string] | null,
  inflections?: Readonly<Record<string, string>> | null,
];

const contentVersion = 'r9-frozen-2026-12-05';
export function buildProductLexicon(
  sources: readonly (readonly [ExamBook['category'], string, unknown])[],
): LexiconBundle {
  const oldWords = new Map(compatibility.words.map((word) => [word.wordId, word]));
  const words = new Map<string, LexiconWord>(oldWords);
  const senses = new Map<string, WordSense>(
    compatibility.words.flatMap((word) =>
      word.senses.map((sense) => [sense.senseId, sense] as const),
    ),
  );
  function comparablePos(pos: string) {
    return pos === 'vi.' || pos === 'vt.' ? 'v.' : pos;
  }

  function toWordPronunciation(
    pronunciation?: SourceDetails['pronunciation'],
  ): LexiconWord['pronunciation'] {
    if (!pronunciation) return undefined;
    const [us, uk, unspec] = pronunciation;
    const ipaUs = us[0] ?? unspec[0];
    const ipaUk = uk[0];
    return ipaUs ? { ipaUs, ...(ipaUk ? { ipaUk } : {}) } : undefined;
  }

  function registerSense(
    headword: string,
    wordId: string,
    importedId: string,
    pos: string,
    coreMeaningZh: string,
    basicExample?: Bilingual,
    inflections?: Readonly<Record<string, string>> | null,
    pronunciation?: SourceDetails['pronunciation'],
  ) {
    const existing = words.get(wordId);
    const old = oldWords.get(wordId);
    const equivalent = old?.senses.find(
      (sense) =>
        sense.coreMeaningZh === coreMeaningZh && comparablePos(sense.pos) === comparablePos(pos),
    );
    const senseId = equivalent?.senseId ?? importedId;
    const wordPron = toWordPronunciation(pronunciation);
    const hasInflections = Boolean(inflections && Object.keys(inflections).length > 0);

    if (!senses.has(senseId)) {
      const sense: WordSense = {
        senseId,
        pos,
        coreMeaningZh,
        order: (existing?.senses.length ?? 0) + 1,
        ...(basicExample ? { basicExample } : {}),
        visualRefs: old?.senses[0]?.visualRefs,
      };
      senses.set(senseId, sense);
      words.set(
        wordId,
        existing
          ? {
              ...existing,
              ...(!existing.pronunciation && wordPron ? { pronunciation: wordPron } : {}),
              ...(hasInflections
                ? { inflections: { ...(existing.inflections ?? {}), ...inflections } }
                : {}),
              senses: [...existing.senses, sense],
            }
          : {
              wordId,
              headword,
              ...(wordPron ? { pronunciation: wordPron } : {}),
              ...(hasInflections ? { inflections: { ...inflections } } : {}),
              senses: [sense],
              frequencyMeta: { source: 'unverified', rank: null },
              provenance: {
                source: 'R5 supplied source archive (R9 frozen)',
                license: 'use confirmed by project owner',
                contentVersion,
                reviewStatus: 'draft',
              },
            },
      );
    } else if (existing) {
      const existingSense = senses.get(senseId);
      const shouldAttachExample = Boolean(
        basicExample && existingSense && !existingSense.basicExample,
      );
      if (shouldAttachExample && existingSense) {
        const updatedSense: WordSense = { ...existingSense, basicExample };
        senses.set(senseId, updatedSense);
        words.set(wordId, {
          ...existing,
          ...(!existing.pronunciation && wordPron ? { pronunciation: wordPron } : {}),
          ...(hasInflections
            ? { inflections: { ...(existing.inflections ?? {}), ...inflections } }
            : {}),
          senses: existing.senses.map((s) => (s.senseId === senseId ? updatedSense : s)),
        });
      } else if (hasInflections || (!existing.pronunciation && wordPron)) {
        words.set(wordId, {
          ...existing,
          ...(!existing.pronunciation && wordPron ? { pronunciation: wordPron } : {}),
          ...(hasInflections
            ? { inflections: { ...(existing.inflections ?? {}), ...inflections } }
            : {}),
        });
      }
    }
    return senseId;
  }

  const books: ExamBook[] = sources.map(([category, title, input]) => {
    const bookId = `book_${category}`;
    const entries = (input as unknown as readonly ImportedRecord[]).map(
      ([
        headword,
        ,
        displayOrder,
        pos,
        coreMeaningZh,
        expanded,
        pronunciation,
        wordId,
        importedId,
        previous,
        rawExample,
        rawInflections,
      ]) => {
        const basicExample: Bilingual | undefined =
          rawExample && rawExample[0] && rawExample[1]
            ? { en: rawExample[0], zh: rawExample[1] }
            : undefined;
        const senseId = registerSense(
          headword,
          wordId,
          importedId,
          pos,
          coreMeaningZh,
          basicExample,
          rawInflections,
          pronunciation,
        );
        const historical =
          previous?.map(([priorPos, meaning, priorId]) =>
            registerSense(headword, wordId, priorId, priorPos, meaning),
          ) ?? [];
        const publicPreviewSenseId = registerSense(
          headword,
          wordId,
          `${wordId}.s1`,
          pos,
          coreMeaningZh,
          basicExample,
          rawInflections,
          pronunciation,
        );
        const legacy = oldWords.get(wordId)?.senses.map((item) => item.senseId) ?? [];
        return {
          wordId,
          requiredSenseIds: [senseId],
          retainedSenseIds: [...new Set([...legacy, ...historical, publicPreviewSenseId])].filter(
            (id) => id !== senseId,
          ),
          displayOrder,
          tier: 'core' as const,
          selectionBasis: 'source_order' as const,
          sourceDetails: { headword, pos, expanded, pronunciation },
        };
      },
    );
    return {
      bookId,
      category,
      edition: 'full',
      title,
      entries,
      syllabusReference: 'R5 supplied source (R9 frozen)',
      contentVersion,
    };
  });

  return {
    edition: 'full',
    purpose: 'source_import',
    contentVersion,
    words: [...words.values()],
    books,
  };
}
