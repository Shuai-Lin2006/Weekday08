import type { MnemonicCategory } from '../../content/mnemonics/types';
import type { Mode } from '../../core/session/types';
import type { SourceDetails } from '../../data/lexicon/types';

export type WordCompositionId =
  | 'typography'
  | 'editorial_split'
  | 'kinetic'
  | 'morphology'
  | 'story'
  | 'contrast'
  | 'quiet'
  | 'minimal';

export const COMPOSITION_META: Readonly<
  Record<WordCompositionId, { code: string; label: string; enLabel: string }>
> = {
  typography: { code: '01', label: '排印志', enLabel: 'TYPOGRAPHY' },
  editorial_split: { code: '02', label: '双栏册', enLabel: 'EDITORIAL SPLIT' },
  kinetic: { code: '03', label: '动势篇', enLabel: 'KINETIC' },
  morphology: { code: '04', label: '构形图', enLabel: 'MORPHOLOGY' },
  story: { code: '05', label: '叙事页', enLabel: 'STORY' },
  contrast: { code: '06', label: '辨析板', enLabel: 'CONTRAST' },
  quiet: { code: '07', label: '静读稿', enLabel: 'QUIET' },
  minimal: { code: '08', label: '极速版', enLabel: 'MINIMAL' },
};

export const INFLECTION_LABELS: Readonly<Record<string, string>> = {
  plural: '复数',
  thirdPerson: '三单',
  past: '过去式',
  pastParticiple: '过去分词',
  presentParticiple: '现在分词',
  comparative: '比较级',
  superlative: '最高级',
};

/** Deterministic FNV-1a 32-bit hash so a given wordId always receives the exact same plate. */
export function stableHash(input: string): number {
  let hash = 0x811c9dc5;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

export type CompositionSignals = {
  wordId: string;
  headword: string;
  pos?: string;
  expandedCount?: number;
  inflectionCount?: number;
  mnemonicCategory?: MnemonicCategory;
  mode?: Mode;
  hasExample?: boolean;
};

/**
 * Deterministic composition selector driven by genuine linguistic signals.
 * Guarantees:
 * - Same wordId + context always maps to the same composition.
 * - Different words receive structurally distinct layouts (not random color swaps).
 * - Long words (>= 13 chars) always receive breathing-room editorial layouts.
 */
export function selectWordComposition(signals: CompositionSignals): WordCompositionId {
  if (signals.mode === 'quick') return 'minimal';

  if (signals.mnemonicCategory === 'contrast') return 'contrast';
  if (signals.mnemonicCategory === 'etymology') return 'morphology';
  if (signals.mnemonicCategory === 'scene' || signals.mnemonicCategory === 'meme') return 'story';

  const len = signals.headword.trim().length;
  if (len >= 13) return 'editorial_split';

  const infCount = signals.inflectionCount ?? 0;
  const expCount = signals.expandedCount ?? 0;
  const hash = stableHash(signals.wordId);

  if (infCount >= 3 && hash % 2 === 0) return 'morphology';
  if (expCount >= 3 && hash % 3 !== 0) {
    return hash % 2 === 0 ? 'contrast' : 'editorial_split';
  }

  const pos = (signals.pos ?? '').toLowerCase();
  const isVerb = /\b(v|vt|vi)\b/.test(pos);
  if (isVerb && hash % 2 === 0) return 'kinetic';

  const pool: readonly WordCompositionId[] = signals.hasExample
    ? ['typography', 'editorial_split', 'story', 'quiet', 'kinetic', 'typography', 'quiet']
    : ['typography', 'editorial_split', 'quiet', 'kinetic'];
  return pool[hash % pool.length]!;
}

export function formatPronunciationLines(
  pronunciation?: SourceDetails['pronunciation'],
  fallback?: { ipaUs: string; ipaUk?: string },
): readonly { label: string; ipa: string }[] {
  if (pronunciation) {
    const labels = ['美式', '英式', '原资料音标'] as const;
    const lines = pronunciation.flatMap((values, index) =>
      values.length ? [{ label: labels[index]!, ipa: values.join('；') }] : [],
    );
    if (lines.length > 0) return lines;
  }
  if (fallback?.ipaUs) {
    const out: { label: string; ipa: string }[] = [{ label: '美式', ipa: fallback.ipaUs }];
    if (fallback.ipaUk) out.push({ label: '英式', ipa: fallback.ipaUk });
    return out;
  }
  return [];
}

export function formatFolio(displayOrder?: number, wordId?: string): string {
  if (typeof displayOrder === 'number' && displayOrder > 0) {
    return `NO.${String(displayOrder).padStart(4, '0')}`;
  }
  const n = (stableHash(wordId ?? 'day08') % 9999) + 1;
  return `NO.${String(n).padStart(4, '0')}`;
}
