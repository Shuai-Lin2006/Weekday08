import { useCallback, useEffect, useRef, useState } from 'react';
import { studyHref } from '../../app/routes';
import { sessionView } from '../../core/session/session';
import type { SessionAction, SessionSnapshot } from '../../core/session/types';
import { SessionConflictError, type LearningRepository } from '../../data/learningRepository';
import { useLocalQuery } from '../../data/useLocalQuery';
import { dispatchStudy, projectStudyContent, type StudyCatalog, type StudyView } from './studyFlow';

type ActiveStep = Extract<StudyView, { kind: 'step' }>;

export function StudyStep({
  step,
  catalog,
  mode,
  onAction,
}: {
  step: ActiveStep;
  catalog: StudyCatalog;
  mode: SessionSnapshot['mode'];
  onAction: (action: SessionAction) => void;
}) {
  const content = projectStudyContent(catalog, step, mode);
  const { attemptId, phase } = step;
  if (content.kind === 'missing')
    return <p role="status">当前词包缺少此义项，可返回首页开始新会话。</p>;
  const grades =
    mode === 'quick' ? (['again', 'good'] as const) : (['again', 'hard', 'good'] as const);
  return (
    <section aria-labelledby="study-word">
      <h2 id="study-word" lang="en">
        {content.headword}
      </h2>
      {content.kind === 'revealed' && (
        <div data-study-answer>
          <p>{content.meaning}</p>
          {content.context.map((pair) => (
            <p key={pair.en}>
              <span lang="en">{pair.en}</span>
              <br />
              {pair.zh}
            </p>
          ))}
        </div>
      )}
      <div className="actions">
        {(phase === 'contact' || phase === 'remediation' || phase === 'peeked') && (
          <button type="button" onClick={() => onAction({ type: 'continue', attemptId })}>
            继续
          </button>
        )}
        {phase === 'contact' && (
          <button type="button" onClick={() => onAction({ type: 'known', attemptId })}>
            已会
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
          <button type="button" onClick={() => onAction({ type: 'confirm', attemptId })}>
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
}: {
  snapshot: SessionSnapshot;
  readAt: number;
  repository: LearningRepository;
  catalog: StudyCatalog;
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

  if (view.kind === 'finished') {
    return (
      <section aria-label="会话小结">
        <p role="status">{view.reason === 'expired' ? '这次会话已过期。' : '本次学习已结束。'}</p>
        <p>已确认 {snapshot.totalReviews} 次回忆。</p>
        <a href="#/">返回首页</a>
      </section>
    );
  }
  return (
    <>
      <fieldset disabled={busy}>
        <legend>{snapshot.mode === 'quick' ? '速记' : '精学'}</legend>
        {view.kind === 'step' && (
          <StudyStep
            step={view}
            catalog={catalog}
            mode={snapshot.mode}
            onAction={(action) => void send(action)}
          />
        )}
        {view.kind === 'wait' && <p role="status">稍作休息，下一步将在间隔结束后出现。</p>}
        {view.kind === 'ready' && <p role="status">正在准备下一步…</p>}
        {error && <p role="alert">{error}</p>}
        {error && wakeAt !== null && (
          <button type="button" onClick={() => void send({ type: 'advance' })}>
            重试
          </button>
        )}
        <div className="actions">
          <button type="button" onClick={() => void send({ type: 'end' })}>
            结束会话
          </button>
        </div>
      </fieldset>
      <p>
        <a href="#/">返回首页，保留进度</a>
      </p>
    </>
  );
}

export function StudyPage({
  sessionId,
  repository,
  catalog,
}: {
  sessionId?: string;
  repository: LearningRepository;
  catalog: StudyCatalog;
}) {
  const query = useCallback(async () => {
    const snapshot = sessionId ? await repository.load(sessionId) : await repository.recentActive();
    return { snapshot, readAt: Date.now() };
  }, [repository, sessionId]);
  const result = useLocalQuery(query);
  return (
    <>
      <h1>学习</h1>
      {result.status === 'loading' && <p role="status">读取会话…</p>}
      {result.status === 'error' && <p role="alert">无法打开会话。</p>}
      {result.status === 'ready' &&
        (result.value.snapshot ? (
          sessionId ? (
            <ActiveStudy
              snapshot={result.value.snapshot}
              readAt={result.value.readAt}
              repository={repository}
              catalog={catalog}
            />
          ) : (
            <p>
              <a href={studyHref(result.value.snapshot.id)}>继续上次学习</a>
            </p>
          )
        ) : (
          <p>
            暂无可继续的会话。<a href="#/">前往首页</a>
          </p>
        ))}
    </>
  );
}
