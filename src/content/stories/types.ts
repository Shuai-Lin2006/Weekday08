import type { ExamCategory } from '../../data/lexicon/types';

export type StorySegment = string | { text: string; senseId: string };

export type StoryParagraph = {
  en: readonly StorySegment[];
  zh: string;
};

export type ClozeExercise = {
  before: string;
  after: string;
  answer: string;
  hint: string;
  senseId?: string;
};

export type StoryCover = 'technology' | 'nature' | 'growth' | 'society';

export type Story = {
  id: string;
  title: string;
  theme: string;
  cover?: StoryCover;
  bookCategories: readonly ExamCategory[];
  paragraphs: readonly StoryParagraph[];
  cloze: ClozeExercise;
  exercises: readonly ClozeExercise[];
};
