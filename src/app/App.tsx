import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import {
  readStudyPreferences,
  saveStudyPreferences,
  type StudyPreferences,
} from '../data/studyPreferences';
import type { LearningRepository } from '../data/learningRepository';
import { FlowPage } from '../features/flow/FlowPage';
import { StoryPage } from '../features/story/StoryPage';
import { HomePage } from '../features/home/HomePage';
import { StatsPage } from '../features/stats/StatsPage';
import { StudyPage } from '../features/study/StudyPage';
import type { StudyCatalog } from '../features/study/studyFlow';
import { SettingsPage } from '../features/settings/SettingsPage';
import { parseRoute } from './routes';
import { PwaStatus } from './PwaStatus';
import { usePwa } from './usePwa';

const navigation = [
  ['study', '#/', '背诵'],
  ['flow', '#/flow', '刷词'],
  ['story', '#/story', '成篇'],
  ['stats', '#/stats', '统计'],
  ['settings', '#/settings', '设置'],
] as const;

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
  const main = useRef<HTMLElement>(null);
  const [preferences, setPreferences] = useState(() => readStudyPreferences(catalog.books));
  const [preferencesError, setPreferencesError] = useState(false);
  function changePreferences(value: StudyPreferences) {
    setPreferences({ value, configured: true });
    setPreferencesError(!saveStudyPreferences(value));
  }
  const studyEntry = route.page === 'home' || (route.page === 'study' && !route.sessionId);
  const pwa = usePwa(import.meta.env.PROD);

  useEffect(() => {
    if (hash) main.current?.focus();
  }, [hash]);

  return (
    <div
      className="app-shell"
      data-theme={preferences.value.theme}
      data-motion={preferences.value.motion}
    >
      <nav className="app-nav" aria-label="主导航">
        {navigation.map(([page, href, label]) => (
          <a
            key={page}
            href={href}
            aria-current={
              route.page === page || (page === 'study' && studyEntry) ? 'page' : undefined
            }
          >
            {label}
          </a>
        ))}
      </nav>
      {route.page !== 'settings' && <PwaStatus cache={pwa.cache} />}
      <main
        ref={main}
        tabIndex={-1}
        className={
          route.page === 'settings' || route.page === 'stats' || route.page === 'story'
            ? 'editorial-paper'
            : undefined
        }
      >
        {studyEntry && (
          <HomePage
            repository={repository}
            catalog={catalog}
            preferences={preferences.value}
            configured={preferences.configured}
            retiredBookId={preferences.retiredBookId}
          />
        )}
        {route.page === 'study' && route.sessionId && (
          <StudyPage
            key={route.sessionId ?? 'latest'}
            sessionId={route.sessionId}
            repository={repository}
            catalog={catalog}
            preferences={preferences.value}
          />
        )}
        {route.page === 'flow' && <FlowPage catalog={catalog} preferences={preferences.value} />}
        {route.page === 'story' && <StoryPage catalog={catalog} />}
        {route.page === 'stats' && <StatsPage repository={repository} />}
        {route.page === 'settings' && (
          <SettingsPage
            repository={repository}
            pwa={pwa}
            books={catalog.books}
            preferences={preferences.value}
            preferencesError={preferencesError}
            onPreferences={changePreferences}
          />
        )}
        {route.page === 'missing' && (
          <>
            <h1>页面不存在</h1>
            <a href="#/">返回首页</a>
          </>
        )}
      </main>
    </div>
  );
}
