export type MnemonicCategory = 'homophone' | 'etymology' | 'scene' | 'meme' | 'contrast';

export interface MnemonicEntry {
  readonly id: string;
  readonly wordId: string;
  readonly senseId?: string;
  readonly category: MnemonicCategory;
  readonly title: string;
  readonly content: string;
  readonly pronunciationGuard?: string;
  readonly reviewStatus: 'verified';
  readonly version: 1;
}

export const MNEMONIC_CATEGORY_LABELS: Readonly<Record<MnemonicCategory, string>> = {
  homophone: '谐音助记',
  etymology: '词源拆解',
  scene: '画面记忆',
  meme: '趣味脑洞',
  contrast: '易混辨析',
};
