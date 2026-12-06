import 'fake-indexeddb/auto';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { lexicon as fullLexicon } from '../data/editions/full/product';
import { activePrimaryTab, parseRoute, wordHref } from '../src/app/routes';
import type { PwaState } from '../src/app/usePwa';
import { getMnemonic } from '../src/content/mnemonics';
import { LearningDb } from '../src/data/learningDb';
import { LearningRepository } from '../src/data/learningRepository';
import { createCatalog } from '../src/data/lexicon/catalog';
import { normalizePreferences } from '../src/data/studyPreferences';
import { BooksPage } from '../src/features/books/BooksPage';
import {
  LexiconBrowsePage,
  buildLexiconRows,
  computeVirtualWindow,
  filterLexiconRows,
} from '../src/features/lexicon/LexiconBrowsePage';
import { MePage } from '../src/features/me/MePage';
import { StudyStep } from '../src/features/study/StudyPage';
import { WordDetailPage } from '../src/features/word/WordDetailPage';
import {
  selectWordComposition,
  type WordCompositionId,
} from '../src/features/wordVisual/composition';

const catalog = createCatalog(fullLexicon);
const dummyPwa: PwaState = {
  cache: 'ready',
  install: 'unavailable',
  canCheck: false,
  checking: false,
  notice: '',
  requestInstall: async () => undefined,
  checkForUpdate: async () => undefined,
};

describe('V1 complete visual system and 16 core pages', () => {
  it('resolves V1 routes for Books, Lexicon, Word Detail, and Me sub-sections', () => {
    expect(parseRoute('#/books')).toEqual({ page: 'books' });
    expect(parseRoute('#/me/books')).toEqual({ page: 'books' });
    expect(parseRoute('#/lexicon')).toEqual({ page: 'lexicon' });
    expect(parseRoute('#/me/backup')).toEqual({ page: 'me', section: 'backup' });
    expect(parseRoute(wordHref('w_leave', 'book_zhongkao'))).toEqual({
      page: 'word',
      bookId: 'book_zhongkao',
      wordId: 'w_leave',
    });
    expect(activePrimaryTab(parseRoute('#/books'))).toBe('me');
    expect(activePrimaryTab(parseRoute('#/lexicon'))).toBe('features');
    expect(activePrimaryTab(parseRoute('#/word/w_leave'))).toBe('features');
  });

  it('deterministically selects diverse visual compositions across 8 masters and handles long words', () => {
    const cet6 = fullLexicon.books.find((b) => b.category === 'cet6')!;
    const seen = new Set<WordCompositionId>();

    // Verify determinism & coverage across real CET-6 entries
    for (const entry of cet6.entries.slice(0, 300)) {
      const resolved = catalog.getSense(entry.requiredSenseIds[0]!)!;
      const mn = getMnemonic(entry.wordId, resolved.sense.senseId);
      const signals = {
        wordId: entry.wordId,
        headword: entry.sourceDetails?.headword ?? resolved.word.headword,
        pos: entry.sourceDetails?.pos ?? resolved.sense.pos,
        expandedCount: entry.sourceDetails?.expanded.length ?? 0,
        inflectionCount: resolved.word.inflections
          ? Object.keys(resolved.word.inflections).length
          : 0,
        mnemonicCategory: mn?.category,
        hasExample: Boolean(resolved.sense.basicExample),
      };
      const first = selectWordComposition(signals);
      const second = selectWordComposition(signals);
      expect(first).toBe(second);
      seen.add(first);
    }
    // Quick mode maps to minimal
    seen.add(selectWordComposition({ wordId: 'w_test', headword: 'test', mode: 'quick' }));
    // At least 7 distinct visual templates naturally emerge across the lexicon
    expect(seen.size).toBeGreaterThanOrEqual(7);

    // Long word renders with data-long and data-xl attributes in WordDetailPage
    const longEntry = cet6.entries.find(
      (e) => (e.sourceDetails?.headword ?? '').length >= 15,
    )!;
    expect(longEntry).toBeDefined();
    const prefs = normalizePreferences({ bookId: cet6.bookId }, fullLexicon.books);
    const detailHtml = renderToStaticMarkup(
      <WordDetailPage
        catalog={catalog}
        wordId={longEntry.wordId}
        bookId={cet6.bookId}
        preferences={prefs}
      />,
    );
    expect(detailHtml).toContain('data-long="true"');
    expect(detailHtml).toContain('data-xl="true"');
    expect(detailHtml).toContain('word-plate');
  });

  it('supports large-lexicon search and virtualized scrolling window without mounting all 5,548 rows', () => {
    const cet6 = fullLexicon.books.find((b) => b.category === 'cet6')!;
    const rows = buildLexiconRows(catalog, cet6.bookId, new Set());
    expect(rows.length).toBe(5548);

    const win = computeVirtualWindow(rows.length, 0);
    expect(win.end - win.start).toBeLessThan(25);
    expect(win.totalHeight).toBe(5548 * 76);

    const scrolled = computeVirtualWindow(rows.length, 76 * 1000);
    expect(scrolled.start).toBeGreaterThan(990);
    expect(scrolled.end - scrolled.start).toBeLessThan(25);

    const searched = filterLexiconRows(rows, 'abandon', 'all');
    expect(searched.some((r) => r.headword.toLowerCase().includes('abandon'))).toBe(true);

    const noHit = filterLexiconRows(rows, 'zzzzz_no_such_word_999', 'all');
    expect(noHit.length).toBe(0);

    const prefs = normalizePreferences({ bookId: cet6.bookId }, fullLexicon.books);
    const browseHtml = renderToStaticMarkup(
      <LexiconBrowsePage catalog={catalog} preferences={prefs} />,
    );
    expect(browseHtml).toContain('词库搜索与浏览');
    expect(browseHtml).toContain('virtual-list-viewport');
    expect(browseHtml).toContain('5,548');
  });

  it('renders Books gallery, Me overview & Backup view, and distinct quick/deep Study stages', async () => {
    const db = new LearningDb('v1-pages-test');
    const repo = new LearningRepository(db);
    try {
      const prefs = normalizePreferences({ bookId: 'book_zhongkao' }, fullLexicon.books);

      const booksHtml = renderToStaticMarkup(
        <BooksPage
          repository={repo}
          catalog={catalog}
          preferences={prefs}
          onSelectBook={() => {}}
        />,
      );
      expect(booksHtml).toContain('词书选择');
      expect(booksHtml).toContain('中考英语');
      expect(booksHtml).toContain('考研英语');

      const meOverviewHtml = renderToStaticMarkup(
        <MePage
          initialSection="overview"
          repository={repo}
          catalog={catalog}
          pwa={dummyPwa}
          books={fullLexicon.books}
          preferences={prefs}
          preferencesError={false}
          onPreferences={() => {}}
        />,
      );
      expect(meOverviewHtml).toContain('词书选择');
      expect(meOverviewHtml).toContain('数据备份与恢复');
      expect(meOverviewHtml).toContain('学习统计');

      const meBackupHtml = renderToStaticMarkup(
        <MePage
          initialSection="backup"
          repository={repo}
          catalog={catalog}
          pwa={dummyPwa}
          books={fullLexicon.books}
          preferences={prefs}
          preferencesError={false}
          onPreferences={() => {}}
        />,
      );
      expect(meBackupHtml).toContain('数据备份与恢复');
      expect(meBackupHtml).toContain('导出备份');

      const firstEntry = fullLexicon.books[0]!.entries[0]!;
      const step = {
        kind: 'step' as const,
        senseId: firstEntry.requiredSenseIds[0]!,
        wordId: firstEntry.wordId,
        answerVisible: true,
        phase: 'contact' as const,
        attemptId: 'v1:0',
        depthStage: 0 as const,
        exposureNumber: 1,
        choiceIds: undefined,
        evidence: undefined,
      };
      const quickHtml = renderToStaticMarkup(
        <StudyStep
          step={step}
          catalog={catalog}
          mode="quick"
          bookId={fullLexicon.books[0]!.bookId}
          onAction={() => {}}
        />,
      );
      const deepHtml = renderToStaticMarkup(
        <StudyStep
          step={step}
          catalog={catalog}
          mode="deep"
          bookId={fullLexicon.books[0]!.bookId}
          onAction={() => {}}
        />,
      );
      expect(quickHtml).toContain('study-mode-quick');
      expect(quickHtml).toContain('极速背诵');
      expect(deepHtml).toContain('study-mode-deep');
      expect(deepHtml).toContain('正常背诵');
    } finally {
      await db.delete();
    }
  });
});
