import type { Story } from './types';

export const stories: readonly Story[] = [
  {
    id: 'rain-at-the-workshop',
    title: '雨中的修理间',
    paragraphs: [
      {
        en: [
          'On Saturday, Mia opened the neighborhood workshop just as the ',
          { text: 'rain', senseId: 'w_rain.s1' },
          ' began. A leak above the workbench was the first ',
          { text: 'obstacle', senseId: 'w_obstacle.s1' },
          '. She moved the tools, put a bucket under the leak, and opened the door for her neighbors.',
        ],
        zh: '星期六，米娅打开社区修理间时，雨刚下起来。工作台上方漏水，是她遇到的第一个障碍。她搬开工具，在漏水处放了一个桶，然后开门迎接邻居。',
      },
      {
        en: [
          'They had hoped to fix six bicycles before lunch. By noon there was real ',
          { text: 'progress', senseId: 'w_progress.s1' },
          ': four bikes were ready, and everyone knew what to do next. Mia made a note to check the roof on Monday.',
        ],
        zh: '他们原本希望在午饭前修好六辆自行车。到中午，工作已取得实质进展：四辆车已经修好，大家也知道接下来该做什么。米娅记下，星期一要检查屋顶。',
      },
    ],
    cloze: {
      before: 'The broken lock was the only ',
      after: ' between us and a room full of spare parts.',
      answer: 'obstacle',
      hint: '填一个表示阻碍事情推进的单词。',
    },
  },
  {
    id: 'beans-on-the-roof',
    title: '屋顶上的豆苗',
    paragraphs: [
      {
        en: [
          'Two students turned a quiet corner of the roof into a small garden. A low wall kept the wind away, and the pots had enough ',
          { text: 'sunlight', senseId: 'w_sunlight.s1' },
          ' in the morning. They drew up a simple schedule to ',
          { text: 'maintain', senseId: 'w_maintain.s1' },
          ' the garden during exams.',
        ],
        zh: '两名学生把屋顶上安静的一角改成了一座小花园。矮墙挡风，花盆在早晨也有足够的阳光。他们拟了一张简单的值班表，在考试期间也能照料好花园。',
      },
      {
        en: [
          'One student nearly gave up when nothing came up for a week. Then a leaf appeared, followed by a row of tiny flowers. Watching the beans ',
          { text: 'bloom', senseId: 'w_bloom.s1' },
          ' made the daily climb up the stairs feel worthwhile.',
        ],
        zh: '一个星期都没发芽，有位学生差点放弃。后来，一片叶子冒了出来，之后又开了一排小花。看见豆苗开花，他们觉得每天爬楼都值了。',
      },
    ],
    cloze: {
      before: 'After a cold winter, we waited for the young trees to ',
      after: '. The first flowers opened in April.',
      answer: 'bloom',
      hint: '根据第二句的 flowers 判断植物发生了什么变化。',
    },
  },
];
