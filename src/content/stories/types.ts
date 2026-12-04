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
};

export type Story = {
  id: string;
  title: string;
  paragraphs: readonly StoryParagraph[];
  cloze: ClozeExercise;
};
