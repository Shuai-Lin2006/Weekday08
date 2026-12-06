import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import studyStudio from '../../assets/weekday08/study-studio-1200.webp';
import { getMnemonic } from '../../content/mnemonics';
import { sessionView } from '../../core/session/session';
import type { SessionAction, SessionSnapshot } from '../../core/session/types';
import type { StoredSession } from '../../data/learningDb';
import { SessionConflictError, type LearningRepository } from '../../data/learningRepository';
import type { StudyPreferences } from '../../data/studyPreferences';
import { useLocalQuery } from '../../data/useLocalQuery';
import { selectWordComposition } from '../wordVisual/composition';
import { BookCoverage, useBookCoverage } from './BookCoverage';
import { EditorialAccent, EditorialScene } from './EditorialScene';
import { LocalPronunciation } from './LocalPronunciation';
import { SourceDetails } from './SourceDetails';
import { dispatchStudy, projectStudyContent, type StudyCatalog, type StudyView } from './studyFlow';
import { MNEMONIC_CATEGORY_LABELS } from '../../content/mnemonics/types';
import { SparklesIcon } from '../../components/Icons';

type ActiveStep = Extract<StudyView, { kind: 'step' }>;

export function StudyStep({
  step,
  catalog,
  mode,
  bookId,
  onAction,
  header,
  theme = 'art',
  motion = 'standard',
}: {
  step: ActiveStep;
  catalog: StudyCatalog;
  mode: SessionSnapshot['mode'];
  bookId?: string;
  onAction: (action: SessionAction) => void;
  header?: ReactNode;
  theme?: StudyPreferences['theme'];
  motion?: StudyPreferences['motion'];
}) {
  const content = projectStudyContent(catalog, step, mode, bookId);
  const { attemptId, phase } = step;
  const art = content.kind === 'revealed' && theme !== 'focus' ? content.artwork : undefined;
  const studio = !art && theme !== 'focus' && (mode === 'quick' || theme === 'night');
  if (content.kind === 'missing')
    return (
      <section className="study-poster neutral-page">
        {header}
        <p role="status">当前词书缺少此义项。</p>
      </section>
    );
  const grades =
    mode === 'quick' ? (['again', 'good'] as const) : (['again', 'hard', 'good'] as const);
  const mnemonic =
    content.kind === 'revealed' && mode === 'deep'
      ? getMnemonic(step.wordId, step.senseId)
      : undefined;
  const composition =
    content.kind === 'revealed'
      ? selectWordComposition({
          wordId: step.wordId,
          headword: content.headword,
          pos: content.source?.pos,
          expandedCount: content.source?.expanded.length ?? 0,
          inflectionCount: content.inflections ? Object.keys(content.inflections).length : 0,
          mnemonicCategory: mnemonic?.category,
          mode,
          hasExample: content.context.length > 0,
        })
      : undefined;

  return (
    <section
      className={
        mode === 'quick' ? 'study-poster study-mode-quick' : 'study-poster study-mode-deep'
      }
      aria-labelledby="study-word"
      data-study-phase={phase}
      data-study-studio={studio ? '' : undefined}
      data-surface={art ?? (content.kind === 'revealed' ? 'paper' : 'recall')}
      data-composition={composition}
    >
      {studio && <img className="study-studio-image" src={studyStudio} decoding="async" alt="" />}
      {art && (
        <EditorialScene
          key={art}
          id={art}
          motion={motion}
          showcase={phase === 'contact' && step.exposureNumber === 1}
        />
      )}
      <div className="editorial-header">
        {header}
        <div className="study-mode-ribbon">
          <span className="study-mode-pill">{mode === 'quick' ? '极速背诵' : '正常背诵'}</span>
          {content.kind === 'revealed' && (
            <span className="study-phase-pill">
              {phase === 'contact'
                ? `第 ${step.exposureNumber} 次接触`
                : phase === 'verify'
                  ? '核对记忆'
                  : phase === 'remediation'
                    ? '强化巩固'
                    : '释义参考'}
            </span>
          )}
        </div>
      </div>
      <div className="poster-composition">
        {(content.kind === 'objective' || content.kind === 'recall') && (
          <p className="recall-cue">
            {content.kind === 'recall' ? '回想它的核心中文意思' : '选择它的核心中文意思'}
          </p>
        )}
        {content.kind === 'revealed' && (
          <LocalPronunciation key={content.headword} headword={content.headword} />
        )}
        <h2
          id="study-word"
          className="art-hero-word"
          data-long={content.headword.length >= 11 ? 'true' : undefined}
          data-xl={content.headword.length >= 15 ? 'true' : undefined}
          lang="en"
        >
          {content.headword}
        </h2>
        {art && <EditorialAccent id={art} motion={motion} />}
        {content.kind === 'revealed' && (
          <div data-study-answer className="study-answer-block">
            <p className="art-meaning">{content.meaning}</p>
            {content.source && (
              <SourceDetails
                source={content.source}
                inflections={content.inflections}
                showExpanded={mode === 'deep' || phase === 'verify' || phase === 'peeked'}
              />
            )}
            {content.context.map((pair) => (
              <p key={pair.en} className="art-context">
                <span lang="en">{pair.en}</span>
                <br />
                {pair.zh}
              </p>
            ))}
            {mnemonic && (
              <aside className="flow-mnemonic study-mnemonic" aria-label="记忆灵感">
                <p className="flow-mnemonic-head">
                  <SparklesIcon size={14} />
                  <span className="flow-mnemonic-badge">
                    {MNEMONIC_CATEGORY_LABELS[mnemonic.category]}
                  </span>
                  <strong>{mnemonic.title}</strong>
                </p>
                <p className="flow-mnemonic-body">{mnemonic.content}</p>
              </aside>
            )}
          </div>
        )}
      </div>
      <div className={`poster-control-dock actions${studio ? ' study-studio-dock' : ''}`}>
        {phase === 'contact' && (
          <button type="button" onClick={() => onAction({ type: 'known', attemptId })}>
            已会
          </button>
        )}
        {(phase === 'contact' || phase === 'remediation' || phase === 'peeked') && (
          <button
            type="button"
            className="primary-action"
            onClick={() => onAction({ type: 'continue', attemptId })}
          >
            下一步
          </button>
        )}
        {(phase === 'recall' || (phase === 'verify' && step.evidence?.kind === 'subjective')) &&
          grades.map((grade) => (
            <button
              key={grade}
              type="button"
              aria-pressed={
                phase === 'verify'
                  ? step.evidence?.kind === 'subjective' && step.evidence.grade === grade
                  : undefined
              }
              onClick={() =>
                onAction({
                  type: phase === 'recall' ? 'assess' : 'revise',
                  attemptId,
                  grade,
                })
              }
            >
              {{ again: '没想起来', hard: '费力想起', good: '想起来了' }[grade]}
            </button>
          ))}
        {content.kind === 'objective' &&
          content.options.map(({ optionId, label }) => (
            <button
              key={optionId}
              type="button"
              onClick={() => onAction({ type: 'choose', attemptId, optionId })}
            >
              {label}
            </button>
          ))}
        {phase === 'recall' && mode === 'deep' && (
          <button type="button" onClick={() => onAction({ type: 'peek', attemptId })}>
            提前查看释义
          </button>
        )}
        {phase === 'verify' && (
          <button
            type="button"
            className="primary-action"
            onClick={() => onAction({ type: 'confirm', attemptId })}
          >
            确认结果
          </button>
        )}
      </div>
    </section>
  );
}

function ActiveStudy({
  snapshot,
  readAt,
  repository,
  catalog,
  preferences,
}: {
  snapshot: StoredSession;
  readAt: number;
  repository: LearningRepository;
  catalog: StudyCatalog;
  preferences: StudyPreferences;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const inFlight = useRef(false);
  const view = sessionView(snapshot, readAt);
  const wakeAt =
    view.kind === 'wait' ? view.until : view.kind === 'ready' ? snapshot.updatedAt : null;

  const send = useCallback(
    async (action: SessionAction) => {
      if (inFlight.current) return;
      inFlight.current = true;
      setBusy(true);
      setError('');
      try {
        await dispatchStudy(repository, snapshot, action, Date.now());
      } catch (error) {
        setError(
          error instanceof SessionConflictError
            ? '另一会话已更新此词，请返回首页开始新会话。'
            : '暂时无法保存当前步骤，请重试。',
        );
      } finally {
        inFlight.current = false;
        setBusy(false);
      }
    },
    [repository, snapshot],
  );

  useEffect(() => {
    if (wakeAt === null || error) return;
    let timer: ReturnType<typeof setTimeout>;
    function schedule() {
      const remaining = wakeAt! - Date.now();
      if (remaining > 0) timer = setTimeout(schedule, Math.min(remaining, 30_000));
      else if (inFlight.current) timer = setTimeout(schedule, 50);
      else void send({ type: 'advance' });
    }
    timer = setTimeout(schedule, 0);
    return () => clearTimeout(timer);
  }, [error, send, wakeAt]);

  const book = catalog.books.find(
    (book) => book.bookId === (snapshot.bookContext?.bookId ?? preferences.bookId),
  );
  const coverage = useBookCoverage(repository, catalog, book);
  const header = (
    <div className="poster-top-bar">
      {book && <BookCoverage title={book.title} data={coverage} />}
      {view.kind !== 'finished' && (
        <button className="editorial-pill" type="button" onClick={() => void send({ type: 'end' })}>
          结束本轮
        </button>
      )}
    </div>
  );

  if (view.kind === 'finished') {
    return (
      <section className="study-poster neutral-page study-session-complete" aria-label="会话小结">
        {header}
        <div className="poster-composition">
          <p role="status" className="study-done-title">
            {view.reason === 'expired'
              ? '这次会话已过期。'
              : snapshot.items.length
                ? '本轮学习已结束。'
                : '当前词书暂时没有可学习的词。'}
          </p>
          {snapshot.items.length > 0 && (
            <p className="study-done-meta">本轮确认回忆 {snapshot.totalReviews} 次</p>
          )}
        </div>
        <div className="poster-control-dock actions">
          {(snapshot.items.length > 0 || view.reason === 'expired') && (
            <a className="editorial-pill primary-action" href="#/">
              返回首页
            </a>
          )}
          <a className="editorial-pill" href="#/me/settings">
            学习设置
          </a>
        </div>
      </section>
    );
  }
  return (
    <fieldset disabled={busy} className="study-field">
      <legend className="sr-only">{snapshot.mode === 'quick' ? '极速背诵' : '正常背诵'}</legend>
      {view.kind === 'step' ? (
        <StudyStep
          step={view}
          catalog={catalog}
          mode={snapshot.mode}
          bookId={book?.bookId}
          header={header}
          theme={preferences.theme}
          motion={preferences.motion}
          onAction={(action) => void send(action)}
        />
      ) : (
        <section className="study-poster neutral-page">
          {header}
          <div className="poster-composition">
            <p role="status">
              {view.kind === 'wait' ? '稍作休息，下一步即将出现。' : '正在准备下一步…'}
            </p>
            {error && (
              <button
                className="editorial-pill"
                type="button"
                onClick={() => void send({ type: 'advance' })}
              >
                重试
              </button>
            )}
          </div>
        </section>
      )}
      {error && (
        <p className="study-error" role="alert">
          {error}
        </p>
      )}
    </fieldset>
  );
}

export function StudyPage({
  sessionId,
  repository,
  catalog,
  preferences,
}: {
  sessionId: string;
  repository: LearningRepository;
  catalog: StudyCatalog;
  preferences: StudyPreferences;
}) {
  const query = useCallback(async () => {
    const snapshot = await repository.load(sessionId);
    return { snapshot, readAt: Date.now() };
  }, [repository, sessionId]);
  const result = useLocalQuery(query);
  return (
    <>
      <h1 className="sr-only">背诵</h1>
      {result.status === 'loading' && <p role="status">读取会话…</p>}
      {result.status === 'error' && <p role="alert">无法打开会话。</p>}
      {result.status === 'ready' &&
        (result.value.snapshot ? (
          <ActiveStudy
            snapshot={result.value.snapshot}
            readAt={result.value.readAt}
            repository={repository}
            catalog={catalog}
            preferences={preferences}
          />
        ) : (
          <p className="editorial-paper">
            找不到这次学习。<a href="#/">返回首页</a>
          </p>
        ))}
    </>
  );
}
