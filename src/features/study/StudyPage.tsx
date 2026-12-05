import { SourceDetails } from './SourceDetails';
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { sessionView } from '../../core/session/session';
import type { SessionAction, SessionSnapshot } from '../../core/session/types';
import { SessionConflictError, type LearningRepository } from '../../data/learningRepository';
import type { StoredSession } from '../../data/learningDb';
import type { StudyPreferences } from '../../data/studyPreferences';
import { BookCoverage, useBookCoverage } from './BookCoverage';
import { LocalPronunciation } from './LocalPronunciation';
import { EditorialAccent, EditorialScene } from './EditorialScene';
import { useLocalQuery } from '../../data/useLocalQuery';
import { dispatchStudy, projectStudyContent, type StudyCatalog, type StudyView } from './studyFlow';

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
  if (content.kind === 'missing')
    return (
      <section className="study-poster neutral-page">
        {header}
        <p role="status">当前词书缺少此义项。</p>
      </section>
    );
  const grades =
    mode === 'quick' ? (['again', 'good'] as const) : (['again', 'hard', 'good'] as const);
  return (
    <section
      className="study-poster"
      aria-labelledby="study-word"
      data-surface={art ?? (content.kind === 'revealed' ? 'paper' : 'recall')}
    >
      {art && (
        <EditorialScene
          key={art}
          id={art}
          motion={motion}
          showcase={phase === 'contact' && step.exposureNumber === 1}
        />
      )}
      <div className="editorial-header">{header}</div>
      <div className="poster-composition">
        {(content.kind === 'objective' || content.kind === 'recall') && (
          <p className="recall-cue">
            {content.kind === 'recall' ? '回想它的核心中文意思' : '选择它的核心中文意思'}
          </p>
        )}
        {content.kind === 'revealed' && <LocalPronunciation headword={content.headword} />}
        <h2
          id="study-word"
          className="art-hero-word"
          data-long={content.headword.length >= 11 ? 'true' : undefined}
          lang="en"
        >
          {content.headword}
        </h2>
        {art && <EditorialAccent id={art} motion={motion} />}
        {content.kind === 'revealed' && (
          <div data-study-answer>
            <p className="art-meaning">{content.meaning}</p>
            {content.source && (
              <SourceDetails
                source={content.source}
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
          </div>
        )}
      </div>
      <div className="poster-control-dock actions">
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
                onAction({ type: phase === 'recall' ? 'assess' : 'revise', attemptId, grade })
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
      <section className="study-poster neutral-page" aria-label="会话小结">
        {header}
        <div className="poster-composition">
          <p role="status">
            {view.reason === 'expired'
              ? '这次会话已过期。'
              : snapshot.items.length
                ? '本轮学习已结束。'
                : '当前词书暂时没有可学习的词。'}
          </p>
          {snapshot.items.length > 0 && <p>本轮确认回忆 {snapshot.totalReviews} 次</p>}
        </div>
        <div className="poster-control-dock actions">
          {(snapshot.items.length > 0 || view.reason === 'expired') && (
            <a className="editorial-pill" href="#/">
              继续下一轮
            </a>
          )}
          <a className="editorial-pill" href="#/settings">
            学习设置
          </a>
        </div>
      </section>
    );
  }
  return (
    <fieldset disabled={busy} className="study-field">
      <legend className="sr-only">{snapshot.mode === 'quick' ? '速记' : '精学'}</legend>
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
          <p>
            找不到这次学习。<a href="#/">打开背诵</a>
          </p>
        ))}
    </>
  );
}
