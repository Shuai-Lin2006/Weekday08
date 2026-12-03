import { useCallback } from 'react';
import { summarizeReviews } from '../../core/memory/progress';
import type { LearningRepository } from '../../data/learningRepository';
import { useLocalQuery } from '../../data/useLocalQuery';

export function StatsPage({ repository }: { repository: LearningRepository }) {
  const query = useCallback(
    async () => summarizeReviews(await repository.db.reviewLogs.toArray()),
    [repository],
  );
  const result = useLocalQuery(query);
  return (
    <>
      <h1>统计</h1>
      {result.status === 'loading' && <p role="status">正在读取学习记录…</p>}
      {result.status === 'error' && <p role="alert">无法读取学习记录。</p>}
      {result.status === 'ready' && (
        <>
          <section aria-labelledby="subjective-caption">
            <h2 id="subjective-caption">主观自评</h2>
            <dl>
              <dt>没想起来</dt>
              <dd>{result.value.subjective.again}</dd>
              <dt>费力想起</dt>
              <dd>{result.value.subjective.hard}</dd>
              <dt>想起来了</dt>
              <dd>{result.value.subjective.good}</dd>
            </dl>
          </section>
          <section aria-labelledby="objective-caption">
            <h2 id="objective-caption">客观校验</h2>
            <p>
              {result.value.objective.correct} 次正确，共 {result.value.objective.attempted} 次
            </p>
          </section>
          <section aria-labelledby="cross-day-caption">
            <h2 id="cross-day-caption">跨日回忆</h2>
            <p>
              {result.value.crossDay.correct} 次成功，共 {result.value.crossDay.attempted} 次
            </p>
          </section>
        </>
      )}
    </>
  );
}
