import { useEffect, useRef, useSyncExternalStore } from 'react';
import type { LearningRepository } from '../data/learningRepository';
import { HomePage } from '../features/home/HomePage';
import { StatsPage } from '../features/stats/StatsPage';
import { StudyPage } from '../features/study/StudyPage';
import type { StudyCatalog } from '../features/study/studyFlow';
import { SettingsPage } from '../features/settings/SettingsPage';
import { parseRoute } from './routes';
import { PwaStatus } from './PwaStatus';
import { usePwa } from './usePwa';

const navigation = [
  ['home', '#/', '首页'],
  ['study', '#/study', '学习'],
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
  const pwa = usePwa(import.meta.env.PROD);

  useEffect(() => {
    if (hash) main.current?.focus();
  }, [hash]);

  return (
    <div className="app-shell">
      <nav className="app-nav" aria-label="主导航">
        {navigation.map(([page, href, label]) => (
          <a key={page} href={href} aria-current={route.page === page ? 'page' : undefined}>
            {label}
          </a>
        ))}
      </nav>
      {route.page !== 'settings' && <PwaStatus cache={pwa.cache} />}
      <main ref={main} tabIndex={-1}>
        {route.page === 'home' && <HomePage repository={repository} catalog={catalog} />}
        {route.page === 'study' && (
          <StudyPage
            key={route.sessionId ?? 'latest'}
            sessionId={route.sessionId}
            repository={repository}
            catalog={catalog}
          />
        )}
        {route.page === 'stats' && <StatsPage repository={repository} />}
        {route.page === 'settings' && <SettingsPage repository={repository} pwa={pwa} />}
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
