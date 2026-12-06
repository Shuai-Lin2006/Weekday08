import { useMemo, useState } from 'react';
import { stories } from '@stories';
import {
  ArrowLeftIcon,
  CheckIcon,
  CopyIcon,
  FeatherIcon,
  FileTextIcon,
  RefreshIcon,
  SearchIcon,
  SparklesIcon,
  XIcon,
} from '../../components/Icons';
import type { ClozeExercise, Story } from '../../content/stories/types';
import type { StudyCatalog } from '../study/studyFlow';
import { storyCoverArtwork } from './storyCoverArtwork';
import {
  buildCustomReadingTask,
  buildExternalAiPrompt,
  checkCloze,
  estimateReadingMinutes,
  recommendStories,
  storyTargetSenseIds,
  type CustomReadingTask,
  type PromptWord,
} from './storyFlow';
import { SAMPLE_IMPORT_JSON, parseExternalAiStory } from './storyImport';
import {
  completeCustomReadingTask,
  deleteImportedStory,
  readStoryStore,
  recordCompletedStory,
  saveCustomReadingTask,
  saveImportedStory,
  type CompletedStoryRecord,
  type StoryStoreState,
} from './storyStorage';

export type ClozeCompletionResult = {
  correctCount: number;
  totalCount: number;
  masteredSenseIds: readonly string[];
};

export function ClozePractice({
  exercise,
  exercises,
  onComplete,
  onReturn,
}: {
  exercise?: ClozeExercise;
  exercises?: readonly ClozeExercise[];
  onComplete?: (result: ClozeCompletionResult) => void;
  onReturn: () => void;
}) {
  const items = exercises && exercises.length > 0 ? exercises : exercise ? [exercise] : [];
  const [index, setIndex] = useState(0);
  const [input, setInput] = useState('');
  const [status, setStatus] = useState<ReturnType<typeof checkCloze> | 'ready' | 'revealed'>(
    'ready',
  );
  const [outcomes, setOutcomes] = useState<Record<number, 'correct' | 'revealed'>>({});
  const [finished, setFinished] = useState(false);

  const current = items[index];
  if (!current) {
    return (
      <section className="story-cloze-card" aria-labelledby="cloze-title">
        <h3 id="cloze-title">语境填空</h3>
        <p role="status">当前短文暂无填空练习。</p>
        <div className="actions">
          <button type="button" className="ui-btn ui-btn-ghost" onClick={onReturn}>
            返回短文
          </button>
        </div>
      </section>
    );
  }

  const complete = status === 'correct' || status === 'revealed';
  const isLast = index >= items.length - 1;

  function recordOutcome(outcome: 'correct' | 'revealed') {
    setOutcomes((prev) => ({ ...prev, [index]: outcome }));
  }

  function finishPractice(finalOutcomes: Record<number, 'correct' | 'revealed'>) {
    const correctCount = Object.values(finalOutcomes).filter((item) => item === 'correct').length;
    const masteredSenseIds = items.flatMap((item, itemIndex) =>
      finalOutcomes[itemIndex] === 'correct' && item.senseId ? [item.senseId] : [],
    );
    setFinished(true);
    onComplete?.({
      correctCount,
      totalCount: items.length,
      masteredSenseIds,
    });
  }

  function resetAll() {
    setIndex(0);
    setInput('');
    setStatus('ready');
    setOutcomes({});
    setFinished(false);
  }

  if (finished) {
    const correctCount = Object.values(outcomes).filter((item) => item === 'correct').length;
    const accuracy = items.length > 0 ? Math.round((correctCount / items.length) * 100) : 0;
    return (
      <section className="story-result-certificate" aria-labelledby="cloze-title">
        <span className="hub-kicker" lang="en">
          READING CHECK · COMPLETE
        </span>
        <h3 id="cloze-title">填空完成</h3>
        <div className="story-result-score">
          <strong>{accuracy}%</strong>
          <p role="status">
            本次共完成 {items.length} 题，独立答对 {correctCount} 题。
          </p>
        </div>
        <ul className="story-result-list">
          {items.map((item, itemIndex) => {
            const mastered = outcomes[itemIndex] === 'correct';
            return (
              <li
                key={itemIndex}
                className={mastered ? 'story-result-item is-mastered' : 'story-result-item'}
              >
                <span lang="en">{item.answer}</span>
                <span>{mastered ? '已掌握' : '已查看答案'}</span>
              </li>
            );
          })}
        </ul>
        <div className="actions">
          <button type="button" className="ui-btn ui-btn-primary" onClick={resetAll}>
            <RefreshIcon size={15} />
            <span>再练一次</span>
          </button>
          <button type="button" className="ui-btn ui-btn-ghost" onClick={onReturn}>
            返回短文
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className="story-cloze-card" aria-labelledby="cloze-title">
      <div className="story-cloze-header">
        <h3 id="cloze-title">
          语境填空
          {items.length > 1 ? `（第 ${index + 1} / ${items.length} 题）` : ''}
        </h3>
        {items.length > 1 && (
          <div className="story-step-dots" aria-hidden="true">
            {items.map((_, dotIdx) => (
              <span
                key={dotIdx}
                className={
                  dotIdx === index
                    ? 'story-dot is-current'
                    : outcomes[dotIdx]
                      ? 'story-dot is-done'
                      : 'story-dot'
                }
              />
            ))}
          </div>
        )}
      </div>

      <p className="story-cloze-sentence" lang="en">
        {current.before}
        <span className="story-blank" aria-label="空格">
          _____
        </span>
        {current.after}
      </p>
      <p className="story-cloze-hint">请用短文中的一个高亮词填空。{current.hint}</p>

      <form
        className="story-cloze-form"
        onSubmit={(event) => {
          event.preventDefault();
          if (complete) return;
          const nextStatus = checkCloze(input, current.answer);
          setStatus(nextStatus);
          if (nextStatus === 'correct') {
            recordOutcome('correct');
          }
        }}
      >
        <label className="story-input-label">
          <span>填入单词</span>
          <input
            lang="en"
            value={input}
            disabled={complete}
            maxLength={64}
            autoComplete="off"
            autoCapitalize="off"
            spellCheck={false}
            placeholder="输入目标英文词…"
            onChange={(event) => {
              setInput(event.currentTarget.value);
              setStatus('ready');
            }}
          />
        </label>
        <div className="actions">
          <button type="submit" className="ui-btn ui-btn-primary" disabled={complete}>
            核对
          </button>
          {!complete && (
            <button
              type="button"
              className="ui-btn ui-btn-ghost"
              onClick={() => {
                setStatus('revealed');
                recordOutcome('revealed');
              }}
            >
              查看答案
            </button>
          )}
          {complete && !isLast && (
            <button
              type="button"
              className="ui-btn ui-btn-primary"
              onClick={() => {
                setIndex((prev) => prev + 1);
                setInput('');
                setStatus('ready');
              }}
            >
              下一题
            </button>
          )}
          {complete && isLast && items.length > 1 && (
            <button
              type="button"
              className="ui-btn ui-btn-primary"
              onClick={() => {
                const finalOutcomes: Record<number, 'correct' | 'revealed'> = {
                  ...outcomes,
                  [index]: status === 'correct' ? 'correct' : 'revealed',
                };
                finishPractice(finalOutcomes);
              }}
            >
              查看成绩汇总
            </button>
          )}
          {complete && items.length === 1 && (
            <button
              type="button"
              className="ui-btn ui-btn-ghost"
              onClick={() => {
                setInput('');
                setStatus('ready');
              }}
            >
              再练一次
            </button>
          )}
          <button type="button" className="ui-btn ui-btn-ghost" onClick={onReturn}>
            返回短文
          </button>
        </div>
      </form>
      <p
        className={
          status === 'correct'
            ? 'story-feedback is-correct'
            : status === 'incorrect' || status === 'empty'
              ? 'story-feedback is-error'
              : 'story-feedback'
        }
        role="status"
      >
        {status === 'empty' && '请填入一个单词。'}
        {status === 'incorrect' && '还差一点，结合上下文再试一次。'}
        {status === 'correct' && '答对了。'}
        {status === 'revealed' && (
          <>
            答案是 <strong lang="en">{current.answer}</strong>。
          </>
        )}
      </p>
    </section>
  );
}

export function StoryReader({
  story,
  catalog,
  completion,
  recommendationReason,
  onComplete,
}: {
  story: Story;
  catalog: Pick<StudyCatalog, 'getSense'>;
  completion?: CompletedStoryRecord;
  recommendationReason?: string;
  onComplete?: (result: ClozeCompletionResult) => void;
}) {
  const [showTranslation, setShowTranslation] = useState(false);
  const [gloss, setGloss] = useState<string>();
  const [practising, setPractising] = useState(false);

  const cover = story.cover && storyCoverArtwork[story.cover];
  const exerciseList = story.exercises?.length ? story.exercises : [story.cloze];
  const targetSenseIds = useMemo(() => storyTargetSenseIds(story), [story]);
  const minutes = useMemo(() => estimateReadingMinutes(story), [story]);
  const masteredHeadwords = useMemo(() => {
    if (!completion?.masteredSenseIds.length) return [];
    const seen = new Set<string>();
    const words: string[] = [];
    for (const senseId of completion.masteredSenseIds) {
      const headword = catalog.getSense(senseId)?.word.headword;
      if (headword && !seen.has(headword)) {
        seen.add(headword);
        words.push(headword);
      }
    }
    return words;
  }, [catalog, completion]);

  return (
    <article className="story-reader-sheet" aria-labelledby="story-title">
      <header className="story-reader-header">
        <div className="story-meta-badges">
          {story.theme && <span className="story-badge">{story.theme}</span>}
          <span className="story-badge">约 {minutes} 分钟</span>
          {recommendationReason && (
            <span className="story-badge story-badge-accent">
              <SparklesIcon size={12} />
              {recommendationReason}
            </span>
          )}
          {completion && (
            <span className="story-badge story-badge-done">
              <CheckIcon size={12} />
              已读 · {completion.correctCount}/{completion.totalCount}
            </span>
          )}
        </div>
        <h2 id="story-title" className="story-title">
          {story.title}
        </h2>
      </header>

      {cover && !practising && (
        <img
          className="story-cover"
          data-cover={story.cover}
          src={cover.large}
          srcSet={`${cover.small} 480w, ${cover.large} 960w`}
          sizes="(min-width: 1100px) 700px, (min-width: 870px) 60vw, 90vw"
          width={960}
          height={640}
          alt=""
          loading="lazy"
          decoding="async"
        />
      )}

      {practising ? (
        <ClozePractice
          exercises={exerciseList}
          onComplete={onComplete}
          onReturn={() => setPractising(false)}
        />
      ) : (
        <>
          <div className="actions story-reader-controls">
            <button
              type="button"
              className="ui-btn ui-btn-ghost"
              aria-pressed={showTranslation}
              onClick={() => setShowTranslation((visible) => !visible)}
            >
              {showTranslation ? '隐藏译文' : '显示译文'}
            </button>
            <button
              type="button"
              className="ui-btn ui-btn-primary"
              onClick={() => {
                setGloss(undefined);
                setPractising(true);
              }}
            >
              语境填空（{exerciseList.length} 题）
            </button>
          </div>

          <div className="story-text">
            {story.paragraphs.map((paragraph, index) => (
              <div key={index} className="story-paragraph-block">
                <p lang="en">
                  {paragraph.en.map((segment, position) => {
                    if (typeof segment === 'string') return segment;
                    const sense = catalog.getSense(segment.senseId)?.sense;
                    if (!sense) return segment.text;
                    const id = `story-gloss-${index}-${position}`;
                    const open = gloss === id;
                    return (
                      <span key={id} className="story-term-wrap">
                        <button
                          type="button"
                          className="story-term"
                          aria-expanded={open}
                          aria-controls={open ? id : undefined}
                          onClick={() => setGloss(open ? undefined : id)}
                        >
                          {segment.text}
                        </button>
                        {open && (
                          <span className="story-gloss" lang="zh-CN" id={id} role="status">
                            {sense.pos ? `${sense.pos} ` : ''}
                            {sense.coreMeaningZh}
                          </span>
                        )}
                      </span>
                    );
                  })}
                </p>
                {showTranslation && (
                  <p className="story-translation" lang="zh-CN">
                    {paragraph.zh}
                  </p>
                )}
              </div>
            ))}
          </div>

          {completion && (
            <section className="story-mastery-box" aria-label="目标词掌握摘要">
              <p>
                目标词覆盖：{targetSenseIds.length} 个词义
                {masteredHeadwords.length > 0 && (
                  <>
                    ，已独立答对：
                    <strong lang="en">{masteredHeadwords.join(', ')}</strong>
                  </>
                )}
              </p>
            </section>
          )}
        </>
      )}
    </article>
  );
}

const BROWSE_PAGE_SIZE = 30;
type StoryTab = 'recommended' | 'custom' | 'import';

export function StoryPage({
  catalog,
  bookId,
  recentWordIds = [],
}: {
  catalog: StudyCatalog;
  bookId?: string;
  recentWordIds?: readonly string[];
}) {
  const [tab, setTab] = useState<StoryTab>('recommended');
  const [store, setStore] = useState<StoryStoreState>(() => readStoryStore());
  const [themeFilter, setThemeFilter] = useState<string>('全部');
  const [focusReading, setFocusReading] = useState(false);
  const [directoryQuery, setDirectoryQuery] = useState('');

  const defaultBook = catalog.books.find((item) => item.bookId === bookId) ?? catalog.books[0];
  const [customBookId, setCustomBookId] = useState(defaultBook?.bookId ?? '');

  const allRecommended = useMemo(
    () => recommendStories(stories, catalog, recentWordIds, defaultBook?.category),
    [catalog, defaultBook?.category, recentWordIds],
  );

  const availableThemes = useMemo(() => {
    const set = new Set<string>();
    for (const item of allRecommended) {
      if (item.story.theme) set.add(item.story.theme);
    }
    return ['全部', ...set];
  }, [allRecommended]);

  const filteredRecommended = useMemo(() => {
    const query = directoryQuery.normalize('NFKC').trim().toLowerCase();
    return allRecommended.filter(({ story }) => {
      if (themeFilter !== '全部' && story.theme !== themeFilter) return false;
      if (!query) return true;
      if (`${story.title} ${story.theme}`.toLowerCase().includes(query)) return true;
      return story.paragraphs.some(({ en }) =>
        en.some((part) => typeof part !== 'string' && part.text.toLowerCase().includes(query)),
      );
    });
  }, [allRecommended, themeFilter, directoryQuery]);

  const [storyId, setStoryId] = useState<string | undefined>(allRecommended[0]?.story.id);
  const currentRecommendation =
    filteredRecommended.find(({ story }) => story.id === storyId) ?? filteredRecommended[0];

  // Custom word reading state
  const activeCustomBook =
    catalog.books.find((item) => item.bookId === customBookId) ?? defaultBook;
  const [searchQuery, setSearchQuery] = useState('');
  const [visibleCount, setVisibleCount] = useState(BROWSE_PAGE_SIZE);
  const [selectedWordIds, setSelectedWordIds] = useState<string[]>([]);
  const [activeCustomTask, setActiveCustomTask] = useState<CustomReadingTask | null>(null);
  const [customMessage, setCustomMessage] = useState('');
  const [promptPreview, setPromptPreview] = useState('');

  // External AI import state
  const [importDraft, setImportDraft] = useState('');
  const [importMessage, setImportMessage] = useState<{
    text: string;
    error?: boolean;
  }>();
  const [activeImportedId, setActiveImportedId] = useState<string | null>(null);

  const activeImportedStory = useMemo(
    () => store.importedStories.find((s) => s.id === activeImportedId) ?? null,
    [store.importedStories, activeImportedId],
  );

  const bookWordItems = useMemo(() => {
    if (!activeCustomBook) return [];
    const items: {
      wordId: string;
      headword: string;
      pos: string;
      meaning: string;
    }[] = [];
    for (const entry of activeCustomBook.entries) {
      const senseId = entry.requiredSenseIds[0];
      if (!senseId) continue;
      const resolved = catalog.getSense(senseId);
      if (!resolved) continue;
      items.push({
        wordId: entry.wordId,
        headword: resolved.word.headword,
        pos: resolved.sense.pos,
        meaning: resolved.sense.coreMeaningZh,
      });
    }
    return items;
  }, [activeCustomBook, catalog]);

  const filteredBookWords = useMemo(() => {
    const keyword = searchQuery.trim().toLowerCase();
    if (!keyword) return bookWordItems;
    return bookWordItems.filter(
      (item) =>
        item.headword.toLowerCase().includes(keyword) ||
        item.meaning.toLowerCase().includes(keyword),
    );
  }, [bookWordItems, searchQuery]);

  const selectedWordDetails = useMemo(() => {
    const byId = new Map(bookWordItems.map((item) => [item.wordId, item]));
    return selectedWordIds
      .map((id) => byId.get(id))
      .filter((item): item is NonNullable<typeof item> => Boolean(item));
  }, [bookWordItems, selectedWordIds]);

  function toggleWordSelection(wordId: string) {
    setCustomMessage('');
    setSelectedWordIds((prev) => {
      if (prev.includes(wordId)) return prev.filter((id) => id !== wordId);
      if (prev.length >= 6) {
        setCustomMessage('每次最多选择 6 个目标词。');
        return prev;
      }
      return [...prev, wordId];
    });
  }

  function handleGenerateLocalTask() {
    if (!activeCustomBook) return;
    const task = buildCustomReadingTask(catalog, activeCustomBook.bookId, selectedWordIds);
    if (!task) {
      setCustomMessage('请至少选择 2 个带双语例句的词来生成本地精读。');
      return;
    }
    const nextStore = saveCustomReadingTask({
      id: task.id,
      bookId: task.bookId,
      wordIds: task.wordIds,
      createdAt: Date.now(),
    });
    setStore(nextStore);
    setActiveCustomTask(task);
    setCustomMessage('');
  }

  async function copyPromptToClipboard(words: readonly PromptWord[], source: 'custom' | 'import') {
    const prompt = buildExternalAiPrompt(words, activeCustomBook?.title);
    if (source === 'custom') setPromptPreview(prompt);
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(prompt);
        const msg = '已复制外部 AI 成篇提示词，可粘贴到任意 AI 工具生成后，切到「导入」粘贴阅读。';
        if (source === 'custom') setCustomMessage(msg);
        else setImportMessage({ text: msg });
      } else {
        const msg = '当前环境不支持自动剪贴板，已生成提示词，请手动复制。';
        if (source === 'custom') setCustomMessage(msg);
        else setImportMessage({ text: msg });
      }
    } catch {
      const msg = '剪贴板写入未授权，已生成提示词，请手动复制。';
      if (source === 'custom') setCustomMessage(msg);
      else setImportMessage({ text: msg });
    }
  }

  function handleImportStory() {
    const parsed = parseExternalAiStory(importDraft, catalog, {
      bookId: defaultBook?.bookId,
      bookCategory: defaultBook?.category,
    });
    if (!parsed.ok) {
      setImportMessage({ text: parsed.error, error: true });
      return;
    }
    const next = saveImportedStory(parsed.story);
    setStore(next);
    setActiveImportedId(parsed.story.id);
    setImportDraft('');
    setImportMessage({
      text: `已导入「${parsed.story.title}」，自动匹配 ${parsed.matchedTermCount} 个词库释义与 ${parsed.story.exercises.length} 道语境填空。`,
    });
  }

  return (
    <div className="story-hub" data-reading={(tab === 'recommended' && focusReading) || undefined}>
      <header className="story-masthead">
        <div>
          <h1>词汇成篇</h1>
        </div>
        {tab === 'recommended' && currentRecommendation && (
          <button
            type="button"
            className="subtle-pill"
            aria-pressed={focusReading}
            onClick={() => setFocusReading((v) => !v)}
          >
            {focusReading ? '显示目录' : '静读模式'}
          </button>
        )}
      </header>

      <div className="segmented-control story-mode-tabs" role="tablist" aria-label="成篇入口">
        <button
          type="button"
          role="tab"
          className="segmented-option"
          aria-selected={tab === 'recommended'}
          aria-pressed={tab === 'recommended'}
          onClick={() => setTab('recommended')}
        >
          推荐
        </button>
        <button
          type="button"
          role="tab"
          className="segmented-option"
          aria-selected={tab === 'custom'}
          aria-pressed={tab === 'custom'}
          onClick={() => setTab('custom')}
        >
          自选
        </button>
        <button
          type="button"
          role="tab"
          className="segmented-option"
          aria-selected={tab === 'import'}
          aria-pressed={tab === 'import'}
          onClick={() => setTab('import')}
        >
          导入
        </button>
      </div>

      {tab === 'recommended' && (
        <div className="story-spread" data-focus={focusReading || undefined}>
          {!focusReading && (
            <aside className="story-directory" aria-label="短文目录">
              {allRecommended.length > 0 && (
                <label className="story-directory-search">
                  <SearchIcon size={17} />
                  <input
                    type="search"
                    placeholder="搜索文章、主题或目标词"
                    aria-label="搜索短文目录"
                    value={directoryQuery}
                    onChange={(event) => setDirectoryQuery(event.currentTarget.value)}
                  />
                </label>
              )}
              {!focusReading && availableThemes.length > 2 && (
                <div className="pill-scroller story-theme-bar" role="group" aria-label="主题筛选">
                  {availableThemes.map((theme) => (
                    <button
                      key={theme}
                      type="button"
                      className="filter-pill"
                      aria-pressed={themeFilter === theme}
                      onClick={() => setThemeFilter(theme)}
                    >
                      {theme}
                    </button>
                  ))}
                </div>
              )}

              {!focusReading && filteredRecommended.length > 0 && (
                <div className="story-issue-strip" role="listbox" aria-label="精选短文目录">
                  {filteredRecommended.map(({ story, matchedWordIds }, idx) => {
                    const active = story.id === currentRecommendation?.story.id;
                    const done = Boolean(store.completedStories[story.id]);
                    const mins = estimateReadingMinutes(story);
                    return (
                      <button
                        key={story.id}
                        type="button"
                        role="option"
                        aria-selected={active}
                        className={active ? 'story-issue-card is-active' : 'story-issue-card'}
                        onClick={() => {
                          setStoryId(story.id);
                          if (window.matchMedia('(max-width: 869px)').matches) {
                            setFocusReading(true);
                            window.scrollTo(0, 0);
                          }
                        }}
                      >
                        {story.cover && (
                          <img
                            className="story-issue-cover"
                            src={storyCoverArtwork[story.cover].small}
                            width={72}
                            height={48}
                            alt=""
                            loading="lazy"
                            decoding="async"
                          />
                        )}
                        <span className="story-issue-no" lang="en">
                          NO.{String(idx + 1).padStart(2, '0')} · {mins} MIN
                        </span>
                        <strong className="story-issue-title">{story.title}</strong>
                        <span className="story-issue-meta">
                          {story.theme}
                          {matchedWordIds.length > 0 ? ` · 含 ${matchedWordIds.length} 近期词` : ''}
                          {done ? ' · 已读' : ''}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </aside>
          )}
          {currentRecommendation ? (
            <StoryReader
              key={currentRecommendation.story.id}
              story={currentRecommendation.story}
              catalog={catalog}
              completion={store.completedStories[currentRecommendation.story.id]}
              recommendationReason={currentRecommendation.reason}
              onComplete={(result) => {
                const next = recordCompletedStory({
                  storyId: currentRecommendation.story.id,
                  completedAt: Date.now(),
                  correctCount: result.correctCount,
                  totalCount: result.totalCount,
                  masteredSenseIds: result.masteredSenseIds,
                });
                setStore(next);
              }}
            />
          ) : (
            <div className="empty-state" role="status">
              <FeatherIcon size={26} />
              <p role="status">
                {allRecommended.length ? '没有符合条件的短文。' : '当前版本暂无可读短文。'}
              </p>
            </div>
          )}
        </div>
      )}

      {tab === 'custom' && (
        <section className="story-custom-atelier" aria-label="自选成篇">
          {activeCustomTask ? (
            <>
              <div className="actions">
                <button
                  type="button"
                  className="ui-btn ui-btn-ghost"
                  onClick={() => setActiveCustomTask(null)}
                >
                  <ArrowLeftIcon size={16} />
                  <span>返回选词</span>
                </button>
              </div>
              <StoryReader
                key={activeCustomTask.id}
                story={activeCustomTask.story}
                catalog={catalog}
                completion={store.completedStories[activeCustomTask.id]}
                recommendationReason="本地真实例句精读"
                onComplete={(result) => {
                  const now = Date.now();
                  recordCompletedStory({
                    storyId: activeCustomTask.id,
                    completedAt: now,
                    correctCount: result.correctCount,
                    totalCount: result.totalCount,
                    masteredSenseIds: result.masteredSenseIds,
                  });
                  const next = completeCustomReadingTask(activeCustomTask.id, {
                    completedAt: now,
                    correctCount: result.correctCount,
                    totalCount: result.totalCount,
                  });
                  setStore(next);
                }}
              />
            </>
          ) : (
            <>
              <p className="story-custom-lead">
                挑选 2–6 个目标词，本地即时生成双语精读与填空，或复制提示词交给外部 AI
                创作后在「导入」页阅读。
              </p>

              {catalog.books.length > 1 && (
                <label className="settings-field">
                  <span>词书</span>
                  <select
                    value={activeCustomBook?.bookId ?? ''}
                    onChange={(event) => {
                      setCustomBookId(event.currentTarget.value);
                      setSelectedWordIds([]);
                      setSearchQuery('');
                      setVisibleCount(BROWSE_PAGE_SIZE);
                      setPromptPreview('');
                      setCustomMessage('');
                    }}
                  >
                    {catalog.books.map((book) => (
                      <option key={book.bookId} value={book.bookId}>
                        {book.title}（{book.entries.length} 词）
                      </option>
                    ))}
                  </select>
                </label>
              )}

              <label className="settings-field">
                <span>搜索词条</span>
                <input
                  type="search"
                  value={searchQuery}
                  placeholder="输入英文单词或中文释义…"
                  onChange={(event) => {
                    setSearchQuery(event.currentTarget.value);
                    setVisibleCount(BROWSE_PAGE_SIZE);
                  }}
                />
              </label>

              <p className="story-selection-status" role="status">
                已选 <strong>{selectedWordIds.length}</strong> / 6 词
                {customMessage && ` · ${customMessage}`}
              </p>

              {selectedWordDetails.length > 0 && (
                <div className="story-selected-chips" aria-label="已选目标词">
                  {selectedWordDetails.map((item) => (
                    <button
                      key={item.wordId}
                      type="button"
                      className="filter-pill"
                      aria-pressed="true"
                      onClick={() => toggleWordSelection(item.wordId)}
                    >
                      <span lang="en">{item.headword}</span> ×
                    </button>
                  ))}
                  <button
                    type="button"
                    className="filter-pill"
                    onClick={() => {
                      setSelectedWordIds([]);
                      setPromptPreview('');
                      setCustomMessage('');
                    }}
                  >
                    清空
                  </button>
                </div>
              )}

              <div className="actions">
                <button
                  type="button"
                  className="ui-btn ui-btn-primary"
                  disabled={selectedWordIds.length < 2}
                  onClick={handleGenerateLocalTask}
                >
                  生成本地精读
                </button>
                <button
                  type="button"
                  className="ui-btn ui-btn-ghost"
                  disabled={selectedWordIds.length < 2}
                  onClick={() => {
                    void copyPromptToClipboard(
                      selectedWordDetails.map((item) => ({
                        headword: item.headword,
                        pos: item.pos,
                        coreMeaningZh: item.meaning,
                      })),
                      'custom',
                    );
                  }}
                >
                  <CopyIcon size={15} />
                  <span>复制 AI 提示词</span>
                </button>
              </div>

              {promptPreview && (
                <section className="story-ai-box" aria-label="外部 AI 提示词预览">
                  <div className="story-ai-box-head">
                    <h3>外部 AI 提示词（零联网）</h3>
                    <button type="button" className="subtle-pill" onClick={() => setTab('import')}>
                      去导入结果 →
                    </button>
                  </div>
                  <textarea readOnly rows={8} value={promptPreview} />
                </section>
              )}

              <section className="story-word-picker" aria-label="词书选词列表">
                <h3>词书词条（{filteredBookWords.length.toLocaleString()}）</h3>
                {filteredBookWords.length === 0 ? (
                  <p role="status">未找到匹配词条，请尝试其他关键词。</p>
                ) : (
                  <>
                    <div className="story-word-grid">
                      {filteredBookWords.slice(0, visibleCount).map((item) => {
                        const selected = selectedWordIds.includes(item.wordId);
                        return (
                          <button
                            key={item.wordId}
                            type="button"
                            className="story-word-chip"
                            aria-pressed={selected}
                            onClick={() => toggleWordSelection(item.wordId)}
                          >
                            <strong lang="en">{item.headword}</strong>
                            <span>{item.meaning}</span>
                          </button>
                        );
                      })}
                    </div>
                    {filteredBookWords.length > visibleCount && (
                      <div className="actions">
                        <button
                          type="button"
                          className="ui-btn ui-btn-ghost"
                          onClick={() => setVisibleCount((prev) => prev + BROWSE_PAGE_SIZE)}
                        >
                          加载更多（剩余 {filteredBookWords.length - visibleCount} 词）
                        </button>
                      </div>
                    )}
                  </>
                )}
              </section>

              {store.customTasks.length > 0 && (
                <section className="story-history-section" aria-label="最近自选精读任务">
                  <h3>最近自选任务</h3>
                  <ul className="story-history-list">
                    {store.customTasks.map((task) => {
                      const completionText =
                        task.completedAt !== undefined &&
                        task.correctCount !== undefined &&
                        task.totalCount !== undefined
                          ? `已完成 ${task.correctCount}/${task.totalCount}`
                          : '未完成';
                      return (
                        <li key={task.id}>
                          <button
                            type="button"
                            className="story-history-btn"
                            onClick={() => {
                              const built = buildCustomReadingTask(
                                catalog,
                                task.bookId,
                                task.wordIds,
                              );
                              if (built) setActiveCustomTask(built);
                            }}
                          >
                            <span>重读 {task.wordIds.length} 词精读</span>
                            <span className="story-history-meta">{completionText}</span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </section>
              )}
            </>
          )}
        </section>
      )}

      {tab === 'import' && (
        <section className="story-import-studio" aria-label="外部 AI 内容导入">
          {activeImportedStory ? (
            <>
              <div className="actions">
                <button
                  type="button"
                  className="ui-btn ui-btn-ghost"
                  onClick={() => setActiveImportedId(null)}
                >
                  <ArrowLeftIcon size={16} />
                  <span>返回导入库</span>
                </button>
              </div>
              <StoryReader
                key={activeImportedStory.id}
                story={activeImportedStory}
                catalog={catalog}
                completion={store.completedStories[activeImportedStory.id]}
                recommendationReason="外部 AI 导入 · 本地解析"
                onComplete={(result) => {
                  const next = recordCompletedStory({
                    storyId: activeImportedStory.id,
                    completedAt: Date.now(),
                    correctCount: result.correctCount,
                    totalCount: result.totalCount,
                    masteredSenseIds: result.masteredSenseIds,
                  });
                  setStore(next);
                }}
              />
            </>
          ) : (
            <>
              <p className="story-custom-lead">
                不消耗应用内 API 费用：粘贴 ChatGPT / Claude / Gemini 生成的 JSON 或带{' '}
                <code>**目标词**</code> 的双语短文，本地自动匹配词库释义并生成语境填空。
              </p>

              <div className="actions story-import-helpers">
                <button
                  type="button"
                  className="ui-btn ui-btn-ghost"
                  onClick={() => {
                    void copyPromptToClipboard([], 'import');
                  }}
                >
                  <CopyIcon size={15} />
                  <span>复制标准提示词</span>
                </button>
                <button
                  type="button"
                  className="ui-btn ui-btn-ghost"
                  onClick={() => {
                    setImportDraft(SAMPLE_IMPORT_JSON);
                    setImportMessage({
                      text: '已填入示例短文 JSON，点击下方「解析并导入」即可体验。',
                    });
                  }}
                >
                  <FileTextIcon size={15} />
                  <span>填入示例体验</span>
                </button>
              </div>

              <label className="settings-field">
                <span>粘贴外部 AI 生成的短文（JSON 或双语 Markdown）</span>
                <textarea
                  rows={8}
                  value={importDraft}
                  placeholder="粘贴 ```json ... ``` 或包含 **target** 目标词的中英双语短文…"
                  onChange={(event) => {
                    setImportDraft(event.currentTarget.value);
                    setImportMessage(undefined);
                  }}
                />
              </label>

              <div className="actions">
                <button
                  type="button"
                  className="ui-btn ui-btn-primary"
                  disabled={importDraft.trim().length === 0}
                  onClick={handleImportStory}
                >
                  解析并导入短文
                </button>
                {importDraft && (
                  <button
                    type="button"
                    className="ui-btn ui-btn-ghost"
                    onClick={() => {
                      setImportDraft('');
                      setImportMessage(undefined);
                    }}
                  >
                    清空
                  </button>
                )}
              </div>

              {importMessage && (
                <p
                  className={importMessage.error ? 'inline-alert' : 'inline-toast'}
                  role={importMessage.error ? 'alert' : 'status'}
                >
                  {importMessage.text}
                </p>
              )}

              <section className="story-history-section" aria-label="已导入的本地短文">
                <h3>已导入短文（{store.importedStories.length}）</h3>
                {store.importedStories.length === 0 ? (
                  <p className="settings-hint">
                    尚无导入短文。点击「填入示例体验」或粘贴外部 AI 文本即可保存至本机。
                  </p>
                ) : (
                  <ul className="story-history-list">
                    {store.importedStories.map((item) => {
                      const done = store.completedStories[item.id];
                      return (
                        <li key={item.id} className="story-imported-row">
                          <button
                            type="button"
                            className="story-history-btn"
                            onClick={() => setActiveImportedId(item.id)}
                          >
                            <span>{item.title}</span>
                            <span className="story-history-meta">
                              {item.theme} · {item.exercises.length} 题
                              {done ? ` · ${done.correctCount}/${done.totalCount}` : ''}
                            </span>
                          </button>
                          <button
                            type="button"
                            className="story-delete-btn"
                            aria-label={`删除 ${item.title}`}
                            onClick={() => {
                              const next = deleteImportedStory(item.id);
                              setStore(next);
                            }}
                          >
                            <XIcon size={16} />
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </section>
            </>
          )}
        </section>
      )}
    </div>
  );
}
