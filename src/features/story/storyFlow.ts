import type {
  ClozeExercise,
  Story,
  StoryParagraph,
  StorySegment,
} from '../../content/stories/types';
import type { ExamCategory } from '../../data/lexicon/types';
import type { StudyCatalog } from '../study/studyFlow';

export type RecommendedStory = {
  story: Story;
  matchedWordIds: readonly string[];
  matchedHeadwords: readonly string[];
  matchedCategory: boolean;
  reason: string;
};

export type CustomReadingTask = {
  id: string;
  bookId: string;
  wordIds: readonly string[];
  story: Story;
};

export type PromptWord = {
  headword: string;
  pos?: string;
  coreMeaningZh: string;
};

const CATEGORY_LABELS: Record<ExamCategory, string> = {
  zhongkao: '中考',
  gaokao: '高考',
  cet4: '四级',
  cet6: '六级',
  kaoyan: '考研',
  free_trial: '体验词书',
};

export function storiesForCatalog(
  stories: readonly Story[],
  catalog: Pick<StudyCatalog, 'getSense'>,
) {
  return stories.filter((story) =>
    story.paragraphs.every((paragraph) =>
      paragraph.en.every(
        (segment) => typeof segment === 'string' || Boolean(catalog.getSense(segment.senseId)),
      ),
    ),
  );
}

export function checkCloze(input: string, expected: string): 'empty' | 'incorrect' | 'correct' {
  const normalize = (text: string) => text.normalize('NFKC').trim().toLowerCase();
  const value = normalize(input);
  if (!value) return 'empty';
  return value === normalize(expected) ? 'correct' : 'incorrect';
}

export function storyTargetSenseIds(story: Story): string[] {
  const seen = new Set<string>();
  const senseIds: string[] = [];
  for (const paragraph of story.paragraphs) {
    for (const segment of paragraph.en) {
      if (typeof segment !== 'string' && !seen.has(segment.senseId)) {
        seen.add(segment.senseId);
        senseIds.push(segment.senseId);
      }
    }
  }
  return senseIds;
}

export function recommendStories(
  stories: readonly Story[],
  catalog: Pick<StudyCatalog, 'getSense'>,
  recentWordIds: readonly string[] = [],
  bookCategory?: ExamCategory,
): RecommendedStory[] {
  const available = storiesForCatalog(stories, catalog);
  const recentSet = new Set(recentWordIds);

  const scored = available.map((story, index) => {
    const matchedWordIds: string[] = [];
    const matchedHeadwords: string[] = [];
    const seenWordIds = new Set<string>();

    for (const senseId of storyTargetSenseIds(story)) {
      const resolved = catalog.getSense(senseId);
      if (!resolved) continue;
      const { wordId, headword } = resolved.word;
      if (recentSet.has(wordId) && !seenWordIds.has(wordId)) {
        seenWordIds.add(wordId);
        matchedWordIds.push(wordId);
        matchedHeadwords.push(headword);
      }
    }

    const matchedCategory = Boolean(bookCategory && story.bookCategories.includes(bookCategory));
    const reason =
      matchedWordIds.length > 0
        ? `含 ${matchedWordIds.length} 个近期学过的词：${matchedHeadwords.slice(0, 3).join('、')}`
        : matchedCategory && bookCategory
          ? `匹配当前词书分类（${CATEGORY_LABELS[bookCategory]}）`
          : `精选${story.theme}短文`;

    return {
      story,
      matchedWordIds,
      matchedHeadwords,
      matchedCategory,
      reason,
      index,
    };
  });

  scored.sort((a, b) => {
    if (b.matchedWordIds.length !== a.matchedWordIds.length) {
      return b.matchedWordIds.length - a.matchedWordIds.length;
    }
    if (a.matchedCategory !== b.matchedCategory) {
      return a.matchedCategory ? -1 : 1;
    }
    return a.index - b.index;
  });

  return scored.map(({ story, matchedWordIds, matchedHeadwords, matchedCategory, reason }) => ({
    story,
    matchedWordIds,
    matchedHeadwords,
    matchedCategory,
    reason,
  }));
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function findWordMatch(
  sentence: string,
  headword: string,
  inflections?: Readonly<Record<string, string>>,
): { index: number; text: string } | null {
  const forms = new Set<string>();
  const trimmed = headword.trim();
  if (trimmed) forms.add(trimmed);
  if (inflections) {
    for (const form of Object.values(inflections)) {
      const clean = form.trim();
      if (clean) forms.add(clean);
    }
  }
  const sortedForms = Array.from(forms).sort((a, b) => b.length - a.length);
  for (const form of sortedForms) {
    const pattern = new RegExp(`\\b${escapeRegExp(form)}\\b`, 'i');
    const match = pattern.exec(sentence);
    if (match && match.index !== undefined) {
      return { index: match.index, text: match[0] };
    }
  }

  // Fallback for regular inflections not listed in inflections map (e.g. -s/-ed/-ing)
  if (trimmed.length >= 4 && /^[a-z]+$/i.test(trimmed)) {
    const stem = trimmed.slice(0, Math.max(4, trimmed.length - 1));
    const stemPattern = new RegExp(`\\b${escapeRegExp(stem)}[a-z]{0,4}\\b`, 'i');
    const match = stemPattern.exec(sentence);
    if (match && match.index !== undefined) {
      return { index: match.index, text: match[0] };
    }
  }

  return null;
}

function splitSentenceForHighlight(
  sentence: string,
  senseId: string,
  match: { index: number; text: string },
): StorySegment[] {
  const segments: StorySegment[] = [];
  const before = sentence.slice(0, match.index);
  const after = sentence.slice(match.index + match.text.length);
  if (before) segments.push(before);
  segments.push({ text: match.text, senseId });
  if (after) segments.push(after);
  return segments;
}

export function buildCustomReadingTask(
  catalog: Pick<StudyCatalog, 'books' | 'words' | 'getSense'>,
  bookId: string,
  selectedWordIds: readonly string[],
): CustomReadingTask | null {
  const uniqueWordIds = Array.from(new Set(selectedWordIds)).slice(0, 6);
  if (uniqueWordIds.length < 2) return null;

  const book = catalog.books.find((item) => item.bookId === bookId);
  const entryByWordId = new Map((book?.entries ?? []).map((entry) => [entry.wordId, entry]));
  const wordById = new Map(catalog.words.map((word) => [word.wordId, word]));

  const paragraphs: StoryParagraph[] = [];
  const exercises: ClozeExercise[] = [];
  const fallbackCollocationExercises: ClozeExercise[] = [];
  const usedWordIds: string[] = [];
  const headwords: string[] = [];

  for (const wordId of uniqueWordIds) {
    const entry = entryByWordId.get(wordId);
    const senseId = entry?.requiredSenseIds[0] ?? wordById.get(wordId)?.senses[0]?.senseId;
    if (!senseId) continue;
    const resolved = catalog.getSense(senseId);
    if (!resolved) continue;

    const { word, sense } = resolved;
    const example = sense.basicExample;
    if (!example?.en.trim() || !example.zh.trim()) continue;

    const match = findWordMatch(example.en, word.headword, word.inflections);
    const segments: StorySegment[] = match
      ? splitSentenceForHighlight(example.en, sense.senseId, match)
      : [{ text: word.headword, senseId: sense.senseId }, ' — ', example.en];

    paragraphs.push({
      en: segments,
      zh: example.zh,
    });
    usedWordIds.push(word.wordId);
    headwords.push(word.headword);

    const hint = `释义提示：${sense.pos ? `${sense.pos} ` : ''}${sense.coreMeaningZh}`;
    if (match) {
      exercises.push({
        before: example.en.slice(0, match.index),
        after: example.en.slice(match.index + match.text.length),
        answer: match.text.toLowerCase(),
        hint,
        senseId: sense.senseId,
      });
    }

    if (sense.primaryCollocation?.en) {
      const collocationMatch = findWordMatch(
        sense.primaryCollocation.en,
        word.headword,
        word.inflections,
      );
      if (collocationMatch) {
        fallbackCollocationExercises.push({
          before: sense.primaryCollocation.en.slice(0, collocationMatch.index),
          after: sense.primaryCollocation.en.slice(
            collocationMatch.index + collocationMatch.text.length,
          ),
          answer: collocationMatch.text.toLowerCase(),
          hint: `搭配提示：${sense.primaryCollocation.zh}`,
          senseId: sense.senseId,
        });
      }
    }
  }

  if (paragraphs.length < 2) return null;

  const finalExercises = [...exercises];
  for (const extra of fallbackCollocationExercises) {
    if (finalExercises.length >= 3) break;
    const duplicate = finalExercises.some(
      (item) => item.before === extra.before && item.after === extra.after,
    );
    if (!duplicate) finalExercises.push(extra);
  }
  const cappedExercises = finalExercises.slice(0, 5);
  if (cappedExercises.length === 0) return null;

  const id = `custom:${bookId}:${usedWordIds.join(',')}`;
  const titleSuffix =
    headwords.length > 3
      ? `${headwords.slice(0, 3).join(' · ')} 等 ${headwords.length} 词`
      : headwords.join(' · ');

  const story: Story = {
    id,
    title: `自选精读：${titleSuffix}`,
    theme: '自选词组精读',
    bookCategories: book ? [book.category] : [],
    paragraphs,
    cloze: cappedExercises[0]!,
    exercises: cappedExercises,
  };

  return {
    id,
    bookId,
    wordIds: usedWordIds,
    story,
  };
}

export function estimateReadingMinutes(story: Story): number {
  let words = 0;
  for (const p of story.paragraphs) {
    for (const seg of p.en) {
      const text = typeof seg === 'string' ? seg : seg.text;
      words += text.trim().split(/\s+/).filter(Boolean).length;
    }
  }
  return Math.max(1, Math.round(words / 110));
}

export function buildExternalAiPrompt(words: readonly PromptWord[], bookTitle?: string): string {
  const cleanWords = words.filter((word) => word.headword.trim());
  const wordList =
    cleanWords.length > 0
      ? cleanWords
          .map((word, index) => {
            const pos = word.pos ? ` (${word.pos})` : '';
            return `${index + 1}. ${word.headword}${pos} — ${word.coreMeaningZh}`;
          })
          .join('\n')
      : '（请根据当前学习主题精选 4–6 个常用核心词）';

  const exerciseCount = Math.min(5, Math.max(3, cleanWords.length || 3));
  const scopeLine = bookTitle ? `词书范围：${bookTitle}\n` : '';

  return [
    '你是一位英语阅读与词汇教学编辑。请使用下方目标词汇，编写一篇自然连贯的英文原创短文，并严格以 JSON 格式输出以便一键导入「星期八」离线阅读器。',
    scopeLine ? scopeLine.trimEnd() : '',
    '目标词汇：',
    wordList,
    '',
    '内容与格式要求：',
    '1. 写 2–3 段、约 130–180 词的自然短文，情节连贯，不要生硬堆砌。',
    '2. 在英文段落中用 **目标词**（双星号）标注每一个目标词。',
    '3. 为每一段提供流畅自然的中文译文。',
    `4. 设计 ${exerciseCount} 道语境填空题（sentence 中用 _____ 挖空目标词，给简短中文提示）。`,
    '5. 仅输出一个 ```json 代码块，结构如下：',
    '```json',
    '{',
    '  "title": "简短中文标题",',
    '  "theme": "主题标签（如：城市叙事 / 科学与自然）",',
    '  "paragraphs": [',
    '    { "en": "English paragraph with **target** words.", "zh": "对应中文译文。" }',
    '  ],',
    '  "exercises": [',
    '    { "sentence": "Context sentence with _____.", "answer": "target", "hint": "简短中文提示。" }',
    '  ]',
    '}',
    '```',
  ]
    .filter((line, index, arr) => !(line === '' && arr[index - 1] === ''))
    .join('\n');
}
