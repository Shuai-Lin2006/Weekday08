import { useCallback, useRef, useState } from 'react';
import { studyHref } from '../../app/routes';
import type { Minutes, Mode } from '../../core/session/types';
import type { LearningRepository } from '../../data/learningRepository';
import type { LearningPath } from '../../data/lexicon/types';
import { useLocalQuery } from '../../data/useLocalQuery';
import type { StudyCatalog } from '../study/studyFlow';

export function HomePage({
  repository,
  catalog,
}: {
  repository: LearningRepository;
  catalog: StudyCatalog;
}) {
  const [bookId, setBookId] = useState(catalog.books[0]?.bookId ?? '');
  const [path, setPath] = useState<LearningPath>('full');
  const [minutes, setMinutes] = useState<Minutes>(5);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const starting = useRef(false);
  const activeQuery = useCallback(() => repository.recentActive(), [repository]);
  const active = useLocalQuery(activeQuery);

  async function start(mode: Mode) {
    if (starting.current) return;
    starting.current = true;
    setBusy(true);
    setError('');
    try {
      const now = Date.now();
      const session = await repository.start({
        id: crypto.randomUUID(),
        now,
        utcOffsetMinutes: -new Date(now).getTimezoneOffset(),
        seed: crypto.getRandomValues(new Uint32Array(1))[0]!,
        mode,
        minutes,
        candidates: catalog.candidates(bookId, path),
      });
      window.location.hash = studyHref(session.id);
    } catch {
      setError('暂时无法开始学习，请重试。');
    } finally {
      starting.current = false;
      setBusy(false);
    }
  }

  return (
    <>
      <h1>星期八号</h1>
      <p>背单词，本来就是一种艺术。</p>
      {active.status === 'ready' && active.value && (
        <p>
          <a href={studyHref(active.value.id)}>继续上次学习</a>
        </p>
      )}
      {active.status === 'error' && <p role="alert">无法读取上次会话。</p>}
      <fieldset disabled={busy}>
        <legend>开始学习</legend>
        <label>
          词包
          <select value={bookId} onChange={(event) => setBookId(event.currentTarget.value)}>
            {catalog.books.map((book) => (
              <option key={book.bookId} value={book.bookId}>
                {book.title}
              </option>
            ))}
          </select>
        </label>
        <label>
          学习路径
          <select
            value={path}
            onChange={(event) => setPath(event.currentTarget.value as LearningPath)}
          >
            <option value="full">完整学习</option>
            <option value="core_first">核心优先</option>
            <option value="foundation_boost">基础补强</option>
          </select>
        </label>
        <label>
          时长
          <select
            value={minutes}
            onChange={(event) => setMinutes(Number(event.currentTarget.value) as Minutes)}
          >
            <option value={2}>2 分钟</option>
            <option value={5}>5 分钟</option>
            <option value={15}>15 分钟</option>
          </select>
        </label>
        <div className="actions">
          <button type="button" disabled={!bookId} onClick={() => void start('quick')}>
            开始速记
          </button>
          <button type="button" disabled={!bookId} onClick={() => void start('deep')}>
            开始精学
          </button>
        </div>
        {error && <p role="alert">{error}</p>}
      </fieldset>
    </>
  );
}
