import { buildProductLexicon } from './buildProductLexicon';
// R9 frozen runtime lexicons (rollback: switch './r9/' back to './imported/' to restore R5.1)
import middleSchool from './r9/zhongkao.json';
import highSchool from './r9/gaokao.json';
import cet4 from './r9/cet4.json';
import cet6 from './r9/cet6.json';
import postgraduate from './r9/kaoyan.json';

const sources = [
  ['zhongkao', '中考英语', middleSchool],
  ['gaokao', '高考英语', highSchool],
  ['cet4', '大学英语四级', cet4],
  ['cet6', '大学英语六级', cet6],
  ['kaoyan', '考研英语', postgraduate],
] as const;

export const lexicon = buildProductLexicon(sources);
