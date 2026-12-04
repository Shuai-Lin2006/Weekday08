export type Route =
  | { page: 'home' }
  | { page: 'study'; sessionId?: string }
  | { page: 'flow' }
  | { page: 'story' }
  | { page: 'stats' }
  | { page: 'settings' }
  | { page: 'missing' };

export function parseRoute(hash: string): Route {
  switch (hash) {
    case '':
    case '#':
    case '#/':
      return { page: 'home' };
    case '#/study':
      return { page: 'study' };
    case '#/flow':
      return { page: 'flow' };
    case '#/story':
      return { page: 'story' };
    case '#/stats':
      return { page: 'stats' };
    case '#/settings':
      return { page: 'settings' };
  }
  const match = /^#\/study\/([A-Za-z0-9_.:-]{1,120})$/.exec(hash);
  return match ? { page: 'study', sessionId: match[1]! } : { page: 'missing' };
}

export function studyHref(sessionId: string) {
  return `#/study/${sessionId}`;
}
