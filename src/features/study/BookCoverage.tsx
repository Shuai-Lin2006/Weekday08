import { useCallback } from 'react';
import { readBookCoverage } from '../../data/bookCoverage';
import type { LearningRepository } from '../../data/learningRepository';
import type { ExamBook } from '../../data/lexicon/types';
import { useLocalQuery } from '../../data/useLocalQuery';
import type { StudyCatalog } from './studyFlow';

export function useBookCoverage(
  repository: LearningRepository,
  catalog: StudyCatalog,
  book?: ExamBook,
) {
  const query = useCallback(
    () =>
      book ? readBookCoverage(repository.db, book, catalog.words) : Promise.resolve(undefined),
    [book, catalog, repository],
  );
  return useLocalQuery(query);
}

export function BookCoverage({
  title,
  data,
}: {
  title: string;
  data: ReturnType<typeof useBookCoverage>;
}) {
  return (
    <div className="book-coverage" aria-label="词书接触覆盖">
      <span className="coverage-book">{title}</span>
      {data.status === 'ready' && data.value ? (
        <>
          <label className="coverage-row">
            <span>
              已接触{' '}
              <strong>
                {data.value.covered} / {data.value.total}
              </strong>{' '}
              词
            </span>
            {data.value.total > 0 && <progress value={data.value.covered} max={data.value.total} />}
          </label>
          <span className="coverage-note">
            跨日回忆见<a href="#/stats">统计</a>
          </span>
        </>
      ) : (
        <span>{data.status === 'error' ? '覆盖进度暂不可读' : '正在读取覆盖进度…'}</span>
      )}
    </div>
  );
}
