/* global window, document, speechSynthesis, SpeechSynthesisUtterance, setTimeout, clearTimeout */
(function () {
  'use strict';

  /**
   * 12 Art-Directed Semantic Words (5 R0 core + 7 contrasting: long, abstract, polysemous, pure-typographic)
   * Ordered by Anti-Repetition Rhythm (alternating temperature & composition archetype)
   */
  const LEXICON = [
    {
      senseId: 'w_progress.s1',
      headword: 'progress',
      displayHtml: 'progress',
      wordClass: '',
      ipaUs: '/ˈprɑːɡres/',
      pos: 'n.',
      coreMeaningZh: '进展；进步',
      mnemonic: 'pro-（向前）+ gress（迈步）→ 不断向前迈步，即「进展、进步」。',
      collocation: { en: 'make steady progress', zh: '取得稳步进展' },
      example: {
        en: 'Real progress shows up when you recall a word days later.',
        zh: '真正的进步，体现在几天后你依然能想起来。',
      },
      inflections: 'progressed · progressing',
      distractors: ['原地倒退', '偶然失误'],
      visual: {
        strategy: 'semantic_metaphor',
        archetype: 'ascending_steps',
        palette: 'terracotta_alabaster',
        temp: '暖亮',
        archetypeLabel: '阶梯递进',
        anim: 'anim-rise',
      },
      extraSenses: [
        {
          id: 'w_progress.s2',
          pos: 'v.',
          meaning: '前进；推进（重音在后 /prəˈɡres/）',
          status: '未解锁',
        },
      ],
    },
    {
      senseId: 'w_obstacle.s1',
      headword: 'obstacle',
      displayHtml: 'obstacle',
      wordClass: '',
      ipaUs: '/ˈɑːbstəkl/',
      pos: 'n.',
      coreMeaningZh: '障碍；阻碍',
      mnemonic: 'ob-（挡在前面）+ sta-（站着）→ 站在你去路前的「障碍」。',
      collocation: { en: 'overcome an obstacle', zh: '克服障碍' },
      example: {
        en: 'High living costs remain a serious obstacle for graduates.',
        zh: '高昂的生活成本仍是毕业生面临的严峻障碍。',
      },
      inflections: '复数：obstacles',
      distractors: ['捷径', '额外奖励'],
      visual: {
        strategy: 'semantic_metaphor',
        archetype: 'monolith_cut',
        palette: 'brutalist_ochre',
        temp: '深工业',
        archetypeLabel: '建筑切面',
        anim: 'anim-slam',
      },
      extraSenses: [],
    },
    {
      senseId: 'w_nevertheless.s1',
      headword: 'nevertheless',
      displayHtml: 'never&shy;theless',
      wordClass: 'is-long is-italic-clash',
      ipaUs: '/ˌnevərðəˈles/',
      pos: 'adv.',
      coreMeaningZh: '然而；尽管如此',
      mnemonic: 'never + the + less → 丝毫不减少前文分量，话锋一转「尽管如此」。',
      collocation: { en: 'difficult, nevertheless worth it', zh: '虽难，然而值得' },
      example: {
        en: 'The passage was dense; nevertheless, she grasped the core claim.',
        zh: '这段文章很密，但尽管如此，她抓住了核心论点。',
      },
      inflections: '连接副词，无变形',
      distractors: ['理所当然', '顺便提及'],
      visual: {
        strategy: 'typographic_editorial',
        archetype: 'editorial_pivot',
        palette: 'editorial_mono',
        temp: '净白',
        archetypeLabel: '纯排版转折',
        anim: 'anim-pivot',
      },
      extraSenses: [],
    },
    {
      senseId: 'w_achieve.s1',
      headword: 'achieve',
      displayHtml: 'achieve',
      wordClass: '',
      ipaUs: '/əˈtʃiːv/',
      pos: 'v.',
      coreMeaningZh: '实现（目标）；达成',
      mnemonic: 'a- + chief（首要目标）→ 抵达最高目标，即「实现、达成」。',
      collocation: { en: 'achieve a balance', zh: '取得平衡' },
      example: {
        en: 'Consistent review helps learners achieve lasting gains.',
        zh: '持续复习能帮助学习者获得持久收获。',
      },
      inflections: 'achieved · achieving · achieves',
      distractors: ['中途放弃', '推迟决定'],
      visual: {
        strategy: 'semantic_metaphor',
        archetype: 'zenith_apex',
        palette: 'cobalt_solar',
        temp: '深邃',
        archetypeLabel: '顶点跃升',
        anim: 'anim-vault',
      },
      extraSenses: [],
    },
    {
      senseId: 'w_balance.s1',
      headword: 'balance',
      displayHtml: 'balance',
      wordClass: '',
      ipaUs: '/ˈbæləns/',
      pos: 'n.',
      coreMeaningZh: '平衡；均衡',
      mnemonic: 'bi-（双）+ lanx（秤盘）→ 天平两盘齐平，即「平衡」。',
      collocation: { en: 'strike a balance', zh: '找到平衡点' },
      example: {
        en: 'Good design strikes a balance between art and clarity.',
        zh: '好设计在艺术表达与清晰可读之间取得平衡。',
      },
      inflections: 'balanced · balancing',
      distractors: ['彻底失控', '单方面倾斜'],
      visual: {
        strategy: 'semantic_metaphor',
        archetype: 'cantilever_fulcrum',
        palette: 'sandstone_teal',
        temp: '暖中性',
        archetypeLabel: '支点均衡',
        anim: 'anim-rise',
      },
      extraSenses: [
        {
          id: 'w_balance.s2',
          pos: 'n.',
          meaning: '账户余额（商业/四六级常考次义）',
          status: '独立待学',
        },
      ],
    },
    {
      senseId: 'w_pledge.s1',
      headword: 'pledge',
      displayHtml: 'pledge',
      wordClass: 'is-serif',
      ipaUs: '/pledʒ/',
      pos: 'v.',
      coreMeaningZh: '郑重承诺；发誓保证',
      mnemonic: '比 promise 更正式、带公开宣誓与落款意味的「郑重承诺」。',
      collocation: { en: 'fulfill a pledge', zh: '履行郑重承诺' },
      example: {
        en: 'Several colleges pledged to cut campus energy waste.',
        zh: '多所高校郑重承诺减少校园能耗浪费。',
      },
      inflections: 'pledged · pledging · pledges',
      distractors: ['临时反悔', '私下抱怨'],
      visual: {
        strategy: 'semantic_metaphor',
        archetype: 'ceremonial_seal',
        palette: 'obsidian_crimson',
        temp: '深墨红',
        archetypeLabel: '落款笔触',
        anim: 'anim-rise',
      },
      extraSenses: [
        { id: 'w_pledge.s2', pos: 'n.', meaning: '抵押物；担保品（考研进阶义）', status: '未解锁' },
      ],
    },
    {
      senseId: 'w_expand.s1',
      headword: 'expand',
      displayHtml: 'expand',
      wordClass: '',
      ipaUs: '/ɪkˈspænd/',
      pos: 'v.',
      coreMeaningZh: '扩张；扩展',
      mnemonic: 'ex-（向外）+ pand（展开）→ 由中心向外撑开，即「扩张」。',
      collocation: { en: 'expand one’s vocabulary', zh: '扩大词汇量' },
      example: {
        en: 'Reading short passages helps expand your active vocabulary.',
        zh: '阅读短文有助于扩展你的可用词汇量。',
      },
      inflections: 'expanded · expanding',
      distractors: ['急剧收缩', '原地停滞'],
      visual: {
        strategy: 'semantic_metaphor',
        archetype: 'radial_bloom',
        palette: 'ultramarine_lime',
        temp: '鲜活蓝',
        archetypeLabel: '向外扩张',
        anim: 'anim-expand',
      },
      extraSenses: [],
    },
    {
      senseId: 'w_interdisciplinary.s1',
      headword: 'interdisciplinary',
      displayHtml: 'inter&shy;disci&shy;plinary',
      wordClass: 'is-xlong',
      ipaUs: '/ˌɪntərˈdɪsəpləneri/',
      pos: 'adj.',
      coreMeaningZh: '跨学科的',
      mnemonic: 'inter-（在……之间）+ discipline（学科）→ 穿梭在多个学科之间。',
      collocation: { en: 'interdisciplinary research', zh: '跨学科研究' },
      example: {
        en: 'Modern climate policy requires interdisciplinary teamwork.',
        zh: '现代气候政策需要跨学科的团队协作。',
      },
      inflections: '形容词，无比较级变形',
      distractors: ['单一领域的', '与学术无关的'],
      visual: {
        strategy: 'semantic_metaphor',
        archetype: 'intersecting_grid',
        palette: 'swiss_vermilion',
        temp: '暖白红',
        archetypeLabel: '交叉网格(长词)',
        anim: 'anim-slam',
      },
      extraSenses: [],
    },
    {
      senseId: 'w_maintain.s1',
      headword: 'maintain',
      displayHtml: 'maintain',
      wordClass: '',
      ipaUs: '/meɪnˈteɪn/',
      pos: 'v.',
      coreMeaningZh: '维持；保持',
      mnemonic: 'main-（手）+ tain（握住）→ 用手一直稳稳握住，即「维持、保持」。',
      collocation: { en: 'maintain focus', zh: '保持专注' },
      example: {
        en: 'Short sessions make it easier to maintain daily focus.',
        zh: '短轮次学习让人更容易保持日常专注。',
      },
      inflections: 'maintained · maintaining · maintains',
      distractors: ['彻底中断', '随意猜测'],
      visual: {
        strategy: 'semantic_metaphor',
        archetype: 'tension_rails',
        palette: 'pine_mint',
        temp: '深森绿',
        archetypeLabel: '稳态张力轨',
        anim: 'anim-rise',
      },
      extraSenses: [
        {
          id: 'w_maintain.s2',
          pos: 'v.',
          meaning: '坚持认为；断言（六级/考研高频核心次义）',
          status: 'Stage 0 · 独立建档',
        },
      ],
    },
    {
      senseId: 'w_fade.s1',
      headword: 'fade',
      displayHtml: 'fade',
      wordClass: 'is-serif',
      ipaUs: '/feɪd/',
      pos: 'v.',
      coreMeaningZh: '逐渐消退；褪色',
      mnemonic: '记忆若不间隔提取就会像暮色与颜料一样慢慢 fade（消退）。',
      collocation: { en: 'fade away', zh: '渐渐消失' },
      example: {
        en: 'Unreviewed impressions fade far faster than we expect.',
        zh: '未经复习的印象消退得远比我们以为的更快。',
      },
      inflections: 'faded · fading',
      distractors: ['瞬间增强', '永久凝固'],
      visual: {
        strategy: 'semantic_metaphor',
        archetype: 'mist_veil',
        palette: 'twilight_pearl',
        temp: '梦幻紫',
        archetypeLabel: '消退雾层',
        anim: 'anim-rise',
      },
      extraSenses: [],
    },
    {
      senseId: 'w_comprehensive.s1',
      headword: 'comprehensive',
      displayHtml: 'compre&shy;hensive',
      wordClass: 'is-xlong',
      ipaUs: '/ˌkɑːmprɪˈhensɪv/',
      pos: 'adj.',
      coreMeaningZh: '全面的；综合的',
      mnemonic: 'com-（全部）+ prehend（抓住）→ 把各方面全抓进视野里，即「全面的」。',
      collocation: { en: 'a comprehensive review', zh: '全面复盘' },
      example: {
        en: 'The guide offers a comprehensive overview of the exam.',
        zh: '这份指南提供了关于考试的全面概览。',
      },
      inflections: '副词：comprehensively',
      distractors: ['片面狭隘的', '难以理解的'],
      visual: {
        strategy: 'typographic_editorial',
        archetype: 'modular_frame',
        palette: 'stone_tangerine',
        temp: '石膏暖',
        archetypeLabel: '纯排版画幅框',
        anim: 'anim-expand',
      },
      extraSenses: [],
    },
    {
      senseId: 'w_ambiguous.s1',
      headword: 'ambiguous',
      displayHtml: 'ambig&shy;uous',
      wordClass: 'is-long',
      ipaUs: '/æmˈbɪɡjuəs/',
      pos: 'adj.',
      coreMeaningZh: '模棱两可的；含糊不清的',
      mnemonic: 'ambi-（两边）+ ag（走）→ 朝两个方向游走不定，即「模棱两可」。',
      collocation: { en: 'an ambiguous answer', zh: '含糊不清的回答' },
      example: {
        en: 'Avoid ambiguous wording when defining a core meaning.',
        zh: '界定核心词义时要避免模棱两可的措辞。',
      },
      inflections: '名词：ambiguity',
      distractors: ['斩钉截铁的', '公开透明的'],
      visual: {
        strategy: 'semantic_metaphor',
        archetype: 'prism_refract',
        palette: 'plum_prism',
        temp: '深梅影',
        archetypeLabel: '棱镜折射玻璃',
        anim: 'anim-pivot',
      },
      extraSenses: [],
    },
  ];

  const WORD_BY_ID = Object.fromEntries(LEXICON.map((w) => [w.senseId, w]));

  /**
   * Original SVG Semantic Art Generators (Zero external assets!)
   */
  function renderArtSvg(archetype, wordText) {
    switch (archetype) {
      case 'ascending_steps':
        return `
          <svg class="art-svg" viewBox="0 0 400 780" preserveAspectRatio="xMidYMid slice">
            <rect class="svg-step" x="235" y="105" width="190" height="84" fill="#d94e28" opacity="0.22" style="animation-delay:140ms"/>
            <rect class="svg-step" x="155" y="189" width="265" height="96" fill="#d94e28" opacity="0.34" style="animation-delay:80ms"/>
            <rect class="svg-step" x="72" y="285" width="350" height="118" fill="#d94e28" opacity="0.12" style="animation-delay:30ms"/>
            <path class="svg-draw-line" d="M 24 620 L 130 510 L 130 430 L 245 315 L 245 235 L 368 112" fill="none" stroke="#d94e28" stroke-width="3.5" stroke-linecap="square"/>
            <circle class="svg-pop" cx="368" cy="112" r="9" fill="#d94e28"/>
          </svg>`;
      case 'monolith_cut':
        return `
          <svg class="art-svg" viewBox="0 0 400 780" preserveAspectRatio="xMidYMid slice">
            <polygon class="svg-step" points="0,120 400,68 400,196 0,248" fill="#e8b931" opacity="0.16"/>
            <rect class="svg-pop" x="278" y="0" width="122" height="780" fill="#121418" opacity="0.72"/>
            <line class="svg-draw-line" x1="278" y1="0" x2="278" y2="780" stroke="#e8b931" stroke-width="3"/>
            <line class="svg-draw-line" x1="0" y1="248" x2="278" y2="212" stroke="#e8b931" stroke-width="2" stroke-dasharray="6 6"/>
          </svg>`;
      case 'ceremonial_seal':
        return `
          <svg class="art-svg" viewBox="0 0 400 780" preserveAspectRatio="xMidYMid slice">
            <path class="svg-draw-line" d="M 26 392 C 130 384, 240 398, 368 380" fill="none" stroke="#d63b33" stroke-width="5" stroke-linecap="round"/>
            <g class="svg-pop" style="animation-delay:160ms">
              <rect x="302" y="138" width="54" height="54" rx="6" fill="#d63b33"/>
              <rect x="308" y="144" width="42" height="42" rx="3" fill="none" stroke="#faf6ee" stroke-width="1.5"/>
              <text x="329" y="173" text-anchor="middle" fill="#faf6ee" font-size="22" font-weight="800">诺</text>
            </g>
            <line x1="26" y1="120" x2="374" y2="120" stroke="rgba(250,246,238,0.12)" stroke-width="1"/>
          </svg>`;
      case 'zenith_apex':
        return `
          <svg class="art-svg" viewBox="0 0 400 780" preserveAspectRatio="xMidYMid slice">
            <defs>
              <radialGradient id="zenithGlow" cx="50%" cy="18%" r="48%">
                <stop offset="0%" stop-color="#f2c14e" stop-opacity="0.42"/>
                <stop offset="100%" stop-color="#0e1f3d" stop-opacity="0"/>
              </radialGradient>
            </defs>
            <rect width="400" height="780" fill="url(#zenithGlow)"/>
            <circle class="svg-pop" cx="200" cy="146" r="14" fill="#f2c14e"/>
            <circle class="svg-pop" cx="200" cy="146" r="64" fill="none" stroke="#f2c14e" stroke-opacity="0.34" stroke-width="1.5"/>
            <circle class="svg-pop" cx="200" cy="146" r="126" fill="none" stroke="#f2c14e" stroke-opacity="0.2" stroke-dasharray="4 6" stroke-width="1.4"/>
            <path class="svg-draw-line" d="M 40 660 L 200 146 L 360 660" fill="none" stroke="#f2c14e" stroke-opacity="0.28" stroke-width="1.6"/>
          </svg>`;
      case 'tension_rails':
        return `
          <svg class="art-svg" viewBox="0 0 400 780" preserveAspectRatio="xMidYMid slice">
            <line class="svg-draw-line" x1="28" y1="168" x2="372" y2="168" stroke="#7ed4ba" stroke-opacity="0.45" stroke-width="1.6"/>
            <line class="svg-draw-line" x1="28" y1="548" x2="372" y2="548" stroke="#7ed4ba" stroke-opacity="0.45" stroke-width="1.6"/>
            <line x1="200" y1="110" x2="200" y2="610" stroke="#7ed4ba" stroke-opacity="0.16" stroke-width="1" stroke-dasharray="3 5"/>
            <rect class="svg-pop" x="150" y="164" width="100" height="8" rx="4" fill="#7ed4ba"/>
            <rect class="svg-pop" x="172" y="544" width="56" height="8" rx="4" fill="#7ed4ba" opacity="0.65"/>
          </svg>`;
      case 'radial_bloom':
        return `
          <svg class="art-svg" viewBox="0 0 400 780" preserveAspectRatio="xMidYMid slice">
            <circle class="svg-pop" cx="200" cy="310" r="78" fill="none" stroke="#dff27b" stroke-opacity="0.5" stroke-width="2" style="animation-delay:0ms"/>
            <circle class="svg-pop" cx="200" cy="310" r="142" fill="none" stroke="#dff27b" stroke-opacity="0.34" stroke-width="1.8" style="animation-delay:60ms"/>
            <circle class="svg-pop" cx="200" cy="310" r="210" fill="none" stroke="#dff27b" stroke-opacity="0.22" stroke-width="1.4" stroke-dasharray="8 8" style="animation-delay:120ms"/>
            <circle class="svg-pop" cx="200" cy="310" r="286" fill="none" stroke="#dff27b" stroke-opacity="0.12" stroke-width="1.2" style="animation-delay:170ms"/>
          </svg>`;
      case 'cantilever_fulcrum':
        return `
          <svg class="art-svg" viewBox="0 0 400 780" preserveAspectRatio="xMidYMid slice">
            <g class="svg-balance-beam">
              <line x1="28" y1="210" x2="372" y2="210" stroke="#1e5c63" stroke-width="4"/>
              <circle cx="52" cy="196" r="14" fill="#b24b2c"/>
              <rect x="332" y="182" width="28" height="28" fill="#1e5c63"/>
            </g>
            <polygon class="svg-pop" points="200,214 178,256 222,256" fill="#1a2426"/>
            <line x1="200" y1="256" x2="200" y2="700" stroke="rgba(26,36,38,0.12)" stroke-width="1.5"/>
          </svg>`;
      case 'mist_veil':
        return `
          <svg class="art-svg" viewBox="0 0 400 780" preserveAspectRatio="xMidYMid slice">
            <defs>
              <linearGradient id="fadeBand" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stop-color="#c5b6e8" stop-opacity="0.3"/>
                <stop offset="100%" stop-color="#232033" stop-opacity="0"/>
              </linearGradient>
            </defs>
            <rect class="svg-step" x="0" y="90" width="400" height="120" fill="url(#fadeBand)"/>
            <rect class="svg-step" x="0" y="230" width="400" height="140" fill="url(#fadeBand)" opacity="0.65" style="animation-delay:90ms"/>
            <text x="18" y="340" fill="#c5b6e8" fill-opacity="0.11" font-size="112" font-weight="900" font-family="Georgia,serif">${wordText}</text>
            <text x="36" y="420" fill="#c5b6e8" fill-opacity="0.06" font-size="112" font-weight="900" font-family="Georgia,serif">${wordText}</text>
          </svg>`;
      case 'intersecting_grid':
        return `
          <svg class="art-svg" viewBox="0 0 400 780" preserveAspectRatio="xMidYMid slice">
            <rect class="svg-step" x="282" y="0" width="54" height="780" fill="#c82829" opacity="0.16"/>
            <rect class="svg-step" x="0" y="148" width="400" height="44" fill="#141414" opacity="0.08" style="animation-delay:70ms"/>
            <rect class="svg-pop" x="282" y="148" width="54" height="44" fill="#c82829"/>
            <line x1="282" y1="0" x2="282" y2="780" stroke="#141414" stroke-opacity="0.2" stroke-width="1"/>
            <line x1="0" y1="192" x2="400" y2="192" stroke="#141414" stroke-opacity="0.2" stroke-width="1"/>
          </svg>`;
      case 'editorial_pivot':
        return `
          <svg class="art-svg" viewBox="0 0 400 780" preserveAspectRatio="xMidYMid slice">
            <g class="svg-pop">
              <line x1="305" y1="88" x2="245" y2="238" stroke="#1f45c7" stroke-width="9" stroke-linecap="square"/>
              <line x1="342" y1="88" x2="282" y2="238" stroke="#111111" stroke-width="9" stroke-linecap="square"/>
            </g>
            <line x1="20" y1="540" x2="380" y2="540" stroke="rgba(17,17,17,0.14)" stroke-width="1.2"/>
          </svg>`;
      case 'modular_frame':
        return `
          <svg class="art-svg" viewBox="0 0 400 780" preserveAspectRatio="xMidYMid slice">
            <g class="svg-pop" fill="none" stroke="#d94e1f" stroke-width="4">
              <path d="M 24 128 L 24 88 L 68 88"/>
              <path d="M 332 88 L 376 88 L 376 128"/>
              <path d="M 24 548 L 24 588 L 68 588"/>
              <path d="M 332 588 L 376 588 L 376 548"/>
            </g>
            <rect x="24" y="88" width="352" height="500" fill="none" stroke="rgba(21,34,30,0.08)" stroke-width="1"/>
          </svg>`;
      case 'prism_refract':
        return `
          <svg class="art-svg" viewBox="0 0 400 780" preserveAspectRatio="xMidYMid slice">
            <defs>
              <linearGradient id="prismBar" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#e5a3c6" stop-opacity="0.26"/>
                <stop offset="50%" stop-color="#7c8ce8" stop-opacity="0.12"/>
                <stop offset="100%" stop-color="#1d152a" stop-opacity="0"/>
              </linearGradient>
            </defs>
            <rect class="svg-step" x="28" y="60" width="44" height="560" fill="url(#prismBar)"/>
            <rect class="svg-step" x="88" y="100" width="44" height="540" fill="url(#prismBar)" opacity="0.7" style="animation-delay:60ms"/>
            <rect class="svg-step" x="268" y="40" width="44" height="580" fill="url(#prismBar)" opacity="0.85" style="animation-delay:110ms"/>
            <rect class="svg-step" x="328" y="80" width="44" height="540" fill="url(#prismBar)" opacity="0.55" style="animation-delay:150ms"/>
          </svg>`;
      default:
        return '';
    }
  }

  function createSessionQueue() {
    return [
      { senseId: 'w_progress.s1', mode: 'exposure', stage: 0, label: '新词初识 · 完整语义海报' },
      {
        senseId: 'w_obstacle.s1',
        mode: 'free_recall',
        stage: 1,
        isLeech: true,
        label: '主动回忆 · 重点攻克词',
      },
      {
        senseId: 'w_nevertheless.s1',
        mode: 'exposure',
        stage: 0,
        label: '新词初识 · 纯排版降级范式',
      },
      {
        senseId: 'w_maintain.s1',
        mode: 'free_recall',
        stage: 2,
        label: '主动回忆 · Stage 2 语境拓展',
      },
      {
        senseId: 'w_progress.s1',
        mode: 'free_recall',
        stage: 1,
        isSameSessionRetest: true,
        label: '延迟复测 · 检验刚才初识新词',
      },
      {
        senseId: 'w_interdisciplinary.s1',
        mode: 'exposure',
        stage: 0,
        label: '新词初识 · 17 字母长词海报',
      },
      {
        senseId: 'w_achieve.s1',
        mode: 'objective_check',
        stage: 2,
        label: '客观轻校验 · 晋升 Stage 3',
      },
      {
        senseId: 'w_nevertheless.s1',
        mode: 'free_recall',
        stage: 1,
        isSameSessionRetest: true,
        label: '延迟复测 · 无语义提示回忆',
      },
    ];
  }

  const state = {
    view: 'home',
    mode: 'session', // 'session' | 'sequence'
    duration: 5,
    queue: createSessionQueue(),
    stepIndex: 0,
    seqIndex: 0,
    seqStage: 'exposure', // 'exposure' | 'recall' | 'revealed'
    revealed: false,
    objectiveAnswered: false,
    stepAttemptId: 1,
    lastSubmittedAttemptId: 0,
    settleTimer: null,
    stats: {
      good: 0,
      hard: 0,
      again: 0,
      objPass: 0,
      objTotal: 0,
      logs: [],
    },
    retestCounts: {},
  };

  const els = {
    screens: {
      home: document.getElementById('screen-home'),
      poster: document.getElementById('screen-poster'),
      complete: document.getElementById('screen-complete'),
    },
    themeBtns: document.querySelectorAll('[data-theme-set]'),
    motionBtns: document.querySelectorAll('[data-motion-set]'),
    navPills: document.querySelectorAll('[data-nav]'),

    durChips: document.querySelectorAll('.dur-chip'),
    startBtnText: document.getElementById('startBtnText'),
    homeBrief: document.getElementById('homeBrief'),
    startLearningBtn: document.getElementById('startLearningBtn'),
    openSequenceBtn: document.getElementById('openSequenceBtn'),

    posterArtLayer: document.getElementById('posterArtLayer'),
    posterExitBtn: document.getElementById('posterExitBtn'),
    posterProgressFill: document.getElementById('posterProgressFill'),
    posterProgressText: document.getElementById('posterProgressText'),
    openFullEntryBtn: document.getElementById('openFullEntryBtn'),

    sequenceBar: document.getElementById('sequenceBar'),
    seqPills: document.querySelectorAll('[data-seq-stage]'),
    seqRhythmTag: document.getElementById('seqRhythmTag'),

    stageIndicator: document.getElementById('stageIndicator'),
    leechPill: document.getElementById('leechPill'),
    heroWord: document.getElementById('heroWord'),
    heroPos: document.getElementById('heroPos'),
    heroIpa: document.getElementById('heroIpa'),
    speakWordBtn: document.getElementById('speakWordBtn'),
    speechFallback: document.getElementById('speechFallback'),

    boxExposure: document.getElementById('box-exposure'),
    expCoreMeaning: document.getElementById('expCoreMeaning'),
    toggleMnemonicBtn: document.getElementById('toggleMnemonicBtn'),
    mnemonicPlus: document.getElementById('mnemonicPlus'),
    expMnemonicBody: document.getElementById('expMnemonicBody'),

    boxRecallHidden: document.getElementById('box-recall-hidden'),
    recallPromptMain: document.getElementById('recallPromptMain'),
    recallPromptSub: document.getElementById('recallPromptSub'),

    boxRevealed: document.getElementById('box-revealed'),
    revCoreMeaning: document.getElementById('revCoreMeaning'),
    revDepthTag: document.getElementById('revDepthTag'),
    revProgressiveBody: document.getElementById('revProgressiveBody'),

    boxObjective: document.getElementById('box-objective'),
    objTitle: document.getElementById('objTitle'),
    objChoices: document.getElementById('objChoices'),
    objFeedback: document.getElementById('objFeedback'),

    dockExposure: document.getElementById('dock-exposure'),
    dockReveal: document.getElementById('dock-reveal'),
    dockRate: document.getElementById('dock-rate'),
    dockObjective: document.getElementById('dock-objective'),
    dockSequence: document.getElementById('dock-sequence'),

    btnConfirmExposure: document.getElementById('btnConfirmExposure'),
    btnRevealAnswer: document.getElementById('btnRevealAnswer'),
    rateTiles: document.querySelectorAll('.rate-tile'),
    goodIntervalHint: document.getElementById('goodIntervalHint'),
    btnNextObjective: document.getElementById('btnNextObjective'),
    btnSeqPrev: document.getElementById('btnSeqPrev'),
    btnSeqNext: document.getElementById('btnSeqNext'),

    entrySheet: document.getElementById('entrySheet'),
    sheetWord: document.getElementById('sheetWord'),
    sheetIpa: document.getElementById('sheetIpa'),
    sheetBody: document.getElementById('sheetBody'),
    closeSheetBtn: document.getElementById('closeSheetBtn'),

    completeHomeBtn: document.getElementById('completeHomeBtn'),
    stGood: document.getElementById('stGood'),
    stHard: document.getElementById('stHard'),
    stAgain: document.getElementById('stAgain'),
    stObjective: document.getElementById('stObjective'),
    completeLog: document.getElementById('completeLog'),
    completeToSeqBtn: document.getElementById('completeToSeqBtn'),
    completeRestartBtn: document.getElementById('completeRestartBtn'),
  };

  function showScreen(name) {
    state.view = name;
    els.screens.home.classList.toggle('is-hidden', name !== 'home');
    els.screens.poster.classList.toggle('is-hidden', name !== 'poster');
    els.screens.complete.classList.toggle('is-hidden', name !== 'complete');

    els.navPills.forEach((p) => {
      const target = p.dataset.nav;
      const active =
        (name === 'home' && target === 'home') ||
        (name === 'complete' && target === 'complete') ||
        (name === 'poster' && target === state.mode);
      p.classList.toggle('is-active', active);
    });
  }

  function speakCurrentWord(wordObj) {
    els.speechFallback.textContent = '';
    if (
      typeof window.speechSynthesis === 'undefined' ||
      typeof SpeechSynthesisUtterance === 'undefined'
    ) {
      els.speechFallback.textContent = '当前环境暂不支持离线语音，请参考音标朗读';
      return;
    }
    try {
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(wordObj.headword);
      u.lang = 'en-US';
      u.rate = 0.92;
      u.onerror = () => {
        els.speechFallback.textContent = '离线语音暂不可用，已平滑降级为音标提示';
      };
      speechSynthesis.speak(u);
    } catch {
      els.speechFallback.textContent = '离线语音暂不可用，已平滑降级为音标提示';
    }
  }

  function currentWordObject() {
    if (state.mode === 'sequence') {
      return LEXICON[state.seqIndex];
    }
    const step = state.queue[state.stepIndex];
    return step ? WORD_BY_ID[step.senseId] : LEXICON[0];
  }

  function triggerHeroEntrance(animClass) {
    els.heroWord.classList.remove(
      'anim-rise',
      'anim-slam',
      'anim-expand',
      'anim-vault',
      'anim-pivot',
    );
    // Force reflow cleanly so rapid clicks can always interrupt & restart motion
    void els.heroWord.offsetWidth;
    els.heroWord.classList.add(animClass);

    clearTimeout(state.settleTimer);
    els.screens.poster.classList.remove('is-settled');
    state.settleTimer = setTimeout(() => {
      els.screens.poster.classList.add('is-settled');
    }, 1150);
  }

  function hideAllBoxesAndDocks() {
    els.boxExposure.classList.add('is-hidden');
    els.boxRecallHidden.classList.add('is-hidden');
    els.boxRevealed.classList.add('is-hidden');
    els.boxObjective.classList.add('is-hidden');
    els.dockExposure.classList.add('is-hidden');
    els.dockReveal.classList.add('is-hidden');
    els.dockRate.classList.add('is-hidden');
    els.dockObjective.classList.add('is-hidden');
    els.dockSequence.classList.add('is-hidden');
  }

  function populateRevealedPanel(word, depthStage, isLeech) {
    els.revCoreMeaning.textContent = word.coreMeaningZh;
    els.revDepthTag.textContent = isLeech
      ? '重点攻克'
      : depthStage >= 2
        ? 'Stage 2 · 语境拓展'
        : 'Stage 1 · 核心巩固';

    const blocks = [];
    if (isLeech) {
      blocks.push(`<div class="prog-row"><strong>助记锚点</strong><p>${word.mnemonic}</p></div>`);
    }
    blocks.push(
      `<div class="prog-row"><strong>高频搭配</strong><p>${word.collocation.en}</p><p class="sub-zh">${word.collocation.zh}</p></div>`,
    );
    if (depthStage >= 2 || state.mode === 'sequence') {
      blocks.push(
        `<div class="prog-row"><strong>语境例句</strong><p>${word.example.en}</p><p class="sub-zh">${word.example.zh}</p></div>`,
      );
      blocks.push(
        `<div class="prog-row"><strong>词形变化</strong><p class="sub-zh">${word.inflections}</p></div>`,
      );
    }
    els.revProgressiveBody.innerHTML = blocks.join('');
  }

  function renderPosterCanvas(word, stage, meta) {
    els.screens.poster.dataset.stage = stage;
    els.screens.poster.dataset.archetype = word.visual.archetype;
    els.screens.poster.dataset.palette = word.visual.palette;

    // Anti-leakage guarantee: DO NOT inject semantic SVG markup when stage is recall or objective!
    if (stage === 'recall' || stage === 'objective') {
      els.posterArtLayer.innerHTML = '';
    } else {
      els.posterArtLayer.innerHTML = renderArtSvg(word.visual.archetype, word.headword);
    }

    els.heroWord.className = `hero-word ${word.wordClass}`;
    els.heroWord.innerHTML = word.displayHtml;
    els.heroPos.textContent = word.pos;
    els.heroIpa.textContent = word.ipaUs;
    els.speechFallback.textContent = '';
    els.stageIndicator.textContent = meta.indicator;
    els.leechPill.classList.toggle('is-hidden', !meta.isLeech);

    triggerHeroEntrance(
      stage === 'recall' || stage === 'objective' ? 'anim-rise' : word.visual.anim,
    );
  }

  function renderSessionStep() {
    state.mode = 'session';
    showScreen('poster');
    els.sequenceBar.classList.add('is-hidden');

    const step = state.queue[state.stepIndex];
    if (!step) {
      renderComplete();
      return;
    }

    state.stepAttemptId += 1;
    state.revealed = false;
    state.objectiveAnswered = false;

    const word = WORD_BY_ID[step.senseId];
    const pct = Math.round(((state.stepIndex + 1) / state.queue.length) * 100);
    els.posterProgressFill.style.width = `${pct}%`;
    els.posterProgressText.textContent = `${state.stepIndex + 1} / ${state.queue.length}`;

    hideAllBoxesAndDocks();

    if (step.mode === 'exposure') {
      renderPosterCanvas(word, 'exposure', { indicator: step.label, isLeech: false });
      els.boxExposure.classList.remove('is-hidden');
      els.dockExposure.classList.remove('is-hidden');
      els.expCoreMeaning.textContent = word.coreMeaningZh;
      els.expMnemonicBody.textContent = word.mnemonic;
      els.expMnemonicBody.classList.add('is-hidden');
      els.toggleMnemonicBtn.setAttribute('aria-expanded', 'false');
      els.mnemonicPlus.textContent = '＋';
      return;
    }

    if (step.mode === 'free_recall') {
      renderPosterCanvas(word, 'recall', { indicator: step.label, isLeech: Boolean(step.isLeech) });
      els.boxRecallHidden.classList.remove('is-hidden');
      els.dockReveal.classList.remove('is-hidden');
      els.recallPromptMain.textContent = step.isSameSessionRetest
        ? '已剥离海报视觉线索 · 检验刚才初识的核心义'
        : '已移除所有语义色彩与图形提示';
      els.recallPromptSub.textContent =
        '先在脑中回想准确含义，想不起来或看过才认出都选「没想起来」';
      return;
    }

    if (step.mode === 'objective_check') {
      renderPosterCanvas(word, 'objective', { indicator: step.label, isLeech: false });
      els.boxObjective.classList.remove('is-hidden');
      els.dockObjective.classList.remove('is-hidden');
      els.btnNextObjective.classList.add('is-hidden');
      els.objFeedback.classList.add('is-hidden');
      els.objChoices.innerHTML = '';

      const opts = [word.coreMeaningZh, word.distractors[0], word.distractors[1]];
      opts.forEach((txt, i) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'obj-choice';
        b.textContent = `${['A', 'B', 'C'][i]}. ${txt}`;
        b.addEventListener('click', () => handleObjectivePick(b, txt === word.coreMeaningZh, word));
        els.objChoices.appendChild(b);
      });
    }
  }

  function revealSessionAnswer() {
    if (state.mode !== 'session' || state.revealed) return;
    const step = state.queue[state.stepIndex];
    if (!step || step.mode !== 'free_recall') return;
    state.revealed = true;

    const word = WORD_BY_ID[step.senseId];
    els.screens.poster.dataset.stage = 'revealed';
    // Moderately restore the word's semantic visual layer on reveal!
    els.posterArtLayer.innerHTML = renderArtSvg(word.visual.archetype, word.headword);

    els.boxRecallHidden.classList.add('is-hidden');
    els.dockReveal.classList.add('is-hidden');
    els.boxRevealed.classList.remove('is-hidden');
    els.dockRate.classList.remove('is-hidden');

    els.goodIntervalHint.textContent = step.isSameSessionRetest
      ? '首次跨日上限 1 天'
      : step.stage >= 2
        ? '约 7 天后复测'
        : '约 4 天后复测';

    populateRevealedPanel(word, step.stage, Boolean(step.isLeech));
  }

  function submitRating(rate) {
    // Idempotency guard: prevent double-logging if tapped rapidly during animation
    if (state.lastSubmittedAttemptId === state.stepAttemptId) return;
    state.lastSubmittedAttemptId = state.stepAttemptId;

    const step = state.queue[state.stepIndex];
    const word = WORD_BY_ID[step.senseId];

    if (rate === 'forgot') {
      state.stats.again += 1;
      const count = (state.retestCounts[step.senseId] || 0) + 1;
      state.retestCounts[step.senseId] = count;
      if (count < 2) {
        const insertAt = Math.min(state.stepIndex + 2, state.queue.length);
        state.queue.splice(insertAt, 0, {
          senseId: step.senseId,
          mode: 'free_recall',
          stage: 1,
          isLeech: true,
          label: '同轮温柔补测 · 重点攻克',
        });
        state.stats.logs.push({ word: word.headword, detail: 'Again(未想起) → 排入同轮补测' });
      } else {
        state.stats.logs.push({ word: word.headword, detail: '触达安全阀 → 明日换角度再见' });
      }
    } else if (rate === 'fuzzy') {
      state.stats.hard += 1;
      state.stats.logs.push({ word: word.headword, detail: 'Hard(费力想起) → 短期再验，暂不升阶' });
    } else {
      state.stats.good += 1;
      state.stats.logs.push({
        word: word.headword,
        detail: step.isSameSessionRetest
          ? 'Good(初识复测通过) → 明日回访(上限1天)'
          : 'Good(顺畅想起) → FSRS-6 拉长间隔',
      });
    }

    state.stepIndex += 1;
    renderSessionStep();
  }

  function handleObjectivePick(btn, isOk, word) {
    if (state.objectiveAnswered) return;
    state.objectiveAnswered = true;
    state.stats.objTotal += 1;

    els.objChoices.querySelectorAll('.obj-choice').forEach((b) => {
      b.disabled = true;
      if (b.textContent.includes(word.coreMeaningZh)) b.classList.add('is-ok');
    });

    if (isOk) {
      state.stats.objPass += 1;
      els.objFeedback.textContent = `校验通过！「${word.headword}」已进入稳固阶段，结果独立计入客观统计。`;
      state.stats.logs.push({ word: word.headword, detail: '客观校验通过 → 晋升 Stage 3' });
    } else {
      btn.classList.add('is-bad');
      els.objFeedback.textContent = `正确答案是「${word.coreMeaningZh}」。系统按 Again 安排重学并降低默认信息负荷。`;
      state.stats.logs.push({ word: word.headword, detail: '客观校验未过 → 降阶重学' });
    }

    els.objFeedback.classList.remove('is-hidden');
    els.btnNextObjective.classList.remove('is-hidden');
  }

  function renderSequenceStep() {
    state.mode = 'sequence';
    showScreen('poster');
    els.sequenceBar.classList.remove('is-hidden');

    const word = LEXICON[state.seqIndex];
    const pct = Math.round(((state.seqIndex + 1) / LEXICON.length) * 100);
    els.posterProgressFill.style.width = `${pct}%`;
    els.posterProgressText.textContent = `${state.seqIndex + 1} / ${LEXICON.length}`;

    els.seqRhythmTag.textContent = `${word.visual.temp} · ${word.visual.archetypeLabel}`;
    els.seqPills.forEach((p) =>
      p.classList.toggle('is-active', p.dataset.seqStage === state.seqStage),
    );

    hideAllBoxesAndDocks();
    els.dockSequence.classList.remove('is-hidden');

    const indicatorMap = {
      exposure:
        word.visual.strategy === 'typographic_editorial'
          ? '纯排版编辑降级 · 无强行联想'
          : `语义海报 · ${word.visual.archetypeLabel}`,
      recall: '主动回忆态 · 语义提示已完全清除',
      revealed: '答案揭晓态 · 语义视觉适度恢复',
    };

    renderPosterCanvas(word, state.seqStage, {
      indicator: indicatorMap[state.seqStage],
      isLeech: word.senseId === 'w_obstacle.s1',
    });

    if (state.seqStage === 'exposure') {
      els.boxExposure.classList.remove('is-hidden');
      els.expCoreMeaning.textContent = word.coreMeaningZh;
      els.expMnemonicBody.textContent = word.mnemonic;
      els.expMnemonicBody.classList.add('is-hidden');
      els.toggleMnemonicBtn.setAttribute('aria-expanded', 'false');
      els.mnemonicPlus.textContent = '＋';
    } else if (state.seqStage === 'recall') {
      els.boxRecallHidden.classList.remove('is-hidden');
      els.recallPromptMain.textContent = '已移除所有语义色彩、构图与形状提示';
      els.recallPromptSub.textContent = '点上方「答案揭晓」可直观对比无提示态与语义恢复态';
    } else {
      els.boxRevealed.classList.remove('is-hidden');
      populateRevealedPanel(word, 2, word.senseId === 'w_obstacle.s1');
    }
  }

  function renderComplete() {
    showScreen('complete');
    els.stGood.textContent = String(state.stats.good);
    els.stHard.textContent = String(state.stats.hard);
    els.stAgain.textContent = String(state.stats.again);
    els.stObjective.textContent =
      state.stats.objTotal > 0
        ? `通过 ${state.stats.objPass} / ${state.stats.objTotal} 题`
        : '本轮未触发客观题（可在完整流体验）';

    els.completeLog.innerHTML = '';
    const list =
      state.stats.logs.length > 0
        ? state.stats.logs
        : [
            { word: 'progress', detail: 'Good(初识复测通过) → 明日回访(上限1天)' },
            { word: 'maintain', detail: 'Good(顺畅想起) → FSRS-6 拉长间隔' },
            { word: 'achieve', detail: '客观校验通过 → 晋升 Stage 3' },
          ];
    list.forEach((item) => {
      const li = document.createElement('li');
      li.innerHTML = `<strong>${item.word}</strong><span>${item.detail}</span>`;
      els.completeLog.appendChild(li);
    });
  }

  function openFullEntrySheet() {
    const word = currentWordObject();
    els.sheetWord.textContent = word.headword;
    els.sheetIpa.textContent = `${word.pos} ${word.ipaUs}`;
    const extraHtml =
      word.extraSenses.length > 0
        ? word.extraSenses
            .map(
              (s) =>
                `<div class="sense-box"><div class="sense-box-top"><strong>次义 ${s.pos} ${s.meaning}</strong><span class="sense-tag">${s.status}</span></div><p style="margin:0;opacity:0.75">独立 senseId (${s.id}) 单独追踪掌握度，查看不影响主核心义进度。</p></div>`,
            )
            .join('')
        : '<p style="margin:0;opacity:0.72">该词当前聚焦单一主核心义。</p>';

    els.sheetBody.innerHTML = `
      <div class="sense-box">
        <div class="sense-box-top"><strong>主核心义：${word.coreMeaningZh}</strong><span class="sense-tag">${word.senseId}</span></div>
        <p style="margin:4px 0">搭配：${word.collocation.en}（${word.collocation.zh}）</p>
        <p style="margin:4px 0">例句：${word.example.en}</p>
        <p style="margin:2px 0;opacity:0.78">${word.example.zh}</p>
        <p style="margin:4px 0 0;opacity:0.74">词形：${word.inflections}</p>
      </div>
      ${extraHtml}
    `;
    els.entrySheet.classList.remove('is-hidden');
  }

  function startFullSession() {
    state.queue = createSessionQueue();
    state.stepIndex = 0;
    state.stats = { good: 0, hard: 0, again: 0, objPass: 0, objTotal: 0, logs: [] };
    state.retestCounts = {};
    state.lastSubmittedAttemptId = 0;
    renderSessionStep();
  }

  // Theme & Motion Toolbar Bindings
  els.themeBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      document.body.dataset.theme = btn.dataset.themeSet;
      els.themeBtns.forEach((b) => {
        const on = b === btn;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-checked', String(on));
      });
    });
  });

  els.motionBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      document.body.dataset.motion = btn.dataset.motionSet;
      document.body.dataset.motionOverride = 'true';
      els.motionBtns.forEach((b) => {
        const on = b === btn;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-checked', String(on));
      });
    });
  });

  els.navPills.forEach((pill) => {
    pill.addEventListener('click', () => {
      const target = pill.dataset.nav;
      if (target === 'home') showScreen('home');
      else if (target === 'session') startFullSession();
      else if (target === 'sequence') {
        state.seqIndex = 0;
        state.seqStage = 'exposure';
        renderSequenceStep();
      } else if (target === 'complete') renderComplete();
    });
  });

  // Home bindings
  els.durChips.forEach((chip) => {
    chip.addEventListener('click', () => {
      state.duration = Number(chip.dataset.dur);
      els.durChips.forEach((c) => {
        const on = c === chip;
        c.classList.toggle('is-active', on);
        c.setAttribute('aria-checked', String(on));
      });
      els.startBtnText.textContent = `开始 ${state.duration} 分钟学习`;
      els.homeBrief.textContent =
        state.duration === 2
          ? '极速唤醒：高价值到期词优先 + 1 个防饥饿保底席位'
          : state.duration === 15
            ? '深度推进：每 12 步微喘息 + 防饥饿 2 席位 + 客观轻校验'
            : '本轮已按防疲劳节拍编排：初识、无提示回忆、难词强化与客观校验';
    });
  });

  els.startLearningBtn.addEventListener('click', startFullSession);
  els.openSequenceBtn.addEventListener('click', () => {
    state.seqIndex = 0;
    state.seqStage = 'exposure';
    renderSequenceStep();
  });

  // Poster stage bindings
  els.posterExitBtn.addEventListener('click', () => showScreen('home'));
  els.openFullEntryBtn.addEventListener('click', openFullEntrySheet);
  els.closeSheetBtn.addEventListener('click', () => els.entrySheet.classList.add('is-hidden'));
  els.entrySheet.addEventListener('click', (e) => {
    if (e.target === els.entrySheet) els.entrySheet.classList.add('is-hidden');
  });

  els.speakWordBtn.addEventListener('click', () => speakCurrentWord(currentWordObject()));
  els.toggleMnemonicBtn.addEventListener('click', () => {
    const hidden = els.expMnemonicBody.classList.toggle('is-hidden');
    els.toggleMnemonicBtn.setAttribute('aria-expanded', String(!hidden));
    els.mnemonicPlus.textContent = hidden ? '＋' : '－';
  });

  els.btnConfirmExposure.addEventListener('click', () => {
    if (state.lastSubmittedAttemptId === state.stepAttemptId) return;
    state.lastSubmittedAttemptId = state.stepAttemptId;
    state.stepIndex += 1;
    renderSessionStep();
  });

  els.btnRevealAnswer.addEventListener('click', revealSessionAnswer);
  els.rateTiles.forEach((tile) => {
    tile.addEventListener('click', () => submitRating(tile.dataset.rate));
  });
  els.btnNextObjective.addEventListener('click', () => {
    state.stepIndex += 1;
    renderSessionStep();
  });

  // Sequence 12-word navigation
  els.seqPills.forEach((pill) => {
    pill.addEventListener('click', () => {
      state.seqStage = pill.dataset.seqStage;
      renderSequenceStep();
    });
  });

  els.btnSeqPrev.addEventListener('click', () => {
    state.seqIndex = (state.seqIndex - 1 + LEXICON.length) % LEXICON.length;
    renderSequenceStep();
  });

  els.btnSeqNext.addEventListener('click', () => {
    state.seqIndex = (state.seqIndex + 1) % LEXICON.length;
    renderSequenceStep();
  });

  // Complete bindings
  els.completeHomeBtn.addEventListener('click', () => showScreen('home'));
  els.completeRestartBtn.addEventListener('click', startFullSession);
  els.completeToSeqBtn.addEventListener('click', () => {
    state.seqIndex = 0;
    state.seqStage = 'exposure';
    renderSequenceStep();
  });

  // Keyboard shortcuts for desktop testing
  document.addEventListener('keydown', (e) => {
    if (state.view !== 'poster') return;
    if (e.code === 'KeyP') {
      speakCurrentWord(currentWordObject());
    } else if (state.mode === 'sequence') {
      if (e.code === 'ArrowRight') els.btnSeqNext.click();
      if (e.code === 'ArrowLeft') els.btnSeqPrev.click();
    } else if (state.mode === 'session') {
      const step = state.queue[state.stepIndex];
      if (!step) return;
      if (e.code === 'Space' && step.mode === 'free_recall' && !state.revealed) {
        e.preventDefault();
        revealSessionAnswer();
      } else if (step.mode === 'free_recall' && state.revealed) {
        if (e.key === '1') submitRating('forgot');
        if (e.key === '2') submitRating('fuzzy');
        if (e.key === '3') submitRating('recalled');
      }
    }
  });

  showScreen('home');
})();
