import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { wordHref } from '../../app/routes';
import {
  BookmarkIcon,
  ChevronDownIcon,
  ChevronUpIcon,
  RefreshIcon,
  SearchIcon,
} from '../../components/Icons';
import { getMnemonic } from '../../content/mnemonics';
import type { StudyPreferences } from '../../data/studyPreferences';
import { EditorialAccent, EditorialScene } from '../study/EditorialScene';
import { editorialArt } from '../study/editorialAssets';
import type { StudyCatalog } from '../study/studyFlow';
import { selectWordComposition } from '../wordVisual/composition';
import flowPrism from '../../assets/weekday08/flow-prism-800.webp';
import flowStrata from '../../assets/weekday08/flow-strata-800.webp';
import { WordPlate } from '../wordVisual/WordPlate';
import {
  filterFlowWords,
  flowWords,
  moveFlow,
  remainingFlowCount,
  type FlowViewFilter,
} from './flowSelection';
import {
  getBookCursor,
  isFlowBookmarked,
  loadFlowState,
  saveFlowState,
  setBookCursor,
  toggleFlowBookmark,
} from './flowStorage';

type FlowPageProps = { catalog: StudyCatalog; preferences: StudyPreferences };

export function FlowPage(props: FlowPageProps) {
  return <BookFlow key={props.preferences.bookId} {...props} />;
}

function BookFlow({ catalog, preferences }: FlowPageProps) {
  const items = useMemo(
    () => flowWords(catalog, preferences.bookId),
    [catalog, preferences.bookId],
  );
  const [flowState, setFlowState] = useState(loadFlowState);
  const [filter, setFilter] = useState<FlowViewFilter>('all');
  const [cursor, setCursor] = useState(() =>
    getBookCursor(flowState, preferences.bookId, items.length),
  );
  const [detailsExpanded, setDetailsExpanded] = useState(true);
  const [paused, setPaused] = useState(false);
  const touchStartY = useRef<number | null>(null);
  const wheelLock = useRef(0);

  const bookmarkedCount = useMemo(
    () => items.filter(({ word }) => isFlowBookmarked(flowState, word.wordId)).length,
    [items, flowState],
  );

  const visibleItems = useMemo(
    () => filterFlowWords(items, filter, flowState.bookmarks),
    [items, filter, flowState.bookmarks],
  );

  const safeCursor =
    visibleItems.length > 0 ? Math.max(0, Math.min(cursor, visibleItems.length - 1)) : 0;
  const current = visibleItems[safeCursor];
  const upcoming = visibleItems.slice(safeCursor + 1, safeCursor + 3);

  const stepCursor = useCallback(
    (offset: -1 | 1) => {
      const nextIndex = moveFlow(safeCursor, offset, visibleItems.length);
      if (nextIndex === safeCursor) return;
      setCursor(nextIndex);
      if (filter === 'all') {
        const nextState = setBookCursor(flowState, preferences.bookId, nextIndex);
        setFlowState(nextState);
        saveFlowState(nextState);
      }
    },
    [safeCursor, visibleItems.length, filter, flowState, preferences.bookId],
  );

  const jumpTo = useCallback(
    (targetIndex: number) => {
      const clamped = Math.max(0, Math.min(targetIndex, visibleItems.length - 1));
      setCursor(clamped);
      if (filter === 'all') {
        const nextState = setBookCursor(flowState, preferences.bookId, clamped);
        setFlowState(nextState);
        saveFlowState(nextState);
      }
    },
    [visibleItems.length, filter, flowState, preferences.bookId],
  );

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (paused) return;
      const tag = (event.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (event.key === 'ArrowDown' || event.key === 'j') {
        event.preventDefault();
        stepCursor(1);
      } else if (event.key === 'ArrowUp' || event.key === 'k') {
        event.preventDefault();
        stepCursor(-1);
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [paused, stepCursor]);

  if (items.length === 0) {
    return (
      <section className="editorial-paper empty-state">
        <h1>刷单词</h1>
        <p role="status">当前词书没有可浏览的词。</p>
        <a className="ui-btn ui-btn-primary" href="#/books">
          选择词书
        </a>
      </section>
    );
  }

  if (!current) {
    return (
      <section className="editorial-paper empty-state" aria-labelledby="flow-empty-title">
        <h1 id="flow-empty-title">刷单词</h1>
        <p role="status">还没有收藏的词汇。浏览时点击「收藏」即可收录到这里。</p>
        <button
          type="button"
          className="ui-btn ui-btn-primary"
          onClick={() => {
            setFilter('all');
            setCursor(getBookCursor(flowState, preferences.bookId, items.length));
          }}
        >
          返回全部词汇
        </button>
      </section>
    );
  }

  const { word, sense } = current;
  const source = catalog.sourceDetails(preferences.bookId, word.wordId, sense.senseId);
  const headword = source?.headword ?? word.headword;
  const pos = source?.pos || sense.pos;
  const art = preferences.theme === 'focus' ? undefined : editorialArt(sense);
  const mnemonic = getMnemonic(word.wordId, sense.senseId);
  const bookmarked = isFlowBookmarked(flowState, word.wordId);
  const remaining = remainingFlowCount(safeCursor, visibleItems.length);
  const atEnd = safeCursor === visibleItems.length - 1;
  const composition = selectWordComposition({
    wordId: word.wordId,
    headword,
    pos,
    expandedCount: source?.expanded.length ?? 0,
    inflectionCount: word.inflections ? Object.keys(word.inflections).length : 0,
    mnemonicCategory: mnemonic?.category,
    hasExample: Boolean(sense.basicExample),
  });

  const plateArtwork =
    !art && preferences.theme === 'art'
      ? composition === 'contrast'
        ? flowStrata
        : composition === 'kinetic' || composition === 'editorial_split'
          ? flowPrism
          : undefined
      : undefined;

  function handleToggleBookmark() {
    const nextState = toggleFlowBookmark(flowState, {
      wordId: word.wordId,
      senseId: sense.senseId,
      bookId: preferences.bookId,
    });
    setFlowState(nextState);
    saveFlowState(nextState);
  }

  function handleFilterChange(nextFilter: FlowViewFilter) {
    setFilter(nextFilter);
    if (nextFilter === 'all') {
      setCursor(getBookCursor(flowState, preferences.bookId, items.length));
    } else {
      setCursor(0);
    }
  }

  return (
    <section
      className="study-poster flow-reel-stage"
      data-surface={art ?? 'paper'}
      data-composition={composition}
      data-flow-paused={paused || undefined}
      aria-labelledby="flow-title"
      onWheel={(event) => {
        if (paused) return;
        const now = Date.now();
        if (now - wheelLock.current < 260) return;
        if (Math.abs(event.deltaY) < 42) return;
        wheelLock.current = now;
        stepCursor(event.deltaY > 0 ? 1 : -1);
      }}
      onTouchStart={(event) => {
        if (paused) return;
        touchStartY.current = event.touches[0]?.clientY ?? null;
      }}
      onTouchEnd={(event) => {
        const startY = touchStartY.current;
        touchStartY.current = null;
        const endY = event.changedTouches[0]?.clientY;
        if (paused || startY === null || endY === undefined) return;
        const delta = startY - endY;
        if (Math.abs(delta) > 54) stepCursor(delta > 0 ? 1 : -1);
      }}
    >
      {art && (
        <EditorialScene
          key={word.wordId}
          id={art}
          motion={paused ? 'static' : preferences.motion}
          showcase
        />
      )}

      <header className="poster-top-bar flow-topbar">
        <div className="flow-header-meta">
          <div className="flow-title-row">
            <h1 className="feature-label" id="flow-title">
              刷词
            </h1>
            <a className="flow-index-link" href="#/lexicon" aria-label="打开词库搜索">
              <SearchIcon size={15} />
              <span>检索</span>
            </a>
          </div>
          <div className="flow-filter" role="group" aria-label="浏览范围">
            <button
              type="button"
              className="flow-chip"
              aria-pressed={filter === 'all'}
              onClick={() => handleFilterChange('all')}
            >
              全部
            </button>
            <button
              type="button"
              className="flow-chip"
              aria-pressed={filter === 'bookmarked'}
              onClick={() => handleFilterChange('bookmarked')}
            >
              已收藏 ({bookmarkedCount})
            </button>
          </div>
        </div>
        <div className="flow-progress" role="status">
          <span className="flow-count">
            浏览 {safeCursor + 1} / {visibleItems.length}
          </span>
          <span className="flow-remaining">剩余 {remaining} 词</span>
        </div>
      </header>
      <div className="flow-transport">
        <button
          className="editorial-pill"
          type="button"
          aria-pressed={paused}
          onClick={() => setPaused((value) => !value)}
        >
          {paused ? '继续滑动' : '暂停滑动'}
        </button>
        <a className="editorial-pill" href="#/features">
          退出刷词
        </a>
      </div>

      <div className="poster-composition flow-card-stage">
        <WordPlate
          key={word.wordId}
          composition={composition}
          wordId={word.wordId}
          headword={headword}
          pos={pos}
          coreMeaningZh={sense.coreMeaningZh}
          pronunciation={source?.pronunciation}
          fallbackPronunciation={word.pronunciation}
          expanded={source?.expanded}
          inflections={word.inflections}
          example={sense.basicExample}
          mnemonic={mnemonic}
          displayOrder={safeCursor + 1}
          showDetails={detailsExpanded}
          hasArtBackdrop={Boolean(art)}
          heroArtwork={plateArtwork}
        />
        {art && (
          <EditorialAccent
            key={word.wordId}
            id={art}
            motion={paused ? 'static' : preferences.motion}
          />
        )}

        <div className="flow-card-tools">
          <button
            type="button"
            className="editorial-pill"
            aria-expanded={detailsExpanded}
            onClick={() => setDetailsExpanded((open) => !open)}
          >
            {detailsExpanded ? <ChevronUpIcon size={15} /> : <ChevronDownIcon size={15} />}
            <span>{detailsExpanded ? '收起详情' : '展开详情'}</span>
          </button>
          <button
            type="button"
            className="editorial-pill"
            aria-pressed={bookmarked}
            onClick={handleToggleBookmark}
          >
            <BookmarkIcon size={15} filled={bookmarked} />
            <span>{bookmarked ? '已收藏' : '收藏'}</span>
          </button>
          <a className="editorial-pill" href={wordHref(word.wordId, preferences.bookId)}>
            单词详情
          </a>
        </div>

        {upcoming.length > 0 && (
          <div className="flow-upcoming-rail" aria-label="接下来的词汇">
            <span className="flow-upcoming-label">向下继续浏览</span>
            <div className="flow-upcoming-chips">
              {upcoming.map((item, offset) => (
                <button
                  key={item.word.wordId}
                  type="button"
                  className="flow-upcoming-item"
                  onClick={() => jumpTo(safeCursor + offset + 1)}
                >
                  <strong lang="en">{item.word.headword}</strong>
                  <span>{item.sense.coreMeaningZh}</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      <footer className="flow-footer">
        {atEnd && (
          <div className="flow-end-state" role="status">
            <p>已到词书末尾。</p>
            <button type="button" className="editorial-pill" onClick={() => jumpTo(0)}>
              <RefreshIcon size={15} />
              <span>回到首词</span>
            </button>
          </div>
        )}
        <div className="poster-control-dock actions">
          <button type="button" disabled={safeCursor === 0} onClick={() => stepCursor(-1)}>
            <ChevronUpIcon size={16} />
            <span>上一词</span>
          </button>
          <button
            type="button"
            className="primary-action"
            disabled={atEnd}
            onClick={() => stepCursor(1)}
          >
            <span>下一词</span>
            <ChevronDownIcon size={16} />
          </button>
        </div>
      </footer>
    </section>
  );
}
