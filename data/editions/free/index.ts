import type { LexiconBundle } from '../../../src/data/lexicon/types';
import { book, contentVersion, word } from '../fixtures';

export const pledge = word('pledge', [
  {
    visualRefs: [{ kind: 'editorial', resourceId: 'ink' }],
    pos: 'v.',
    coreMeaningZh: '郑重承诺',
    primaryCollocation: { en: 'pledge support', zh: '承诺给予支持' },
    basicExample: { en: 'We pledge to return the borrowed tools.', zh: '我们承诺归还借来的工具。' },
    distractorMeaningsZh: ['公开否认', '立即取消'],
  },
]);
export const obstacle = word('obstacle', [
  {
    visualRefs: [{ kind: 'editorial', resourceId: 'concrete' }],
    pos: 'n.',
    coreMeaningZh: '障碍',
    primaryCollocation: { en: 'remove an obstacle', zh: '移除一个障碍' },
    basicExample: {
      en: 'The locked gate was our last obstacle.',
      zh: '那扇锁着的大门是我们最后一道障碍。',
    },
    distractorMeaningsZh: ['奖励', '借口'],
  },
]);
export const achieve = word('achieve', [
  {
    pos: 'v.',
    coreMeaningZh: '实现（目标）',
    primaryCollocation: { en: 'achieve a goal', zh: '实现一个目标' },
    basicExample: {
      en: 'A clear plan helped us achieve our goal.',
      zh: '清晰的计划帮助我们实现目标。',
    },
    distractorMeaningsZh: ['回避（问题）', '搁置（计划）'],
  },
]);
export const maintain = word('maintain', [
  {
    pos: 'v.',
    coreMeaningZh: '维持',
    primaryCollocation: { en: 'maintain a routine', zh: '维持日常习惯' },
    basicExample: { en: 'She tries to maintain a steady pace.', zh: '她努力保持稳定的速度。' },
    distractorMeaningsZh: ['加速', '中断'],
  },
]);
export const progress = word('progress', [
  {
    visualRefs: [{ kind: 'editorial', resourceId: 'stairwell' }],
    pos: 'n.',
    coreMeaningZh: '进展',
    primaryCollocation: { en: 'make steady progress', zh: '取得稳定进展' },
    basicExample: {
      en: 'We noticed progress after a week of practice.',
      zh: '练习一周后，我们看到了进步。',
    },
    distractorMeaningsZh: ['规定', '费用'],
  },
]);
export const rain = word('rain', [
  {
    visualRefs: [{ kind: 'editorial', resourceId: 'glass' }],
    pos: 'n.',
    coreMeaningZh: '雨',
    primaryCollocation: { en: 'heavy rain', zh: '大雨' },
    basicExample: { en: 'We waited until the rain stopped.', zh: '我们等到雨停了。' },
    distractorMeaningsZh: ['霜', '雾'],
  },
]);
export const sunlight = word('sunlight', [
  {
    visualRefs: [{ kind: 'editorial', resourceId: 'forest' }],
    pos: 'n.',
    coreMeaningZh: '阳光',
    primaryCollocation: { en: 'direct sunlight', zh: '直射阳光' },
    basicExample: { en: 'The plants lean toward the sunlight.', zh: '植物朝着阳光倾斜。' },
    distractorMeaningsZh: ['阴影', '月光'],
  },
]);
export const bloom = word('bloom', [
  {
    visualRefs: [{ kind: 'editorial', resourceId: 'botanical' }],
    pos: 'v.',
    coreMeaningZh: '开花',
    primaryCollocation: { en: 'bloom in spring', zh: '在春天开花' },
    basicExample: { en: 'These flowers bloom before summer.', zh: '这些花在夏天前开放。' },
    distractorMeaningsZh: ['枯萎', '结冰'],
  },
]);

const words = [pledge, obstacle, achieve, maintain, progress, rain, sunlight, bloom];

export const lexicon: LexiconBundle = {
  edition: 'free',
  purpose: 'development',
  contentVersion,
  words,
  books: [
    book(
      'book_free_trial',
      'free_trial',
      '体验验证包',
      words.map((entry) => [entry, 'core']),
    ),
  ],
};

export const studyGlossOverrides = {};
