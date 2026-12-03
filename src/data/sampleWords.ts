import sampleWords from '../../data/r0-sample-words.json';

// Temporary R0 fixture shape. The formal lexicon schema is decided separately.
export type SampleWord = Readonly<{
  id: string;
  word: string;
  meaning: string;
}>;

export const samples: readonly SampleWord[] = sampleWords;
