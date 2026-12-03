export type CacheStatus = 'pending' | 'ready' | 'update' | 'unavailable' | 'error';
type Registration = Pick<ServiceWorkerRegistration, 'active' | 'waiting' | 'installing'>;

export function cacheStatus(registration: Registration): CacheStatus {
  if (registration.waiting && registration.active) return 'update';
  if (registration.active?.state === 'activated') return 'ready';
  if (registration.installing?.state === 'redundant') return 'error';
  return 'pending';
}

export interface InstallPromptEvent extends Event {
  prompt(): Promise<unknown>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export function isInstallPrompt(event: Event): event is InstallPromptEvent {
  return 'prompt' in event && typeof event.prompt === 'function' && 'userChoice' in event;
}
