import { stories as shared } from './free';
import type { ClozeExercise, Story } from './types';

const lastBusExercises: readonly ClozeExercise[] = [
  {
    before: 'We had no map. ',
    after: ', we managed to find our way home.',
    answer: 'nevertheless',
    hint: '空格前后是让步关系。',
    senseId: 'w_nevertheless.s1',
  },
  {
    before: 'Before hailing a cab, we tried to ',
    after: ' how much the ride across town would cost.',
    answer: 'estimate',
    hint: '填一个表示“估算”的动词。',
    senseId: 'w_estimate.s1',
  },
  {
    before: 'When the route changed at midnight, the group had to ',
    after: ' quickly to the long walk.',
    answer: 'adapt',
    hint: '填一个表示“适应”的动词。',
    senseId: 'w_adapt.s1',
  },
];

const bridgeCommitteeExercises: readonly ClozeExercise[] = [
  {
    before: 'Opening the meeting with clear repair drawings eased the ',
    after: ' in the crowded hall.',
    answer: 'tension',
    hint: '填一个表示“紧张关系或气氛”的名词。',
    senseId: 'w_tension.s1',
  },
  {
    before: 'The engineer laid out photographs of the cracks as ',
    after: ' that the stones needed immediate care.',
    answer: 'evidence',
    hint: '填一个表示“证据”的名词。',
    senseId: 'w_evidence.s1',
  },
  {
    before: 'The town council voted to ',
    after: ' half of the autumn fund to the footbridge.',
    answer: 'allocate',
    hint: '填一个表示“分配（资金或资源）”的动词。',
    senseId: 'w_allocate.s1',
  },
  {
    before: 'Several older residents still ',
    after: ' that the original stonework can last another century.',
    answer: 'maintain',
    hint: '填一个在此语境下表示“坚持认为”的动词。',
    senseId: 'w_maintain.s2',
  },
];

const observatoryExercises: readonly ClozeExercise[] = [
  {
    before: 'Combining weather logs with tree-ring data required an ',
    after: ' team of students.',
    answer: 'interdisciplinary',
    hint: '填一个表示“跨学科的”形容词。',
    senseId: 'w_interdisciplinary.s1',
  },
  {
    before: 'From the ink smudges alone, the archivist could only ',
    after: ' the year the notebook was written.',
    answer: 'estimate',
    hint: '填一个表示“估算、估计”的动词。',
    senseId: 'w_estimate.s1',
  },
  {
    before: 'Each dry season left faint ',
    after: ' inside the narrow cedar rings.',
    answer: 'evidence',
    hint: '填一个表示“证据”的名词。',
    senseId: 'w_evidence.s1',
  },
  {
    before: 'By comparing both archives, the students made steady ',
    after: ' toward rebuilding the mountain climate record.',
    answer: 'progress',
    hint: '填一个表示“进展”的名词。',
    senseId: 'w_progress.s1',
  },
];

const winterGreenhouseExercises: readonly ClozeExercise[] = [
  {
    before: 'Mountain seedlings must ',
    after: ' to shorter days once November arrives.',
    answer: 'adapt',
    hint: '填一个表示“适应”的动词。',
    senseId: 'w_adapt.s1',
  },
  {
    before: 'The caretakers decided to ',
    after: ' the warmest south-facing shelves to the youngest cuttings.',
    answer: 'allocate',
    hint: '填一个表示“分配”的动词。',
    senseId: 'w_allocate.s1',
  },
  {
    before: 'Frost rattled the glass panes all week; ',
    after: ', the pale buds stayed intact.',
    answer: 'nevertheless',
    hint: '填一个表示“尽管如此”的副词。',
    senseId: 'w_nevertheless.s1',
  },
  {
    before: 'With careful watering and brief noon ',
    after: ', the winter jasmine survived until spring.',
    answer: 'sunlight',
    hint: '填一个表示“阳光”的名词。',
    senseId: 'w_sunlight.s1',
  },
];

const harbourArchiveExercises: readonly ClozeExercise[] = [
  {
    before: 'Before restoring the lighthouse lens, the curators had to ',
    after: ' how many months the glasswork would take.',
    answer: 'estimate',
    hint: '填一个表示“估算”的动词。',
    senseId: 'w_estimate.s1',
  },
  {
    before: 'Salt dampness was the hardest ',
    after: ' inside the basement map room.',
    answer: 'obstacle',
    hint: '填一个表示“障碍”的名词。',
    senseId: 'w_obstacle.s1',
  },
  {
    before: 'The museum director signed a public ',
    after: ' to keep every coastal chart open to local schools.',
    answer: 'pledge',
    hint: '填一个表示“承诺”的名词。',
    senseId: 'w_pledge.s1',
  },
  {
    before: 'With steady drying fans and patient indexing, the small team managed to ',
    after: ' a complete digital catalogue before winter.',
    answer: 'achieve',
    hint: '填一个表示“实现、达成”的动词。',
    senseId: 'w_achieve.s1',
  },
];

const studioBriefingExercises: readonly ClozeExercise[] = [
  {
    before: 'A tight deadline created noticeable ',
    after: ' between the editors and the print shop.',
    answer: 'tension',
    hint: '填一个表示“紧张关系”的名词。',
    senseId: 'w_tension.s1',
  },
  {
    before: 'Rather than rushing the cover, both sides chose to ',
    after: ' two extra evenings for colour proofs.',
    answer: 'allocate',
    hint: '填一个表示“分配（时间或资源）”的动词。',
    senseId: 'w_allocate.s1',
  },
  {
    before: 'The lead designer continued to ',
    after: ' that wider margins made the essays easier to read.',
    answer: 'maintain',
    hint: '填一个在此语境下表示“坚持认为”的动词。',
    senseId: 'w_maintain.s2',
  },
  {
    before: 'Once readers sent back warm notes, everyone saw clear ',
    after: ' that the calmer layout worked.',
    answer: 'evidence',
    hint: '填一个表示“证据”的名词。',
    senseId: 'w_evidence.s1',
  },
];

const coastalLabExercises: readonly ClozeExercise[] = [
  {
    before: 'Studying tide pools alongside old fishing diaries became an ',
    after: ' habit for the summer fellows.',
    answer: 'interdisciplinary',
    hint: '填一个表示“跨学科的”形容词。',
    senseId: 'w_interdisciplinary.s1',
  },
  {
    before: 'Heavy coastal ',
    after: ' blurred the ink on the deck clipboards every afternoon.',
    answer: 'rain',
    hint: '填一个表示“雨”的名词。',
    senseId: 'w_rain.s1',
  },
  {
    before: 'The fellows learned to ',
    after: ' their instruments to sudden gusts off the breakwater.',
    answer: 'adapt',
    hint: '填一个表示“适应、调整以适应”的动词。',
    senseId: 'w_adapt.s1',
  },
  {
    before: 'The currents shifted twice; ',
    after: ', the weekly plankton samples stayed remarkably consistent.',
    answer: 'nevertheless',
    hint: '填一个表示“尽管如此”的副词。',
    senseId: 'w_nevertheless.s1',
  },
];

export const stories: readonly Story[] = [
  ...shared,
  {
    id: 'after-the-last-bus',
    cover: 'society',
    title: '末班车之后',
    theme: '城市叙事',
    bookCategories: ['cet4', 'cet6'],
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
      {
        en: [
          'It did not take long to ',
          { text: 'adapt', senseId: 'w_adapt.s1' },
          ' to the quiet rhythm of footsteps on wet stone. By the time the first train arrived, nobody wished the evening had gone according to plan.',
        ],
        zh: '大家很快适应了湿石板上安静的脚步声节奏。等首班列车进站时，谁也没再遗憾这晚没有按原计划进行。',
      },
    ],
    cloze: lastBusExercises[0]!,
    exercises: lastBusExercises,
  },
  {
    id: 'the-bridge-committee',
    cover: 'society',
    title: '老桥修缮听证会',
    theme: '公共观察',
    bookCategories: ['gaokao', 'cet4', 'cet6'],
    paragraphs: [
      {
        en: [
          'For months, the narrow stone footbridge had divided the riverfront neighborhood. When the hall doors opened, you could feel the ',
          { text: 'tension', senseId: 'w_tension.s1' },
          ' between shopkeepers who feared a long closure and cyclists who crossed the worn arches every morning.',
        ],
        zh: '几个月来，这座狭窄的石拱人行桥一直让河岸社区意见分歧。会场大门打开时，人们能明显感到紧张气氛：店主担心封桥太久，而骑车人每天清晨都要经过磨损的桥拱。',
      },
      {
        en: [
          'A structural engineer spread river-level charts across the table as ',
          { text: 'evidence', senseId: 'w_evidence.s1' },
          ' that two piers had shifted after autumn floods. Even so, several longtime neighbors continued to ',
          { text: 'maintain', senseId: 'w_maintain.s2' },
          ' that a full closure was unnecessary if repairs happened in short stages.',
        ],
        zh: '一位结构工程师把水位图表铺在桌上作为证据，说明秋汛后两座桥墩已经偏移。即便如此，几位老街坊依然坚持认为，只要分阶段短时施工，就不必完全封桥。',
      },
      {
        en: [
          'By nine o’clock, the committee agreed to ',
          { text: 'allocate', senseId: 'w_allocate.s1' },
          ' emergency funds for a temporary timber walkway and to ',
          { text: 'pledge', senseId: 'w_pledge.s1' },
          ' weekly public updates until the last stone was reset.',
        ],
        zh: '九点前，委员会同意划拨应急资金搭设临时木栈道，并郑重承诺每周公开进度，直到最后一块桥石复位。',
      },
    ],
    cloze: bridgeCommitteeExercises[0]!,
    exercises: bridgeCommitteeExercises,
  },
  {
    id: 'the-observatory-notebook',
    cover: 'technology',
    title: '山顶观测站的笔记',
    theme: '科学与自然',
    bookCategories: ['cet6', 'kaoyan'],
    paragraphs: [
      {
        en: [
          'Inside a cedar drawer at the old ridge observatory, three graduate students found a ledger of handwritten cloud sketches. Making sense of the faded margins became an ',
          { text: 'interdisciplinary', senseId: 'w_interdisciplinary.s1' },
          ' project linking meteorology, forestry, and local history.',
        ],
        zh: '在旧山脊观测站的雪松抽屉里，三名研究生发现了一本手绘云图记录簿。解读褪色的页边批注，成了一项连接气象学、林学与地方史的跨学科课题。',
      },
      {
        en: [
          'Because several title pages were missing, the group first had to ',
          { text: 'estimate', senseId: 'w_estimate.s1' },
          ' the decade from handwriting and postal stamps. Core samples from nearby pines soon provided ',
          { text: 'evidence', senseId: 'w_evidence.s1' },
          ' that matched two unusually dry summers noted in the margins.',
        ],
        zh: '由于缺了几页扉页，小组起初只能凭笔迹和邮戳估算年代。不久后，附近松树的年轮样本提供了证据，正好与页边记载的两个异常干旱的夏天吻合。',
      },
      {
        en: [
          'Every Friday they shared their ',
          { text: 'progress', senseId: 'w_progress.s1' },
          ' on a corkboard by the stairs, watching scattered clues turn into a continuous portrait of the mountain.',
        ],
        zh: '每周五他们都会把研究进展贴在楼梯旁的软木板上，看着零散的线索渐渐拼出这座山完整的气候肖像。',
      },
    ],
    cloze: observatoryExercises[0]!,
    exercises: observatoryExercises,
  },
  {
    id: 'winter-greenhouse',
    cover: 'nature',
    title: '冬日温室里的协议',
    theme: '科学与自然',
    bookCategories: ['gaokao', 'cet4', 'kaoyan'],
    paragraphs: [
      {
        en: [
          'When an early frost struck the valley, the glasshouse volunteers had to ',
          { text: 'adapt', senseId: 'w_adapt.s1' },
          ' their watering routine overnight. With only three hours of low winter ',
          { text: 'sunlight', senseId: 'w_sunlight.s1' },
          ' clearing the ridge, every bench mattered.',
        ],
        zh: '早霜袭来时，玻璃温室的志愿者必须连夜调整并适应新的浇水节奏。冬日里翻过山脊的阳光每天只有三小时，每一张花架都弥足珍贵。',
      },
      {
        en: [
          'A quiet disagreement arose over how to ',
          { text: 'allocate', senseId: 'w_allocate.s1' },
          ' the heated benches between rare ferns and neighborhood vegetable starts. ',
          { text: 'Nevertheless', senseId: 'w_nevertheless.s1' },
          ', the two teams drew a chalk line down the center aisle and shared the warmth without losing a single tray.',
        ],
        zh: '关于如何把带暖气的花架分配给珍稀蕨类和社区菜苗，大家曾有过无声的分歧。尽管如此，两支队伍还是在过道中间画了条粉笔线，共享热量，没有冻坏一盘幼苗。',
      },
      {
        en: [
          'By late February, pale buds began to ',
          { text: 'bloom', senseId: 'w_bloom.s1' },
          ' along the glass, turning a tense winter into the quietest kind of truce.',
        ],
        zh: '二月下旬，浅色花蕾沿着玻璃墙绽放，把紧绷的冬天化成了最安静的和解。',
      },
    ],
    cloze: winterGreenhouseExercises[0]!,
    exercises: winterGreenhouseExercises,
  },
  {
    id: 'harbour-map-room',
    cover: 'society',
    title: '海港档案室的地图',
    theme: '城市叙事',
    bookCategories: ['zhongkao', 'gaokao', 'cet4'],
    paragraphs: [
      {
        en: [
          'Beneath the old ferry terminal sat a map room nobody had opened for ten years. On the first morning, two young archivists tried to ',
          { text: 'estimate', senseId: 'w_estimate.s1' },
          ' how many rolled charts lay behind the wooden shutters.',
        ],
        zh: '旧渡轮码头下方藏着一间十年没人打开过的地图档案室。第一天清晨，两名年轻档案员试着估算木百叶窗后究竟堆着多少卷海图。',
      },
      {
        en: [
          'Sea air was a stubborn ',
          { text: 'obstacle', senseId: 'w_obstacle.s1' },
          ': dampness had curled the linen edges and softened the ink. They signed a quiet ',
          { text: 'pledge', senseId: 'w_pledge.s1' },
          ' to flatten and photograph every sheet without rushing a single corner.',
        ],
        zh: '海风带来的潮气是个顽固的障碍：湿气卷起了亚麻纸边，也让墨迹晕散。他们默默立下承诺，要不慌不忙地压平并拍下每一张图纸。',
      },
      {
        en: [
          'Six weeks later, local teachers walked in to browse the shelves. What looked impossible in October turned out to be something two patient hands could ',
          { text: 'achieve', senseId: 'w_achieve.s1' },
          ' before the first cold gale.',
        ],
        zh: '六周后，当地老师走进来翻阅架上的图纸。十月里看似不可能的事，在第一场寒风到来前，就这样被两双耐心的手完成了。',
      },
    ],
    cloze: harbourArchiveExercises[0]!,
    exercises: harbourArchiveExercises,
  },
  {
    id: 'late-press-proof',
    cover: 'technology',
    title: '付印前夜的排版间',
    theme: '公共观察',
    bookCategories: ['cet4', 'cet6', 'kaoyan'],
    paragraphs: [
      {
        en: [
          'Two nights before the literary issue went to press, the small studio felt the ',
          { text: 'tension', senseId: 'w_tension.s1' },
          ' of an immovable print slot. Instead of cutting an essay, the editor chose to ',
          { text: 'allocate', senseId: 'w_allocate.s1' },
          ' one quiet evening solely to line spacing and margins.',
        ],
        zh: '在文学专刊付印前两晚，小小的编辑室里弥漫着截稿将至的紧张气氛。主编没有删减文章，而是决定专门留出一个安静的夜晚来打磨行距与留白。',
      },
      {
        en: [
          'Although the printer worried about extra paper, the designer continued to ',
          { text: 'maintain', senseId: 'w_maintain.s2' },
          ' that generous whitespace lets tired eyes stay with a long paragraph.',
        ],
        zh: '尽管印厂担心耗纸增加，设计师依然坚持认为，充裕的留白能让疲惫的眼睛愿意停留在长段落里。',
      },
      {
        en: [
          'Letters from readers arrived a fortnight later, offering gentle ',
          { text: 'evidence', senseId: 'w_evidence.s1' },
          ' that people notice care even when they cannot name the exact rule behind it.',
        ],
        zh: '两周后读者来信陆续寄到，成了温和而清晰的证据：即便说不出背后的版式规则，人们也能感受到作品里的用心。',
      },
    ],
    cloze: studioBriefingExercises[0]!,
    exercises: studioBriefingExercises,
  },
  {
    id: 'breakwater-tide-notes',
    cover: 'nature',
    title: '防波堤上的潮汐手记',
    theme: '科学与自然',
    bookCategories: ['cet6', 'kaoyan'],
    paragraphs: [
      {
        en: [
          'Every July, a marine biologist and a retired cartographer walk the northern breakwater together. Their notebook is an ',
          { text: 'interdisciplinary', senseId: 'w_interdisciplinary.s1' },
          ' record of shell counts, stone drift, and shifting harbor currents.',
        ],
        zh: '每年七月，一位海洋生物学家和一位退休制图师都会结伴走上北防波堤。他们的笔记本是一份跨学科记录，并置着贝类计数、石块位移与港口海流变化。',
      },
      {
        en: [
          'Sudden squalls of ',
          { text: 'rain', senseId: 'w_rain.s1' },
          ' often forced them to shelter beneath the concrete steps and ',
          { text: 'adapt', senseId: 'w_adapt.s1' },
          ' their sketches to waterproof pencils.',
        ],
        zh: '突如其来的阵雨常迫使他们躲到混凝土台阶下，改用防水铅笔来适应湿漉漉的现场速写。',
      },
      {
        en: [
          'The harbour authority rebuilt the eastern wall twice; ',
          { text: 'nevertheless', senseId: 'w_nevertheless.s1' },
          ', the two notebooks still line up tide for tide across fifteen summers.',
        ],
        zh: '港务局两次重修了东墙；尽管如此，这两本手记跨越十五个夏天，每一次潮汐刻度依然严丝合缝。',
      },
    ],
    cloze: coastalLabExercises[0]!,
    exercises: coastalLabExercises,
  },
];
