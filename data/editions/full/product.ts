import type {
  ExamBook,
  LexiconBundle,
  LexiconWord,
  SourceDetails,
  WordSense,
} from '../../../src/data/lexicon/types';
import { lexicon as compatibility } from './index';
import middleSchool from './imported/zhongkao.json';
import highSchool from './imported/gaokao.json';
import cet4 from './imported/cet4.json';
import cet6 from './imported/cet6.json';
import postgraduate from './imported/kaoyan.json';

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
];

const contentVersion = 'r5.1-quality-2026-12-05';
const sources = [
  ['zhongkao', '中考英语', middleSchool],
  ['gaokao', '高考英语', highSchool],
  ['cet4', '大学英语四级', cet4],
  ['cet6', '大学英语六级', cet6],
  ['kaoyan', '考研英语', postgraduate],
] as const;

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

function registerSense(
  headword: string,
  wordId: string,
  importedId: string,
  pos: string,
  coreMeaningZh: string,
) {
  const existing = words.get(wordId);
  const old = oldWords.get(wordId);
  const equivalent = old?.senses.find(
    (sense) =>
      sense.coreMeaningZh === coreMeaningZh && comparablePos(sense.pos) === comparablePos(pos),
  );
  const senseId = equivalent?.senseId ?? importedId;
  if (!senses.has(senseId)) {
    const sense: WordSense = {
      senseId,
      pos,
      coreMeaningZh,
      order: (existing?.senses.length ?? 0) + 1,
      visualRefs: old?.senses[0]?.visualRefs,
    };
    senses.set(senseId, sense);
    words.set(
      wordId,
      existing
        ? { ...existing, senses: [...existing.senses, sense] }
        : {
            wordId,
            headword,
            senses: [sense],
            frequencyMeta: { source: 'unverified', rank: null },
            provenance: {
              source: 'R5 supplied source archive',
              license: 'use confirmed by project owner',
              contentVersion,
              reviewStatus: 'draft',
            },
          },
    );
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
    ]) => {
      const senseId = registerSense(headword, wordId, importedId, pos, coreMeaningZh);
      const historical =
        previous?.map(([priorPos, meaning, priorId]) =>
          registerSense(headword, wordId, priorId, priorPos, meaning),
        ) ?? [];
      const legacy = oldWords.get(wordId)?.senses.map((item) => item.senseId) ?? [];
      return {
        wordId,
        requiredSenseIds: [senseId],
        retainedSenseIds: [...new Set([...legacy, ...historical])].filter((id) => id !== senseId),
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
    syllabusReference: 'R5 supplied source',
    contentVersion,
  };
});

export const lexicon: LexiconBundle = {
  edition: 'full',
  purpose: 'source_import',
  contentVersion,
  words: [...words.values()],
  books,
};
