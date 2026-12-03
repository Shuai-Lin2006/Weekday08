import { useEffect, useState } from 'react';

type Status = 'pending' | 'ready' | 'update' | 'unavailable' | 'error';

export function PwaStatus() {
  const [status, setStatus] = useState<Status>(
    'serviceWorker' in navigator ? 'pending' : 'unavailable',
  );

  useEffect(() => {
    if (!('serviceWorker' in navigator)) return;
    const controller = new AbortController();
    const { signal } = controller;

    async function register() {
      try {
        const registration = await navigator.serviceWorker.register('/sw.js');
        if (signal.aborted) return;

        function refreshStatus() {
          if (registration.waiting && registration.active) {
            setStatus('update');
          } else if (registration.active?.state === 'activated') {
            setStatus('ready');
          }
        }

        function watchInstallation() {
          registration.installing?.addEventListener('statechange', refreshStatus, { signal });
          refreshStatus();
        }

        registration.addEventListener('updatefound', watchInstallation, { signal });
        registration.active?.addEventListener('statechange', refreshStatus, { signal });
        watchInstallation();
      } catch {
        if (!signal.aborted) setStatus('error');
      }
    }

    void register();
    return () => controller.abort();
  }, []);

  if (status === 'pending') return null;
  return (
    <aside className="pwa-status" aria-label="离线与更新">
      {status === 'error' && <p role="alert">离线功能注册失败。</p>}
      {status === 'unavailable' && <p role="status">当前环境无法启用离线功能。</p>}
      {status === 'update' && (
        <p role="status">有新版本。学完后，关闭所有 VocabLab 页面并重新打开即可更新。</p>
      )}
      {status === 'ready' && <p role="status">已缓存学习资源，可以离线使用。</p>}
    </aside>
  );
}
