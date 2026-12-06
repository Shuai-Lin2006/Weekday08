import type { ClozeExercise, Story } from './types';

const rainWorkshopExercises: readonly ClozeExercise[] = [
  {
    before: 'The broken lock was the only ',
    after: ' between us and a room full of spare parts.',
    answer: 'obstacle',
    hint: '填一个表示阻碍事情推进的单词。',
    senseId: 'w_obstacle.s1',
  },
  {
    before: 'We stayed under the awning until the heavy ',
    after: ' slowed to a drizzle.',
    answer: 'rain',
    hint: '填一个表示天气现象的名词。',
    senseId: 'w_rain.s1',
  },
  {
    before: 'After two hours of sorting wrenches, we could finally see real ',
    after: ' across the bench.',
    answer: 'progress',
    hint: '填一个表示工作向前推进的名词。',
    senseId: 'w_progress.s1',
  },
  {
    before: 'Working side by side helped the neighbors ',
    after: ' their weekend goal.',
    answer: 'achieve',
    hint: '填一个表示“实现（目标）”的动词。',
    senseId: 'w_achieve.s1',
  },
];

const beansRoofExercises: readonly ClozeExercise[] = [
  {
    before: 'After a cold winter, we waited for the young trees to ',
    after: '. The first flowers opened in April.',
    answer: 'bloom',
    hint: '根据第二句的 flowers 判断植物发生了什么变化。',
    senseId: 'w_bloom.s1',
  },
  {
    before: 'They moved the wooden crates closer to the railing for morning ',
    after: '.',
    answer: 'sunlight',
    hint: '植物早晨生长最需要什么自然条件？',
    senseId: 'w_sunlight.s1',
  },
  {
    before: 'Even during finals week, the roommates took turns to ',
    after: ' the small roof garden.',
    answer: 'maintain',
    hint: '填一个表示持续照料、维持状态的动词。',
    senseId: 'w_maintain.s1',
  },
  {
    before: 'Before graduation, both students made a quiet ',
    after: ' to pass the watering cans to the next class.',
    answer: 'pledge',
    hint: '填一个表示郑重承诺的词。',
    senseId: 'w_pledge.s1',
  },
];

export const stories: readonly Story[] = [
  {
    id: 'rain-at-the-workshop',
    cover: 'growth',
    title: '雨中的修理间',
    theme: '社区协作',
    bookCategories: ['free_trial', 'zhongkao', 'cet4'],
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
      {
        en: [
          'By late afternoon, the last chain was oiled and the floor was swept dry. Together they managed to ',
          { text: 'achieve', senseId: 'w_achieve.s1' },
          ' more than a single pair of hands ever could.',
        ],
        zh: '傍晚时分，最后一条链条上了油，地面也扫干了。大家合力实现的目标，远非一双手独自能完成。',
      },
    ],
    cloze: rainWorkshopExercises[0]!,
    exercises: rainWorkshopExercises,
  },
  {
    id: 'beans-on-the-roof',
    cover: 'nature',
    title: '屋顶上的豆苗',
    theme: '校园日常',
    bookCategories: ['free_trial', 'zhongkao', 'gaokao'],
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
      {
        en: [
          'Before leaving for the summer, they wrote a note on the shed door to ',
          { text: 'pledge', senseId: 'w_pledge.s1' },
          ' fresh soil and seeds for whoever climbed up next term.',
        ],
        zh: '暑假离开前，他们在工具棚门上留了纸条，郑重承诺下学期无论谁来照料，都会为他们备好新土和种子。',
      },
    ],
    cloze: beansRoofExercises[0]!,
    exercises: beansRoofExercises,
  },
];
