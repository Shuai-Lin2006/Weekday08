import { studyGlossOverrides } from '@edition';
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
} from 'react';
import { exportBackup, importBackup } from '../data/backup';
import { readGoodBookCoverage } from '../data/bookCoverage';
import { MGE_CONFIG } from '../core/memory/config';
import { sessionView } from '../core/session/session';
import type { SessionAction } from '../core/session/types';
import type { LearningRepository } from '../data/learningRepository';
import type { LearningDb, StoredSession } from '../data/learningDb';
import { choiceLabels, type createCatalog } from '../data/lexicon/catalog';
import type { ExamBook } from '../data/lexicon/types';
import { useLocalQuery } from '../data/useLocalQuery';
import { usePwa } from './usePwa';
import { compactGlosses, studyMeaning } from '../data/lexicon/studyMeaning';
import { PwaStatus } from './PwaStatus';

type Catalog = ReturnType<typeof createCatalog>;
type Props = { repository: LearningRepository; catalog: Catalog };
const home = '#/';

type Theme = 'dark' | 'light';
const themeKey = 'weekday08.theme';

function readTheme(): Theme {
  try {
    return window.localStorage.getItem(themeKey) === 'light' ? 'light' : 'dark';
  } catch {
    return 'dark';
  }
}

function ThemeButton({ theme, toggle }: { theme: Theme; toggle: () => void }) {
  const label = theme === 'dark' ? '切换到浅色主题' : '切换到深色主题';
  return (
    <button
      type="button"
      className="theme-toggle"
      aria-label={label}
      title={label}
      onClick={toggle}
    >
      <svg
        viewBox="0 0 24 24"
        width="17"
        height="17"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        {theme === 'dark' ? (
          <>
            <circle cx="12" cy="12" r="4" />
            <path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5" />
          </>
        ) : (
          <path d="M20.5 15.4A8.6 8.6 0 0 1 8.6 3.5a8.8 8.8 0 1 0 11.9 11.9Z" />
        )}
      </svg>
    </button>
  );
}

function listenRoute(update: () => void) {
  window.addEventListener('hashchange', update);
  return () => window.removeEventListener('hashchange', update);
}

export function minimalSessionId(hash: string) {
  return /^#\/study\/([\w.:-]{1,120})$/.exec(hash)?.[1];
}

export type MinimalView = 'study' | 'books';

/** 开源版本直接进入选书或学习，不再设置激活拦截。 */
export function resolveMinimalView(hash: string): MinimalView {
  return minimalSessionId(hash) ? 'study' : 'books';
}

/** Keep the existing selected sense. Limit top-level alternatives and keep parenthetical context. */
export function conciseMeaning(meaning: string) {
  return compactGlosses(meaning).join('；') || meaning;
}

function canResume(session: StoredSession, now: number) {
  return (
    session.mode === 'quick' &&
    session.status === 'active' &&
    (session.continuous !== undefined || now - session.updatedAt < MGE_CONFIG.sessionTtlMs)
  );
}

export function sessionMatchesCatalog(session: StoredSession, catalog: Catalog) {
  return session.items.every(({ senseId }) => Boolean(catalog.getSense(senseId)));
}

export async function clearLocalDataAndCaches(db: LearningDb) {
  db.close();
  await db.delete();
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.removeItem(themeKey);
    } catch {
      // Ignore storage restriction.
    }
    if ('caches' in window) {
      try {
        const keys = await window.caches.keys();
        await Promise.all(keys.map((key) => window.caches.delete(key)));
      } catch {
        // Ignore cache cleanup errors.
      }
    }
  }
  if (typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
    try {
      const registrations = await navigator.serviceWorker.getRegistrations();
      await Promise.all(registrations.map((reg) => reg.unregister()));
    } catch {
      // Ignore service worker cleanup errors.
    }
  }
}

export function MinimalApp({ repository, catalog }: Props) {
  const [theme, setTheme] = useState(readTheme);
  useLayoutEffect(() => {
    document.documentElement.dataset.studyTheme = theme;
  }, [theme]);
  const themeControl = (
    <ThemeButton
      theme={theme}
      toggle={() => {
        const next = theme === 'dark' ? 'light' : 'dark';
        setTheme(next);
        try {
          window.localStorage.setItem(themeKey, next);
        } catch {
          // The current theme remains usable when storage is restricted.
        }
      }}
    />
  );
  const hash = useSyncExternalStore(listenRoute, () => window.location.hash);
  const view = resolveMinimalView(hash);
  const id = view === 'study' ? minimalSessionId(hash) : undefined;
  const pwa = usePwa(import.meta.env.PROD);

  useEffect(() => {
    const known = !hash || hash === '#' || hash === home || Boolean(minimalSessionId(hash));
    if (!known) window.history.replaceState(window.history.state, '', home);
  }, [hash]);

  return (
    <main className="minimal-shell">
      <PwaStatus cache={pwa.cache} />
      {view === 'study' && id ? (
        <SessionPage
          key={id}
          id={id}
          repository={repository}
          catalog={catalog}
          themeControl={themeControl}
        />
      ) : (
        <BookPage repository={repository} catalog={catalog} themeControl={themeControl} />
      )}
    </main>
  );
}

type Themed = { themeControl: React.ReactNode };

function BookPage({ repository, catalog, themeControl }: Props & Themed) {
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState('');
  const [refresh, setRefresh] = useState(0);
  const lock = useRef(false);
  const fileInput = useRef<HTMLInputElement>(null);
  const inspect = useCallback(async () => {
    const now = Date.now();
    return Promise.all(
      catalog.books.map(async (book) => {
        const [coverage, saved] = await Promise.all([
          readGoodBookCoverage(repository.db, book),
          repository.db.sessionSnapshots
            .orderBy('updatedAt')
            .reverse()
            .filter(
              (session) =>
                session.bookContext?.bookId === book.bookId &&
                canResume(session, now) &&
                sessionMatchesCatalog(session, catalog),
            )
            .first(),
        ]);
        return { book, coverage, saved };
      }),
    );
  }, [catalog, repository]);
  const data = useLocalQuery(
    useCallback(() => {
      void refresh;
      return inspect();
    }, [inspect, refresh]),
  );

  async function perform(action: () => Promise<void>, error: string) {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    setNote('');
    try {
      await action();
    } catch {
      setNote(error);
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }

  function open(book: ExamBook, saved?: StoredSession) {
    void perform(async () => {
      const now = Date.now();
      const active =
        saved && canResume(saved, now) && sessionMatchesCatalog(saved, catalog)
          ? await repository.load(saved.id)
          : undefined;
      const session =
        active && canResume(active, now) && sessionMatchesCatalog(active, catalog)
          ? active
          : await repository.start({
              id: crypto.randomUUID(),
              now,
              utcOffsetMinutes: -new Date(now).getTimezoneOffset(),
              seed: crypto.getRandomValues(new Uint32Array(1))[0]!,
              mode: 'quick',
              minutes: 5,
              candidates: catalog.candidates(book.bookId, 'full'),
              bookContext: { bookId: book.bookId, path: 'full' },
              resumeExisting: true,
              continuous: true,
            });
      window.location.hash = '#/study/' + session.id;
    }, '暂时无法打开学习记录，请重试。');
  }

  return (
    <section className="minimal-home" aria-labelledby="wordbooks-title">
      <header>
        {themeControl}
        <h1 id="wordbooks-title">星期八</h1>
        <p>背单词，原来如此简单</p>
      </header>
      <div className="minimal-books" aria-label="选择词书">
        {catalog.books.map((book) => {
          const entry =
            data.status === 'ready'
              ? data.value.find(({ book: item }) => item.bookId === book.bookId)
              : undefined;
          return (
            <button
              key={book.bookId}
              type="button"
              disabled={busy}
              onClick={() => open(book, entry?.saved)}
            >
              <span>
                <strong>{book.title}</strong>
                <small>
                  {entry?.coverage.covered
                    ? `已通过 ${entry.coverage.covered} / ${entry.coverage.total} 词`
                    : `${book.entries.length} 词`}
                </small>
              </span>
              <span className="book-action">{entry?.saved ? '继续上次学习' : '开始学习'}</span>
            </button>
          );
        })}
      </div>
      <footer className="minimal-data">
        <button
          type="button"
          disabled={busy}
          onClick={() =>
            void perform(async () => {
              const text = await exportBackup(repository.db);
              const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
              const download = document.createElement('a');
              download.href = url;
              download.download = 'weekday08-learning.json';
              download.click();
              window.setTimeout(() => URL.revokeObjectURL(url), 1000);
              setNote('已导出学习数据。');
            }, '导出失败，请重试。')
          }
        >
          导出数据
        </button>
        <button type="button" disabled={busy} onClick={() => fileInput.current?.click()}>
          导入数据
        </button>
        <button
          type="button"
          className="danger-link"
          disabled={busy}
          onClick={() => {
            if (
              !window.confirm(
                '确定要清除本地学习数据和缓存吗？此操作不可恢复，清除后会自动刷新到最新版本。（如需保留进度请先点击「导出数据」）',
              )
            ) {
              return;
            }
            void perform(async () => {
              await clearLocalDataAndCaches(repository.db);
              window.location.replace(`${window.location.pathname}?refresh=${Date.now()}`);
            }, '清除失败，请稍后重试。');
          }}
        >
          清除数据
        </button>
        <input
          hidden
          aria-label="学习数据文件"
          type="file"
          accept=".json,application/json"
          ref={fileInput}
          onChange={(event) => {
            const file = event.currentTarget.files?.[0];
            event.currentTarget.value = '';
            if (file)
              void perform(async () => {
                await importBackup(repository.db, await file.text());
                setRefresh((value) => value + 1);
                setNote('已合并学习数据。');
              }, '导入失败。请选择有效的星期八备份文件。');
          }}
        />
      </footer>
      {data.status === 'error' && <p role="status">暂时无法读取词书进度。</p>}
      {note && (
        <p role="status" className="minimal-note">
          {note}
        </p>
      )}
    </section>
  );
}

function SessionPage({ id, repository, catalog, themeControl }: Props & Themed & { id: string }) {
  const [retry, setRetry] = useState(0);
  const [upgradeFailed, setUpgradeFailed] = useState(false);
  const load = useCallback(() => {
    void retry;
    return repository.load(id);
  }, [id, repository, retry]);
  const result = useLocalQuery(load);
  const legacy =
    result.status === 'ready' &&
    result.value?.mode === 'quick' &&
    !result.value.continuous &&
    catalog.books.some(({ bookId }) => bookId === result.value?.bookContext?.bookId);
  useEffect(() => {
    if (!legacy) return;
    let cancelled = false;
    void repository.enableContinuous(id).catch(() => {
      if (!cancelled) setUpgradeFailed(true);
    });
    return () => {
      cancelled = true;
    };
  }, [id, legacy, repository, retry]);
  if (legacy && !upgradeFailed) return <p role="status">正在打开学习记录…</p>;
  if (result.status === 'loading') return <p role="status">正在打开学习记录…</p>;
  if (result.status === 'error' || upgradeFailed)
    return (
      <>
        <a href={home}>返回词书</a>
        <p role="alert">读取学习记录失败。</p>
        <button
          onClick={() => {
            setUpgradeFailed(false);
            setRetry((value) => value + 1);
          }}
        >
          重试
        </button>
      </>
    );
  const snapshot = result.value;
  const book = catalog.books.find(({ bookId }) => bookId === snapshot?.bookContext?.bookId);
  return snapshot && snapshot.mode === 'quick' && book ? (
    <ActiveSession
      initial={snapshot}
      repository={repository}
      catalog={catalog}
      book={book}
      themeControl={themeControl}
    />
  ) : (
    <section className="minimal-empty">
      {themeControl}
      <p>这次学习无法继续。</p>
      <a href={home}>返回词书</a>
    </section>
  );
}

function ActiveSession({
  initial,
  repository,
  catalog,
  book,
  themeControl,
}: Props & Themed & { initial: StoredSession; book: ExamBook }) {
  const [snapshot, setSnapshot] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  const [skipped, setSkipped] = useState(false);
  const lock = useRef(false);
  const [viewAt, setViewAt] = useState(Date.now);
  const view = sessionView(snapshot, viewAt);
  const candidates = useMemo(() => catalog.candidates(book.bookId, 'full'), [book, catalog]);
  const readCoverage = useCallback(
    () => readGoodBookCoverage(repository.db, book),
    [repository, book],
  );
  const coverage = useLocalQuery(readCoverage);

  const send = useCallback(
    async (action: SessionAction, confirmCorrection = false) => {
      if (lock.current) return;
      lock.current = true;
      setBusy(true);
      setError(false);
      setSkipped(false);
      try {
        let next = await repository.dispatch(
          snapshot.id,
          {
            ...action,
            revision: snapshot.revision,
            at: Date.now(),
          },
          true,
          candidates,
        );
        setSnapshot(next);
        if (
          confirmCorrection &&
          action.type === 'revise' &&
          next.revision === snapshot.revision + 1 &&
          next.current?.attemptId === action.attemptId &&
          next.current.phase === 'verify' &&
          next.current.evidence?.kind === 'subjective' &&
          next.current.evidence.grade === action.grade
        ) {
          next = await repository.dispatch(
            snapshot.id,
            {
              type: 'confirm',
              attemptId: action.attemptId,
              revision: next.revision,
              at: Date.now(),
            },
            true,
            candidates,
          );
          setSnapshot(next);
        }
        if (next.skippedStaleReview && next.skippedStaleReview !== snapshot.skippedStaleReview) {
          setSkipped(true);
        }
      } catch {
        setError(true);
      } finally {
        setViewAt(Date.now());
        lock.current = false;
        setBusy(false);
      }
    },
    [candidates, repository, snapshot],
  );

  const wake = view.kind === 'ready' ? 0 : view.kind === 'idle' ? view.until : undefined;
  useEffect(() => {
    if (error || busy || wake === undefined) return;
    const timer = window.setTimeout(
      () => void send({ type: 'advance' }),
      wake ? Math.min(60_000, Math.max(0, wake - Date.now())) : 0,
    );
    return () => window.clearTimeout(timer);
  }, [wake, send, error, busy]);

  const entry = view.kind === 'step' ? catalog.getSense(view.senseId) : undefined;
  const source =
    entry && catalog.sourceDetails(book.bookId, entry.word.wordId, entry.sense.senseId);
  const headword = source?.headword ?? entry?.word.headword;
  const ipa = source
    ? source.pronunciation.find((values) => values.length)?.[0]
    : entry?.word.pronunciation?.ipaUs;
  const show = view.kind === 'step' && view.answerVisible;
  const needsGrade = view.kind === 'step' && view.phase === 'verify' && !view.evidence;
  const meaning = entry && studyMeaning(book.bookId, entry.sense, studyGlossOverrides);

  return (
    <section
      className="minimal-study"
      aria-label="速记"
      data-phase={view.kind === 'step' ? view.phase : undefined}
    >
      <header className="study-bar">
        <a href={home}>返回</a>
        <span>{book.title}</span>
        <div className="study-bar-end">
          <strong aria-label="词书已通过校验进度">
            {coverage.status === 'ready' ? coverage.value.covered : '…'} / {book.entries.length}
          </strong>
          {view.kind === 'step' && view.phase === 'contact' && view.exposureNumber === 1 && (
            <button
              type="button"
              className="known-link"
              aria-label="已会，跳过接触"
              disabled={busy}
              onClick={() => void send({ type: 'known', attemptId: view.attemptId })}
            >
              已会
            </button>
          )}
          {themeControl}
        </div>
      </header>
      {entry && headword && view.kind === 'step' ? (
        <>
          <div
            className="minimal-word"
            style={{ '--word-length': headword.length } as CSSProperties}
          >
            <h1 lang="en">{headword}</h1>
            {ipa && <p className="minimal-ipa">/{ipa.replace(/^\/+|\/+$/g, '')}/</p>}
            <div className="meaning" aria-live="polite">
              {show && meaning ? (
                <p data-answer="">
                  {meaning.pos && <small>{meaning.pos}</small>}
                  {meaning.glosses.map((gloss) => (
                    <span key={gloss}>{gloss}</span>
                  ))}
                </p>
              ) : (
                <>
                  <p>先回想词义，再查看答案</p>
                  <button
                    disabled={busy}
                    onClick={() =>
                      void send({
                        type: view.phase === 'recall' ? 'revealRecall' : 'peek',
                        attemptId: view.attemptId,
                      })
                    }
                  >
                    看答案
                  </button>
                  {view.phase === 'recall' && (
                    <button
                      className="known-link"
                      disabled={busy}
                      onClick={() => void send({ type: 'peek', attemptId: view.attemptId })}
                    >
                      尚未回想，直接看
                    </button>
                  )}
                </>
              )}
            </div>
          </div>
          <div className="minimal-actions">
            {needsGrade && (
              <>
                <button
                  disabled={busy}
                  onClick={() =>
                    void send({ type: 'revise', attemptId: view.attemptId, grade: 'again' }, true)
                  }
                >
                  忘了
                </button>
                <button
                  disabled={busy}
                  onClick={() =>
                    void send({ type: 'revise', attemptId: view.attemptId, grade: 'good' }, true)
                  }
                >
                  记住了
                </button>
              </>
            )}
            {view.phase === 'verify' &&
              view.evidence?.kind === 'subjective' &&
              view.evidence.grade === 'good' && (
                <>
                  <button
                    disabled={busy}
                    onClick={() =>
                      void send({ type: 'revise', attemptId: view.attemptId, grade: 'again' }, true)
                    }
                  >
                    其实没想对
                  </button>
                  <button
                    disabled={busy}
                    onClick={() => void send({ type: 'confirm', attemptId: view.attemptId })}
                  >
                    对了，继续
                  </button>
                </>
              )}
            {view.phase === 'objective' &&
              (view.choiceIds ?? []).map((id) => {
                const label = choiceLabels(entry.sense)[id];
                return label ? (
                  <button
                    key={id}
                    disabled={busy}
                    onClick={() =>
                      void send({ type: 'choose', attemptId: view.attemptId, optionId: id })
                    }
                  >
                    {label}
                  </button>
                ) : null;
              })}
            {((view.phase === 'verify' &&
              view.evidence &&
              !(view.evidence?.kind === 'subjective' && view.evidence.grade === 'good')) ||
              view.phase === 'contact' ||
              view.phase === 'remediation' ||
              view.phase === 'peeked') && (
              <button
                className="next-step"
                disabled={busy}
                onClick={() =>
                  void send({
                    type: view.phase === 'verify' ? 'confirm' : 'continue',
                    attemptId: view.attemptId,
                  })
                }
              >
                {view.phase === 'verify' ? '知道了，继续' : '继续'}
              </button>
            )}
          </div>
        </>
      ) : (
        <div className="minimal-empty">
          <p role="status">
            {view.kind === 'finished'
              ? '当前词书已完成。'
              : view.kind === 'idle'
                ? '当前没有可学的词。到期后会自动继续。'
                : view.kind === 'step'
                  ? '暂时无法读取这个单词。'
                  : '正在准备下一词…'}
          </p>
          {view.kind === 'step' && <a href={home}>返回词书</a>}
        </div>
      )}
      {skipped && (
        <p role="status" className="minimal-note">
          这次核对已跳过，已保留较新的学习记录。
        </p>
      )}
      {error && (
        <p role="alert" className="minimal-note">
          本次操作未保存。
          {view.kind !== 'step' && (
            <button type="button" disabled={busy} onClick={() => void send({ type: 'advance' })}>
              重试
            </button>
          )}
          <a href={home}>返回词书</a>
        </p>
      )}
    </section>
  );
}
