import type { WordSense } from './types';

export function compactGlosses(meaning: string) {
  const parts = new Set<string>();
  let depth = 0;
  let start = 0;
  for (let index = 0; index < meaning.length; index++) {
    const char = meaning[index]!;
    if ('（('.includes(char)) depth++;
    if ('）)'.includes(char)) depth = Math.max(0, depth - 1);
    if (depth === 0 && '；;、，,'.includes(char)) {
      const part = meaning.slice(start, index).trim();
      if (part) parts.add(part);
      if (parts.size === 2) return [...parts];
      start = index + 1;
    }
  }
  const final = meaning.slice(start).trim();
  if (final) parts.add(final);
  return [...parts];
}

export function studyMeaning(
  bookId: string,
  sense: Pick<WordSense, 'senseId' | 'pos' | 'coreMeaningZh'>,
  overrides: Readonly<Record<string, readonly string[]>>,
) {
  return {
    pos: sense.pos,
    glosses: overrides[`${bookId}:${sense.senseId}`] ?? compactGlosses(sense.coreMeaningZh),
  };
}
