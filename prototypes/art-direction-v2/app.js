/* global window, document, navigator, speechSynthesis, SpeechSynthesisUtterance, setTimeout */
(function () {
  'use strict';

  /**
   * Centralized Tunable Session Policy (R1.2 — separated from FSRS-6 long-term scheduling)
   */
  const SESSION_POLICY = {
    quickExposureCount: 2, // 默认 2 次带释义接触 + 1 次无提示检测（待实证校准）
    minInterveningGap: 1, // 至少穿插 1 个其他词，否则小队列延迟检测而非虚假连测
    maxFailuresPerSession: 3, // 失败安全上限，超限允许延期重学
    extraExposureAfterFailures: 1, // 失败达到该次数后，重测前补充 1 次带助记/语境接触
  };

  /**
   * 3 Carefully Art-Directed Core Words: progress, obstacle, pledge
   */
  const WORDS = {
    'w_progress.s1': {
      id: 'w_progress.s1',
      key: 'progress',
      headword: 'progress',
      displayWord: 'progress',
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
      displayWord: 'obstacle',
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
      displayWord: 'pledge.',
      headword: 'pledge',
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
  };

  const WORD_ORDER = ['w_progress.s1', 'w_obstacle.s1', 'w_pledge.s1'];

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
   * Bespoke Art-Directed SVG Poster Layers
   * Inspired directly by user visual references: material grain, studio light, real shadow depth!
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
          <!-- 4 Architectural Rising Monolith Steps with Luminous Top Edges -->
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
          <!-- Diagonal Golden Ascent Path + Glowing Destination Dot (preserves true dashes!) -->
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
          <!-- Soft Architectural Cast Shadow onto Limestone Floor -->
          <polygon class="svg-wall-slide" points="282,0 322,0 318,478 232,800 186,800 274,474" fill="url(#wallShadow)" />
          <!-- Deep 3D Beveled Inner Edge -->
          <polygon class="svg-wall-slide" points="312,0 330,0 326,478 250,800 228,800 306,474" fill="#5e1d15" />
          <!-- Monumental Terracotta Architectural Wall -->
          <polygon class="svg-wall-slide" points="326,0 400,0 400,800 248,800 324,478" fill="url(#wallCrimson)" />
          <line class="svg-wall-slide" x1="326" y1="0" x2="324" y2="478" stroke="rgba(255,214,196,0.38)" stroke-width="1.4" />
          <rect width="400" height="800" filter="url(#grainObs)" />
        </svg>`;
    }

    // pledge: Velvet Obsidian + Studio Spotlight + Coral Calligraphic Arc + Monumental Outlined "!"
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
        <!-- Oversized Architectural Outlined Exclamation Sculpture -->
        <g class="svg-dot-pop" fill="none" stroke="rgba(243,239,230,0.16)" stroke-width="2" style="animation-delay:120ms">
          <polygon points="312,158 370,158 360,446 322,446" />
          <circle cx="341" cy="512" r="28" />
        </g>
        <rect width="400" height="800" filter="url(#grainPledge)" />
      </svg>`;
  }

  /**
   * Shared Long-Term Memory Store (Preserved across QUICK & DEEP; never wiped on session failure!)
   */
  const longTermStore = {
    'w_progress.s1': { reps: 0, lapses: 0, fsrsEvents: [] },
    'w_obstacle.s1': { reps: 0, lapses: 0, fsrsEvents: [] },
    'w_pledge.s1': { reps: 0, lapses: 0, fsrsEvents: [] },
  };

  /**
   * Session State Machine (Automatic — ZERO manual user stage selection!)
   */
  const state = {
    screen: 'home',
    learningMode: 'quick', // 'quick' | 'deep'
    activeSession: null, // persisted in memory so Back -> Resume works naturally!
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
   * Create a real automatic learning session (QUICK or DEEP, or small 1-word queue edge demo)
   */
  function createSession(mode, wordIds) {
    const items = {};
    wordIds.forEach((id) => {
      items[id] = {
        id,
        exposuresDone: 0,
        failures: 0,
        recalled: false,
        deferred: false,
        skippedAsKnown: false,
        needsExtraExposure: false,
      };
    });

    return {
      mode,
      wordIds: [...wordIds],
      items,
      lastShownId: null,
      stepCount: 0,
      finished: false,
      currentStep: null, // { id, phase: 'exposure1' | 'exposure2' | 'recall' | 'verify_hit' | 'verify_miss' | 'deep_revealed', peeked: false }
      summary: {
        recalledCount: 0,
        retryScheduledCount: 0,
        deferredCount: 0,
        events: [],
      },
    };
  }

  /**
   * Core Automatic Orchestrator — picks the next genuine learning step!
   * Strictly enforces spacing: never fake-tests the exact same word back-to-back in a 1-word queue!
   */
  function pickNextStep(session) {
    const activeIds = session.wordIds.filter(
      (id) => !session.items[id].recalled && !session.items[id].deferred,
    );
    if (activeIds.length === 0) return null;

    // Prefer candidates NOT shown immediately in the previous step (real interleaving!)
    const spacedCandidates = activeIds.filter((id) => id !== session.lastShownId);

    // Small-queue anti-fake-recall guard:
    // If ONLY 1 active word remains and it was JUST shown, DO NOT immediately test it back-to-back!
    if (spacedCandidates.length === 0) {
      const onlyId = activeIds[0];
      const item = session.items[onlyId];
      // If it still needs initial exposure 1, show it; otherwise defer unspaced recall cleanly!
      if (item.exposuresDone === 0 && !item.skippedAsKnown) {
        return { id: onlyId, phase: 'exposure1', peeked: false };
      }
      item.deferred = true;
      session.summary.deferredCount += 1;
      session.summary.events.push({
        word: WORDS[onlyId].headword,
        note: '间隔不足，已延后检测（不制造虚假连测）',
      });
      return null;
    }

    // Priority 1: Words still needing Contact 1 (Quick & Deep)
    const needFirst = spacedCandidates.find(
      (id) => session.items[id].exposuresDone === 0 && !session.items[id].skippedAsKnown,
    );
    if (needFirst) {
      return { id: needFirst, phase: 'exposure1', peeked: false };
    }

    // Priority 2: Words needing Contact 2 (Quick default 2 exposures, or failure extra exposure)
    const targetExposures = session.mode === 'quick' ? SESSION_POLICY.quickExposureCount : 1;
    const needSecond = spacedCandidates.find((id) => {
      const it = session.items[id];
      return (!it.skippedAsKnown && it.exposuresDone < targetExposures) || it.needsExtraExposure;
    });
    if (needSecond) {
      return { id: needSecond, phase: 'exposure2', peeked: false };
    }

    // Priority 3: Ready for Unhinted Recall Check!
    return { id: spacedCandidates[0], phase: 'recall', peeked: false };
  }

  function recordFsrsEvent(session, wordId, fsrsRating, noteText) {
    // Idempotency guard: guarantees at most ONE scheduling event per recall step (even after self-correction!)
    if (state.committedAttemptId === state.stepAttemptId) return false;
    state.committedAttemptId = state.stepAttemptId;

    const lt = longTermStore[wordId];
    lt.reps += 1;
    if (fsrsRating === 'Again') lt.lapses += 1;
    lt.fsrsEvents.push({ rating: fsrsRating, at: Date.now(), mode: session.mode });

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
    els.posterWord.classList.add(isNeutral ? 'anim-neutral' : `anim-${wordKey}`);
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

    // Progress bar reflects completed/deferred words cleanly
    const doneCount = session.wordIds.filter(
      (id) => session.items[id].recalled || session.items[id].deferred,
    ).length;
    const pct = Math.max(10, Math.round(((doneCount + 0.35) / session.wordIds.length) * 100));
    els.studyProgressBar.style.width = `${Math.min(pct, 100)}%`;

    els.screens.study.dataset.word = word.key;
    els.screens.study.dataset.mode = session.mode;
    els.screens.study.dataset.phase = isRecall ? 'recall' : 'exposure';

    // ANTI-LEAKAGE GUARANTEE: Completely clear semantic SVG & inline arc during Unhinted Recall!
    if (isRecall) {
      els.artCanvas.innerHTML = '';
      els.pledgeArcInline.classList.add('is-hidden');
    } else {
      els.artCanvas.innerHTML = buildPosterSvg(word.key, step.phase === 'exposure2');
      const showPledgeArc = word.key === 'pledge';
      els.pledgeArcInline.classList.toggle('is-hidden', !showPledgeArc);
    }

    els.posterWord.textContent = word.displayWord;
    els.wordIpa.textContent = word.ipa;
    els.audioFallback.textContent = '';

    // Show low-interference "已会" only during initial exposure before recall
    const canSkipKnown =
      (step.phase === 'exposure1' || step.phase === 'exposure2') && item.failures === 0;
    els.skipKnownBtn.classList.toggle('is-hidden', !canSkipKnown);

    // Hide optional content layers first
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
      els.posterCue.textContent = item.failures > 0 ? '再认一遍' : '再熟悉一下';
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

  function advanceToNextStep() {
    const session = state.activeSession;
    if (!session) return;
    if (session.currentStep) {
      session.lastShownId = session.currentStep.id;
    }
    session.stepCount += 1;
    state.stepAttemptId += 1;
    session.currentStep = pickNextStep(session);
    renderStudyScreen();
  }

  function handleMissOutcome(session, wordId) {
    const item = session.items[wordId];
    item.failures += 1;
    session.summary.retryScheduledCount += 1;
    recordFsrsEvent(session, wordId, 'Again', '没想起来 → 排入间隔重学（保留历史记录）');

    if (item.failures >= SESSION_POLICY.maxFailuresPerSession) {
      item.deferred = true;
      session.summary.deferredCount += 1;
      session.summary.events.push({
        word: WORDS[wordId].headword,
        note: '本轮达安全上限，已柔和延后重学',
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

  function startSession(mode, wordIds) {
    state.learningMode = mode;
    state.activeSession = createSession(mode, wordIds);
    state.stepAttemptId += 1;
    state.committedAttemptId = 0;
    state.activeSession.currentStep = pickNextStep(state.activeSession);
    renderStudyScreen();
  }

  // Flow Mode Renderer
  function renderFlow() {
    showScreen('flow');
    const word = WORDS[WORD_ORDER[state.flowIndex]];
    els.screens.flow.dataset.word = word.key;
    els.flowArtCanvas.innerHTML = buildPosterSvg(word.key, false);
    els.flowCounter.textContent = `${state.flowIndex + 1} / ${WORD_ORDER.length}`;
    els.flowWord.textContent = word.displayWord;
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

  // Event Bindings: Home & Settings
  els.startQuickBtn.addEventListener('click', () => startSession('quick', WORD_ORDER));
  els.startDeepBtn.addEventListener('click', () => startSession('deep', WORD_ORDER));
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

  // Event Bindings: Study Stage (Automatic QUICK & DEEP Transitions)
  els.studyBackBtn.addEventListener('click', () => showScreen('home'));

  els.audioPlayBtn.addEventListener('click', () => {
    if (!state.activeSession || !state.activeSession.currentStep) return;
    speakWord(WORDS[state.activeSession.currentStep.id].headword, els.audioFallback);
  });

  // Exposure "下一个" (Quick Contact 1 & 2, Deep Exposure) — Does NOT count as recall!
  els.btnNext.addEventListener('click', () => {
    const session = state.activeSession;
    if (!session || !session.currentStep) return;
    if (state.committedAttemptId === state.stepAttemptId) return;
    state.committedAttemptId = state.stepAttemptId;

    const item = session.items[session.currentStep.id];
    item.exposuresDone += 1;
    item.needsExtraExposure = false;
    advanceToNextStep();
  });

  // Low-interference "已会" — skips redundant exposure, still schedules unhinted check!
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
    advanceToNextStep();
  });

  // Quick Recall -> "想起来了" opens verify screen BEFORE committing final FSRS event
  els.btnQuickHit.addEventListener('click', () => {
    const session = state.activeSession;
    if (!session || !session.currentStep || session.currentStep.phase !== 'recall') return;
    session.currentStep.phase = 'verify_hit';
    renderStudyScreen();
  });

  // Quick Verify -> Confirm Hit (commits ONE Good event & exits word for round)
  els.btnQuickConfirmHit.addEventListener('click', () => {
    const session = state.activeSession;
    if (!session || !session.currentStep) return;
    const id = session.currentStep.id;
    if (!recordFsrsEvent(session, id, 'Good', '速记独立想起 → 当轮通过，待跨日巩固')) return;
    session.items[id].recalled = true;
    session.summary.recalledCount += 1;
    advanceToNextStep();
  });

  // Quick Verify -> Self-Correction ("其实没想对") — commits ONE Again event instead of Good!
  els.btnQuickCorrectToMiss.addEventListener('click', () => {
    const session = state.activeSession;
    if (!session || !session.currentStep) return;
    const id = session.currentStep.id;
    handleMissOutcome(session, id);
    advanceToNextStep();
  });

  // Quick Recall -> "没想起来" immediately shows correct meaning before re-queueing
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
    advanceToNextStep();
  });

  // Deep Recall -> Reveal -> 3-Level Rating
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
      } else if (rate === 'hard') {
        if (!recordFsrsEvent(session, id, 'Hard', '精学费力想起 → 短期巩固')) return;
        session.items[id].recalled = true;
        session.summary.recalledCount += 1;
      } else {
        if (!recordFsrsEvent(session, id, 'Good', '精学顺畅想起 → 推进间隔')) return;
        session.items[id].recalled = true;
        session.summary.recalledCount += 1;
      }
      advanceToNextStep();
    });
  });

  // Peeked during recall guard -> cannot claim independent recall!
  els.btnAfterPeeked.addEventListener('click', () => {
    const session = state.activeSession;
    if (!session || !session.currentStep) return;
    handleMissOutcome(session, session.currentStep.id);
    advanceToNextStep();
  });

  // Full Word Entry Sheet (Always accessible; flags peek if opened on Recall step!)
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

  // Flow Mode Bindings
  els.flowBackBtn.addEventListener('click', () => showScreen('home'));
  els.flowAudioBtn.addEventListener('click', () =>
    speakWord(WORDS[WORD_ORDER[state.flowIndex]].headword, null),
  );
  els.flowFavBtn.addEventListener('click', () => {
    const id = WORD_ORDER[state.flowIndex];
    state.flowFavs[id] = !state.flowFavs[id];
    renderFlow();
  });
  els.flowPrevBtn.addEventListener('click', () => {
    state.flowIndex = (state.flowIndex - 1 + WORD_ORDER.length) % WORD_ORDER.length;
    renderFlow();
  });
  els.flowNextBtn.addEventListener('click', () => {
    state.flowIndex = (state.flowIndex + 1) % WORD_ORDER.length;
    renderFlow();
  });

  // Story Mode Bindings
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

  // Complete Screen Bindings
  els.completeHomeTopBtn.addEventListener('click', () => showScreen('home'));
  els.completeBackHomeBtn.addEventListener('click', () => showScreen('home'));
  els.completeToStoryBtn.addEventListener('click', renderStory);

  showScreen('home');
})();
