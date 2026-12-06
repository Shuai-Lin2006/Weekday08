import { useMemo, useRef, useState } from 'react';
import { wordHref } from '../../app/routes';
import { BackHeader } from '../../components/BackHeader';
import {
  BookmarkIcon,
  ChevronRightIcon,
  SearchIcon,
  SparklesIcon,
  XIcon,
} from '../../components/Icons';
import { getMnemonic } from '../../content/mnemonics';
import type { StudyPreferences } from '../../data/studyPreferences';
import { loadFlowState } from '../flow/flowStorage';
import type { StudyCatalog } from '../study/studyFlow';
import { formatPronunciationLines } from '../wordVisual/composition';

type LexiconFilter = 'all' | 'mnemonic' | 'bookmarked';

export type LexiconListRow = {
  wordId: string;
  senseId: string;
  headword: string;
  pos: string;
  coreMeaningZh: string;
  ipa: string;
  displayOrder: number;
  hasMnemonic: boolean;
  bookmarked: boolean;
};

const ROW_HEIGHT = 76;
const VIEWPORT_HEIGHT = 540;
const OVERSCAN = 6;

export function buildLexiconRows(
  catalog: StudyCatalog,
  bookId: string,
  bookmarkedIds: ReadonlySet<string>,
): LexiconListRow[] {
  const book = catalog.books.find((item) => item.bookId === bookId) ?? catalog.books[0];
  if (!book) return [];
  const rows: LexiconListRow[] = [];
  for (let i = 0; i < book.entries.length; i += 1) {
    const entry = book.entries[i]!;
    const senseId = entry.requiredSenseIds[0];
    if (!senseId) continue;
    const resolved = catalog.getSense(senseId);
    if (!resolved) continue;
    const source = entry.sourceDetails;
    const ipaLines = formatPronunciationLines(source?.pronunciation, resolved.word.pronunciation);
    rows.push({
      wordId: entry.wordId,
      senseId,
      headword: source?.headword ?? resolved.word.headword,
      pos: source?.pos || resolved.sense.pos,
      coreMeaningZh: resolved.sense.coreMeaningZh,
      ipa: ipaLines[0]?.ipa ?? '',
      displayOrder: entry.displayOrder ?? i + 1,
      hasMnemonic: Boolean(getMnemonic(entry.wordId, senseId)),
      bookmarked: bookmarkedIds.has(entry.wordId),
    });
  }
  return rows;
}

export function filterLexiconRows(
  rows: readonly LexiconListRow[],
  query: string,
  filter: LexiconFilter,
): LexiconListRow[] {
  const q = query.trim().toLowerCase();
  return rows.filter((row) => {
    if (filter === 'mnemonic' && !row.hasMnemonic) return false;
    if (filter === 'bookmarked' && !row.bookmarked) return false;
    if (!q) return true;
    return (
      row.headword.toLowerCase().includes(q) ||
      row.coreMeaningZh.toLowerCase().includes(q) ||
      row.pos.toLowerCase().includes(q)
    );
  });
}

export function computeVirtualWindow(
  totalCount: number,
  scrollTop: number,
  viewportHeight = VIEWPORT_HEIGHT,
  rowHeight = ROW_HEIGHT,
  overscan = OVERSCAN,
) {
  if (totalCount === 0) return { start: 0, end: 0, totalHeight: 0 };
  const visibleStart = Math.floor(scrollTop / rowHeight);
  const visibleCount = Math.ceil(viewportHeight / rowHeight);
  const start = Math.max(0, visibleStart - overscan);
  const end = Math.min(totalCount, visibleStart + visibleCount + overscan);
  return { start, end, totalHeight: totalCount * rowHeight };
}

export function LexiconBrowsePage({
  catalog,
  preferences,
}: {
  catalog: StudyCatalog;
  preferences: StudyPreferences;
}) {
  const [activeBookId, setActiveBookId] = useState(
    () =>
      catalog.books.find((b) => b.bookId === preferences.bookId)?.bookId ??
      catalog.books[0]?.bookId ??
      '',
  );
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<LexiconFilter>('all');
  const [scrollTop, setScrollTop] = useState(0);
  const [bookmarkedIds, setBookmarkedIds] = useState<ReadonlySet<string>>(
    () => new Set(Object.keys(loadFlowState().bookmarks)),
  );
  const scrollerRef = useRef<HTMLDivElement>(null);

  const allRows = useMemo(
    () => buildLexiconRows(catalog, activeBookId, bookmarkedIds),
    [catalog, activeBookId, bookmarkedIds],
  );
  const filtered = useMemo(
    () => filterLexiconRows(allRows, query, filter),
    [allRows, query, filter],
  );

  const win = computeVirtualWindow(filtered.length, scrollTop);
  const visibleSlice = filtered.slice(win.start, win.end);

  function resetScroll() {
    setScrollTop(0);
    if (scrollerRef.current) scrollerRef.current.scrollTop = 0;
  }

  return (
    <section className="lexicon-page" aria-labelledby="lexicon-title">
      <BackHeader
        href="#/features"
        backLabel="功能"
        kicker="DAY 08 · INDEX"
        title="词库搜索与浏览"
        titleId="lexicon-title"
      />

      {catalog.books.length > 1 && (
        <div className="pill-scroller" role="tablist" aria-label="选择检索词书">
          {catalog.books.map((book) => (
            <button
              key={book.bookId}
              type="button"
              role="tab"
              className="filter-pill"
              aria-selected={book.bookId === activeBookId}
              onClick={() => {
                setActiveBookId(book.bookId);
                setBookmarkedIds(new Set(Object.keys(loadFlowState().bookmarks)));
                resetScroll();
              }}
            >
              {book.title}
            </button>
          ))}
        </div>
      )}

      <div className="lexicon-search-bar">
        <SearchIcon size={18} className="search-icon" />
        <label className="sr-only" htmlFor="lexicon-search-input">
          搜索英文单词、中文释义或词性
        </label>
        <input
          id="lexicon-search-input"
          type="search"
          value={query}
          placeholder="搜索英文、中文释义或词性…"
          autoComplete="off"
          onChange={(event) => {
            setQuery(event.currentTarget.value);
            resetScroll();
          }}
        />
        {query && (
          <button
            type="button"
            className="icon-clear-btn"
            aria-label="清空搜索"
            onClick={() => {
              setQuery('');
              resetScroll();
            }}
          >
            <XIcon size={16} />
          </button>
        )}
      </div>

      <div className="lexicon-toolbar">
        <div className="filter-group" role="group" aria-label="筛选条件">
          <button
            type="button"
            className="filter-pill"
            aria-pressed={filter === 'all'}
            onClick={() => {
              setFilter('all');
              resetScroll();
            }}
          >
            全部
          </button>
          <button
            type="button"
            className="filter-pill"
            aria-pressed={filter === 'mnemonic'}
            onClick={() => {
              setFilter('mnemonic');
              resetScroll();
            }}
          >
            <SparklesIcon size={14} />
            记忆灵感
          </button>
          <button
            type="button"
            className="filter-pill"
            aria-pressed={filter === 'bookmarked'}
            onClick={() => {
              setFilter('bookmarked');
              resetScroll();
            }}
          >
            <BookmarkIcon size={14} filled={filter === 'bookmarked'} />
            已收藏
          </button>
        </div>
        <span className="lexicon-count" role="status">
          匹配 {filtered.length.toLocaleString()} / {allRows.length.toLocaleString()} 词
        </span>
      </div>

      {filtered.length === 0 ? (
        <div className="empty-state" role="status">
          <SearchIcon size={28} />
          <p>{query ? `未找到与「${query}」匹配的词条。` : '当前筛选条件下暂无词条。'}</p>
          <button
            type="button"
            className="ui-btn ui-btn-ghost"
            onClick={() => {
              setQuery('');
              setFilter('all');
              resetScroll();
            }}
          >
            重置筛选
          </button>
        </div>
      ) : (
        <div
          ref={scrollerRef}
          className="virtual-list-viewport"
          style={{ height: `${VIEWPORT_HEIGHT}px` }}
          onScroll={(event) => setScrollTop(event.currentTarget.scrollTop)}
          aria-label="词条虚拟滚动列表"
        >
          <div className="virtual-list-spacer" style={{ height: `${win.totalHeight}px` }}>
            {visibleSlice.map((row, idx) => {
              const absoluteIndex = win.start + idx;
              return (
                <a
                  key={row.wordId}
                  href={wordHref(row.wordId, activeBookId)}
                  className="lexicon-row"
                  style={{
                    height: `${ROW_HEIGHT}px`,
                    transform: `translateY(${absoluteIndex * ROW_HEIGHT}px)`,
                  }}
                >
                  <div className="lexicon-row-main">
                    <div className="lexicon-row-head">
                      <span className="lexicon-row-word" lang="en">
                        {row.headword}
                      </span>
                      {row.ipa && <span className="lexicon-row-ipa">/{row.ipa}/</span>}
                      {row.hasMnemonic && (
                        <span className="lexicon-mini-tag" title="含记忆灵感">
                          <SparklesIcon size={12} />
                        </span>
                      )}
                      {row.bookmarked && (
                        <span className="lexicon-mini-tag" title="已收藏">
                          <BookmarkIcon size={12} filled />
                        </span>
                      )}
                    </div>
                    <p className="lexicon-row-meaning">
                      {row.pos && <span className="lexicon-row-pos">{row.pos}</span>}{' '}
                      {row.coreMeaningZh}
                    </p>
                  </div>
                  <ChevronRightIcon size={16} className="lexicon-row-chevron" />
                </a>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
