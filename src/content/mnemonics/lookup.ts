import { CURATED_MNEMONICS } from './curated';
import type { MnemonicCategory, MnemonicEntry } from './types';

const bySenseKey = new Map<string, MnemonicEntry>();
const byWordId = new Map<string, MnemonicEntry>();

for (const entry of CURATED_MNEMONICS) {
  if (entry.reviewStatus !== 'verified') continue;
  if (entry.senseId) {
    bySenseKey.set(`${entry.wordId}::${entry.senseId}`, entry);
  } else {
    byWordId.set(entry.wordId, entry);
  }
}

export function getMnemonic(wordId: string, senseId?: string): MnemonicEntry | undefined {
  if (!wordId) return undefined;
  if (senseId) {
    const exact = bySenseKey.get(`${wordId}::${senseId}`);
    if (exact) return exact;
  }
  return byWordId.get(wordId);
}

export interface MnemonicStats {
  total: number;
  byCategory: Record<MnemonicCategory, number>;
}

export function mnemonicStats(): MnemonicStats {
  const byCategory: Record<MnemonicCategory, number> = {
    homophone: 0,
    etymology: 0,
    scene: 0,
    meme: 0,
    contrast: 0,
  };
  let total = 0;
  for (const entry of CURATED_MNEMONICS) {
    if (entry.reviewStatus !== 'verified') continue;
    total += 1;
    byCategory[entry.category] += 1;
  }
  return { total, byCategory };
}
