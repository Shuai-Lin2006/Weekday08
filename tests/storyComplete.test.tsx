import 'fake-indexeddb/auto';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { lexicon as fullLexicon } from '../data/editions/full/product';
import { stories as freeStories } from '../src/content/stories/free';
import { stories as fullStories } from '../src/content/stories/full';
import { LearningDb } from '../src/data/learningDb';
import { createCatalog } from '../src/data/lexicon/catalog';
import { StoryPage } from '../src/features/story/StoryPage';
import {
  buildExternalAiPrompt,
  estimateReadingMinutes,
  recommendStories,
  storiesForCatalog,
} from '../src/features/story/storyFlow';
import { SAMPLE_IMPORT_JSON, parseExternalAiStory } from '../src/features/story/storyImport';
import {
  deleteImportedStory,
  readStoryStore,
  saveImportedStory,
} from '../src/features/story/storyStorage';

const catalog = createCatalog(fullLexicon);

function installMockWindowStorage() {
  const map = new Map<string, string>();
  const mock = {
    getItem: (key: string) => map.get(key) ?? null,
    setItem: (key: string, value: string) => {
      map.set(key, value);
    },
    removeItem: (key: string) => {
      map.delete(key);
    },
    clear: () => {
      map.clear();
    },
    key: (index: number) => [...map.keys()][index] ?? null,
    get length() {
      return map.size;
    },
  };
  Object.defineProperty(globalThis, 'window', {
    value: { localStorage: mock },
    configurable: true,
    writable: true,
  });
  Object.defineProperty(globalThis, 'localStorage', {
    value: mock,
    configurable: true,
    writable: true,
  });
}

describe('Story complete productization (推荐 / 自选 / 导入)', () => {
  beforeEach(() => {
    installMockWindowStorage();
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('ships 9 original themed stories (35 exercises) with verified target words and reading times', () => {
    expect(freeStories.length).toBe(2);
    expect(fullStories.length).toBe(9);
    expect(storiesForCatalog(fullStories, catalog).length).toBe(9);

    let totalExercises = 0;
    for (const story of fullStories) {
      expect(story.exercises.length).toBeGreaterThanOrEqual(3);
      expect(story.exercises.length).toBeLessThanOrEqual(5);
      expect(estimateReadingMinutes(story)).toBeGreaterThanOrEqual(1);
      totalExercises += story.exercises.length;
    }
    expect(totalExercises).toBe(35);
  });

  it('parses both external AI JSON and bilingual Markdown imports and persists them independently', async () => {
    const jsonResult = parseExternalAiStory(SAMPLE_IMPORT_JSON, catalog, {
      bookId: 'book_zhongkao',
      bookCategory: 'zhongkao',
    });
    expect(jsonResult.ok).toBe(true);
    if (!jsonResult.ok) return;
    expect(jsonResult.story.title).toBe('晨雾中的旧书店');
    expect(jsonResult.story.exercises.length).toBe(3);
    expect(jsonResult.matchedTermCount).toBeGreaterThanOrEqual(3);

    const mdSample = `# 雨后单车道\n\nEarly **rain** washed the bridge clean, and Maya had to **adapt** her morning route.\n\n一场晨雨把桥面冲刷干净，玛雅不得不调整并适应新的早间路线。`;
    const mdResult = parseExternalAiStory(mdSample, catalog, { bookId: 'book_cet4' });
    expect(mdResult.ok).toBe(true);
    if (!mdResult.ok) return;
    expect(mdResult.story.title).toBe('雨后单车道');
    expect(mdResult.story.exercises.length).toBe(2);

    const badResult = parseExternalAiStory('too short', catalog);
    expect(badResult.ok).toBe(false);

    // Independent localStorage persistence + delete (zero FSRS touch)
    const db = new LearningDb('story-import-isolation');
    try {
      saveImportedStory(jsonResult.story);
      expect(readStoryStore().importedStories.length).toBe(1);
      expect(readStoryStore().importedStories[0]!.title).toBe('晨雾中的旧书店');

      deleteImportedStory(jsonResult.story.id);
      expect(readStoryStore().importedStories.length).toBe(0);

      expect(await db.senseProgress.count()).toBe(0);
      expect(await db.reviewLogs.count()).toBe(0);
    } finally {
      await db.delete();
    }
  });

  it('renders minimal 3-entry Story UI (推荐 / 自选 / 导入) and JSON-ready external AI prompt', () => {
    const html = renderToStaticMarkup(
      <StoryPage catalog={catalog} bookId="book_cet4" recentWordIds={['w_estimate']} />,
    );
    expect(html).toContain('推荐');
    expect(html).toContain('自选');
    expect(html).toContain('导入');
    expect(html).toContain('静读模式');
    expect(html).toContain('主题筛选');

    const prompt = buildExternalAiPrompt(
      [{ headword: 'adapt', pos: 'v.', coreMeaningZh: '适应' }],
      '大学英语四级',
    );
    expect(prompt).toContain('```json');
    expect(prompt).toContain('adapt');

    const recs = recommendStories(fullStories, catalog, ['w_interdisciplinary'], 'kaoyan');
    expect(recs[0]!.matchedWordIds).toContain('w_interdisciplinary');
  });
});
