import { useEffect, useRef, useState } from 'react';
import {
  cacheStatus,
  isInstallPrompt,
  type CacheStatus,
  type InstallPromptEvent,
} from './pwaLifecycle';

export function usePwa(enabled: boolean) {
  const [cache, setCache] = useState<CacheStatus>(
    enabled && 'serviceWorker' in navigator ? 'pending' : 'unavailable',
  );
  const [registration, setRegistration] = useState<ServiceWorkerRegistration>();
  const [install, setInstall] = useState<'unavailable' | 'available' | 'prompting' | 'installed'>(
    () =>
      window.matchMedia('(display-mode: standalone)').matches ||
      (navigator as Navigator & { standalone?: boolean }).standalone
        ? 'installed'
        : 'unavailable',
  );
  const [checking, setChecking] = useState(false);
  const [notice, setNotice] = useState('');
  const prompt = useRef<InstallPromptEvent | null>(null);
  const checkInFlight = useRef(false);

  useEffect(() => {
    if (!enabled) return;
    const controller = new AbortController();
    const { signal } = controller;

    function capture(event: Event) {
      if (!isInstallPrompt(event)) return;
      event.preventDefault();
      prompt.current = event;
      setInstall('available');
    }
    function installed() {
      prompt.current = null;
      setInstall('installed');
    }
    window.addEventListener('beforeinstallprompt', capture, { signal });
    window.addEventListener('appinstalled', installed, { signal });

    async function register() {
      try {
        const baseUrl = import.meta.env.BASE_URL || '/';
        const worker = await navigator.serviceWorker.register(`${baseUrl}sw.js`, {
          scope: baseUrl,
        });
        if (signal.aborted) return;
        setRegistration(worker);

        function refresh() {
          setCache(cacheStatus(worker));
        }
        function watchInstallation() {
          const installing = worker.installing;
          installing?.addEventListener(
            'statechange',
            () => {
              if (installing.state === 'redundant' && !worker.active) setCache('error');
              else refresh();
            },
            { signal },
          );
          refresh();
        }

        worker.addEventListener('updatefound', watchInstallation, { signal });
        worker.active?.addEventListener('statechange', refresh, { signal });
        navigator.serviceWorker.addEventListener('controllerchange', refresh, { signal });
        watchInstallation();
      } catch {
        if (!signal.aborted) setCache('error');
      }
    }
    if ('serviceWorker' in navigator) void register();
    return () => controller.abort();
  }, [enabled]);

  async function requestInstall() {
    const event = prompt.current;
    if (!event) return;
    prompt.current = null;
    setInstall('prompting');
    setNotice('');
    try {
      await event.prompt();
      const { outcome } = await event.userChoice;
      setInstall((state) =>
        state === 'installed' ? state : prompt.current ? 'available' : 'unavailable',
      );
      if (outcome === 'accepted') setNotice('已接受安装请求。');
    } catch {
      setInstall((state) =>
        state === 'installed' ? state : prompt.current ? 'available' : 'unavailable',
      );
      setNotice('无法打开安装提示，可检查浏览器安装菜单。');
    }
  }

  async function checkForUpdate() {
    if (!registration || checkInFlight.current) return;
    checkInFlight.current = true;
    setChecking(true);
    setNotice('');
    try {
      const worker = await registration.update();
      const status = cacheStatus(worker);
      setCache(status);
      if (!worker.installing && status !== 'update') setNotice('未发现待安装的更新。');
    } catch {
      setNotice('暂时无法检查更新，请在联网后重试。');
    } finally {
      setChecking(false);
      checkInFlight.current = false;
    }
  }

  return {
    cache,
    install,
    checking,
    notice,
    canCheck: Boolean(registration),
    requestInstall,
    checkForUpdate,
  };
}

export type PwaState = ReturnType<typeof usePwa>;
