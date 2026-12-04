import { stories as shared } from './free';
import type { Story } from './types';

export const stories: readonly Story[] = [
  ...shared,
  {
    id: 'after-the-last-bus',
    title: '末班车之后',
    paragraphs: [
      {
        en: [
          'The last bus left before the concert ended. We could ',
          { text: 'estimate', senseId: 'w_estimate.s1' },
          ' the cost of a taxi, but nobody had enough money for the whole trip. A friend suggested walking to the train station instead.',
        ],
        zh: '音乐会还没结束，末班车就开走了。我们能估算打车的费用，但谁的钱也不够付全程。一个朋友建议改走到火车站。',
      },
      {
        en: [
          'It was a long walk, and the streetlights went out after the bridge. ',
          { text: 'Nevertheless', senseId: 'w_nevertheless.s1' },
          ', we kept going. By the time we reached the station, we had learned more about one another than we had during the entire concert.',
        ],
        zh: '这段路很长，过桥之后连路灯都没了。尽管如此，我们还是继续往前走。等走到车站，我们对彼此的了解，比整场音乐会加起来还多。',
      },
    ],
    cloze: {
      before: 'We had no map. ',
      after: ', we managed to find our way home.',
      answer: 'nevertheless',
      hint: '空格前后是让步关系。',
    },
  },
];
