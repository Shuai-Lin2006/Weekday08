import type { CacheStatus } from './pwaLifecycle';

export function PwaStatus({ cache }: { cache: CacheStatus }) {
  return cache === 'update' ? (
    <p role="status">有新版本。完成学习后关闭本应用的所有页面，再重新打开。</p>
  ) : null;
}
