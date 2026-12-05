import { useState } from 'react';
import { lexicon } from '@edition';
import { sessionView } from '../../core/session/session';
import type { Mode, SessionAction, SessionSnapshot } from '../../core/session/types';
import { exportBackup, importBackup } from '../../data/backup';
import { choiceLabels, createCatalog } from '../../data/lexicon/catalog';
import type { LearningPath } from '../../data/lexicon/types';
import { SessionConflictError, type LearningRepository } from '../../data/learningRepository';

const catalog = createCatalog(lexicon);
const operations = new WeakSet<LearningRepository>();
const phaseLabel = {
  contact: '带释义接触',
  remediation: '失败重学',
  recall: '无提示回忆',
  objective: '客观校验',
  verify: '核对答案',
  peeked: '本步已提前看义',
};

export function CoreDebug({ repository }: { repository: LearningRepository }) {
  const [book, setBook] = useState(catalog.books[0]!.bookId);
  const [path, setPath] = useState<LearningPath>('full');
  const [snapshot, setSnapshot] = useState<SessionSnapshot>();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [backup, setBackup] = useState('');
  const view = snapshot && sessionView(snapshot, snapshot.updatedAt);

  async function run(operation: () => Promise<void>) {
    if (operations.has(repository)) return;
    operations.add(repository);
    setBusy(true);
    setMessage('');
    try {
      await operation();
    } catch (error) {
      setMessage(
        error instanceof SessionConflictError
          ? '另一个会话已更新该义项。请开始新会话。'
          : error instanceof Error
            ? error.message
            : '本地操作失败。',
      );
    } finally {
      operations.delete(repository);
      setBusy(false);
    }
  }

  async function firstStep(session: SessionSnapshot) {
    return repository.dispatch(session.id, {
      type: 'advance',
      revision: session.revision,
      at: Date.now(),
    });
  }

  function start(mode: Mode) {
    void run(async () => {
      const seed = crypto.getRandomValues(new Uint32Array(1))[0]!;
      const session = await repository.start({
        id: crypto.randomUUID(),
        now: Date.now(),
        utcOffsetMinutes: -new Date().getTimezoneOffset(),
        seed,
        mode,
        minutes: 5,
        candidates: catalog.candidates(book, path),
      });
      setSnapshot(await firstStep(session));
    });
  }

  function send(action: SessionAction) {
    if (!snapshot) return;
    void run(async () => {
      const next = await repository.dispatch(snapshot.id, {
        ...action,
        revision: snapshot.revision,
        at: Date.now(),
      });
      setSnapshot(next);
      if (!next.current && next.status === 'active' && action.type !== 'advance') {
        setSnapshot(await firstStep(next));
      }
    });
  }

  const content = view?.kind === 'step' ? catalog.getSense(view.senseId) : undefined;

  return (
    <section aria-label="核心工程调试">
      <p>
        开发样本 · {catalog.edition} · {catalog.words.length} 词
      </p>
      <fieldset disabled={busy}>
        <legend>会话</legend>
        <label>
          词包{' '}
          <select value={book} onChange={(event) => setBook(event.currentTarget.value)}>
            {catalog.books.map(({ bookId, title }) => (
              <option key={bookId} value={bookId}>
                {title}
              </option>
            ))}
          </select>
        </label>{' '}
        <label>
          路径{' '}
          <select
            value={path}
            onChange={(event) => setPath(event.currentTarget.value as LearningPath)}
          >
            <option value="full">完整学习</option>
            <option value="core_first">核心优先</option>
            <option value="foundation_boost">基础补强</option>
          </select>
        </label>
        <div className="button-row">
          <button type="button" onClick={() => start('quick')}>
            开始速记
          </button>
          <button type="button" onClick={() => start('deep')}>
            开始精学
          </button>
          <button
            type="button"
            onClick={() =>
              void run(async () => {
                const previous = await repository.recentActive();
                if (previous) setSnapshot(await firstStep(previous));
                else setMessage('暂无可恢复的会话。');
              })
            }
          >
            继续上次
          </button>
        </div>
      </fieldset>
      {view && (
        <fieldset disabled={busy}>
          <legend>学习循环</legend>
          {view.kind === 'finished' && (
            <p role="status">会话结束 · 已核对 {snapshot?.totalReviews ?? 0} 次</p>
          )}
          {(view.kind === 'wait' || view.kind === 'ready') && (
            <>
              <p role="status">
                {view.kind === 'wait'
                  ? `等待至 ${new Date(view.until).toLocaleTimeString()}`
                  : '可以推进会话。'}
              </p>
              <button type="button" onClick={() => send({ type: 'advance' })}>
                推进
              </button>
            </>
          )}
          {view.kind === 'step' && !content && (
            <p role="status">本构建缺少该义项，可结束本会话。</p>
          )}
          {view.kind === 'step' && content && (
            <>
              <p role="status">
                {phaseLabel[view.phase]}
                {view.phase === 'contact' && ` · 第 ${view.exposureNumber} 次`}
              </p>
              <h2 lang="en">{content.word.headword}</h2>
              {view.answerVisible && (
                <div data-debug-answer>
                  <p>{content.sense.coreMeaningZh}</p>
                  {(snapshot?.mode === 'deep' ||
                    view.exposureNumber > 1 ||
                    view.phase === 'remediation') &&
                    content.sense.primaryCollocation && (
                      <p>
                        {content.sense.primaryCollocation.en} ·{' '}
                        {content.sense.primaryCollocation.zh}
                      </p>
                    )}
                  {snapshot?.mode === 'deep' && content.sense.basicExample && (
                    <p>
                      {content.sense.basicExample.en} · {content.sense.basicExample.zh}
                    </p>
                  )}
                  {snapshot?.mode === 'deep' &&
                    view.depthStage >= 2 &&
                    content.sense.extraCollocations?.map((pair) => (
                      <p key={pair.en}>
                        {pair.en} · {pair.zh}
                      </p>
                    ))}
                </div>
              )}
              <div className="button-row">
                {(view.phase === 'contact' ||
                  view.phase === 'remediation' ||
                  view.phase === 'peeked') && (
                  <button
                    type="button"
                    onClick={() => send({ type: 'continue', attemptId: view.attemptId })}
                  >
                    继续
                  </button>
                )}
                {view.phase === 'contact' && (
                  <button
                    type="button"
                    onClick={() => send({ type: 'known', attemptId: view.attemptId })}
                  >
                    已会
                  </button>
                )}
                {(view.phase === 'recall' ||
                  (view.phase === 'verify' && view.evidence?.kind === 'subjective')) &&
                  (snapshot?.mode === 'deep'
                    ? (['again', 'hard', 'good'] as const)
                    : (['again', 'good'] as const)
                  ).map((grade) => (
                    <button
                      key={grade}
                      type="button"
                      onClick={() =>
                        send({
                          type: view.phase === 'recall' ? 'assess' : 'revise',
                          attemptId: view.attemptId,
                          grade,
                        })
                      }
                    >
                      {{ again: '没想起来', hard: '费力想起', good: '想起来了' }[grade]}
                    </button>
                  ))}
                {view.phase === 'objective' &&
                  view.choiceIds?.map((choice) => (
                    <button
                      type="button"
                      key={choice}
                      onClick={() =>
                        send({
                          type: 'choose',
                          attemptId: view.attemptId,
                          optionId: choice,
                        })
                      }
                    >
                      {choiceLabels(content.sense)[choice]}
                    </button>
                  ))}
                {(view.phase === 'recall' || view.phase === 'objective') && (
                  <button
                    type="button"
                    onClick={() => send({ type: 'peek', attemptId: view.attemptId })}
                  >
                    提前看义
                  </button>
                )}
                {view.phase === 'verify' && (
                  <button
                    type="button"
                    onClick={() => send({ type: 'confirm', attemptId: view.attemptId })}
                  >
                    确认结果
                  </button>
                )}
              </div>
            </>
          )}
          {view.kind !== 'finished' && (
            <button type="button" onClick={() => send({ type: 'end' })}>
              结束会话
            </button>
          )}
        </fieldset>
      )}
      <fieldset disabled={busy}>
        <legend>本地备份</legend>
        <textarea
          aria-label="备份 JSON"
          rows={4}
          value={backup}
          onChange={(event) => setBackup(event.currentTarget.value)}
        />
        <div className="button-row">
          <button
            type="button"
            onClick={() => void run(async () => setBackup(await exportBackup(repository.db)))}
          >
            导出到文本
          </button>
          <button
            type="button"
            disabled={!backup.trim()}
            onClick={() =>
              void run(async () => {
                const result = await importBackup(repository.db, backup);
                setMessage(`导入完成，新增 ${result.addedReviews} 条回忆。`);
              })
            }
          >
            合并备份
          </button>
        </div>
      </fieldset>
      {message && <p role="status">{message}</p>}
    </section>
  );
}
