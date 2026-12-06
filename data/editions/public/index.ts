import type {
  BookEntry,
  ExamBook,
  LearningTier,
  LexiconBundle,
  LexiconWord,
} from '../../../src/data/lexicon/types';
import rawRecords from './open-lexicon.json';

type OpenRecord = readonly [
  headword: string,
  tier: LearningTier,
  pos: string,
  coreMeaningZh: string,
  ipaUs: string,
  ipaUk: string,
  exampleEn: string,
  exampleZh: string,
  inflections: Readonly<Record<string, string>> | null,
];

const contentVersion = 'open-preview-v1.0.0';
const provenance = {
  source: 'WEEKDAY 08 original authoring (2,063 words) + ipa-dict (MIT) / CMUdict (BSD-2-Clause)',
  license: 'MIT (original authoring & ipa-dict) + BSD-2-Clause (CMUdict cross-check)',
  contentVersion,
  reviewStatus: 'auto_checked' as const,
};

function mulberry32(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function deterministicShuffle<T>(items: readonly T[], seed: number): T[] {
  const result = [...items];
  const random = mulberry32(seed);
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j]!, result[i]!];
  }
  return result;
}

const records = rawRecords as unknown as readonly OpenRecord[];

const words: LexiconWord[] = records.map(
  ([headword, , pos, coreMeaningZh, ipaUs, ipaUk, exampleEn, exampleZh, inflections]) => {
    const normalized = headword.toLowerCase().replace(/[^a-z0-9]+/g, '_');
    const wordId = `w_${normalized}`;
    const senseId = `${wordId}.s1`;
    return {
      wordId,
      headword,
      pronunciation: {
        ipaUs,
        ...(ipaUk ? { ipaUk } : {}),
      },
      ...(inflections ? { inflections: { ...inflections } } : {}),
      frequencyMeta: { source: 'unverified', rank: null },
      provenance,
      senses: [
        {
          senseId,
          order: 1,
          pos,
          coreMeaningZh,
          ...(exampleEn && exampleZh ? { basicExample: { en: exampleEn, zh: exampleZh } } : {}),
        },
      ],
    };
  },
);

const wordByHeadword = new Map(words.map((word) => [word.headword, word] as const));

function buildOpenBook(
  bookId: string,
  category: ExamBook['category'],
  title: string,
  tiers: ReadonlySet<LearningTier>,
  seed: number,
): ExamBook {
  const selected = records.filter(([, tier]) => tiers.has(tier));
  const ordered = deterministicShuffle(selected, seed);
  const entries: BookEntry[] = ordered.map(
    ([headword, tier, pos, , ipaUs, ipaUk], index): BookEntry => {
      const word = wordByHeadword.get(headword)!;
      const sense = word.senses[0]!;
      return {
        wordId: word.wordId,
        requiredSenseIds: [sense.senseId],
        tier,
        selectionBasis: 'pedagogical_curated',
        displayOrder: index + 1,
        sourceDetails: {
          headword,
          pos,
          expanded: [],
          pronunciation: [[ipaUs], ipaUk ? [ipaUk] : [], []],
        },
      };
    },
  );
  return {
    bookId,
    category,
    edition: 'free',
    title,
    syllabusReference: 'WEEKDAY 08 open-source original preview (not official full syllabus)',
    contentVersion,
    entries,
  };
}

export const lexicon: LexiconBundle = {
  edition: 'free',
  purpose: 'development',
  contentVersion,
  words,
  books: [
    buildOpenBook(
      'book_cet4',
      'cet4',
      '大学英语四级 · 开源体验',
      new Set<LearningTier>(['foundation', 'core']),
      20260401,
    ),
    buildOpenBook(
      'book_cet6',
      'cet6',
      '大学英语六级 · 开源体验',
      new Set<LearningTier>(['core', 'extended']),
      20260601,
    ),
    buildOpenBook(
      'book_kaoyan',
      'kaoyan',
      '考研英语 · 开源体验',
      new Set<LearningTier>(['foundation', 'core', 'extended']),
      20260901,
    ),
  ],
};

export const studyGlossOverrides: Readonly<Record<string, readonly string[]>> = {};
