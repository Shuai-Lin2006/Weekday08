# R1 工程实施规格（面向 Codex 的 R2 开发蓝图）

> 本文档把 R1 的科学机制（[LEARNING_ENGINE.md](LEARNING_ENGINE.md)）、产品闭环（[PRD.md](PRD.md)）、词库规范（[WORD_SCHEMA.md](WORD_SCHEMA.md)）与视觉系统（[DESIGN_SYSTEM.md](DESIGN_SYSTEM.md)）翻译为 Codex 可直接执行的模块划分、数据契约、数据库迁移与验收要求。  
> **前提**：在 R0 已验证的 `React 19 + TypeScript 6 + Vite 8 + Dexie 4 + vite-plugin-pwa 2 + Vitest 5` 单体架构上增量演进，禁止过度设计微服务或无用插件框架。

---

## 1. 目标目录与分层职责

核心原则：**`src/core/` 保持 100% 纯 TypeScript（零 React、零 DOM、零 IndexedDB/Dexie 依赖）**，确保记忆与队列规则可高速单测，并可无痛复用于未来跨平台/原生壳。

```text
src/
├── core/
│   ├── memory/
│   │   ├── types.ts              # SenseProgress, FsrsCardState, Rating, DepthStage, TaskMode
│   │   ├── schedulerAdapter.ts   # SchedulerAdapter 接口 + FSRS-5 实现（ts-fsrs 或零依赖纯 TS 内核）
│   │   ├── mgeEngine.ts          # applyReview(), evaluateDepthStage(), evaluateLeech(), detectOverconfidence()
│   │   └── calibration.ts        # 客观检验题触发策略与选项组装（纯函数）
│   ├── session/
│   │   ├── queueBuilder.ts       # 2/5/15 分钟队列编排、逾期 R 值分层防雪崩、同组词防干扰
│   │   └── sessionReducer.ts     # 会话状态推进、同轮复测插入、安全阀（最多 3 次）与结算摘要
│   ├── reading/
│   │   ├── passageMatcher.ts     # 按近期在学/难词本地匹配内置短文
│   │   └── promptBuilder.ts      # 生成供用户复制的外部 AI 短文提示词（零 API 调用）
│   └── stats/
│       └── retentionMetrics.ts   # 离散分布与跨日真实回忆率计算（禁止伪精确百分比）
├── data/
│   ├── lexiconLoader.ts          # 词库与内置短文加载、Schema 运行时防错校验
│   ├── studyDb.ts                # Dexie v1 → v2 升级与迁移（保留 R0 studyRecords 无损转换）
│   ├── repository.ts             # StudyRepository 薄封装接口（隔离 Dexie，服务备份恢复与未来同步）
│   └── backupService.ts          # JSON 导出、Schema 校验、覆盖/按时间戳合并导入
├── features/
│   ├── onboarding/               # 2 步词库与默认时长选择
│   ├── home/                     # 零焦虑首页（时长切换、离散分布、断点续学）
│   ├── study/                    # 学习页（Stage 0/1/2/3 渐进揭示、三档自评、客观校验、发音降级）
│   ├── reading/                  # 词汇成篇（高亮阅读、译文显隐、语境填空、复制外部 AI 提示词）
│   ├── stats/                    # 轻量真实成长统计与难词专项入口
│   └── settings/                 # 备份恢复、减少动效、词库切换、重置确认、PWA 更新与署名
├── styles/
│   ├── tokens.css                # 语义化 CSS Variables（由用户拍板方案 A 或 B 落地）
│   └── base.css                  # 基础无障碍与移动端安全区样式
└── app/                          # 路由/视图状态、PWA 更新提示、错误边界
```

---

## 2. 关键接口契约

### 2.1 调度适配层（`src/core/memory/schedulerAdapter.ts`）

```ts
export type FsrsGrade = 1 | 2 | 3; // 1=Again(forgot), 2=Hard(fuzzy), 3=Good(recalled)

export interface FsrsCardState {
  stability: number; // 天，新词为 0
  difficulty: number; // 1..10，新词为 0
  reps: number;
  lapses: number;
  dueAt: number; // ms 时间戳
  lastReviewAt: number | null;
}

export interface SchedulerAdapter {
  readonly algorithmId: 'fsrs-5';
  schedule(
    card: FsrsCardState,
    grade: FsrsGrade,
    nowMs: number,
  ): FsrsCardState & {
    intervalDays: number;
  };
  retrievability(card: FsrsCardState, nowMs: number): number; // 0..1，仅用于逾期队列排序，严禁展示为百分比
}
```

> **依赖选型指令**：若用户在交接确认中同意引入 `ts-fsrs`（MIT），则在 `schedulerAdapter.ts` 内封装 `ts-fsrs` FSRS-5 默认 19 权重与 `request_retention = 0.90`；若决定保持零新增运行时依赖，则按相同接口实现纯 TS FSRS-5 核心并用官方向量单测核验。

### 2.2 学习记录模型（`src/core/memory/types.ts`）

```ts
export type MemoryState = 'new' | 'learning' | 'review' | 'relearning' | 'known_manual';
export type DepthStage = 0 | 1 | 2 | 3;
export type UserRating = 'forgot' | 'fuzzy' | 'recalled';
export type TaskMode =
  'exposure' | 'free_recall' | 'meaning_choice_check' | 'context_cloze' | 'leech_repair';

export interface SenseProgress {
  senseId: string; // 主键，如 'w_pledge.s1'
  wordId: string; // 如 'w_pledge'
  packId: string;
  memoryState: MemoryState;
  depthStage: DepthStage;
  fsrs: FsrsCardState;
  isLeech: boolean;
  crossDaySuccessCount: number;
  consecutiveCrossDayPass: number;
  objectivePassCount: number;
  lastWasForgot: boolean;
  recentOutcomes: UserRating[]; // 最多保留最近 5 次
  updatedAt: number;
}

export interface ReviewLog {
  logId?: number; // Dexie 自增主键
  senseId: string;
  packId: string;
  taskMode: TaskMode;
  outcome: UserRating;
  responseMs: number; // 从呈现到点击揭晓/作答的耗时，用于秒点校准
  isCrossDay: boolean;
  depthStageBefore: DepthStage;
  depthStageAfter: DepthStage;
  reviewedAt: number;
}

export interface SessionSnapshot {
  id: 'active';
  packId: string;
  durationMinutes: 2 | 5 | 15;
  queue: Array<{
    senseId: string;
    taskMode: TaskMode;
    isSameSessionRetest?: boolean;
  }>;
  currentIndex: number;
  sessionFailuresBySense: Record<string, number>;
  fastRecallStreak: number;
  overconfidenceRemaining: number;
  completedCount: number;
  createdAt: number;
  updatedAt: number;
}
```

---

## 3. 数据库架构与 Dexie v1 → v2 迁移策略（强制验收项）

R0 已上线数据库名为 `vocablab-study`，`version(1)` 仅含表 `studyRecords: 'wordId'`（字段 `{ wordId, rating: 'recalled' | 'forgot', ratedAt }`）。

### 3.1 Dexie v2 表结构

```ts
this.version(2)
  .stores({
    studyRecords: 'wordId', // 保留只读归档或迁移后保留兼容，避免降级破坏
    senseProgress: 'senseId, wordId, packId, memoryState, [packId+memoryState], fsrs.dueAt',
    reviewLogs: '++logId, senseId, packId, reviewedAt',
    sessionSnapshots: 'id',
    userSettings: 'id',
  })
  .upgrade(async (tx) => {
    const legacy = await tx.table('studyRecords').toArray();
    if (legacy.length === 0) return;

    const now = Date.now();
    const migrated = legacy.map((rec) => {
      const senseId = `w_${rec.wordId}.s1`;
      const isRecalled = rec.rating === 'recalled';
      return {
        senseId,
        wordId: `w_${rec.wordId}`,
        packId: 'starter-v1',
        memoryState: isRecalled ? 'review' : 'relearning',
        depthStage: 1,
        fsrs: {
          stability: isRecalled ? 1 : 0.4,
          difficulty: isRecalled ? 5 : 7,
          reps: 1,
          lapses: isRecalled ? 0 : 1,
          dueAt: isRecalled ? rec.ratedAt + 86_400_000 : now,
          lastReviewAt: rec.ratedAt,
        },
        isLeech: false,
        crossDaySuccessCount: 0,
        consecutiveCrossDayPass: 0,
        objectivePassCount: 0,
        lastWasForgot: !isRecalled,
        recentOutcomes: [rec.rating],
        updatedAt: rec.ratedAt,
      };
    });
    await tx.table('senseProgress').bulkPut(migrated);
  });
```

### 3.2 并发打开与失败恢复约束

- 在 `StudyDb` 初始化时监听 `this.on('versionchange', () => { this.close(); notifyUiToReload(); })`，防止多标签页阻塞升级。
- 每次作答采用单个 `db.transaction('rw', db.senseProgress, db.reviewLogs, db.sessionSnapshots, ...)` 原子写入；若抛出 `QuotaExceededError` 或只读异常，前端捕获并提示用户「本地空间不足或写入受限，请导出备份」，不得静默丢弃或导致界面崩溃。
- **备份与恢复协议**：导出 JSON 顶层固定结构 `{ format: 'eighth-day-backup', backupVersion: 1, exportedAt, senseProgress, reviewLogs, userSettings }`；导入前执行完整字段校验，合并模式按 `senseId` 取 `updatedAt` 较新记录、`reviewLogs` 按 `(senseId, reviewedAt)` 去重。

---

## 4. 未来扩展边界（轻设计、不超前编码）

| 未来需求               | 首版预留的最小合理切口                                                    | 首版严禁做的事                     |
| ---------------------- | ------------------------------------------------------------------------- | ---------------------------------- |
| **后续词库扩充**       | 词库按 `WordPackManifest` 静态 JSON 存放，经 `lexiconLoader` 异步按需读取 | 不做在线词库商城或后台 CMS         |
| **新训练类型接入**     | `TaskMode` 联合类型 + 学习页按 `taskMode` 分发子视图                      | 不写插件注册中心或动态脚本加载     |
| **跨平台 / 原生 App**  | `src/core/` 零 DOM/Browser 依赖，发音通过 `SpeechPort` 薄接口封装         | 不提前引入 Capacitor / Electron    |
| **可选云同步**         | 所有读写经 `StudyRepository` + `updatedAt` 字段 + 稳定 `senseId`          | 不建账号表、不留未使用的 Auth 代码 |
| **可选实时 AI / BYOK** | `promptBuilder.ts` 独立生成结构化上下文，未来可接可选 Provider            | 首版绝不发起任何外部 AI HTTP 请求  |

---

## 5. R2 建议开发阶段与验收指令

Codex 可按以下三段连续落地，确保每段均可独立跑通 CI：

1. **阶段 1（核心引擎 + 数据库与词库骨架）**：
   - 建立 `src/core/memory/`、`src/core/session/`、`src/core/stats/` 并跑通 `LEARNING_ENGINE.md` 全部 12 项 Vitest 单测（TC-01–TC-12）。
   - 升级 `src/data/studyDb.ts` 至 v2，编写 v1→v2 迁移、并发 `versionchange`、事务失败与 JSON 备份恢复 Vitest 测试。
   - 升级种子词库为正式 `WORD_SCHEMA.md` 结构，附带词库 Schema 自动质检脚本。
2. **阶段 2（选定视觉系统 + 完整 P0 闭环 UI）**：
   - 按用户选定的视觉方案（方案 A 或 B）建立 `src/styles/tokens.css`，落地引导、首页、学习页（初识/主动回忆/渐进揭晓/客观校验/难词强化）、发音降级、统计页与设置备份页。
   - 落地「词汇成篇」模块（内置原创短文 + 近期词本地匹配 + 高亮/译文显隐/语境填空 + 复制外部 AI 提示词）。
3. **阶段 3（全量工程门禁与真机验收）**：
   - 执行 `npm run typecheck`、`npm run lint`、`npm run format:check`、`npm test`、`npm run build`。
   - 在生产预览 `npm run preview` 与真实 iOS/Android 浏览器验证离线刷新、无外链请求、320–430px 视口与无障碍标准（见 [ACCEPTANCE.md](ACCEPTANCE.md)）。
