/* global window, document, navigator, speechSynthesis, SpeechSynthesisUtterance, setTimeout */
(function () {
  'use strict';

  const WORDS = {
    'w_pledge.s1': {
      senseId: 'w_pledge.s1',
      headword: 'pledge',
      ipaUs: '/pledʒ/',
      pos: 'v.',
      coreMeaningZh: '郑重承诺',
      mnemonic: '把 promise 升级到公开宣誓级别，就是 pledge（郑重承诺）。',
      primaryCollocation: { en: 'make a pledge', zh: '立下郑重承诺' },
      basicExample: {
        en: 'She made a pledge to finish the course.',
        zh: '她郑重承诺要学完这门课。',
      },
      extraCollocations: [
        { en: 'pledge support', zh: '承诺给予支持' },
        { en: 'fulfill a pledge', zh: '履行承诺' },
      ],
      examStyleExample: {
        en: 'Several universities pledged to cut campus energy waste by 20 percent.',
        zh: '多所高校郑重承诺将校园能耗浪费降低百分之二十。',
      },
      inflections: 'pledged · pledging',
      confusableNote: 'pledge 比 promise 更正式、带公开承诺意味。',
      distractors: ['临时取消', '反复抱怨'],
    },
    'w_achieve.s1': {
      senseId: 'w_achieve.s1',
      headword: 'achieve',
      ipaUs: '/əˈtʃiːv/',
      pos: 'v.',
      coreMeaningZh: '实现（目标）',
      mnemonic: 'a- + chief（首要目标）→ 抵达首要目标，即「实现、达成」。',
      primaryCollocation: { en: 'achieve a goal', zh: '实现目标' },
      basicExample: {
        en: 'Small daily steps help you achieve your goal.',
        zh: '每天一小步会帮你实现目标。',
      },
      extraCollocations: [
        { en: 'achieve a balance', zh: '取得平衡' },
        { en: 'achieve success', zh: '获得成功' },
      ],
      examStyleExample: {
        en: 'Consistent review allows learners to achieve steady gains before exams.',
        zh: '持续复习能让学习者在考前取得稳步收获。',
      },
      inflections: 'achieved · achieving · achieves',
      confusableNote: 'achieve 后常接 goal / success / balance，强调付出努力后达成。',
      distractors: ['放弃计划', '推迟决定'],
    },
    'w_maintain.s1': {
      senseId: 'w_maintain.s1',
      headword: 'maintain',
      ipaUs: '/meɪnˈteɪn/',
      pos: 'v.',
      coreMeaningZh: '维持；保持',
      mnemonic: 'main-（手）+ tain（握住）→ 用手稳稳握住，即「维持、保持」。',
      primaryCollocation: { en: 'maintain focus', zh: '保持专注' },
      basicExample: {
        en: 'Short sessions make it easier to maintain focus.',
        zh: '短时分段学习更容易保持专注。',
      },
      extraCollocations: [
        { en: 'maintain a habit', zh: '维持习惯' },
        { en: 'maintain contact', zh: '保持联系' },
      ],
      examStyleExample: {
        en: 'Regular sleep helps students maintain stable memory during exam week.',
        zh: '规律睡眠有助于学生在考试周保持稳定的记忆状态。',
      },
      inflections: 'maintained · maintaining · maintains',
      confusableNote: 'Stage 3 后将解锁次义：坚持认为（maintain that...）。',
      distractors: ['彻底中断', '随意猜测'],
    },
    'w_obstacle.s1': {
      senseId: 'w_obstacle.s1',
      headword: 'obstacle',
      ipaUs: '/ˈɑːbstəkl/',
      pos: 'n.',
      coreMeaningZh: '障碍；阻碍',
      mnemonic: 'ob-（挡在前面）+ sta-（站着）→ 站在你前面的东西就是「障碍」。',
      primaryCollocation: { en: 'overcome an obstacle', zh: '克服障碍' },
      basicExample: {
        en: 'Lack of time is a major obstacle for him.',
        zh: '时间不够是他面临的一大障碍。',
      },
      extraCollocations: [
        { en: 'remove an obstacle', zh: '扫除障碍' },
        { en: 'pose an obstacle to', zh: '对……构成阻碍' },
      ],
      examStyleExample: {
        en: 'High living costs remain a serious obstacle for young graduates.',
        zh: '高昂的生活成本仍是年轻毕业生面临的严峻障碍。',
      },
      inflections: '复数：obstacles',
      confusableNote: 'obstacle 强调挡住前进道路的具体或抽象阻碍，常与 overcome 搭配。',
      distractors: ['捷径', '奖励'],
    },
    'w_progress.s1': {
      senseId: 'w_progress.s1',
      headword: 'progress',
      ipaUs: '/ˈprɑːɡres/',
      pos: 'n.',
      coreMeaningZh: '进展；进步',
      mnemonic: 'pro-（向前）+ gress（迈步）→ 不断向前迈步，就是「进展、进步」。',
      primaryCollocation: { en: 'make progress', zh: '取得进步' },
      basicExample: {
        en: 'You are making steady progress every week.',
        zh: '你每周都在取得稳步进步。',
      },
      extraCollocations: [
        { en: 'in progress', zh: '正在进行中' },
        { en: 'track progress', zh: '记录进展' },
      ],
      examStyleExample: {
        en: 'Real progress in vocabulary shows up when you recall a word days later.',
        zh: '词汇学习的真正进步，体现在几天后你依然能想起来。',
      },
      inflections: 'progressed · progressing',
      confusableNote: '作名词重音在前 /ˈprɑːɡres/，作动词重音常在后 /prəˈɡres/。',
      distractors: ['原地倒退', '偶然失误'],
    },
  };

  const PASSAGE = [
    {
      en: 'Before exam month, Lin made a quiet {pledge} to study for five minutes each night.',
      zh: '考前一个月，林默默立下郑重承诺：每晚只专心学五分钟。',
      word: { surface: 'pledge', senseId: 'w_pledge.s1' },
    },
    {
      en: 'Fatigue was her biggest {obstacle}, yet short rounds helped her {maintain} focus.',
      zh: '疲惫是她最大的障碍，但短轮次让她更容易保持专注。',
      word: { surface: 'obstacle', senseId: 'w_obstacle.s1' },
      word2: { surface: 'maintain', senseId: 'w_maintain.s1' },
    },
    {
      en: 'Weeks later, she could see real {progress} and felt ready to {achieve} her CET-4 goal.',
      zh: '几周之后，她看到了真实的进步，也更有底气去实现自己的四级目标。',
      word: { surface: 'progress', senseId: 'w_progress.s1' },
      word2: { surface: 'achieve', senseId: 'w_achieve.s1' },
    },
  ];

  const DURATION_CONFIG = {
    2: {
      summary: '约 6–8 步 · 极速巩固',
      reviewPct: 75,
      reviewText: '3 个到期巩固',
      newText: '1 个新词初识',
      btnSub: '2 分钟极速 · 优先保住快忘的词',
    },
    5: {
      summary: '约 12–16 步 · 复习优先',
      reviewPct: 65,
      reviewText: '3 个到期巩固（含 1 难词）',
      newText: '1 个新词初识 + 1 稳固校验',
      btnSub: '5 分钟轻学 · 5 个样本词完整闭环',
    },
    15: {
      summary: '约 30–38 步 · 含节拍喘息',
      reviewPct: 55,
      reviewText: '4 个到期巩固与稳固校验',
      newText: '1 个新词初识（正式版上限 10 词）',
      btnSub: '15 分钟专注 · 每 12 步微喘息',
    },
  };

  function createInitialProgress() {
    return {
      'w_pledge.s1': { stage: 0, state: 'new', isLeech: false, label: '待初识 · Stage 0' },
      'w_achieve.s1': { stage: 1, state: 'review', isLeech: false, label: '巩固中 · Stage 1' },
      'w_maintain.s1': { stage: 2, state: 'review', isLeech: false, label: '语境拓展 · Stage 2' },
      'w_obstacle.s1': { stage: 1, state: 'relearning', isLeech: true, label: '重点攻克 · 难词' },
      'w_progress.s1': { stage: 2, state: 'review', isLeech: false, label: '待验稳固 · Stage 2→3' },
    };
  }

  function createDefaultQueue() {
    return [
      { senseId: 'w_pledge.s1', mode: 'exposure', stage: 0, tag: '新词初识 · 仅记唯一核心义' },
      {
        senseId: 'w_achieve.s1',
        mode: 'free_recall',
        stage: 1,
        tag: '主动回忆 · Stage 1 核心巩固',
      },
      {
        senseId: 'w_maintain.s1',
        mode: 'free_recall',
        stage: 2,
        tag: '主动回忆 · Stage 2 语境渐进解锁',
      },
      {
        senseId: 'w_pledge.s1',
        mode: 'free_recall',
        stage: 1,
        isSameSessionRetest: true,
        tag: '延迟复测 · 检验刚才初识的新词',
      },
      {
        senseId: 'w_obstacle.s1',
        mode: 'free_recall',
        stage: 1,
        isLeech: true,
        tag: '难词强化 · 展开助记与对比',
      },
      {
        senseId: 'w_progress.s1',
        mode: 'objective_check',
        stage: 2,
        tag: '客观校验 · 晋升 Stage 3 稳固门槛',
      },
    ];
  }

  const state = {
    view: 'home',
    duration: 5,
    progress: createInitialProgress(),
    queue: createDefaultQueue(),
    stepIndex: 0,
    revealed: false,
    objectiveAnswered: false,
    stats: { recalled: 0, fuzzy: 0, forgot: 0 },
    outcomes: [],
    retestCount: {},
    showTrans: false,
    clozeMode: false,
  };

  const els = {
    views: {
      home: document.getElementById('view-home'),
      study: document.getElementById('view-study'),
      complete: document.getElementById('view-complete'),
    },
    reviewTabs: document.querySelectorAll('.review-tab'),
    motionToggleBtn: document.getElementById('motionToggleBtn'),
    durBtns: document.querySelectorAll('.dur-btn'),
    durationSummary: document.getElementById('durationSummary'),
    mixBar: document.getElementById('mixBar'),
    mixReviewText: document.getElementById('mixReviewText'),
    mixNewText: document.getElementById('mixNewText'),
    startBtnSub: document.getElementById('startBtnSub'),
    homeRoster: document.getElementById('homeRoster'),
    startSessionBtn: document.getElementById('startSessionBtn'),
    openPassageFromHome: document.getElementById('openPassageFromHome'),
    resetDemoBtn: document.getElementById('resetDemoBtn'),

    exitStudyBtn: document.getElementById('exitStudyBtn'),
    stepDots: document.getElementById('stepDots'),
    stepCaption: document.getElementById('stepCaption'),
    stageStamp: document.getElementById('stageStamp'),
    cardContextTag: document.getElementById('cardContextTag'),
    studyWord: document.getElementById('studyWord'),
    studyPos: document.getElementById('studyPos'),
    studyIpa: document.getElementById('studyIpa'),
    speakBtn: document.getElementById('speakBtn'),
    audioStatus: document.getElementById('audioStatus'),

    panelExposure: document.getElementById('panel-exposure'),
    expMeaning: document.getElementById('expMeaning'),
    expMnemonicToggle: document.getElementById('expMnemonicToggle'),
    expMnemonicText: document.getElementById('expMnemonicText'),
    panelRecallHidden: document.getElementById('panel-recall-hidden'),
    recallMaskTitle: document.getElementById('recallMaskTitle'),
    recallMaskHint: document.getElementById('recallMaskHint'),
    panelRecallRevealed: document.getElementById('panel-recall-revealed'),
    leechBanner: document.getElementById('leechBanner'),
    revStageNote: document.getElementById('revStageNote'),
    revMeaning: document.getElementById('revMeaning'),
    progressiveStack: document.getElementById('progressiveStack'),
    panelObjective: document.getElementById('panel-objective'),
    choiceList: document.getElementById('choiceList'),
    objFeedback: document.getElementById('objFeedback'),

    dockExposure: document.getElementById('dock-exposure'),
    dockReveal: document.getElementById('dock-reveal'),
    dockRate: document.getElementById('dock-rate'),
    dockObjective: document.getElementById('dock-objective'),
    confirmExposureBtn: document.getElementById('confirmExposureBtn'),
    revealBtn: document.getElementById('revealBtn'),
    recalledNextHint: document.getElementById('recalledNextHint'),
    rateBtns: document.querySelectorAll('.rate-btn'),
    nextAfterObjBtn: document.getElementById('nextAfterObjBtn'),

    backHomeFromComplete: document.getElementById('backHomeFromComplete'),
    completeLead: document.getElementById('completeLead'),
    statRecalled: document.getElementById('statRecalled'),
    statFuzzy: document.getElementById('statFuzzy'),
    statForgot: document.getElementById('statForgot'),
    outcomeList: document.getElementById('outcomeList'),
    toggleTransBtn: document.getElementById('toggleTransBtn'),
    toggleClozeBtn: document.getElementById('toggleClozeBtn'),
    passageBody: document.getElementById('passageBody'),
    peekPopover: document.getElementById('peekPopover'),
    copyPromptBtn: document.getElementById('copyPromptBtn'),
    copyToast: document.getElementById('copyToast'),
    restartFromComplete: document.getElementById('restartFromComplete'),
  };

  function setActiveReviewTab(key) {
    els.reviewTabs.forEach((tab) => {
      tab.classList.toggle('is-active', tab.dataset.jump === key);
    });
  }

  function showView(viewName) {
    state.view = viewName;
    Object.keys(els.views).forEach((k) => {
      els.views[k].classList.toggle('is-hidden', k !== viewName);
    });
  }

  function renderHome() {
    showView('home');
    setActiveReviewTab('home');
    const cfg = DURATION_CONFIG[state.duration];
    els.durationSummary.textContent = cfg.summary;
    els.mixReviewText.textContent = cfg.reviewText;
    els.mixNewText.textContent = cfg.newText;
    els.startBtnSub.textContent = cfg.btnSub;
    const segs = els.mixBar.querySelectorAll('.mix-seg');
    segs[0].style.width = `${cfg.reviewPct}%`;
    segs[1].style.width = `${100 - cfg.reviewPct}%`;

    els.homeRoster.innerHTML = '';
    Object.keys(WORDS).forEach((id) => {
      const w = WORDS[id];
      const p = state.progress[id];
      const li = document.createElement('li');
      li.className = 'roster-item';
      const badgeClass = p.isLeech
        ? 'badge--leech'
        : p.stage === 0
          ? 'badge--new'
          : p.stage === 1
            ? 'badge--stage1'
            : p.stage === 2
              ? 'badge--stage2'
              : 'badge--stage3';
      li.innerHTML = `<span class="roster-word">${w.headword}</span><span class="roster-badge ${badgeClass}">${p.label}</span>`;
      els.homeRoster.appendChild(li);
    });
  }

  function speakWord(text) {
    els.audioStatus.textContent = '';
    if (
      typeof window.speechSynthesis === 'undefined' ||
      typeof SpeechSynthesisUtterance === 'undefined'
    ) {
      els.audioStatus.textContent = '当前环境暂不支持离线语音，可参考音标朗读';
      return;
    }
    try {
      speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = 'en-US';
      utter.rate = 0.92;
      utter.onerror = () => {
        els.audioStatus.textContent = '离线语音暂不可用，已平滑降级为音标提示';
      };
      speechSynthesis.speak(utter);
    } catch {
      els.audioStatus.textContent = '离线语音暂不可用，已平滑降级为音标提示';
    }
  }

  function renderStepDots() {
    els.stepDots.innerHTML = '';
    state.queue.forEach((_, idx) => {
      const span = document.createElement('span');
      span.className = 'step-dot';
      if (idx < state.stepIndex) span.classList.add('is-done');
      if (idx === state.stepIndex) span.classList.add('is-current');
      els.stepDots.appendChild(span);
    });
    els.stepCaption.textContent = `第 ${state.stepIndex + 1} / ${state.queue.length} 步`;
  }

  function renderStudyStep() {
    showView('study');
    const step = state.queue[state.stepIndex];
    if (!step) {
      renderComplete();
      return;
    }
    const word = WORDS[step.senseId];
    state.revealed = false;
    state.objectiveAnswered = false;
    els.audioStatus.textContent = '';

    renderStepDots();
    els.stageStamp.textContent = step.isLeech ? '难词强化' : `Stage ${step.stage}`;
    els.cardContextTag.textContent = step.tag;
    els.studyWord.textContent = word.headword;
    els.studyPos.textContent = word.pos;
    els.studyIpa.textContent = word.ipaUs;

    // Hide all panels & docks first
    els.panelExposure.classList.add('is-hidden');
    els.panelRecallHidden.classList.add('is-hidden');
    els.panelRecallRevealed.classList.add('is-hidden');
    els.panelObjective.classList.add('is-hidden');
    els.dockExposure.classList.add('is-hidden');
    els.dockReveal.classList.add('is-hidden');
    els.dockRate.classList.add('is-hidden');
    els.dockObjective.classList.add('is-hidden');

    if (step.mode === 'exposure') {
      setActiveReviewTab('exposure');
      els.panelExposure.classList.remove('is-hidden');
      els.dockExposure.classList.remove('is-hidden');
      els.expMeaning.textContent = word.coreMeaningZh;
      els.expMnemonicText.textContent = word.mnemonic;
      els.expMnemonicText.classList.add('is-hidden');
      els.expMnemonicToggle.setAttribute('aria-expanded', 'false');
      els.expMnemonicToggle.querySelector('.fold-arrow').textContent = '＋';
      return;
    }

    if (step.mode === 'free_recall') {
      setActiveReviewTab('recall');
      els.panelRecallHidden.classList.remove('is-hidden');
      els.dockReveal.classList.remove('is-hidden');
      els.recallMaskTitle.textContent = step.isSameSessionRetest
        ? '还记得刚才初识的唯一核心意思吗？'
        : '先在脑中回想它的核心中文意思';
      els.recallMaskHint.textContent = step.isLeech
        ? '重点攻克词：先尝试提取，揭晓后会展开助记与对比'
        : '尽量不看提示，想不起来也完全正常';
      return;
    }

    if (step.mode === 'objective_check') {
      setActiveReviewTab('objective');
      els.panelObjective.classList.remove('is-hidden');
      els.dockObjective.classList.remove('is-hidden');
      els.nextAfterObjBtn.classList.add('is-hidden');
      els.objFeedback.classList.add('is-hidden');
      els.choiceList.innerHTML = '';

      const options = [word.coreMeaningZh, word.distractors[0], word.distractors[1]];
      options.forEach((optText, i) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'choice-btn';
        btn.textContent = `${['A', 'B', 'C'][i]}. ${optText}`;
        btn.addEventListener('click', () =>
          handleObjectiveChoice(btn, optText === word.coreMeaningZh, word),
        );
        els.choiceList.appendChild(btn);
      });
    }
  }

  function revealCurrentRecall() {
    const step = state.queue[state.stepIndex];
    if (!step || step.mode !== 'free_recall' || state.revealed) return;
    state.revealed = true;
    const word = WORDS[step.senseId];

    els.panelRecallHidden.classList.add('is-hidden');
    els.dockReveal.classList.add('is-hidden');
    els.panelRecallRevealed.classList.remove('is-hidden');
    els.dockRate.classList.remove('is-hidden');

    els.leechBanner.classList.toggle('is-hidden', !step.isLeech);
    els.revMeaning.textContent = word.coreMeaningZh;
    els.revStageNote.textContent =
      step.stage >= 2
        ? 'Stage 2 渐进解锁 · 搭配、例句与词形'
        : step.isSameSessionRetest
          ? '初识延迟复测 · 核心义核对'
          : 'Stage 1 核心巩固 · 轻量短搭配';

    els.recalledNextHint.textContent = step.isSameSessionRetest
      ? '次日回访(上限1天)'
      : step.stage >= 2
        ? '约 7 天后复测'
        : '约 4 天后复测';

    const items = [];
    if (step.isLeech) {
      items.push(
        `<div class="prog-item"><strong>助记锚点</strong><p class="prog-en">${word.mnemonic}</p><p class="prog-zh">${word.confusableNote}</p></div>`,
      );
    }
    items.push(
      `<div class="prog-item"><strong>高频短搭配</strong><p class="prog-en">${word.primaryCollocation.en}</p><p class="prog-zh">${word.primaryCollocation.zh}</p></div>`,
    );
    if (step.stage >= 2) {
      items.push(
        `<div class="prog-item"><strong>进阶搭配与词形</strong><p class="prog-en">${word.extraCollocations.map((c) => `${c.en}（${c.zh}）`).join(' · ')}</p><p class="prog-zh">变形：${word.inflections}</p></div>`,
      );
      items.push(
        `<div class="prog-item"><strong>真题风语境例句</strong><p class="prog-en">${word.examStyleExample.en}</p><p class="prog-zh">${word.examStyleExample.zh}</p></div>`,
      );
    } else {
      items.push(
        `<div class="prog-item"><strong>简短例句</strong><p class="prog-en">${word.basicExample.en}</p><p class="prog-zh">${word.basicExample.zh}</p></div>`,
      );
    }
    els.progressiveStack.innerHTML = items.join('');
  }

  function handleObjectiveChoice(clickedBtn, isCorrect, word) {
    if (state.objectiveAnswered) return;
    state.objectiveAnswered = true;
    const allBtns = els.choiceList.querySelectorAll('.choice-btn');
    allBtns.forEach((b) => {
      b.disabled = true;
      if (b.textContent.includes(word.coreMeaningZh)) b.classList.add('is-correct');
    });
    if (!isCorrect) {
      clickedBtn.classList.add('is-wrong');
      state.stats.forgot += 1;
      state.progress[word.senseId] = {
        stage: 1,
        state: 'relearning',
        isLeech: false,
        label: '已回落重学 · Stage 1',
      };
      state.outcomes.push({ headword: word.headword, result: '校验未通过 → 降阶重学' });
      els.objFeedback.textContent = `正确答案是「${word.coreMeaningZh}」。系统已防止虚高晋升，并安排次日轻巩固。`;
    } else {
      state.stats.recalled += 1;
      state.progress[word.senseId] = {
        stage: 3,
        state: 'review',
        isLeech: false,
        label: '已稳固 · Stage 3',
      };
      state.outcomes.push({ headword: word.headword, result: '客观校验通过 → 晋升 Stage 3' });
      els.objFeedback.textContent = `校验通过！「${word.headword}」已正式进入 Stage 3（已稳固），后续转入低频维持。`;
    }
    els.objFeedback.classList.remove('is-hidden');
    els.nextAfterObjBtn.classList.remove('is-hidden');
  }

  function handleRating(rating) {
    const step = state.queue[state.stepIndex];
    const word = WORDS[step.senseId];
    state.stats[rating] += 1;

    if (rating === 'forgot') {
      const count = (state.retestCount[step.senseId] || 0) + 1;
      state.retestCount[step.senseId] = count;
      state.progress[step.senseId] = {
        stage: 1,
        state: 'relearning',
        isLeech: true,
        label: '重点攻克 · 重学中',
      };
      if (count < 2) {
        const insertAt = Math.min(state.stepIndex + 2, state.queue.length);
        state.queue.splice(insertAt, 0, {
          senseId: step.senseId,
          mode: 'free_recall',
          stage: 1,
          isLeech: true,
          tag: '同轮温柔复测 · 展开助记锚点',
        });
        state.outcomes.push({ headword: word.headword, result: '忘了 → 排入同轮复测' });
      } else {
        state.outcomes.push({ headword: word.headword, result: '触发安全阀 → 明日换角度再见' });
      }
    } else if (rating === 'fuzzy') {
      state.progress[step.senseId] = {
        stage: step.stage,
        state: 'review',
        isLeech: Boolean(step.isLeech),
        label: `巩固中 · Stage ${step.stage}`,
      };
      state.outcomes.push({ headword: word.headword, result: '模糊 → 不升阶，短期再验' });
    } else {
      if (step.isSameSessionRetest) {
        state.progress[step.senseId] = {
          stage: 1,
          state: 'review',
          isLeech: false,
          label: '巩固中 · 次日回访',
        };
        state.outcomes.push({
          headword: word.headword,
          result: '初识复测通过 → 明日必回访(上限1天)',
        });
      } else if (step.isLeech) {
        state.progress[step.senseId] = {
          stage: 1,
          state: 'review',
          isLeech: false,
          label: '巩固中 · 难词好转',
        };
        state.outcomes.push({ headword: word.headword, result: '难词想起 → 跨日连续 2 次可脱帽' });
      } else {
        const nextStage = Math.min(step.stage + 1, 2);
        state.progress[step.senseId] = {
          stage: nextStage,
          state: 'review',
          isLeech: false,
          label: nextStage === 2 ? '语境拓展 · Stage 2' : '巩固中 · Stage 1',
        };
        state.outcomes.push({
          headword: word.headword,
          result: `想起 → 推进至 Stage ${nextStage}`,
        });
      }
    }

    state.stepIndex += 1;
    renderStudyStep();
  }

  function renderPassage() {
    els.passageBody.innerHTML = '';
    els.peekPopover.classList.add('is-hidden');
    const allWordChoices = Object.keys(WORDS).map((id) => WORDS[id].headword);

    PASSAGE.forEach((seg) => {
      const wrap = document.createElement('div');
      let html = seg.en;
      [seg.word, seg.word2].filter(Boolean).forEach((wRef) => {
        const token = `{${wRef.surface}}`;
        if (state.clozeMode) {
          const opts = allWordChoices.map((hw) => `<option value="${hw}">${hw}</option>`).join('');
          html = html.replace(
            token,
            `<select class="cloze-select" data-answer="${wRef.surface}" aria-label="语境填空"><option value="">选择目标词</option>${opts}</select>`,
          );
        } else {
          html = html.replace(
            token,
            `<button type="button" class="target-word-btn" data-sense="${wRef.senseId}">${wRef.surface}</button>`,
          );
        }
      });

      const pEn = document.createElement('p');
      pEn.style.margin = '0';
      pEn.innerHTML = html;
      wrap.appendChild(pEn);

      if (state.showTrans) {
        const pZh = document.createElement('p');
        pZh.className = 'passage-zh';
        pZh.textContent = seg.zh;
        wrap.appendChild(pZh);
      }
      els.passageBody.appendChild(wrap);
    });

    els.passageBody.querySelectorAll('.target-word-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const w = WORDS[btn.dataset.sense];
        els.peekPopover.textContent = `${w.headword} ${w.ipaUs} · ${w.pos} ${w.coreMeaningZh}（搭配：${w.primaryCollocation.en}）`;
        els.peekPopover.classList.remove('is-hidden');
      });
    });

    els.passageBody.querySelectorAll('.cloze-select').forEach((sel) => {
      sel.addEventListener('change', () => {
        if (!sel.value) return;
        const ok = sel.value === sel.dataset.answer;
        els.peekPopover.textContent = ok
          ? `填入正确：${sel.dataset.answer}（语境记忆已强化）`
          : `再想想语境提示：此处应体现「${WORDS[`w_${sel.dataset.answer}.s1`].coreMeaningZh}」`;
        els.peekPopover.classList.remove('is-hidden');
      });
    });
  }

  function renderComplete() {
    showView('complete');
    setActiveReviewTab('complete');
    els.statRecalled.textContent = String(state.stats.recalled);
    els.statFuzzy.textContent = String(state.stats.fuzzy);
    els.statForgot.textContent = String(state.stats.forgot);
    els.outcomeList.innerHTML = '';

    const list =
      state.outcomes.length > 0
        ? state.outcomes
        : [
            { headword: 'pledge', result: '初识复测通过 → 明日必回访(上限1天)' },
            { headword: 'maintain', result: '想起 → Stage 2 语境拓展' },
            { headword: 'progress', result: '客观校验通过 → 晋升 Stage 3' },
          ];

    list.forEach((item) => {
      const li = document.createElement('li');
      li.className = 'outcome-row';
      li.innerHTML = `<strong style="font-family:var(--font-serif)">${item.headword}</strong><span>${item.result}</span>`;
      els.outcomeList.appendChild(li);
    });
    renderPassage();
  }

  function startNewSession() {
    state.queue = createDefaultQueue();
    state.stepIndex = 0;
    state.stats = { recalled: 0, fuzzy: 0, forgot: 0 };
    state.outcomes = [];
    state.retestCount = {};
    renderStudyStep();
  }

  // Event Bindings
  els.durBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      state.duration = Number(btn.dataset.duration);
      els.durBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-checked', String(active));
      });
      renderHome();
    });
  });

  els.startSessionBtn.addEventListener('click', startNewSession);
  els.openPassageFromHome.addEventListener('click', renderComplete);
  els.resetDemoBtn.addEventListener('click', () => {
    state.progress = createInitialProgress();
    state.stats = { recalled: 0, fuzzy: 0, forgot: 0 };
    state.outcomes = [];
    renderHome();
  });

  els.exitStudyBtn.addEventListener('click', renderHome);
  els.speakBtn.addEventListener('click', () => {
    const step = state.queue[state.stepIndex];
    if (step) speakWord(WORDS[step.senseId].headword);
  });

  els.expMnemonicToggle.addEventListener('click', () => {
    const open = els.expMnemonicText.classList.toggle('is-hidden');
    els.expMnemonicToggle.setAttribute('aria-expanded', String(!open));
    els.expMnemonicToggle.querySelector('.fold-arrow').textContent = open ? '＋' : '－';
  });

  els.confirmExposureBtn.addEventListener('click', () => {
    const step = state.queue[state.stepIndex];
    state.progress[step.senseId] = {
      stage: 1,
      state: 'learning',
      isLeech: false,
      label: '已初识 · 待复测',
    };
    state.stepIndex += 1;
    renderStudyStep();
  });

  els.revealBtn.addEventListener('click', revealCurrentRecall);
  els.rateBtns.forEach((btn) => {
    btn.addEventListener('click', () => handleRating(btn.dataset.rate));
  });
  els.nextAfterObjBtn.addEventListener('click', () => {
    state.stepIndex += 1;
    renderStudyStep();
  });

  els.backHomeFromComplete.addEventListener('click', renderHome);
  els.restartFromComplete.addEventListener('click', startNewSession);

  els.toggleTransBtn.addEventListener('click', () => {
    state.showTrans = !state.showTrans;
    els.toggleTransBtn.setAttribute('aria-pressed', String(state.showTrans));
    els.toggleTransBtn.textContent = state.showTrans ? '隐藏中文译文' : '显示中文译文';
    renderPassage();
  });

  els.toggleClozeBtn.addEventListener('click', () => {
    state.clozeMode = !state.clozeMode;
    els.toggleClozeBtn.setAttribute('aria-pressed', String(state.clozeMode));
    els.toggleClozeBtn.textContent = state.clozeMode ? '切回高亮阅读' : '切换语境填空';
    renderPassage();
  });

  els.copyPromptBtn.addEventListener('click', () => {
    const prompt =
      '请用以下 5 个大学英语四级核心词（pledge, obstacle, achieve, maintain, progress）写一篇 90 词左右的原创英文短文，主题贴近大学生备考或日常成长，句式清晰易懂，加粗这 5 个词并在文末附一句一段的中文翻译。';
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard
        .writeText(prompt)
        .then(() => {
          els.copyToast.textContent = '已复制到剪贴板，可直接粘贴到你常用的外部 AI 工具。';
        })
        .catch(() => {
          els.copyToast.textContent = `请手动复制：${prompt}`;
        });
    } else {
      els.copyToast.textContent = `当前环境不支持自动剪贴板，提示词：${prompt}`;
    }
    setTimeout(() => {
      if (els.copyToast.textContent.startsWith('已复制')) els.copyToast.textContent = '';
    }, 3500);
  });

  // Reviewer Quick Jump Tabs
  els.reviewTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const target = tab.dataset.jump;
      if (target === 'home') {
        renderHome();
      } else if (target === 'exposure') {
        state.queue = createDefaultQueue();
        state.stepIndex = 0;
        renderStudyStep();
      } else if (target === 'recall') {
        state.queue = createDefaultQueue();
        state.stepIndex = 2; // maintain Stage 2 progressive demo
        renderStudyStep();
      } else if (target === 'objective') {
        state.queue = createDefaultQueue();
        state.stepIndex = 5; // progress objective check
        renderStudyStep();
      } else if (target === 'complete') {
        renderComplete();
      }
    });
  });

  // Reduced Motion Toggle
  els.motionToggleBtn.addEventListener('click', () => {
    const enabled = document.body.classList.toggle('reduce-motion');
    els.motionToggleBtn.setAttribute('aria-pressed', String(enabled));
    els.motionToggleBtn.textContent = enabled ? '减少动效：开' : '减少动效：关';
  });

  // Keyboard shortcuts
  document.addEventListener('keydown', (e) => {
    if (state.view !== 'study') return;
    const step = state.queue[state.stepIndex];
    if (!step) return;
    if (e.code === 'KeyP') {
      speakWord(WORDS[step.senseId].headword);
    } else if (e.code === 'Space' && step.mode === 'free_recall' && !state.revealed) {
      e.preventDefault();
      revealCurrentRecall();
    } else if (step.mode === 'free_recall' && state.revealed) {
      if (e.key === '1') handleRating('forgot');
      if (e.key === '2') handleRating('fuzzy');
      if (e.key === '3') handleRating('recalled');
    }
  });

  renderHome();
})();
