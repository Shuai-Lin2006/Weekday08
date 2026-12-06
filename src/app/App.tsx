import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { ArrowRightIcon, GridIcon, UserIcon } from '../components/Icons';
import type { LearningRepository } from '../data/learningRepository';
import {
  readStudyPreferences,
  saveStudyPreferences,
  type StudyPreferences,
} from '../data/studyPreferences';
import { BooksPage } from '../features/books/BooksPage';
import { FlowPage } from '../features/flow/FlowPage';
import { HomePage } from '../features/home/HomePage';
import { FeaturesPage } from '../features/hub/FeaturesPage';
import { LexiconBrowsePage } from '../features/lexicon/LexiconBrowsePage';
import { MePage } from '../features/me/MePage';
import { StoryPage } from '../features/story/StoryPage';
import { StudyPage } from '../features/study/StudyPage';
import type { StudyCatalog } from '../features/study/studyFlow';
import { WordDetailPage } from '../features/word/WordDetailPage';
import { PwaStatus } from './PwaStatus';
import { activePrimaryTab, parseRoute, type PrimaryTab } from './routes';
import { usePwa } from './usePwa';

const navigation: readonly (readonly [PrimaryTab, string, string])[] = [
  ['home', '#/', '首页'],
  ['features', '#/features', '功能'],
  ['me', '#/me', '我的'],
];

function TabIcon({ tab }: { tab: PrimaryTab }) {
  if (tab === 'home') return <ArrowRightIcon size={20} className="tab-icon" />;
  if (tab === 'features') return <GridIcon size={20} className="tab-icon" />;
  return <UserIcon size={20} className="tab-icon" />;
}

function watchHash(listener: () => void) {
  window.addEventListener('hashchange', listener);
  return () => window.removeEventListener('hashchange', listener);
}

function currentHash() {
  return window.location.hash;
}

export function App({
  repository,
  catalog,
}: {
  repository: LearningRepository;
  catalog: StudyCatalog;
}) {
  const hash = useSyncExternalStore(watchHash, currentHash);
  const route = parseRoute(hash);
  const activeTab = activePrimaryTab(route);
  const main = useRef<HTMLElement>(null);
  const [scrolled, setScrolled] = useState(false);
  const liteMotion = (navigator.hardwareConcurrency || 8) <= 4;
  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', update, { passive: true });
    update();
    return () => window.removeEventListener('scroll', update);
  }, []);
  const [preferences, setPreferences] = useState(() => readStudyPreferences(catalog.books));
  const visualPreferences = liteMotion
    ? { ...preferences.value, motion: 'static' as const }
    : preferences.value;
  const [preferencesError, setPreferencesError] = useState(false);
  const [recentWordIds, setRecentWordIds] = useState<readonly string[]>([]);

  function changePreferences(value: StudyPreferences) {
    setPreferences({ value, configured: true });
    setPreferencesError(!saveStudyPreferences(value));
  }

  const pwa = usePwa(import.meta.env.PROD);
  const activeBook =
    catalog.books.find((book) => book.bookId === preferences.value.bookId) ?? catalog.books[0];

  useEffect(() => {
    if (hash) {
      window.scrollTo(0, 0);
      main.current?.focus({ preventScroll: true });
    }
  }, [hash]);

  useEffect(() => {
    if (
      visualPreferences.motion !== 'static' &&
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      const animation = main.current?.animate?.(
        [
          { opacity: 0.82, transform: 'translateY(6px)' },
          { opacity: 1, transform: 'translateY(0)' },
        ],
        { duration: 220, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' },
      );
      return () => animation?.cancel();
    }
  }, [hash, visualPreferences.motion]);

  // Read-only recent studied wordIds for Story auto-recommendation (never writes to FSRS)
  useEffect(() => {
    if (route.page !== 'story') return;
    let cancelled = false;
    void repository.db.senseProgress
      .orderBy('updatedAt')
      .reverse()
      .limit(40)
      .toArray()
      .then((rows) => {
        if (cancelled) return;
        const ids: string[] = [];
        const seen = new Set<string>();
        for (const row of rows) {
          const wordId = catalog.getSense(row.senseId)?.word.wordId;
          if (wordId && !seen.has(wordId)) {
            seen.add(wordId);
            ids.push(wordId);
          }
        }
        setRecentWordIds(ids);
      })
      .catch(() => {
        if (!cancelled) setRecentWordIds([]);
      });
    return () => {
      cancelled = true;
    };
  }, [route.page, repository, catalog]);

  const isPaperPage =
    route.page === 'features' ||
    route.page === 'me' ||
    route.page === 'books' ||
    route.page === 'lexicon' ||
    route.page === 'settings' ||
    route.page === 'stats' ||
    route.page === 'story';

  const isMeSettings =
    route.page === 'settings' ||
    (route.page === 'me' && (route.section === 'settings' || route.section === 'backup'));

  return (
    <div
      className="app-shell"
      data-theme={preferences.value.theme}
      data-motion={visualPreferences.motion}
      data-page={route.page}
      data-scrolled={scrolled || undefined}
    >
      <nav className="app-nav" data-active-tab={activeTab} aria-label="主导航">
        <a className="nav-desktop-brand brand-lockup" href="#/" aria-label="星期八首页">
          <span className="nav-index" aria-hidden="true">
            08
          </span>
          <span>
            <strong lang="en">WEEKDAY</strong>
            <span className="nav-brand-zh">星期八</span>
          </span>
        </a>
        <div className="nav-links">
          <span className="nav-lens" aria-hidden="true" />
          {navigation.map(([tab, href, label]) => (
            <a key={tab} href={href} aria-current={activeTab === tab ? 'page' : undefined}>
              <TabIcon tab={tab} />
              <span>{label}</span>
            </a>
          ))}
        </div>
      </nav>
      <div className="app-viewport">
        {!isMeSettings && <PwaStatus cache={pwa.cache} />}
        <main
          ref={main}
          tabIndex={-1}
          className={isPaperPage ? 'editorial-paper app-main' : 'app-main'}
        >
          {route.page === 'home' && (
            <HomePage
              repository={repository}
              catalog={catalog}
              preferences={preferences.value}
              configured={preferences.configured}
              retiredBookId={preferences.retiredBookId}
              autoStart={false}
            />
          )}
          {route.page === 'study' && !route.sessionId && (
            <HomePage
              repository={repository}
              catalog={catalog}
              preferences={preferences.value}
              configured={preferences.configured}
              retiredBookId={preferences.retiredBookId}
              autoStart
            />
          )}
          {route.page === 'study' && route.sessionId && (
            <StudyPage
              key={route.sessionId}
              sessionId={route.sessionId}
              repository={repository}
              catalog={catalog}
              preferences={visualPreferences}
            />
          )}
          {route.page === 'features' && <FeaturesPage activeBook={activeBook} />}
          {route.page === 'flow' && <FlowPage catalog={catalog} preferences={visualPreferences} />}
          {route.page === 'story' && (
            <StoryPage
              catalog={catalog}
              bookId={preferences.value.bookId}
              recentWordIds={recentWordIds}
            />
          )}
          {route.page === 'books' && (
            <BooksPage
              repository={repository}
              catalog={catalog}
              preferences={preferences.value}
              onSelectBook={(bookId) => changePreferences({ ...preferences.value, bookId })}
            />
          )}
          {route.page === 'lexicon' && (
            <LexiconBrowsePage catalog={catalog} preferences={preferences.value} />
          )}
          {route.page === 'word' && (
            <WordDetailPage
              key={`${route.bookId ?? ''}:${route.wordId}`}
              catalog={catalog}
              wordId={route.wordId}
              bookId={route.bookId}
              preferences={visualPreferences}
            />
          )}
          {(route.page === 'me' || route.page === 'stats' || route.page === 'settings') && (
            <MePage
              key={route.page === 'me' ? (route.section ?? 'overview') : route.page}
              initialSection={
                route.page === 'stats'
                  ? 'stats'
                  : route.page === 'settings'
                    ? 'settings'
                    : (route.section ?? 'overview')
              }
              repository={repository}
              catalog={catalog}
              pwa={pwa}
              books={catalog.books}
              preferences={preferences.value}
              preferencesError={preferencesError}
              onPreferences={changePreferences}
            />
          )}
          {route.page === 'missing' && (
            <section className="editorial-paper empty-state">
              <h1>页面不存在</h1>
              <a className="ui-btn ui-btn-primary" href="#/">
                返回首页
              </a>
            </section>
          )}
        </main>
      </div>
    </div>
  );
}
