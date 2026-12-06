import 'fake-indexeddb/auto';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { lexicon as fullLexicon } from '../data/editions/full/product';
import { activePrimaryTab, parseRoute } from '../src/app/routes';
import type { PwaState } from '../src/app/usePwa';
import { getMnemonic, mnemonicStats } from '../src/content/mnemonics';
import { stories as fullStories } from '../src/content/stories/full';
import { applyReview, makeReviewLog, newProgress } from '../src/core/memory/progress';
import { exportBackup, importBackup } from '../src/data/backup';
import { LearningDb } from '../src/data/learningDb';
import { LearningRepository } from '../src/data/learningRepository';
import { createCatalog } from '../src/data/lexicon/catalog';
import { normalizePreferences } from '../src/data/studyPreferences';
import { FlowPage } from '../src/features/flow/FlowPage';
import {
  FLOW_STORAGE_KEY,
  emptyFlowState,
  loadFlowState,
  saveFlowState,
  setBookCursor,
  toggleFlowBookmark,
} from '../src/features/flow/flowStorage';
import { HomePage } from '../src/features/home/HomePage';
import { FeaturesPage } from '../src/features/hub/FeaturesPage';
import { MePage } from '../src/features/me/MePage';
import { StoryPage } from '../src/features/story/StoryPage';
import {
  buildCustomReadingTask,
  buildExternalAiPrompt,
  recommendStories,
} from '../src/features/story/storyFlow';
import {
  STORY_STORAGE_KEY,
  readStoryStore,
  recordCompletedStory,
  saveCustomReadingTask,
} from '../src/features/story/storyStorage';

const catalog = createCatalog(fullLexicon);
const now = Date.UTC(2026, 11, 5);
const dummyPwa: PwaState = {
  cache: 'ready',
  install: 'unavailable',
  canCheck: false,
  checking: false,
  notice: '',
  requestInstall: async () => undefined,
  checkForUpdate: async () => undefined,
};

function installMemoryStorage() {
  const store = new Map<string, string>();
  const mock = {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => {
      store.set(key, value);
    },
    removeItem: (key: string) => {
      store.delete(key);
    },
    clear: () => {
      store.clear();
    },
    key: (index: number) => [...store.keys()][index] ?? null,
    get length() {
      return store.size;
    },
  };
  Object.defineProperty(globalThis, 'localStorage', {
    value: mock,
    configurable: true,
    writable: true,
  });
  Object.defineProperty(globalThis, 'window', {
    value: { localStorage: mock },
    configurable: true,
    writable: true,
  });
  return store;
}

describe('R10 integrated product experience', () => {
  beforeEach(() => {
    installMemoryStorage();
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('resolves 3-tab primary navigation routes while preserving legacy sub-routes', () => {
    expect(parseRoute('#/')).toEqual({ page: 'home' });
    expect(parseRoute('#/features')).toEqual({ page: 'features' });
    expect(parseRoute('#/me')).toEqual({ page: 'me' });
    expect(parseRoute('#/me/stats')).toEqual({ page: 'me', section: 'stats' });
    expect(parseRoute('#/me/guide')).toEqual({ page: 'me', section: 'guide' });
    expect(parseRoute('#/me/about')).toEqual({ page: 'me', section: 'about' });

    expect(activePrimaryTab(parseRoute('#/'))).toBe('home');
    expect(activePrimaryTab(parseRoute('#/study/s-1'))).toBe('home');
    expect(activePrimaryTab(parseRoute('#/features'))).toBe('features');
    expect(activePrimaryTab(parseRoute('#/flow'))).toBe('features');
    expect(activePrimaryTab(parseRoute('#/story'))).toBe('features');
    expect(activePrimaryTab(parseRoute('#/me'))).toBe('me');
    expect(activePrimaryTab(parseRoute('#/stats'))).toBe('me');
    expect(activePrimaryTab(parseRoute('#/settings'))).toBe('me');
  });

  it('renders a persistent Home stage with current book and single Start Arrow without mutating FSRS', async () => {
    const db = new LearningDb('r10-home-persist');
    const repository = new LearningRepository(db);
    try {
      const prefs = normalizePreferences({ bookId: 'book_cet4', mode: 'deep' }, fullLexicon.books);
      const html = renderToStaticMarkup(
        <HomePage repository={repository} catalog={catalog} preferences={prefs} configured />,
      );
      expect(html).toContain('DAY 08');
      expect(html).toContain('home-start-arrow');
      expect(html).toContain('大学英语四级');
      expect(html).toContain('开始学习');
      expect(html).not.toContain('分钟');
      expect(await db.sessionSnapshots.count()).toBe(0);
    } finally {
      await db.delete();
    }
  });

  it('renders Features hub (Flow + Story) and Me hub (Settings, Stats, Guide, About)', async () => {
    const db = new LearningDb('r10-hubs');
    const repository = new LearningRepository(db);
    try {
      const prefs = normalizePreferences(
        { bookId: 'book_zhongkao', mode: 'quick' },
        fullLexicon.books,
      );
      const featuresHtml = renderToStaticMarkup(<FeaturesPage activeBook={fullLexicon.books[0]} />);
      expect(featuresHtml).toContain('刷单词');
      expect(featuresHtml).toContain('词汇成篇');
      expect(featuresHtml).toContain('#/flow');
      expect(featuresHtml).toContain('#/story');

      const meSettingsHtml = renderToStaticMarkup(
        <MePage
          initialSection="settings"
          repository={repository}
          pwa={dummyPwa}
          books={fullLexicon.books}
          preferences={prefs}
          preferencesError={false}
          onPreferences={() => {}}
        />,
      );
      expect(meSettingsHtml).toContain('极速背诵（速记）');
      expect(meSettingsHtml).toContain('正常背诵（精学）');
      expect(meSettingsHtml).toContain('学习备份');

      const meGuideHtml = renderToStaticMarkup(
        <MePage
          initialSection="guide"
          repository={repository}
          pwa={dummyPwa}
          books={fullLexicon.books}
          preferences={prefs}
          preferencesError={false}
          onPreferences={() => {}}
        />,
      );
      expect(meGuideHtml).toContain('使用说明');

      const meAboutHtml = renderToStaticMarkup(
        <MePage
          initialSection="about"
          repository={repository}
          pwa={dummyPwa}
          books={fullLexicon.books}
          preferences={prefs}
          preferencesError={false}
          onPreferences={() => {}}
        />,
      );
      expect(meAboutHtml).toContain('关于作者');
      expect(meAboutHtml).toContain('背单词，本来就是一种艺术');
    } finally {
      await db.delete();
    }
  });

  it('persists Flow cursor/bookmarks independently and degrades gracefully when mnemonic is absent', () => {
    const stats = mnemonicStats();
    expect(stats.total).toBeGreaterThanOrEqual(50);
    expect(Object.keys(stats.byCategory).length).toBe(5);
    expect(getMnemonic('w_leave')).toBeDefined();
    expect(getMnemonic('w_nonexistent_id_99999')).toBeUndefined();

    let state = emptyFlowState();
    state = setBookCursor(state, 'book_zhongkao', 12);
    state = setBookCursor(state, 'book_cet4', 7);
    state = toggleFlowBookmark(
      state,
      {
        wordId: 'w_leave',
        senseId: fullLexicon.books[0]!.entries[0]!.requiredSenseIds[0]!,
        bookId: 'book_zhongkao',
      },
      now,
    );
    saveFlowState(state);

    const reloaded = loadFlowState();
    expect(reloaded.cursors.book_zhongkao).toBe(12);
    expect(reloaded.cursors.book_cet4).toBe(7);
    expect(Object.keys(reloaded.bookmarks)).toContain('w_leave');
    expect(localStorage.getItem(FLOW_STORAGE_KEY)).toContain('book_zhongkao');

    // FlowPage renders mnemonic when present (w_leave is entry 0 in zhongkao)
    const prefs = normalizePreferences({ bookId: 'book_zhongkao' }, fullLexicon.books);
    saveFlowState(setBookCursor(reloaded, 'book_zhongkao', 0));
    const withMnemonicHtml = renderToStaticMarkup(
      <FlowPage catalog={catalog} preferences={prefs} />,
    );
    expect(withMnemonicHtml).toContain('flow-mnemonic');

    // Graceful hide when mnemonic is absent
    const entryWithoutMnemonic = fullLexicon.books[0]!.entries.find(
      (entry) => !getMnemonic(entry.wordId, entry.requiredSenseIds[0]),
    )!;
    expect(entryWithoutMnemonic).toBeDefined();
    const singleWordCatalog = {
      ...catalog,
      books: [
        {
          ...fullLexicon.books[0]!,
          entries: [entryWithoutMnemonic],
        },
      ],
    };
    const withoutMnemonicHtml = renderToStaticMarkup(
      <FlowPage catalog={singleWordCatalog} preferences={prefs} />,
    );
    expect(withoutMnemonicHtml).not.toContain('flow-mnemonic');
  });

  it('supports Story Scheme C auto-recommendation, custom-word local tasks, external AI prompt, and independent persistence', () => {
    const recWithHistory = recommendStories(
      fullStories,
      catalog,
      ['w_estimate', 'w_nevertheless'],
      'cet6',
    );
    expect(recWithHistory[0]!.story.id).toBe('after-the-last-bus');
    expect(recWithHistory[0]!.matchedWordIds).toContain('w_estimate');

    const recColdStart = recommendStories(fullStories, catalog, [], 'zhongkao');
    expect(recColdStart.length).toBe(fullStories.length);

    const sampleIds = fullLexicon.books[0]!.entries.slice(0, 4).map((e) => e.wordId);
    const task = buildCustomReadingTask(catalog, 'book_zhongkao', sampleIds);
    expect(task).toBeDefined();
    expect(task!.story.paragraphs.length).toBe(4);
    expect(task!.story.exercises.length).toBeGreaterThanOrEqual(3);

    const prompt = buildExternalAiPrompt(
      sampleIds.map((wid) => {
        const entry = fullLexicon.books[0]!.entries.find((e) => e.wordId === wid)!;
        const resolved = catalog.getSense(entry.requiredSenseIds[0]!)!;
        return { headword: resolved.word.headword, coreMeaningZh: resolved.sense.coreMeaningZh };
      }),
      '中考英语',
    );
    expect(prompt).toContain('中考英语');
    expect(prompt).toContain('leave');

    recordCompletedStory({
      storyId: 'after-the-last-bus',
      completedAt: now,
      correctCount: 3,
      totalCount: 3,
      masteredSenseIds: ['w_estimate.s1', 'w_nevertheless.s1'],
    });
    saveCustomReadingTask({
      id: task!.id,
      bookId: 'book_zhongkao',
      wordIds: sampleIds,
      createdAt: now,
    });
    const st = readStoryStore();
    expect(st.completedStories['after-the-last-bus']?.correctCount).toBe(3);
    expect(st.customTasks.length).toBe(1);
    expect(localStorage.getItem(STORY_STORAGE_KEY)).toContain('after-the-last-bus');

    const storyHtml = renderToStaticMarkup(
      <StoryPage catalog={catalog} bookId="book_cet6" recentWordIds={['w_estimate']} />,
    );
    expect(storyHtml).toContain('推荐');
    expect(storyHtml).toContain('自选');
    expect(storyHtml).toContain('导入');
  });

  it('guarantees Flow and Story never pollute FSRS tables and preserves legacy backup compatibility', async () => {
    const db = new LearningDb('r10-isolation-check');
    const restoredDb = new LearningDb('r10-isolation-restore');
    try {
      const senseId = fullLexicon.books[0]!.entries[0]!.requiredSenseIds[0]!;
      const initial = newProgress(senseId);
      const log = makeReviewLog(initial, {
        id: 'r10-sess-1:1',
        sessionId: 'r10-sess-1',
        observedAt: now,
        utcOffsetMinutes: 480,
        evidence: { kind: 'subjective', grade: 'good' },
        sameSessionFailures: 0,
      });
      await db.reviewLogs.add(log);
      await db.senseProgress.add(applyReview(initial, log));

      const beforeProgress = await db.senseProgress.toArray();
      const beforeLogs = await db.reviewLogs.toArray();
      const beforeSessions = await db.sessionSnapshots.toArray();

      saveFlowState(setBookCursor(emptyFlowState(), 'book_zhongkao', 3));
      recordCompletedStory({
        storyId: 'rain-at-the-workshop',
        completedAt: now,
        correctCount: 4,
        totalCount: 4,
        masteredSenseIds: ['w_rain.s1'],
      });
      renderToStaticMarkup(
        <FlowPage
          catalog={catalog}
          preferences={normalizePreferences({ bookId: 'book_zhongkao' }, fullLexicon.books)}
        />,
      );
      renderToStaticMarkup(
        <StoryPage catalog={catalog} bookId="book_zhongkao" recentWordIds={['w_leave']} />,
      );

      expect(await db.senseProgress.toArray()).toEqual(beforeProgress);
      expect(await db.reviewLogs.toArray()).toEqual(beforeLogs);
      expect(await db.sessionSnapshots.toArray()).toEqual(beforeSessions);

      const backupJson = await exportBackup(db);
      await importBackup(restoredDb, backupJson);
      expect(await restoredDb.reviewLogs.toArray()).toEqual(beforeLogs);
      expect((await restoredDb.senseProgress.get(senseId))?.card?.reps).toBe(1);
    } finally {
      await db.delete();
      await restoredDb.delete();
    }
  });
});
