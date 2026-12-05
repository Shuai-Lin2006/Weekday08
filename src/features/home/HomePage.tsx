import { useEffect, useState } from 'react';
import { MGE_CONFIG } from '../../core/memory/config';
import { studyHref } from '../../app/routes';
import type { LearningRepository } from '../../data/learningRepository';
import type { StudyPreferences } from '../../data/studyPreferences';
import { coverPhoto } from '../study/editorialAssets';
import type { StudyCatalog } from '../study/studyFlow';

export function HomePage({
  repository,
  catalog,
  preferences,
  configured,
  retiredBookId,
}: {
  repository: LearningRepository;
  catalog: StudyCatalog;
  preferences: StudyPreferences;
  configured: boolean;
  retiredBookId?: string;
}) {
  const [failure, setFailure] = useState(false);
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    let cancelled = false;
    async function enterStudy() {
      try {
        const now = Date.now();
        const { mode, path, bookId } = preferences;
        // For a pre-R2-C snapshot, prefer the selected book and otherwise find the book it belongs to.
        const recent = configured && !retiredBookId ? undefined : await repository.recentActive();
        const prior =
          recent && now - recent.updatedAt < MGE_CONFIG.sessionTtlMs ? recent : undefined;
        if (cancelled) return;
        if (
          prior?.bookContext &&
          prior.bookContext.bookId === retiredBookId &&
          prior.items.every(({ senseId }) => Boolean(catalog.getSense(senseId)))
        ) {
          window.location.replace(studyHref(prior.id));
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
        const activeBook = scopedBook ?? inferred ?? selected;
        const activePath = (scopedBook && prior?.bookContext?.path) || path;
        const activeMode = (scopedBook && prior?.mode) || mode;
        if (!activeBook) throw new Error('No study book');
        const session = await repository.start({
          id: crypto.randomUUID(),
          now,
          utcOffsetMinutes: -new Date(now).getTimezoneOffset(),
          seed: crypto.getRandomValues(new Uint32Array(1))[0]!,
          mode: activeMode,
          minutes: 5,
          candidates: catalog.candidates(activeBook.bookId, activePath),
          bookContext: { bookId: activeBook.bookId, path: activePath },
          resumeExisting: true,
          acceptLegacyMode: !configured,
        });
        if (!cancelled) window.location.replace(studyHref(session.id));
      } catch {
        if (!cancelled) setFailure(true);
      }
    }
    void enterStudy();
    return () => {
      cancelled = true;
    };
  }, [repository, catalog, preferences, configured, retiredBookId, retry]);

  return (
    <section className="entry-cover">
      <img src={coverPhoto} alt="" aria-hidden="true" />
      <div className="entry-title">
        <span lang="en">DAY 08</span>
        <h1>星期八号</h1>
        {failure ? (
          <>
            <p role="alert">暂时无法打开学习记录。</p>
            <button
              type="button"
              onClick={() => {
                setFailure(false);
                setRetry((n) => n + 1);
              }}
            >
              重试
            </button>
          </>
        ) : (
          <p role="status">正在打开学习…</p>
        )}
      </div>
    </section>
  );
}
