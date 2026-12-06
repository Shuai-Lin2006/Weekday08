import { buildProductLexicon } from './buildProductLexicon';
import cet4 from './r9/cet4.json';
import cet6 from './r9/cet6.json';
import postgraduate from './r9/kaoyan.json';
import overrides from './study-gloss-overrides.json';

export const lexicon = buildProductLexicon([
  ['cet4', '大学英语四级 CET-4', cet4],
  ['cet6', '大学英语六级 CET-6', cet6],
  ['kaoyan', '考研英语', postgraduate],
]);

// Corrections apply only to the matching book and stable sense ID.
export const studyGlossOverrides: Readonly<Record<string, readonly string[]>> = overrides;
