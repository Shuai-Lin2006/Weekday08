export type Edition = 'free' | 'full';
export type ExamCategory = 'zhongkao' | 'gaokao' | 'cet4' | 'cet6' | 'kaoyan' | 'free_trial';
export type LearningTier = 'foundation' | 'core' | 'extended';
export type LearningPath = 'full' | 'core_first' | 'foundation_boost';
export type SelectionBasis = 'pedagogical_curated' | 'corpus_verified' | 'source_order';
export type Bilingual = { en: string; zh: string };

export interface Provenance {
  source: string;
  license: string;
  contentVersion: string;
  reviewStatus: 'draft' | 'auto_checked' | 'human_reviewed' | 'published';
}

export interface WordSense {
  senseId: string;
  order: number;
  pos: string;
  coreMeaningZh: string;
  primaryCollocation?: Bilingual;
  basicExample?: Bilingual;
  extraCollocations?: Bilingual[];
  distractorMeaningsZh?: readonly [string, string];
  visualRefs?: readonly { kind: string; resourceId: string }[];
}

export interface LexiconWord {
  wordId: string;
  headword: string;
  pronunciation?: { ipaUs: string; ipaUk?: string };
  syllableBreaks?: string[];
  inflections?: Record<string, string>;
  frequencyMeta: { source: string; rank: number | null };
  provenance: Provenance;
  senses: readonly WordSense[];
}

export type SourceDetails = {
  headword: string;
  pos: string;
  expanded: readonly (readonly [pos: string, meaning: string])[];
  pronunciation: readonly [
    us: readonly string[],
    uk: readonly string[],
    unspecified: readonly string[],
  ];
};

export interface BookEntry {
  wordId: string;
  requiredSenseIds: readonly string[];
  optionalSenseIds?: readonly string[];
  tier: LearningTier;
  selectionBasis: SelectionBasis;
  displayOrder?: number;
  sourceDetails?: SourceDetails;
  retainedSenseIds?: readonly string[];
}

export interface ExamBook {
  bookId: string;
  category: ExamCategory;
  edition: Edition;
  title: string;
  syllabusReference: string;
  contentVersion: string;
  entries: readonly BookEntry[];
}

export interface LexiconBundle {
  edition: Edition;
  contentVersion: string;
  purpose: 'development' | 'source_import';
  words: readonly LexiconWord[];
  books: readonly ExamBook[];
}
