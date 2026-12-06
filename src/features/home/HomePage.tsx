import { useCallback, useEffect, useState } from 'react';
import { studyHref } from '../../app/routes';
import { ArrowRightIcon } from '../../components/Icons';
import { MGE_CONFIG } from '../../core/memory/config';
import { readBookCoverage } from '../../data/bookCoverage';
import type { LearningRepository } from '../../data/learningRepository';
import type { StudyPreferences } from '../../data/studyPreferences';
import homePortrait from '../../assets/weekday08/hero-portrait-800.webp';
import homePortraitSmall from '../../assets/weekday08/hero-portrait-480.webp';
import homeLandscape from '../../assets/weekday08/hero-landscape-1600.webp';
import homeLandscapeSmall from '../../assets/weekday08/hero-landscape-960.webp';
import type { StudyCatalog } from '../study/studyFlow';

type HomeStatus = {
  ready: boolean;
  continuing: boolean;
  covered: number;
  total: number;
};

export function HomePage({
  repository,
  catalog,
  preferences,
  configured,
  retiredBookId,
  autoStart = false,
}: {
  repository: LearningRepository;
  catalog: StudyCatalog;
  preferences: StudyPreferences;
  configured: boolean;
  retiredBookId?: string;
  autoStart?: boolean;
}) {
  const [launching, setLaunching] = useState(false);
  const [failure, setFailure] = useState(false);
  const activeBook =
    catalog.books.find((book) => book.bookId === preferences.bookId) ?? catalog.books[0];
  const [status, setStatus] = useState<HomeStatus>({
    ready: false,
    continuing: false,
    covered: 0,
    total: activeBook?.entries.length ?? 0,
  });

  useEffect(() => {
    let cancelled = false;
    async function inspectProgress() {
      if (!activeBook) return;
      try {
        const now = Date.now();
        const [recent, coverage] = await Promise.all([
          repository.recentActive(),
          readBookCoverage(repository.db, activeBook, catalog.words),
        ]);
        if (cancelled) return;
        const hasValidActive = Boolean(
          recent &&
          now - recent.updatedAt < MGE_CONFIG.sessionTtlMs &&
          (!recent.bookContext || recent.bookContext.bookId === activeBook.bookId),
        );
        setStatus({
          ready: true,
          continuing: hasValidActive || coverage.covered > 0,
          covered: coverage.covered,
          total: coverage.total,
        });
      } catch {
        if (!cancelled) {
          setStatus({
            ready: true,
            continuing: false,
            covered: 0,
            total: activeBook.entries.length,
          });
        }
      }
    }
    void inspectProgress();
    return () => {
      cancelled = true;
    };
  }, [repository, catalog.words, activeBook]);

  const enterStudy = useCallback(async () => {
    if (launching) return;
    setLaunching(true);
    setFailure(false);
    try {
      const now = Date.now();
      const { mode, path, bookId } = preferences;
      const recent = configured && !retiredBookId ? undefined : await repository.recentActive();
      const prior = recent && now - recent.updatedAt < MGE_CONFIG.sessionTtlMs ? recent : undefined;
      if (
        prior?.bookContext &&
        prior.bookContext.bookId === retiredBookId &&
        prior.items.every(({ senseId }) => Boolean(catalog.getSense(senseId)))
      ) {
        window.location.hash = studyHref(prior.id);
        return;
      }
      const selected = catalog.books.find((book) => book.bookId === bookId);
      const inferred =
        prior && !prior.bookContext && prior.items.length
          ? [selected, ...catalog.books].find((book) => {
              if (!book) return false;
              const senseIds = new Set(
                catalog.candidates(book.bookId, path).map(({ senseId }) => senseId),
              );
              return prior.items.every(({ senseId }) => senseIds.has(senseId));
            })
          : undefined;
      const scopedBook = prior?.bookContext
        ? catalog.books.find((book) => book.bookId === prior.bookContext?.bookId)
        : undefined;
      const targetBook = scopedBook ?? inferred ?? selected;
      const activePath = (scopedBook && prior?.bookContext?.path) || path;
      const activeMode = (scopedBook && prior?.mode) || mode;
      if (!targetBook) throw new Error('No study book');
      const session = await repository.start({
        id: crypto.randomUUID(),
        now,
        utcOffsetMinutes: -new Date(now).getTimezoneOffset(),
        seed: crypto.getRandomValues(new Uint32Array(1))[0]!,
        mode: activeMode,
        minutes: 5,
        candidates: catalog.candidates(targetBook.bookId, activePath),
        bookContext: { bookId: targetBook.bookId, path: activePath },
        resumeExisting: true,
        acceptLegacyMode: !configured,
      });
      window.location.hash = studyHref(session.id);
    } catch {
      setFailure(true);
      setLaunching(false);
    }
  }, [launching, preferences, configured, retiredBookId, repository, catalog]);

  useEffect(() => {
    if (!autoStart) return;
    const timer = window.setTimeout(() => void enterStudy(), 0);
    return () => window.clearTimeout(timer);
  }, [autoStart, enterStudy]);

  const actionLabel = status.continuing ? '继续学习' : '开始学习';
  const modeLabel = preferences.mode === 'quick' ? '极速背诵' : '正常背诵';
  const progressPct =
    status.total > 0 ? Math.min(100, Math.round((status.covered / status.total) * 100)) : 0;

  return (
    <section className="entry-cover home-stage" aria-labelledby="home-brand-title">
      <header className="home-masthead">
        <div className="home-edition-line">
          <span>星期八</span>
          <span>{modeLabel}</span>
        </div>
        <h1 id="home-brand-title" className="home-brand-mark" lang="en" aria-label="WEEKDAY 08">
          <span>WEEKDAY</span>
          <strong>08</strong>
        </h1>
        <p className="home-brand-name">背单词，本来就是一种艺术。</p>
      </header>

      <div className="home-art-plate">
        <picture className="home-visual" aria-hidden="true">
          <source
            media="(min-width: 760px)"
            srcSet={`${homeLandscapeSmall} 960w, ${homeLandscape} 1600w`}
            sizes="(min-width: 960px) calc(100vw - 214px), 100vw"
          />
          <img
            className="home-photo"
            src={homePortrait}
            srcSet={`${homePortraitSmall} 480w, ${homePortrait} 800w`}
            sizes="100vw"
            alt=""
            fetchPriority="high"
          />
        </picture>
        <button
          type="button"
          className="home-start-arrow"
          aria-busy={launching || undefined}
          disabled={launching || !activeBook}
          aria-label={launching ? '正在进入学习' : actionLabel}
          onClick={() => void enterStudy()}
        >
          <span>{launching ? '正在打开…' : actionLabel}</span>
          <ArrowRightIcon size={25} className="home-arrow-svg" />
        </button>
        {failure && (
          <p className="home-error" role="alert">
            暂时无法打开学习记录，请重试。
          </p>
        )}
      </div>
      <footer className="home-book-strip">
        <div className="home-book-context">
          {activeBook ? (
            <>
              <div className="home-book-row">
                <span className="home-book-title">{activeBook.title}</span>
                <span className="home-book-meta">
                  {status.covered.toLocaleString()} / {status.total.toLocaleString()} 词
                </span>
              </div>
              <div
                className="home-progress-track"
                role="progressbar"
                aria-label="词书已接触进度"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={progressPct}
              >
                <div className="home-progress-fill" style={{ width: `${progressPct}%` }} />
              </div>
            </>
          ) : (
            <span className="home-book-meta">当前版本暂无可用词书</span>
          )}
        </div>
      </footer>
    </section>
  );
}
