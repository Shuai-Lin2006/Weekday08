import { useEffect, useState } from 'react';
import { BackHeader } from '../../components/BackHeader';
import { BookOpenIcon, CheckIcon, SearchIcon } from '../../components/Icons';
import { readBookCoverage } from '../../data/bookCoverage';
import type { LearningRepository } from '../../data/learningRepository';
import type { StudyPreferences } from '../../data/studyPreferences';
import type { StudyCatalog } from '../study/studyFlow';

type CoverageMap = Record<string, { covered: number; total: number }>;

export function BooksPage({
  repository,
  catalog,
  preferences,
  onSelectBook,
}: {
  repository: LearningRepository;
  catalog: StudyCatalog;
  preferences: StudyPreferences;
  onSelectBook: (bookId: string) => void;
}) {
  const [coverage, setCoverage] = useState<CoverageMap>({});
  const [toast, setToast] = useState('');

  useEffect(() => {
    let cancelled = false;
    void Promise.all(
      catalog.books.map(async (book) => {
        const result = await readBookCoverage(repository.db, book, catalog.words);
        return [book.bookId, result] as const;
      }),
    )
      .then((pairs) => {
        if (!cancelled) setCoverage(Object.fromEntries(pairs));
      })
      .catch(() => {
        if (!cancelled) setCoverage({});
      });
    return () => {
      cancelled = true;
    };
  }, [repository, catalog]);

  return (
    <section className="books-page" aria-labelledby="books-title">
      <BackHeader
        href="#/me"
        backLabel="我的"
        kicker="DAY 08 · LIBRARY"
        title="词书选择"
        titleId="books-title"
        right={
          <a className="subtle-pill" href="#/lexicon">
            <SearchIcon size={16} />
            <span>浏览词库</span>
          </a>
        }
      />

      {toast && (
        <p className="inline-toast" role="status">
          {toast}
        </p>
      )}

      {catalog.books.length === 0 ? (
        <div className="empty-state">
          <BookOpenIcon size={28} />
          <p>当前版本暂无可选词书。</p>
        </div>
      ) : (
        <div className="books-grid">
          {catalog.books.map((book, index) => {
            const active = book.bookId === preferences.bookId;
            const cov = coverage[book.bookId] ?? { covered: 0, total: book.entries.length };
            const pct = cov.total > 0 ? Math.round((cov.covered / cov.total) * 100) : 0;
            return (
              <article
                key={book.bookId}
                className={active ? 'book-card book-card-active' : 'book-card'}
                data-book-active={active ? 'true' : undefined}
              >
                <div className="book-card-top">
                  <span className="book-card-no" lang="en">
                    VOL.{String(index + 1).padStart(2, '0')}
                  </span>
                  {active && (
                    <span className="book-active-badge">
                      <CheckIcon size={13} />
                      当前在学
                    </span>
                  )}
                </div>

                <h2 className="book-card-title">{book.title}</h2>
                <p className="book-card-count">
                  共 <strong>{book.entries.length.toLocaleString()}</strong> 词 · 已覆盖{' '}
                  <strong>{cov.covered}</strong> 词（{pct}%）
                </p>

                <div className="book-progress-track" aria-hidden="true">
                  <div className="book-progress-fill" style={{ width: `${Math.min(100, pct)}%` }} />
                </div>

                <div className="book-card-actions">
                  <button
                    type="button"
                    className={active ? 'ui-btn ui-btn-ghost' : 'ui-btn ui-btn-primary'}
                    disabled={active}
                    onClick={() => {
                      onSelectBook(book.bookId);
                      setToast(`已切换至「${book.title}」，首页与刷词将立即同步。`);
                    }}
                  >
                    {active ? '当前使用中' : '切换为此书'}
                  </button>
                  <a
                    className="ui-btn ui-btn-ghost"
                    href="#/lexicon"
                    onClick={() => {
                      if (!active) onSelectBook(book.bookId);
                    }}
                  >
                    浏览词表
                  </a>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
