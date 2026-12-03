/* global window, document, navigator, speechSynthesis, SpeechSynthesisUtterance, setTimeout, URLSearchParams */
(function () {
  'use strict';

  /**
   * Centralized Tunable Session Policy
   * NOTE: This prototype runs the session-level dynamic interleaving strategy.
   * Long-term cross-day FSRS-6 scheduling (ts-fsrs@6.0.1) is scheduled for R2 formal src/.
   */
  const SESSION_POLICY = {
    quickExposureCount: 2, // 默认 2 次带释义接触 + 1 次无提示检测（待实证校准）
    deepExposureCount: 1,
    maxWorkingSet: 4, // 滚动活跃词窗：不同词处于不同学习阶段，避免整批同步轮播
    minSpacingSteps: 2, // 同一词相邻两次出场之间的目标穿插步数
    maxFailuresPerSession: 3, // 同轮失败安全上限，超限柔和延期
    extraExposureAfterFailures: 1, // 失败后重测前补充 1 次带助记/语境接触
    tieBandWindow: 12, // 仅在优先级相近的候选词间引入受控随机性，不破坏科学优先级
  };

  /**
   * Seeded Deterministic PRNG (Mulberry32) for reproducible testing
   */
  function createSeededRandom(seed) {
    let a = seed >>> 0;
    return function nextRandom() {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function resolveInitialSeed() {
    try {
      const params = new URLSearchParams(window.location.search);
      const raw = params.get('seed');
      if (raw !== null && !Number.isNaN(Number(raw))) return Number(raw);
    } catch {
      // ignore invalid URL search
    }
    return 202608;
  }

  /**
   * 12 Test Words: 3 R1.2 Flagship Art Posters + 9 Reused R1.1 Lexicon Entries
   */
  const WORDS = {
    'w_progress.s1': {
      id: 'w_progress.s1',
      key: 'progress',
      headword: 'progress',
      displayHtml: 'progress',
      wordClass: '',
      ipa: '/ˈprɑːɡres/',
      pos: 'n.',
      coreMeaning: '进步',
      quickContext: 'One step at a time.',
      deepExampleEn: 'Real progress shows up when you recall a word days later.',
      deepExampleZh: '真正的进步，体现在几天后你依然能独立想起来。',
      collocations: ['make steady progress（取得稳步进展）', 'in progress（正在进行中）'],
      inflections: 'v. progressed · progressing',
      mnemonic: 'pro-（向前）+ gress（迈步）→ 一步步向上迈进，即「进步」。',
      extraSense: 'v. 前进；推进（作动词时重音在后 /prəˈɡres/，独立义项记录）',
    },
    'w_obstacle.s1': {
      id: 'w_obstacle.s1',
      key: 'obstacle',
      headword: 'obstacle',
      displayHtml: 'obstacle',
      wordClass: '',
      ipa: '/ˈɑːbstəkl/',
      pos: 'n.',
      coreMeaning: '障碍',
      quickContext: 'We can overcome it.',
      deepExampleEn: 'Lack of consistent pacing is a common obstacle before exams.',
      deepExampleZh: '缺乏稳定节奏是考前常见的障碍。',
      collocations: ['overcome an obstacle（克服障碍）', 'remove an obstacle（扫除障碍）'],
      inflections: '复数：obstacles',
      mnemonic: 'ob-（挡在面前）+ sta-（站着）→ 横亘在前方去路的墙，即「障碍」。',
      extraSense: '多指具体或抽象的「绊脚石 / 阻碍」，常与 overcome / face 搭配。',
    },
    'w_pledge.s1': {
      id: 'w_pledge.s1',
      key: 'pledge',
      headword: 'pledge',
      displayHtml: 'pledge.',
      wordClass: '',
      ipa: '/pledʒ/',
      pos: 'v.',
      coreMeaning: '承诺',
      quickContext: 'I pledge to help.',
      deepExampleEn: 'She made a quiet pledge to review five minutes every night.',
      deepExampleZh: '她默默立下郑重承诺：每晚专心复习五分钟。',
      collocations: ['make a pledge（立下郑重承诺）', 'fulfill a pledge（履行承诺）'],
      inflections: 'pledged · pledging · pledges',
      mnemonic: '比 promise 更正式庄重、带声明与落款意味的「承诺」。',
      extraSense: 'n. 抵押物；担保品（高阶阅读拓展义，独立义项记录）',
    },
    'w_achieve.s1': {
      id: 'w_achieve.s1',
      key: 'achieve',
      headword: 'achieve',
      displayHtml: 'achieve',
      wordClass: '',
      ipa: '/əˈtʃiːv/',
      pos: 'v.',
      coreMeaning: '达成',
      quickContext: 'Achieve your goal.',
      deepExampleEn: 'Consistent review helps learners achieve lasting gains.',
      deepExampleZh: '持续复习能帮助学习者获得持久收获。',
      collocations: ['achieve a balance（取得平衡）', 'achieve success（取得成功）'],
      inflections: 'achieved · achieving · achieves',
      mnemonic: 'a- + chief（首要目标）→ 抵达最高目标，即「实现、达成」。',
      extraSense: '常与 goal / success / balance 搭配，强调付出努力后达成。',
    },
    'w_maintain.s1': {
      id: 'w_maintain.s1',
      key: 'maintain',
      headword: 'maintain',
      displayHtml: 'maintain',
      wordClass: '',
      ipa: '/meɪnˈteɪn/',
      pos: 'v.',
      coreMeaning: '维持',
      quickContext: 'Maintain steady focus.',
      deepExampleEn: 'Short sessions make it easier to maintain daily focus.',
      deepExampleZh: '短轮次学习让人更容易保持日常专注。',
      collocations: ['maintain focus（保持专注）', 'maintain a habit（维持习惯）'],
      inflections: 'maintained · maintaining · maintains',
      mnemonic: 'main-（手）+ tain（握住）→ 用手一直稳稳握住，即「维持、保持」。',
      extraSense: 'v. 坚持认为；断言（六级/考研高频次义，独立义项记录）',
    },
    'w_expand.s1': {
      id: 'w_expand.s1',
      key: 'expand',
      headword: 'expand',
      displayHtml: 'expand',
      wordClass: '',
      ipa: '/ɪkˈspænd/',
      pos: 'v.',
      coreMeaning: '扩张',
      quickContext: 'Expand your view.',
      deepExampleEn: 'Reading short passages helps expand your active vocabulary.',
      deepExampleZh: '阅读短文有助于扩展你的可用词汇量。',
      collocations: ['expand vocabulary（扩大词汇量）', 'expand rapidly（迅速扩张）'],
      inflections: 'expanded · expanding',
      mnemonic: 'ex-（向外）+ pand（展开）→ 由中心向外撑开，即「扩张」。',
      extraSense: '亦可表示「详述；展开说明（expand on）」。',
    },
    'w_balance.s1': {
      id: 'w_balance.s1',
      key: 'balance',
      headword: 'balance',
      displayHtml: 'balance',
      wordClass: '',
      ipa: '/ˈbæləns/',
      pos: 'n.',
      coreMeaning: '平衡',
      quickContext: 'Strike a balance.',
      deepExampleEn: 'Good design strikes a balance between art and clarity.',
      deepExampleZh: '好设计在艺术表达与清晰可读之间取得平衡。',
      collocations: ['strike a balance（找到平衡点）', 'keep balance（保持平衡）'],
      inflections: 'balanced · balancing',
      mnemonic: 'bi-（双）+ lanx（秤盘）→ 天平两盘齐平，即「平衡」。',
      extraSense: 'n. 账户余额（商业/四六级常考独立义项）',
    },
    'w_fade.s1': {
      id: 'w_fade.s1',
      key: 'fade',
      headword: 'fade',
      displayHtml: 'fade',
      wordClass: 'is-serif',
      ipa: '/feɪd/',
      pos: 'v.',
      coreMeaning: '消退',
      quickContext: 'Memories fade fast.',
      deepExampleEn: 'Unreviewed impressions fade far faster than we expect.',
      deepExampleZh: '未经复习的印象消退得远比我们以为的更快。',
      collocations: ['fade away（渐渐消失）', 'fade out（淡出）'],
      inflections: 'faded · fading',
      mnemonic: '记忆若不间隔提取就会像暮色与颜料一样慢慢 fade（消退）。',
      extraSense: '也可指颜色「褪色」或声音「逐渐减弱」。',
    },
    'w_interdisciplinary.s1': {
      id: 'w_interdisciplinary.s1',
      key: 'interdisciplinary',
      headword: 'interdisciplinary',
      displayHtml: 'inter&shy;disci&shy;plinary',
      wordClass: 'is-xlong',
      ipa: '/ˌɪntərˈdɪsəpləneri/',
      pos: 'adj.',
      coreMeaning: '跨学科的',
      quickContext: 'Interdisciplinary work.',
      deepExampleEn: 'Modern climate policy requires interdisciplinary teamwork.',
      deepExampleZh: '现代气候政策需要跨学科的团队协作。',
      collocations: ['interdisciplinary research（跨学科研究）'],
      inflections: '形容词，无比较级变形',
      mnemonic: 'inter-（在……之间）+ discipline（学科）→ 穿梭在多个学科之间。',
      extraSense: '考研/六级学术阅读高频长词。',
    },
    'w_nevertheless.s1': {
      id: 'w_nevertheless.s1',
      key: 'nevertheless',
      headword: 'nevertheless',
      displayHtml: 'never&shy;theless',
      wordClass: 'is-long',
      ipa: '/ˌnevərðəˈles/',
      pos: 'adv.',
      coreMeaning: '然而',
      quickContext: 'Hard, nevertheless fair.',
      deepExampleEn: 'The passage was dense; nevertheless, she grasped the claim.',
      deepExampleZh: '这段文章很密，但尽管如此，她抓住了核心论点。',
      collocations: ['difficult, nevertheless worth it（虽难但值得）'],
      inflections: '连接副词，无变形',
      mnemonic: 'never + the + less → 丝毫不减少前文分量，话锋一转「然而」。',
      extraSense: '阅读强转折信号词，后接句子常为作者核心观点。',
    },
    'w_ambiguous.s1': {
      id: 'w_ambiguous.s1',
      key: 'ambiguous',
      headword: 'ambiguous',
      displayHtml: 'ambig&shy;uous',
      wordClass: 'is-long',
      ipa: '/æmˈbɪɡjuəs/',
      pos: 'adj.',
      coreMeaning: '含糊的',
      quickContext: 'An ambiguous reply.',
      deepExampleEn: 'Avoid ambiguous wording when defining a core meaning.',
      deepExampleZh: '界定核心词义时要避免模棱两可的措辞。',
      collocations: ['an ambiguous answer（模棱两可的回答）'],
      inflections: '名词：ambiguity',
      mnemonic: 'ambi-（两边）+ ag（走）→ 朝两个方向游走不定，即「含糊、模棱两可」。',
      extraSense: '常用于形容表述或态度「有歧义的 / 不明确的」。',
    },
    'w_comprehensive.s1': {
      id: 'w_comprehensive.s1',
      key: 'comprehensive',
      headword: 'comprehensive',
      displayHtml: 'compre&shy;hensive',
      wordClass: 'is-xlong',
      ipa: '/ˌkɑːmprɪˈhensɪv/',
      pos: 'adj.',
      coreMeaning: '全面的',
      quickContext: 'A comprehensive plan.',
      deepExampleEn: 'The guide offers a comprehensive overview of the exam.',
      deepExampleZh: '这份指南提供了关于考试的全面概览。',
      collocations: ['a comprehensive review（全面复盘）'],
      inflections: '副词：comprehensively',
      mnemonic: 'com-（全部）+ prehend（抓住）→ 把各方面全抓进视野，即「全面的」。',
      extraSense: '注意与 comprehensible（可理解的）区分。',
    },
  };

  const ALL_WORD_IDS = Object.keys(WORDS);

  const STORY_SEGMENTS = [
    {
      en: 'Before exam month, Lin made a quiet {pledge} to keep her pace light.',
      zh: '考前一个月，林默默立下承诺：让自己的节奏保持轻盈。',
      target: { surface: 'pledge', id: 'w_pledge.s1' },
    },
    {
      en: 'Fatigue was her main {obstacle}, yet she did not quit when a word slipped away.',
      zh: '疲惫是她最大的障碍，但哪怕一时忘了某个词，她也没有放弃。',
      target: { surface: 'obstacle', id: 'w_obstacle.s1' },
    },
    {
      en: 'Weeks later, she noticed real {progress} whenever an old word came back naturally.',
      zh: '几周以后，每当旧词自然浮现，她都真切看到了自己的进步。',
      target: { surface: 'progress', id: 'w_progress.s1' },
    },
  ];

  /**
   * Poster SVG Art Layer (3 R1.2 Flagship + 9 Reused R1.1 SVG Archetypes)
   */
  function buildPosterSvg(wordKey, isSecondContact) {
    if (wordKey === 'progress') {
      const dotDelay = isSecondContact ? '90ms' : '240ms';
      return `
        <svg class="art-svg" viewBox="0 0 400 800" preserveAspectRatio="xMidYMid slice">
          <defs>
            <radialGradient id="progLight" cx="84%" cy="14%" r="72%">
              <stop offset="0%" stop-color="#356187" stop-opacity="0.72" />
              <stop offset="55%" stop-color="#193A58" stop-opacity="0.28" />
              <stop offset="100%" stop-color="#0E2236" stop-opacity="0.55" />
            </radialGradient>
            <linearGradient id="stepFace" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#3E6B92" stop-opacity="0.56" />
              <stop offset="100%" stop-color="#132D46" stop-opacity="0.12" />
            </linearGradient>
            <filter id="grainProg">
              <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" stitchTiles="stitch" />
              <feColorMatrix type="saturate" values="0" />
              <feComponentTransfer><feFuncA type="linear" slope="0.04" /></feComponentTransfer>
            </filter>
          </defs>
          <rect width="400" height="800" fill="url(#progLight)" />
          <g class="svg-riser" style="animation-delay:0ms">
            <rect x="132" y="540" width="76" height="270" fill="url(#stepFace)" />
            <line x1="132" y1="540" x2="208" y2="540" stroke="rgba(255,255,255,0.22)" stroke-width="1.5" />
          </g>
          <g class="svg-riser" style="animation-delay:65ms">
            <rect x="200" y="424" width="76" height="386" fill="url(#stepFace)" />
            <line x1="200" y1="424" x2="276" y2="424" stroke="rgba(255,255,255,0.24)" stroke-width="1.5" />
          </g>
          <g class="svg-riser" style="animation-delay:130ms">
            <rect x="268" y="308" width="76" height="502" fill="url(#stepFace)" />
            <line x1="268" y1="308" x2="344" y2="308" stroke="rgba(255,255,255,0.26)" stroke-width="1.5" />
          </g>
          <g class="svg-riser" style="animation-delay:195ms">
            <rect x="336" y="192" width="78" height="618" fill="url(#stepFace)" />
            <line x1="336" y1="192" x2="414" y2="192" stroke="rgba(255,255,255,0.3)" stroke-width="1.8" />
          </g>
          <line
            class="svg-dashed-reveal"
            x1="126"
            y1="590"
            x2="362"
            y2="188"
            stroke="#ebbf68"
            stroke-width="4"
            stroke-dasharray="9 11"
            stroke-linecap="round"
          />
          <circle class="svg-dot-pop" cx="364" cy="184" r="11" fill="#ebbf68" style="animation-delay:${dotDelay}" />
          <rect width="400" height="800" filter="url(#grainProg)" />
        </svg>`;
    }

    if (wordKey === 'obstacle') {
      return `
        <svg class="art-svg" viewBox="0 0 400 800" preserveAspectRatio="xMidYMid slice">
          <defs>
            <linearGradient id="stoneLight" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#f2eee6" stop-opacity="0.6" />
              <stop offset="100%" stop-color="#d7d0c3" stop-opacity="0.5" />
            </linearGradient>
            <linearGradient id="wallCrimson" x1="0" y1="0" x2="1" y2="0.4">
              <stop offset="0%" stop-color="#b83e2e" />
              <stop offset="100%" stop-color="#8b281c" />
            </linearGradient>
            <linearGradient id="wallShadow" x1="1" y1="0" x2="0" y2="0">
              <stop offset="0%" stop-color="#2a1510" stop-opacity="0.24" />
              <stop offset="100%" stop-color="#2a1510" stop-opacity="0" />
            </linearGradient>
            <filter id="grainObs">
              <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" stitchTiles="stitch" />
              <feColorMatrix type="saturate" values="0" />
              <feComponentTransfer><feFuncA type="linear" slope="0.045" /></feComponentTransfer>
            </filter>
          </defs>
          <rect width="400" height="800" fill="url(#stoneLight)" />
          <polygon class="svg-wall-slide" points="282,0 322,0 318,478 232,800 186,800 274,474" fill="url(#wallShadow)" />
          <polygon class="svg-wall-slide" points="312,0 330,0 326,478 250,800 228,800 306,474" fill="#5e1d15" />
          <polygon class="svg-wall-slide" points="326,0 400,0 400,800 248,800 324,478" fill="url(#wallCrimson)" />
          <line class="svg-wall-slide" x1="326" y1="0" x2="324" y2="478" stroke="rgba(255,214,196,0.38)" stroke-width="1.4" />
          <rect width="400" height="800" filter="url(#grainObs)" />
        </svg>`;
    }

    if (wordKey === 'pledge') {
      return `
        <svg class="art-svg" viewBox="0 0 400 800" preserveAspectRatio="xMidYMid slice">
          <defs>
            <radialGradient id="pledgeSpot" cx="46%" cy="38%" r="62%">
              <stop offset="0%" stop-color="#282a2e" stop-opacity="0.72" />
              <stop offset="100%" stop-color="#0d0e10" stop-opacity="0.9" />
            </radialGradient>
            <filter id="grainPledge">
              <feTurbulence type="fractalNoise" baseFrequency="0.88" numOctaves="2" stitchTiles="stitch" />
              <feColorMatrix type="saturate" values="0" />
              <feComponentTransfer><feFuncA type="linear" slope="0.042" /></feComponentTransfer>
            </filter>
          </defs>
          <rect width="400" height="800" fill="url(#pledgeSpot)" />
          <g class="svg-dot-pop" fill="none" stroke="rgba(243,239,230,0.16)" stroke-width="2" style="animation-delay:120ms">
            <polygon points="312,158 370,158 360,446 322,446" />
            <circle cx="341" cy="512" r="28" />
          </g>
          <rect width="400" height="800" filter="url(#grainPledge)" />
        </svg>`;
    }

    // Reused R1.1 SVG Visual Resources for the additional 9 test words
    const reused = {
      achieve: `<svg class="art-svg" viewBox="0 0 400 800" preserveAspectRatio="xMidYMid slice"><circle class="svg-dot-pop" cx="290" cy="180" r="14" fill="#f2c14e"/><circle cx="290" cy="180" r="70" fill="none" stroke="#f2c14e" stroke-opacity="0.34" stroke-width="1.5"/><circle cx="290" cy="180" r="134" fill="none" stroke="#f2c14e" stroke-opacity="0.2" stroke-dasharray="4 6" stroke-width="1.4"/><path class="svg-path-draw" d="M 60 660 L 290 180 L 390 660" fill="none" stroke="#f2c14e" stroke-opacity="0.26" stroke-width="1.6"/></svg>`,
      maintain: `<svg class="art-svg" viewBox="0 0 400 800" preserveAspectRatio="xMidYMid slice"><line class="svg-path-draw" x1="28" y1="176" x2="372" y2="176" stroke="#7ed4ba" stroke-opacity="0.45" stroke-width="1.6"/><line class="svg-path-draw" x1="28" y1="566" x2="372" y2="566" stroke="#7ed4ba" stroke-opacity="0.45" stroke-width="1.6"/><rect class="svg-dot-pop" x="150" y="172" width="100" height="8" rx="4" fill="#7ed4ba"/></svg>`,
      expand: `<svg class="art-svg" viewBox="0 0 400 800" preserveAspectRatio="xMidYMid slice"><circle class="svg-dot-pop" cx="240" cy="340" r="82" fill="none" stroke="#dff27b" stroke-opacity="0.46" stroke-width="2"/><circle class="svg-dot-pop" cx="240" cy="340" r="154" fill="none" stroke="#dff27b" stroke-opacity="0.3" stroke-width="1.6"/><circle class="svg-dot-pop" cx="240" cy="340" r="230" fill="none" stroke="#dff27b" stroke-opacity="0.16" stroke-dasharray="8 8" stroke-width="1.2"/></svg>`,
      balance: `<svg class="art-svg" viewBox="0 0 400 800" preserveAspectRatio="xMidYMid slice"><line x1="36" y1="212" x2="364" y2="212" stroke="#1e5c63" stroke-width="4"/><circle cx="62" cy="198" r="14" fill="#b24b2c"/><rect x="322" y="184" width="28" height="28" fill="#1e5c63"/><polygon points="200,216 178,258 222,258" fill="#1a2426"/></svg>`,
      fade: `<svg class="art-svg" viewBox="0 0 400 800" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="fBand" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#c5b6e8" stop-opacity="0.28"/><stop offset="100%" stop-color="#232033" stop-opacity="0"/></linearGradient></defs><rect x="0" y="110" width="400" height="140" fill="url(#fBand)"/><rect x="0" y="260" width="400" height="150" fill="url(#fBand)" opacity="0.65"/></svg>`,
      interdisciplinary: `<svg class="art-svg" viewBox="0 0 400 800" preserveAspectRatio="xMidYMid slice"><rect x="292" y="0" width="54" height="800" fill="#c82829" opacity="0.15"/><rect x="0" y="156" width="400" height="42" fill="#141414" opacity="0.07"/><rect x="292" y="156" width="54" height="42" fill="#c82829"/></svg>`,
      nevertheless: `<svg class="art-svg" viewBox="0 0 400 800" preserveAspectRatio="xMidYMid slice"><line x1="305" y1="96" x2="245" y2="246" stroke="#1f45c7" stroke-width="9"/><line x1="342" y1="96" x2="282" y2="246" stroke="#111111" stroke-width="9"/></svg>`,
      ambiguous: `<svg class="art-svg" viewBox="0 0 400 800" preserveAspectRatio="xMidYMid slice"><rect x="272" y="60" width="42" height="580" fill="#e5a3c6" opacity="0.14"/><rect x="328" y="110" width="42" height="540" fill="#7c8ce8" opacity="0.12"/></svg>`,
      comprehensive: `<svg class="art-svg" viewBox="0 0 400 800" preserveAspectRatio="xMidYMid slice"><g fill="none" stroke="#d94e1f" stroke-width="4"><path d="M 24 134 L 24 94 L 68 94"/><path d="M 332 94 L 376 94 L 376 134"/><path d="M 24 556 L 24 596 L 68 596"/><path d="M 332 596 L 376 596 L 376 556"/></g></svg>`,
    };
    return reused[wordKey] || '';
  }

  /**
   * Shared Session Event Log Store (Prototype only; real FSRS-6 long-term update lives in R2 src/)
   */
  const prototypeEventStore = {};
  ALL_WORD_IDS.forEach((id) => {
    prototypeEventStore[id] = { reps: 0, lapses: 0, pendingFsrsEvents: [] };
  });

  const state = {
    screen: 'home',
    learningMode: 'quick',
    activeSession: null,
    stepAttemptId: 0,
    committedAttemptId: 0,
    flowIndex: 0,
    flowFavs: {},
    storyShowTrans: false,
  };

  const els = {
    screens: {
      home: document.getElementById('screen-home'),
      study: document.getElementById('screen-study'),
      flow: document.getElementById('screen-flow'),
      story: document.getElementById('screen-story'),
      complete: document.getElementById('screen-complete'),
    },
    openSettingsBtn: document.getElementById('openSettingsBtn'),
    settingsSheet: document.getElementById('settingsSheet'),
    closeSettingsBtn: document.getElementById('closeSettingsBtn'),
    themeOpts: document.querySelectorAll('[data-set-theme]'),
    motionOpts: document.querySelectorAll('[data-set-motion]'),

    startQuickBtn: document.getElementById('startQuickBtn'),
    startDeepBtn: document.getElementById('startDeepBtn'),
    startFlowBtn: document.getElementById('startFlowBtn'),
    startStoryBtn: document.getElementById('startStoryBtn'),
    openDemoSmallBtn: document.getElementById('openDemoSmallBtn'),
    resumeBar: document.getElementById('resumeBar'),
    resumeSessionBtn: document.getElementById('resumeSessionBtn'),

    artCanvas: document.getElementById('artCanvas'),
    studyBackBtn: document.getElementById('studyBackBtn'),
    studyProgressBar: document.getElementById('studyProgressBar'),
    skipKnownBtn: document.getElementById('skipKnownBtn'),
    openWordDetailBtn: document.getElementById('openWordDetailBtn'),

    posterCue: document.getElementById('posterCue'),
    wordIpa: document.getElementById('wordIpa'),
    audioPlayBtn: document.getElementById('audioPlayBtn'),
    posterWord: document.getElementById('posterWord'),
    pledgeArcInline: document.getElementById('pledgeArcInline'),
    posterMeaning: document.getElementById('posterMeaning'),
    posterContext: document.getElementById('posterContext'),
    contextEn: document.getElementById('contextEn'),
    contextZh: document.getElementById('contextZh'),
    posterDeepExtra: document.getElementById('posterDeepExtra'),
    recallQuietNote: document.getElementById('recallQuietNote'),
    audioFallback: document.getElementById('audioFallback'),

    dockNext: document.getElementById('dock-next'),
    dockQuickRecall: document.getElementById('dock-quick-recall'),
    dockQuickVerify: document.getElementById('dock-quick-verify'),
    dockAfterMiss: document.getElementById('dock-after-miss'),
    dockDeepReveal: document.getElementById('dock-deep-reveal'),
    dockDeepRate: document.getElementById('dock-deep-rate'),
    dockPeeked: document.getElementById('dock-peeked'),

    btnNext: document.getElementById('btnNext'),
    btnQuickMiss: document.getElementById('btnQuickMiss'),
    btnQuickHit: document.getElementById('btnQuickHit'),
    btnQuickConfirmHit: document.getElementById('btnQuickConfirmHit'),
    btnQuickCorrectToMiss: document.getElementById('btnQuickCorrectToMiss'),
    btnAfterMiss: document.getElementById('btnAfterMiss'),
    btnDeepReveal: document.getElementById('btnDeepReveal'),
    deepRateBtns: document.querySelectorAll('[data-deep-rate]'),
    btnAfterPeeked: document.getElementById('btnAfterPeeked'),

    wordDetailSheet: document.getElementById('wordDetailSheet'),
    detailWord: document.getElementById('detailWord'),
    detailIpa: document.getElementById('detailIpa'),
    detailContent: document.getElementById('detailContent'),
    closeWordDetailBtn: document.getElementById('closeWordDetailBtn'),

    flowArtCanvas: document.getElementById('flowArtCanvas'),
    flowBackBtn: document.getElementById('flowBackBtn'),
    flowFavBtn: document.getElementById('flowFavBtn'),
    flowCounter: document.getElementById('flowCounter'),
    flowIpa: document.getElementById('flowIpa'),
    flowAudioBtn: document.getElementById('flowAudioBtn'),
    flowWord: document.getElementById('flowWord'),
    flowMeaning: document.getElementById('flowMeaning'),
    flowContextEn: document.getElementById('flowContextEn'),
    flowMnemonic: document.getElementById('flowMnemonic'),
    flowPrevBtn: document.getElementById('flowPrevBtn'),
    flowNextBtn: document.getElementById('flowNextBtn'),

    storyBackBtn: document.getElementById('storyBackBtn'),
    storyTransBtn: document.getElementById('storyTransBtn'),
    storyBody: document.getElementById('storyBody'),
    storyPeek: document.getElementById('storyPeek'),
    copyAiPromptBtn: document.getElementById('copyAiPromptBtn'),
    storyToast: document.getElementById('storyToast'),

    completeHomeTopBtn: document.getElementById('completeHomeTopBtn'),
    completeModeLabel: document.getElementById('completeModeLabel'),
    completeHeadline: document.getElementById('completeHeadline'),
    completeSub: document.getElementById('completeSub'),
    sumRecalled: document.getElementById('sumRecalled'),
    sumRetry: document.getElementById('sumRetry'),
    sumDeferred: document.getElementById('sumDeferred'),
    summaryList: document.getElementById('summaryList'),
    completeBackHomeBtn: document.getElementById('completeBackHomeBtn'),
    completeToStoryBtn: document.getElementById('completeToStoryBtn'),
  };

  function showScreen(name) {
    state.screen = name;
    Object.keys(els.screens).forEach((k) => {
      els.screens[k].classList.toggle('is-hidden', k !== name);
    });
    if (name === 'home') {
      const hasResume = Boolean(state.activeSession && !state.activeSession.finished);
      els.resumeBar.classList.toggle('is-hidden', !hasResume);
    }
  }

  function speakWord(headword, fallbackEl) {
    if (fallbackEl) fallbackEl.textContent = '';
    if (
      typeof window.speechSynthesis === 'undefined' ||
      typeof SpeechSynthesisUtterance === 'undefined'
    ) {
      if (fallbackEl) fallbackEl.textContent = '当前环境暂不支持离线语音，可参考音标朗读';
      return;
    }
    try {
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(headword);
      u.lang = 'en-US';
      u.rate = 0.92;
      u.onerror = () => {
        if (fallbackEl) fallbackEl.textContent = '离线语音暂不可用，请参考音标';
      };
      speechSynthesis.speak(u);
    } catch {
      if (fallbackEl) fallbackEl.textContent = '离线语音暂不可用，请参考音标';
    }
  }

  /**
   * Create a Constrained Dynamic Interleaving Session (Fixed-Seed Reproducible!)
   */
  function createSession(mode, wordIds, seed = resolveInitialSeed()) {
    const items = {};
    wordIds.forEach((id) => {
      items[id] = {
        id,
        exposuresDone: 0,
        failures: 0,
        lastSeenStep: -99,
        lastSeenAtMs: 0,
        readyAtStep: 0,
        recalled: false,
        deferred: false,
        skippedAsKnown: false,
        needsExtraExposure: false,
      };
    });

    return {
      mode,
      seed,
      rng: createSeededRandom(seed),
      wordIds: [...wordIds],
      items,
      lastShownId: null,
      stepCount: 0,
      finished: false,
      currentStep: null,
      trace: [], // Records real executed sequence for inspection & testing
      summary: {
        recalledCount: 0,
        retryScheduledCount: 0,
        deferredCount: 0,
        events: [],
      },
    };
  }

  /**
   * Pick one candidate from a scored list using controlled randomness ONLY within the top tie-band
   * (Preserves scientific priority strictly; breaks mechanical ABC loops!)
   */
  function pickFromScoredBand(scoredList, rng) {
    scoredList.sort((a, b) => b.score - a.score);
    const topScore = scoredList[0].score;
    const band = scoredList.filter((c) => topScore - c.score <= SESSION_POLICY.tieBandWindow);
    const chosenIndex = Math.floor(rng() * band.length);
    return band[chosenIndex];
  }

  /**
   * Constrained Dynamic Interleaving Orchestrator (Replaces old fixed ABC batch loop!)
   * - Maintains a rolling working set so words naturally progress at different stages.
   * - Enforces spacing gaps, never repeats the immediately previous word, prioritizes
   *   ready recalls & failed retests over new words, and introduces controlled seeded
   *   randomness within equivalent priority bands.
   */
  function pickNextStep(session) {
    const remainingIds = session.wordIds.filter(
      (id) => !session.items[id].recalled && !session.items[id].deferred,
    );
    if (remainingIds.length === 0) return null;

    const targetExposures =
      session.mode === 'quick'
        ? SESSION_POLICY.quickExposureCount
        : SESSION_POLICY.deepExposureCount;

    // Never allow immediate back-to-back repeat of the exact same word
    const nonRepeatIds = remainingIds.filter((id) => id !== session.lastShownId);

    // Small-queue anti-fake-recall guard: only 1 word left and it was JUST shown!
    if (nonRepeatIds.length === 0) {
      const onlyId = remainingIds[0];
      const it = session.items[onlyId];
      if (it.exposuresDone === 0 && !it.skippedAsKnown) {
        return { id: onlyId, phase: 'exposure1', peeked: false };
      }
      it.deferred = true;
      session.summary.deferredCount += 1;
      session.summary.events.push({
        word: WORDS[onlyId].headword,
        note: '间隔不足，已延后检测（不制造虚假连测）',
      });
      session.trace.push({
        step: session.stepCount + 1,
        word: WORDS[onlyId].headword,
        phase: 'deferred',
      });
      return null;
    }

    // Count words currently active in the rolling working set (introduced but not graduated)
    const activeWorkingCount = remainingIds.filter(
      (id) => session.items[id].exposuresDone > 0 || session.items[id].skippedAsKnown,
    ).length;

    const band1Urgent = []; // Ready recalls & failed corrective exposures
    const band2Second = []; // Ready normal Contact 2
    const band3New = []; // Unseen words entering working set
    const band4Relaxed = []; // Fallback when < 3 words remain and gap=2 isn't reachable

    nonRepeatIds.forEach((id) => {
      const it = session.items[id];
      const gap = session.stepCount - it.lastSeenStep;
      const isDue = session.stepCount >= it.readyAtStep && gap >= SESSION_POLICY.minSpacingSteps;

      // Unseen word
      if (it.exposuresDone === 0 && !it.skippedAsKnown) {
        // Slightly prefer flagship showcase words early only on step 0, then mix freely via seeded RNG
        const firstStepBoost = session.stepCount === 0 && id === 'w_progress.s1' ? 20 : 0;
        band3New.push({
          id,
          phase: 'exposure1',
          score: 100 + firstStepBoost + session.rng() * 10,
        });
        return;
      }

      // Failed word needing extra mnemonic exposure before retest
      if (it.needsExtraExposure) {
        const score = 315 + gap * 6 + it.failures * 5 + session.rng() * 6;
        if (isDue) band1Urgent.push({ id, phase: 'exposure2', score });
        else band4Relaxed.push({ id, phase: 'exposure2', score });
        return;
      }

      // Word still needing normal Contact 2
      if (!it.skippedAsKnown && it.exposuresDone < targetExposures) {
        const score = 200 + gap * 6 + session.rng() * 10;
        if (isDue) band2Second.push({ id, phase: 'exposure2', score });
        else band4Relaxed.push({ id, phase: 'exposure2', score });
        return;
      }

      // Word ready for Unhinted Recall Check!
      const recallScore =
        300 +
        gap * 8 +
        (it.failures > 0 ? 14 : 0) +
        (it.skippedAsKnown ? 8 : 0) +
        session.rng() * 8;
      if (isDue) band1Urgent.push({ id, phase: 'recall', score: recallScore });
      else band4Relaxed.push({ id, phase: 'recall', score: recallScore });
    });

    let picked = null;
    if (band1Urgent.length > 0) {
      // Scientific priority: ready recalls & failed retests come FIRST
      picked = pickFromScoredBand(band1Urgent, session.rng);
    } else if (
      band2Second.length > 0 &&
      (activeWorkingCount >= SESSION_POLICY.maxWorkingSet ||
        band3New.length === 0 ||
        session.rng() < 0.65)
    ) {
      // Interleave Contact 2 naturally with introducing new words inside working window
      picked = pickFromScoredBand(band2Second, session.rng);
    } else if (band3New.length > 0 && activeWorkingCount < SESSION_POLICY.maxWorkingSet) {
      picked = pickFromScoredBand(band3New, session.rng);
    } else if (band2Second.length > 0) {
      picked = pickFromScoredBand(band2Second, session.rng);
    } else if (band3New.length > 0) {
      // Need an intervening word because working set items are still cooling down
      picked = pickFromScoredBand(band3New, session.rng);
    } else if (band4Relaxed.length > 0) {
      // Small remaining pool fallback (gap >= 1, still strictly non-repeating)
      picked = pickFromScoredBand(band4Relaxed, session.rng);
    }

    if (!picked) return null;
    return { id: picked.id, phase: picked.phase, peeked: false };
  }

  function recordSchedulingEvent(session, wordId, rating, noteText) {
    if (state.committedAttemptId === state.stepAttemptId) return false;
    state.committedAttemptId = state.stepAttemptId;

    const store = prototypeEventStore[wordId];
    store.reps += 1;
    if (rating === 'Again') store.lapses += 1;
    store.pendingFsrsEvents.push({ rating, at: Date.now(), mode: session.mode });

    session.summary.events.push({ word: WORDS[wordId].headword, note: noteText });
    return true;
  }

  function hideAllDocks() {
    els.dockNext.classList.add('is-hidden');
    els.dockQuickRecall.classList.add('is-hidden');
    els.dockQuickVerify.classList.add('is-hidden');
    els.dockAfterMiss.classList.add('is-hidden');
    els.dockDeepReveal.classList.add('is-hidden');
    els.dockDeepRate.classList.add('is-hidden');
    els.dockPeeked.classList.add('is-hidden');
  }

  function playWordAnimation(wordKey, isNeutral) {
    els.posterWord.classList.remove(
      'anim-progress',
      'anim-obstacle',
      'anim-pledge',
      'anim-neutral',
    );
    void els.posterWord.offsetWidth;
    if (isNeutral) {
      els.posterWord.classList.add('anim-neutral');
    } else if (wordKey === 'progress' || wordKey === 'obstacle' || wordKey === 'pledge') {
      els.posterWord.classList.add(`anim-${wordKey}`);
    } else {
      els.posterWord.classList.add('anim-progress');
    }
  }

  function renderStudyScreen() {
    const session = state.activeSession;
    if (!session || !session.currentStep) {
      finishSession();
      return;
    }

    showScreen('study');
    const step = session.currentStep;
    const word = WORDS[step.id];
    const item = session.items[step.id];
    const isRecall = step.phase === 'recall';

    const doneCount = session.wordIds.filter(
      (id) => session.items[id].recalled || session.items[id].deferred,
    ).length;
    const pct = Math.max(8, Math.round(((doneCount + 0.35) / session.wordIds.length) * 100));
    els.studyProgressBar.style.width = `${Math.min(pct, 100)}%`;

    els.screens.study.dataset.word = word.key;
    els.screens.study.dataset.mode = session.mode;
    els.screens.study.dataset.phase = isRecall ? 'recall' : 'exposure';

    if (isRecall) {
      els.artCanvas.innerHTML = '';
      els.pledgeArcInline.classList.add('is-hidden');
    } else {
      els.artCanvas.innerHTML = buildPosterSvg(word.key, step.phase === 'exposure2');
      els.pledgeArcInline.classList.toggle('is-hidden', word.key !== 'pledge');
    }

    els.posterWord.className = `poster-word ${word.wordClass}`;
    els.posterWord.innerHTML = word.displayHtml;
    els.wordIpa.textContent = word.ipa;
    els.audioFallback.textContent = '';

    const canSkipKnown =
      (step.phase === 'exposure1' || step.phase === 'exposure2') && item.failures === 0;
    els.skipKnownBtn.classList.toggle('is-hidden', !canSkipKnown);

    els.posterMeaning.classList.add('is-hidden');
    els.posterContext.classList.add('is-hidden');
    els.contextZh.classList.add('is-hidden');
    els.posterDeepExtra.classList.add('is-hidden');
    els.recallQuietNote.classList.add('is-hidden');
    hideAllDocks();

    if (step.phase === 'exposure1') {
      els.posterCue.textContent = session.mode === 'quick' ? '初识' : '精学';
      els.posterMeaning.textContent = word.coreMeaning;
      els.posterMeaning.classList.remove('is-hidden');

      if (session.mode === 'deep') {
        els.contextEn.textContent = word.deepExampleEn;
        els.contextZh.textContent = word.deepExampleZh;
        els.posterContext.classList.remove('is-hidden');
        els.contextZh.classList.remove('is-hidden');
        els.posterDeepExtra.innerHTML = `
          <div class="deep-line"><strong>搭配</strong>${word.collocations[0]}</div>
          <div class="deep-line"><strong>词形</strong>${word.inflections}</div>`;
        els.posterDeepExtra.classList.remove('is-hidden');
      }

      els.dockNext.classList.remove('is-hidden');
      playWordAnimation(word.key, false);
      return;
    }

    if (step.phase === 'exposure2') {
      els.posterCue.textContent = item.failures > 0 ? '换个角度再认一遍' : '再熟悉一下';
      els.posterMeaning.textContent = word.coreMeaning;
      els.posterMeaning.classList.remove('is-hidden');
      els.contextEn.textContent = word.quickContext;
      els.posterContext.classList.remove('is-hidden');

      if (item.failures > 0) {
        els.posterDeepExtra.innerHTML = `<div class="deep-line"><strong>助记</strong>${word.mnemonic}</div>`;
        els.posterDeepExtra.classList.remove('is-hidden');
      }

      els.dockNext.classList.remove('is-hidden');
      playWordAnimation(word.key, false);
      return;
    }

    if (step.phase === 'recall') {
      els.posterCue.textContent = item.skippedAsKnown ? '快速检验' : '独立回忆';
      els.recallQuietNote.classList.remove('is-hidden');
      if (step.peeked) {
        els.recallQuietNote.textContent = '刚才查看了词条，本步不计为独立想起';
        els.dockPeeked.classList.remove('is-hidden');
      } else if (session.mode === 'quick') {
        els.dockQuickRecall.classList.remove('is-hidden');
      } else {
        els.dockDeepReveal.classList.remove('is-hidden');
      }
      playWordAnimation(word.key, true);
      return;
    }

    if (step.phase === 'verify_hit') {
      els.posterCue.textContent = '核对一下';
      els.posterMeaning.textContent = word.coreMeaning;
      els.posterMeaning.classList.remove('is-hidden');
      els.contextEn.textContent = word.quickContext;
      els.posterContext.classList.remove('is-hidden');
      els.dockQuickVerify.classList.remove('is-hidden');
      return;
    }

    if (step.phase === 'verify_miss') {
      els.posterCue.textContent = item.failures >= 1 ? '换个角度记住它' : '看一眼正确答案';
      els.posterMeaning.textContent = word.coreMeaning;
      els.posterMeaning.classList.remove('is-hidden');
      els.contextEn.textContent = word.quickContext;
      els.posterContext.classList.remove('is-hidden');
      if (item.failures >= 1) {
        els.posterDeepExtra.innerHTML = `<div class="deep-line"><strong>助记</strong>${word.mnemonic}</div>`;
        els.posterDeepExtra.classList.remove('is-hidden');
      }
      els.dockAfterMiss.classList.remove('is-hidden');
      return;
    }

    if (step.phase === 'deep_revealed') {
      els.posterCue.textContent = '核对并评估回忆感受';
      els.posterMeaning.textContent = word.coreMeaning;
      els.posterMeaning.classList.remove('is-hidden');
      els.contextEn.textContent = word.deepExampleEn;
      els.contextZh.textContent = word.deepExampleZh;
      els.posterContext.classList.remove('is-hidden');
      els.contextZh.classList.remove('is-hidden');
      els.posterDeepExtra.innerHTML = `
        <div class="deep-line"><strong>搭配</strong>${word.collocations.join(' · ')}</div>
        <div class="deep-line"><strong>词形</strong>${word.inflections}</div>`;
      els.posterDeepExtra.classList.remove('is-hidden');
      els.dockDeepRate.classList.remove('is-hidden');
    }
  }

  function advanceToNextStep(traceOutcome) {
    const session = state.activeSession;
    if (!session) return;
    if (session.currentStep) {
      const id = session.currentStep.id;
      const item = session.items[id];
      session.stepCount += 1;
      item.lastSeenStep = session.stepCount;
      item.lastSeenAtMs = Date.now();
      item.readyAtStep = session.stepCount + SESSION_POLICY.minSpacingSteps;
      session.lastShownId = id;
      session.trace.push({
        step: session.stepCount,
        word: WORDS[id].headword,
        phase: session.currentStep.phase,
        outcome: traceOutcome,
      });
    }
    state.stepAttemptId += 1;
    session.currentStep = pickNextStep(session);
    renderStudyScreen();
  }

  function handleMissOutcome(session, wordId) {
    const item = session.items[wordId];
    item.failures += 1;
    session.summary.retryScheduledCount += 1;
    recordSchedulingEvent(session, wordId, 'Again', '没想起来 → 重新插入间隔队列（保留长期记录）');

    if (item.failures >= SESSION_POLICY.maxFailuresPerSession) {
      item.deferred = true;
      session.summary.deferredCount += 1;
      session.summary.events.push({
        word: WORDS[wordId].headword,
        note: '达安全上限，已柔和延后重学',
      });
    } else if (item.failures >= SESSION_POLICY.extraExposureAfterFailures) {
      item.needsExtraExposure = true;
    }
  }

  function finishSession() {
    const session = state.activeSession;
    if (session) session.finished = true;
    showScreen('complete');

    const modeLabel = session && session.mode === 'deep' ? '精学小结' : '速记小结';
    els.completeModeLabel.textContent = modeLabel;
    els.sumRecalled.textContent = String(session ? session.summary.recalledCount : 0);
    els.sumRetry.textContent = String(session ? session.summary.retryScheduledCount : 0);
    els.sumDeferred.textContent = String(session ? session.summary.deferredCount : 0);

    els.summaryList.innerHTML = '';
    const list = session ? session.summary.events : [];
    list.forEach((ev) => {
      const li = document.createElement('li');
      li.innerHTML = `<strong>${ev.word}</strong><span>${ev.note}</span>`;
      els.summaryList.appendChild(li);
    });
  }

  function startSession(mode, wordIds, seed) {
    state.learningMode = mode;
    state.activeSession = createSession(mode, wordIds, seed);
    state.stepAttemptId += 1;
    state.committedAttemptId = 0;
    state.activeSession.currentStep = pickNextStep(state.activeSession);
    renderStudyScreen();
  }

  // Flow Mode Renderer (all 12 words)
  function renderFlow() {
    showScreen('flow');
    const word = WORDS[ALL_WORD_IDS[state.flowIndex]];
    els.screens.flow.dataset.word = word.key;
    els.flowArtCanvas.innerHTML = buildPosterSvg(word.key, false);
    els.flowCounter.textContent = `${state.flowIndex + 1} / ${ALL_WORD_IDS.length}`;
    els.flowWord.className = `poster-word ${word.wordClass}`;
    els.flowWord.innerHTML = word.displayHtml;
    els.flowIpa.textContent = word.ipa;
    els.flowMeaning.textContent = word.coreMeaning;
    els.flowContextEn.textContent = word.quickContext;
    els.flowMnemonic.textContent = word.mnemonic;

    const faved = Boolean(state.flowFavs[word.id]);
    els.flowFavBtn.textContent = faved ? '♥' : '♡';
    els.flowFavBtn.setAttribute('aria-pressed', String(faved));
  }

  // Story Mode Renderer
  function renderStory() {
    showScreen('story');
    els.storyBody.innerHTML = '';
    els.storyPeek.classList.add('is-hidden');
    STORY_SEGMENTS.forEach((seg) => {
      const wrap = document.createElement('div');
      const token = `{${seg.target.surface}}`;
      const pEn = document.createElement('p');
      pEn.style.margin = '0';
      pEn.innerHTML = seg.en.replace(
        token,
        `<button type="button" class="story-word-btn" data-story-word="${seg.target.id}">${seg.target.surface}</button>`,
      );
      wrap.appendChild(pEn);
      if (state.storyShowTrans) {
        const pZh = document.createElement('p');
        pZh.className = 'story-zh';
        pZh.textContent = seg.zh;
        wrap.appendChild(pZh);
      }
      els.storyBody.appendChild(wrap);
    });

    els.storyBody.querySelectorAll('[data-story-word]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const w = WORDS[btn.dataset.storyWord];
        els.storyPeek.textContent = `${w.headword} ${w.ipa} · ${w.pos} ${w.coreMeaning}（${w.quickContext}）`;
        els.storyPeek.classList.remove('is-hidden');
      });
    });
  }

  // Home & Settings Bindings
  els.startQuickBtn.addEventListener('click', () => startSession('quick', ALL_WORD_IDS));
  els.startDeepBtn.addEventListener('click', () => startSession('deep', ALL_WORD_IDS));
  els.openDemoSmallBtn.addEventListener('click', () => startSession('quick', ['w_progress.s1']));
  els.resumeSessionBtn.addEventListener('click', () => {
    if (state.activeSession && !state.activeSession.finished) renderStudyScreen();
  });
  els.startFlowBtn.addEventListener('click', renderFlow);
  els.startStoryBtn.addEventListener('click', renderStory);

  els.openSettingsBtn.addEventListener('click', () =>
    els.settingsSheet.classList.remove('is-hidden'),
  );
  els.closeSettingsBtn.addEventListener('click', () =>
    els.settingsSheet.classList.add('is-hidden'),
  );
  els.settingsSheet.addEventListener('click', (e) => {
    if (e.target === els.settingsSheet) els.settingsSheet.classList.add('is-hidden');
  });

  els.themeOpts.forEach((btn) => {
    btn.addEventListener('click', () => {
      document.body.dataset.theme = btn.dataset.setTheme;
      els.themeOpts.forEach((b) => {
        const on = b === btn;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-checked', String(on));
      });
    });
  });

  els.motionOpts.forEach((btn) => {
    btn.addEventListener('click', () => {
      document.body.dataset.motion = btn.dataset.setMotion;
      document.body.dataset.motionManual = 'true';
      els.motionOpts.forEach((b) => {
        const on = b === btn;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-checked', String(on));
      });
    });
  });

  // Study Stage Bindings
  els.studyBackBtn.addEventListener('click', () => showScreen('home'));

  els.audioPlayBtn.addEventListener('click', () => {
    if (!state.activeSession || !state.activeSession.currentStep) return;
    speakWord(WORDS[state.activeSession.currentStep.id].headword, els.audioFallback);
  });

  els.btnNext.addEventListener('click', () => {
    const session = state.activeSession;
    if (!session || !session.currentStep) return;
    if (state.committedAttemptId === state.stepAttemptId) return;
    state.committedAttemptId = state.stepAttemptId;

    const item = session.items[session.currentStep.id];
    item.exposuresDone += 1;
    item.needsExtraExposure = false;
    advanceToNextStep('exposure_next');
  });

  els.skipKnownBtn.addEventListener('click', () => {
    const session = state.activeSession;
    if (!session || !session.currentStep) return;
    if (state.committedAttemptId === state.stepAttemptId) return;
    state.committedAttemptId = state.stepAttemptId;

    const item = session.items[session.currentStep.id];
    item.skippedAsKnown = true;
    session.summary.events.push({
      word: WORDS[item.id].headword,
      note: '标记已会 → 跳过初识，已安排无提示检验',
    });
    advanceToNextStep('skipped_known');
  });

  els.btnQuickHit.addEventListener('click', () => {
    const session = state.activeSession;
    if (!session || !session.currentStep || session.currentStep.phase !== 'recall') return;
    session.currentStep.phase = 'verify_hit';
    renderStudyScreen();
  });

  els.btnQuickConfirmHit.addEventListener('click', () => {
    const session = state.activeSession;
    if (!session || !session.currentStep) return;
    const id = session.currentStep.id;
    if (
      !recordSchedulingEvent(
        session,
        id,
        'Good',
        '速记独立想起 → 退出本轮（待 R2 FSRS-6 跨日调度）',
      )
    )
      return;
    session.items[id].recalled = true;
    session.summary.recalledCount += 1;
    advanceToNextStep('good');
  });

  els.btnQuickCorrectToMiss.addEventListener('click', () => {
    const session = state.activeSession;
    if (!session || !session.currentStep) return;
    handleMissOutcome(session, session.currentStep.id);
    advanceToNextStep('corrected_again');
  });

  els.btnQuickMiss.addEventListener('click', () => {
    const session = state.activeSession;
    if (!session || !session.currentStep || session.currentStep.phase !== 'recall') return;
    session.currentStep.phase = 'verify_miss';
    renderStudyScreen();
  });

  els.btnAfterMiss.addEventListener('click', () => {
    const session = state.activeSession;
    if (!session || !session.currentStep) return;
    handleMissOutcome(session, session.currentStep.id);
    advanceToNextStep('again');
  });

  els.btnDeepReveal.addEventListener('click', () => {
    const session = state.activeSession;
    if (!session || !session.currentStep || session.currentStep.phase !== 'recall') return;
    session.currentStep.phase = 'deep_revealed';
    renderStudyScreen();
  });

  els.deepRateBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const session = state.activeSession;
      if (!session || !session.currentStep) return;
      const id = session.currentStep.id;
      const rate = btn.dataset.deepRate;
      if (rate === 'again') {
        handleMissOutcome(session, id);
        advanceToNextStep('again');
      } else if (rate === 'hard') {
        if (!recordSchedulingEvent(session, id, 'Hard', '精学费力想起 → 退出本轮（Hard）')) return;
        session.items[id].recalled = true;
        session.summary.recalledCount += 1;
        advanceToNextStep('hard');
      } else {
        if (!recordSchedulingEvent(session, id, 'Good', '精学顺畅想起 → 退出本轮（Good）')) return;
        session.items[id].recalled = true;
        session.summary.recalledCount += 1;
        advanceToNextStep('good');
      }
    });
  });

  els.btnAfterPeeked.addEventListener('click', () => {
    const session = state.activeSession;
    if (!session || !session.currentStep) return;
    handleMissOutcome(session, session.currentStep.id);
    advanceToNextStep('peeked_again');
  });

  els.openWordDetailBtn.addEventListener('click', () => {
    const session = state.activeSession;
    if (!session || !session.currentStep) return;
    const step = session.currentStep;
    const word = WORDS[step.id];

    if (step.phase === 'recall') {
      step.peeked = true;
    }

    els.detailWord.textContent = word.headword;
    els.detailIpa.textContent = `${word.pos} ${word.ipa}`;
    els.detailContent.innerHTML = `
      <div class="detail-section"><strong>核心释义</strong>${word.coreMeaning}</div>
      <div class="detail-section"><strong>常见搭配</strong>${word.collocations.join('<br/>')}</div>
      <div class="detail-section"><strong>语境例句</strong>${word.deepExampleEn}<br/><span style="opacity:0.75">${word.deepExampleZh}</span></div>
      <div class="detail-section"><strong>词形变化</strong>${word.inflections}</div>
      <div class="detail-section"><strong>其他重要义项</strong>${word.extraSense}</div>
      <div class="detail-section"><strong>助记参考</strong>${word.mnemonic}</div>
    `;
    els.wordDetailSheet.classList.remove('is-hidden');
  });

  function closeDetailSheet() {
    els.wordDetailSheet.classList.add('is-hidden');
    if (
      state.activeSession &&
      state.activeSession.currentStep &&
      state.activeSession.currentStep.peeked
    ) {
      renderStudyScreen();
    }
  }

  els.closeWordDetailBtn.addEventListener('click', closeDetailSheet);
  els.wordDetailSheet.addEventListener('click', (e) => {
    if (e.target === els.wordDetailSheet) closeDetailSheet();
  });

  // Flow Bindings
  els.flowBackBtn.addEventListener('click', () => showScreen('home'));
  els.flowAudioBtn.addEventListener('click', () =>
    speakWord(WORDS[ALL_WORD_IDS[state.flowIndex]].headword, null),
  );
  els.flowFavBtn.addEventListener('click', () => {
    const id = ALL_WORD_IDS[state.flowIndex];
    state.flowFavs[id] = !state.flowFavs[id];
    renderFlow();
  });
  els.flowPrevBtn.addEventListener('click', () => {
    state.flowIndex = (state.flowIndex - 1 + ALL_WORD_IDS.length) % ALL_WORD_IDS.length;
    renderFlow();
  });
  els.flowNextBtn.addEventListener('click', () => {
    state.flowIndex = (state.flowIndex + 1) % ALL_WORD_IDS.length;
    renderFlow();
  });

  // Story Bindings
  els.storyBackBtn.addEventListener('click', () => showScreen('home'));
  els.storyTransBtn.addEventListener('click', () => {
    state.storyShowTrans = !state.storyShowTrans;
    els.storyTransBtn.setAttribute('aria-pressed', String(state.storyShowTrans));
    renderStory();
  });
  els.copyAiPromptBtn.addEventListener('click', () => {
    const prompt =
      '请用 progress、obstacle、pledge 这 3 个词写一篇 80 词左右、贴近大学生备考日常的英文短文，加粗这三个词并在文末附逐句中文译文。';
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard
        .writeText(prompt)
        .then(() => {
          els.storyToast.textContent = '提示词已复制，可粘贴到外部 AI 工具生成新短文';
        })
        .catch(() => {
          els.storyToast.textContent = prompt;
        });
    } else {
      els.storyToast.textContent = prompt;
    }
    setTimeout(() => {
      if (els.storyToast.textContent.startsWith('提示词已复制')) els.storyToast.textContent = '';
    }, 3200);
  });

  // Complete Bindings
  els.completeHomeTopBtn.addEventListener('click', () => showScreen('home'));
  els.completeBackHomeBtn.addEventListener('click', () => showScreen('home'));
  els.completeToStoryBtn.addEventListener('click', renderStory);

  // Expose reproducible debug hook for automated queue trace testing
  window.__VL_PROTOTYPE__ = {
    startSeededSession: (mode, seed, wordSubset) =>
      startSession(mode, wordSubset || ALL_WORD_IDS, seed),
    getTrace: () => (state.activeSession ? [...state.activeSession.trace] : []),
    getSessionState: () => state.activeSession,
  };

  showScreen('home');
})();
