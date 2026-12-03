import type { LexiconBundle, LexiconWord } from '../../../src/data/lexicon/types';
import { book, contentVersion, word } from '../fixtures';
import {
  achieve,
  bloom,
  lexicon as free,
  maintain,
  obstacle,
  pledge,
  progress,
  rain,
  sunlight,
} from '../free';

const maintainFull: LexiconWord = {
  ...maintain,
  senses: [
    ...maintain.senses,
    {
      senseId: 'w_maintain.s2',
      order: 2,
      pos: 'v.',
      coreMeaningZh: '坚持认为',
      primaryCollocation: { en: 'maintain that', zh: '坚持认为' },
      basicExample: {
        en: 'He maintains that the estimate is fair.',
        zh: '他坚持认为这个估算是公允的。',
      },
      distractorMeaningsZh: ['暂不判断', '改变态度'],
    },
  ],
};

const nevertheless = word(
  'nevertheless',
  [
    {
      visualRefs: [{ kind: 'editorial', resourceId: 'monograph' }],
      pos: 'adv.',
      coreMeaningZh: '尽管如此',
      primaryCollocation: { en: 'nevertheless worth trying', zh: '尽管如此，仍值得尝试' },
      basicExample: {
        en: 'It was late; nevertheless, we finished the work.',
        zh: '尽管时间很晚，我们还是完成了工作。',
      },
      distractorMeaningsZh: ['此外', '因此'],
    },
  ],
  { syllableBreaks: ['nev', 'er', 'the', 'less'] },
);
const tension = word('tension', [
  {
    visualRefs: [{ kind: 'editorial', resourceId: 'suspension' }],
    pos: 'n.',
    coreMeaningZh: '紧张关系',
    primaryCollocation: { en: 'ease tension', zh: '缓解紧张关系' },
    basicExample: {
      en: 'A short break eased the tension in the room.',
      zh: '短暂休息缓解了房间里的紧张气氛。',
    },
    distractorMeaningsZh: ['默契', '宽容'],
  },
]);
const adapt = word('adapt', [
  {
    pos: 'v.',
    coreMeaningZh: '适应',
    primaryCollocation: { en: 'adapt to change', zh: '适应变化' },
    basicExample: { en: 'We adapted to the new timetable.', zh: '我们适应了新时间表。' },
    distractorMeaningsZh: ['拒绝', '预测'],
  },
]);
const estimate = word('estimate', [
  {
    pos: 'v.',
    coreMeaningZh: '估算',
    primaryCollocation: { en: 'estimate the cost', zh: '估算成本' },
    basicExample: {
      en: 'Can you estimate the cost of the repair?',
      zh: '你能估算维修要花多少钱吗？',
    },
    distractorMeaningsZh: ['承认', '退还'],
  },
]);
const evidence = word('evidence', [
  {
    pos: 'n.',
    coreMeaningZh: '证据',
    primaryCollocation: { en: 'collect evidence', zh: '收集证据' },
    basicExample: {
      en: 'We need more evidence before making a decision.',
      zh: '做决定前我们需要更多证据。',
    },
    distractorMeaningsZh: ['许可', '建议'],
  },
]);
const allocate = word('allocate', [
  {
    pos: 'v.',
    coreMeaningZh: '分配',
    primaryCollocation: { en: 'allocate resources', zh: '分配资源' },
    basicExample: {
      en: 'Each team can allocate its own budget.',
      zh: '每个团队都可以自行分配预算。',
    },
    distractorMeaningsZh: ['没收', '借用'],
  },
]);
const interdisciplinary = word(
  'interdisciplinary',
  [
    {
      pos: 'adj.',
      coreMeaningZh: '跨学科的',
      primaryCollocation: { en: 'interdisciplinary research', zh: '跨学科研究' },
      basicExample: {
        en: 'The course uses an interdisciplinary approach.',
        zh: '这门课采用跨学科的方法。',
      },
      distractorMeaningsZh: ['临时的', '重复的'],
    },
  ],
  { syllableBreaks: ['in', 'ter', 'dis', 'ci', 'pli', 'nar', 'y'] },
);

export const lexicon: LexiconBundle = {
  edition: 'full',
  purpose: 'development',
  contentVersion,
  words: [
    ...free.words.map((entry) => (entry.wordId === maintain.wordId ? maintainFull : entry)),
    nevertheless,
    tension,
    adapt,
    estimate,
    evidence,
    allocate,
    interdisciplinary,
  ],
  books: [
    ...free.books,
    book('book_zhongkao', 'zhongkao', '中考验证映射', [
      [rain, 'foundation'],
      [sunlight, 'foundation'],
      [progress, 'core'],
      [bloom, 'extended'],
    ]),
    book('book_gaokao', 'gaokao', '高考验证映射', [
      [achieve, 'foundation'],
      [maintainFull, 'core'],
      [adapt, 'core'],
      [tension, 'extended'],
    ]),
    book('book_cet4', 'cet4', '四级验证映射', [
      [obstacle, 'foundation'],
      [maintainFull, 'core'],
      [estimate, 'core'],
      [evidence, 'extended'],
    ]),
    book('book_cet6', 'cet6', '六级验证映射', [
      [pledge, 'foundation'],
      [maintainFull, 'core', [1, 2]],
      [nevertheless, 'core'],
      [allocate, 'extended'],
    ]),
    book('book_kaoyan', 'kaoyan', '考研验证映射', [
      [estimate, 'foundation'],
      [maintainFull, 'core', [1, 2]],
      [interdisciplinary, 'extended'],
    ]),
  ],
};
