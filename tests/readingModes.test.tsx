import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { lexicon as freeLexicon } from '../data/editions/free';
import { lexicon as fullLexicon } from '../data/editions/full';
import { parseRoute } from '../src/app/routes';
import { stories as freeStories } from '../src/content/stories/free';
import { stories as fullStories } from '../src/content/stories/full';
import { createCatalog } from '../src/data/lexicon/catalog';
import { normalizePreferences } from '../src/data/studyPreferences';
import { FlowPage } from '../src/features/flow/FlowPage';
import { flowWords, moveFlow } from '../src/features/flow/flowSelection';
import { ClozePractice, StoryPage, StoryReader } from '../src/features/story/StoryPage';
import { checkCloze, storiesForCatalog } from '../src/features/story/storyFlow';

const free = createCatalog(freeLexicon);
const full = createCatalog(fullLexicon);
const firstStory = freeStories[0]!;

describe('independent reading modes', () => {
  it('keeps direct study entry while routing other modes separately', () => {
    expect(parseRoute('#/')).toEqual({ page: 'home' });
    expect(parseRoute('#/study/session-1')).toEqual({ page: 'study', sessionId: 'session-1' });
    expect(parseRoute('#/flow')).toEqual({ page: 'flow' });
    expect(parseRoute('#/story')).toEqual({ page: 'story' });
  });

  it('browses one item per book headword in book order without expanding secondary senses', () => {
    const book = full.books.find(({ bookId }) => bookId === 'book_cet6')!;
    const duplicateBook = { ...book, entries: [...book.entries, ...book.entries] };
    const items = flowWords({ ...full, books: [duplicateBook] }, book.bookId);
    expect(items.map(({ word }) => word.wordId)).toEqual(book.entries.map(({ wordId }) => wordId));
    expect(items.find(({ word }) => word.wordId === 'w_maintain')?.sense.senseId).toBe(
      'w_maintain.s1',
    );
    expect(flowWords(free, book.bookId)).toEqual([]);
  });

  it('stops at both ends and handles empty books', () => {
    expect(moveFlow(0, -1, 4)).toBe(0);
    expect(moveFlow(2, 1, 4)).toBe(3);
    expect(moveFlow(3, 1, 4)).toBe(3);
    expect(moveFlow(0, 1, 0)).toBe(0);
  });

  it('renders a poster with context and browse controls without requiring a repository', () => {
    const preferences = normalizePreferences({ bookId: 'book_zhongkao' }, full.books);
    const html = renderToStaticMarkup(<FlowPage catalog={full} preferences={preferences} />);
    expect(html).toContain('data-surface="glass"');
    expect(html).toContain('We waited until the rain stopped.');
    expect(html).toContain('浏览 1 / 4');
    expect(html).toContain('下一词');
  });

  it('includes only stories whose senses resolve and each answer is a highlighted target', () => {
    expect(storiesForCatalog(fullStories, free)).toEqual(freeStories);
    expect(storiesForCatalog(fullStories, full)).toEqual(fullStories);
    for (const story of fullStories) {
      const terms = story.paragraphs.flatMap(({ en }) =>
        en.flatMap((part) => (typeof part === 'string' ? [] : [part.text.toLowerCase()])),
      );
      expect(terms).toContain(story.cloze.answer);
    }
  });

  it('renders highlighted words with gloss and translation initially closed', () => {
    const html = renderToStaticMarkup(<StoryReader story={firstStory} catalog={free} />);
    expect(html).toContain('aria-expanded="false"');
    expect(html).toContain('>rain</button>');
    expect(html).toContain('显示译文');
    expect(html).not.toContain(firstStory.paragraphs[0]!.zh);
    expect(html).not.toContain('story-gloss');
    expect(
      renderToStaticMarkup(<StoryPage catalog={{ ...free, getSense: () => undefined }} />),
    ).toContain('当前版本暂无可读短文');
  });

  it('shows a blank cloze prompt and withholds the answer before submission', () => {
    const html = renderToStaticMarkup(
      <ClozePractice exercise={firstStory.cloze} onReturn={() => {}} />,
    );
    expect(html).toContain('_____');
    expect(html).toContain('查看答案');
    expect(html).not.toContain(firstStory.cloze.answer);
  });

  it('normalizes cloze case and width, rejects blank input and near matches', () => {
    expect(checkCloze('  ＯＢＳＴＡＣＬＥ  ', 'obstacle')).toBe('correct');
    expect(checkCloze('　', 'obstacle')).toBe('empty');
    expect(checkCloze('obstacles', 'obstacle')).toBe('incorrect');
    expect(checkCloze('an obstacle', 'obstacle')).toBe('incorrect');
  });
});
