export type MeSection = 'overview' | 'stats' | 'settings' | 'backup' | 'guide' | 'about';

export type Route =
  | { page: 'home' }
  | { page: 'features' }
  | { page: 'me'; section?: MeSection }
  | { page: 'books' }
  | { page: 'lexicon' }
  | { page: 'word'; wordId: string; bookId?: string }
  | { page: 'study'; sessionId?: string }
  | { page: 'flow' }
  | { page: 'story' }
  | { page: 'stats' }
  | { page: 'settings' }
  | { page: 'missing' };

export type PrimaryTab = 'home' | 'features' | 'me';

export function parseRoute(hash: string): Route {
  switch (hash) {
    case '':
    case '#':
    case '#/':
      return { page: 'home' };
    case '#/features':
      return { page: 'features' };
    case '#/me':
      return { page: 'me' };
    case '#/me/stats':
      return { page: 'me', section: 'stats' };
    case '#/me/settings':
      return { page: 'me', section: 'settings' };
    case '#/me/backup':
      return { page: 'me', section: 'backup' };
    case '#/me/guide':
      return { page: 'me', section: 'guide' };
    case '#/me/about':
      return { page: 'me', section: 'about' };
    case '#/books':
    case '#/me/books':
      return { page: 'books' };
    case '#/lexicon':
      return { page: 'lexicon' };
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
  const studyMatch = /^#\/study\/([A-Za-z0-9_.:-]{1,120})$/.exec(hash);
  if (studyMatch) return { page: 'study', sessionId: studyMatch[1]! };

  const wordWithBook = /^#\/word\/([A-Za-z0-9_-]{1,64})\/([A-Za-z0-9_.:-]{1,120})$/.exec(hash);
  if (wordWithBook) return { page: 'word', bookId: wordWithBook[1]!, wordId: wordWithBook[2]! };

  const wordOnly = /^#\/word\/([A-Za-z0-9_.:-]{1,120})$/.exec(hash);
  if (wordOnly) return { page: 'word', wordId: wordOnly[1]! };

  return { page: 'missing' };
}

export function activePrimaryTab(route: Route): PrimaryTab | undefined {
  switch (route.page) {
    case 'home':
    case 'study':
      return 'home';
    case 'features':
    case 'flow':
    case 'story':
    case 'lexicon':
    case 'word':
      return 'features';
    case 'me':
    case 'books':
    case 'stats':
    case 'settings':
      return 'me';
    default:
      return undefined;
  }
}

export function studyHref(sessionId: string) {
  return `#/study/${sessionId}`;
}

export function wordHref(wordId: string, bookId?: string) {
  return bookId ? `#/word/${bookId}/${wordId}` : `#/word/${wordId}`;
}
