import { useCallback, useEffect, useState } from 'react';
import { summarizeReviews } from '../../core/memory/progress';
import { readBookCoverage } from '../../data/bookCoverage';
import type { LearningRepository } from '../../data/learningRepository';
import { useLocalQuery } from '../../data/useLocalQuery';
import type { StudyCatalog } from '../study/studyFlow';

type BookProgressRow = { bookId: string; title: string; covered: number; total: number };

export function StatsPage({
  repository,
  catalog,
}: {
  repository: LearningRepository;
  catalog?: StudyCatalog;
}) {
  const query = useCallback(
    async () => summarizeReviews(await repository.db.reviewLogs.toArray()),
    [repository],
  );
  const result = useLocalQuery(query);
  const [bookRows, setBookRows] = useState<readonly BookProgressRow[]>([]);

  useEffect(() => {
    if (!catalog) return;
    let cancelled = false;
    void Promise.all(
      catalog.books.map(async (book) => {
        const cov = await readBookCoverage(repository.db, book, catalog.words);
        return { bookId: book.bookId, title: book.title, covered: cov.covered, total: cov.total };
      }),
    )
      .then((rows) => {
        if (!cancelled) setBookRows(rows);
      })
      .catch(() => {
        if (!cancelled) setBookRows([]);
      });
    return () => {
      cancelled = true;
    };
  }, [repository, catalog]);

  const totalSubjective =
    result.status === 'ready'
      ? result.value.subjective.again + result.value.subjective.hard + result.value.subjective.good
      : 0;

  return (
    <div className="stats-page">
      <h1>学习统计</h1>
      {result.status === 'loading' && <p role="status">正在读取学习记录…</p>}
      {result.status === 'error' && <p role="alert">无法读取学习记录。</p>}
      {result.status === 'ready' && (
        <>
          <div className="stats-kpi-grid">
            <div className="stats-kpi">
              <span className="stats-kpi-label">累计回忆</span>
              <strong className="stats-kpi-value">{totalSubjective}</strong>
            </div>
            <div className="stats-kpi">
              <span className="stats-kpi-label">跨日成功</span>
              <strong className="stats-kpi-value">
                {result.value.crossDay.attempted > 0
                  ? `${Math.round((result.value.crossDay.correct / result.value.crossDay.attempted) * 100)}%`
                  : '—'}
              </strong>
            </div>
            <div className="stats-kpi">
              <span className="stats-kpi-label">客观正确</span>
              <strong className="stats-kpi-value">
                {result.value.objective.attempted > 0
                  ? `${Math.round((result.value.objective.correct / result.value.objective.attempted) * 100)}%`
                  : '—'}
              </strong>
            </div>
          </div>

          <section aria-labelledby="subjective-caption" className="stats-section">
            <h2 id="subjective-caption">主观自评分布</h2>
            {totalSubjective === 0 ? (
              <p className="stats-empty-note">尚无正式回忆记录，完成首轮背诵后将自动统计。</p>
            ) : (
              <div className="stats-ratio-bar" aria-hidden="true">
                <span
                  className="stats-bar-good"
                  style={{ width: `${(result.value.subjective.good / totalSubjective) * 100}%` }}
                />
                <span
                  className="stats-bar-hard"
                  style={{ width: `${(result.value.subjective.hard / totalSubjective) * 100}%` }}
                />
                <span
                  className="stats-bar-again"
                  style={{ width: `${(result.value.subjective.again / totalSubjective) * 100}%` }}
                />
              </div>
            )}
            <dl className="stats-dl">
              <div>
                <dt>想起来了</dt>
                <dd>{result.value.subjective.good}</dd>
              </div>
              <div>
                <dt>费力想起</dt>
                <dd>{result.value.subjective.hard}</dd>
              </div>
              <div>
                <dt>没想起来</dt>
                <dd>{result.value.subjective.again}</dd>
              </div>
            </dl>
          </section>

          <section aria-labelledby="objective-caption" className="stats-section">
            <h2 id="objective-caption">客观校验</h2>
            <p>
              {result.value.objective.correct} 次正确，共 {result.value.objective.attempted} 次
            </p>
          </section>

          <section aria-labelledby="cross-day-caption" className="stats-section">
            <h2 id="cross-day-caption">跨日回忆</h2>
            <p>
              {result.value.crossDay.correct} 次成功，共 {result.value.crossDay.attempted} 次
            </p>
          </section>

          {bookRows.length > 0 && (
            <section aria-labelledby="book-coverage-caption" className="stats-section">
              <h2 id="book-coverage-caption">各词书覆盖进度</h2>
              <ul className="stats-book-list">
                {bookRows.map((row) => {
                  const pct = row.total > 0 ? Math.round((row.covered / row.total) * 100) : 0;
                  return (
                    <li key={row.bookId} className="stats-book-item">
                      <div className="stats-book-head">
                        <span>{row.title}</span>
                        <span>
                          {row.covered} / {row.total.toLocaleString()}（{pct}%）
                        </span>
                      </div>
                      <div className="book-progress-track" aria-hidden="true">
                        <div className="book-progress-fill" style={{ width: `${pct}%` }} />
                      </div>
                    </li>
                  );
                })}
              </ul>
            </section>
          )}
        </>
      )}
    </div>
  );
}
