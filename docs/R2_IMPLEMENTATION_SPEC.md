# R2 集中工程实施规格（面向 Codex · R1.2 定向更新版）

> **R2-A / R2-B 最新执行边界**：R2-A 核心工程可独立开发和验收，实际入口、版本与范围见 [R2-A 交接](R2_A_HANDOFF.md)。下文的视觉启动条件、SPS 和正式产品交互要求适用于 R2-B。R1.3 原型仍为探索稿。

> 本文档将 Codex 在 R2 的正式开发整合为 **4 个高内聚工作批次（Batch 1–4）**。本版已合入 R1.2 的艺术指导标准（`prototypes/art-direction-v2/`）及「速记 QUICK / 精学 DEEP」自动会话编排规则。
>
> **启动前提**：等待产品负责人验收 [prototypes/art-direction-v2/index.html](../prototypes/art-direction-v2/index.html) 并拍板待决项后，Codex 再开始修改 `src/`。

---

## 0. 全局工程硬边界

- **技术栈**：沿用 R0 的 `React 19 + TypeScript 6 (strict) + Vite 8 + Dexie 4 + vite-plugin-pwa 2 + Vitest 5`。
- **允许新增的核心运行时依赖**：仅 `ts-fsrs@6.0.1`（MIT；其传递依赖 `@open-spaced-repetition/srs-kit@1.0.1` 为 BSD-3-Clause）。安装后须核对 `npm audit` 与打包体积。
- **单代码库双构建**：通过环境变量 `VITE_EDITION=free | full` 产出「免费体验版」与「付费完整版」，绝不拆分两套仓库；免费版产物与 SW 缓存严禁包含完整付费词库。
- **架构解耦**：`src/core/` 零 React、零 DOM、零 Dexie 依赖；`SPS` 视觉引擎单向只读，绝不干预 MGE 状态计算。

---

## Batch 1：MGE 纯逻辑内核 + `ts-fsrs` 适配 + Dexie v2 与双版本数据底座

### 输入文件

- [docs/LEARNING_ENGINE.md](LEARNING_ENGINE.md)
- [docs/WORD_SCHEMA.md](WORD_SCHEMA.md)
- `src/data/studyDb.ts`（R0 基线）

### 允许修改范围

- `package.json`、`package-lock.json`（仅引入 `ts-fsrs@6.0.1`）
- 新增 `src/core/memory/`、`src/core/session/`、`src/core/reading/`、`src/core/stats/`
- 更新 `src/data/`、`data/`、`tests/`

### 核心工程目标

1. **接入 `ts-fsrs@6.0.1`（禁止与会话策略双重调度）**：在 `src/core/memory/schedulerAdapter.ts` 显式导入 `ts-fsrs/models/fsrs-6`（锁定 `FSRS-6` 默认 21 权重、`desiredRetention = 0.90`，关闭其内部重复分钟级短期步长），仅接收经核对的最终有效回忆事件（`Again`/`Hard`/`Good`），并暴露基于 `ts-fsrs/reschedule` 的 `replayHistory`。
2. **集中配置与自动会话编排（QUICK & DEEP）**：落地 `src/core/memory/config.ts`（`MGE_CONFIG`）、`mgeEngine.ts`（单次最终有效调度幂等锁、速记核对纠错不双写、提前查看词条取消独立成功资格）与 `queueBuilder.ts`（速记 2 次带释义接触 + 1 次无提示检测、精学渐进深度、已会跳过仍检测、小队列间隔不足自动延后、逾期防饥饿保底席位）。
3. **Dexie v1 → v2 无损升级与 Repository 抽象**：
   - 将 R0 `studyRecords`（5 词旧记录）在 `version(2).upgrade()` 中无损迁入 `senseProgress`（含 `schedulerModel: 'FSRS-6'`、`schedulerConfigVersion: 'mge-fsrs6-v1'`）。
   - 新增 `reviewLogs`、`sessionSnapshots`、`userSettings`、`downloadedChunks` 表；注册 `on('versionchange')` 处理多标签页并发打开。
   - 实现 `backupService.ts`：版本化 JSON 导出与导入（Schema 校验、体验版→完整版按稳定 `senseId` 承接、日志去重、覆盖/较新合并）。
4. **工程验证种子词库与双版本构建隔离**：
   - 建立符合 `WORD_SCHEMA.md` 的 12–20 词高质量工程验证包（含 R0 五词 + 体验短文）与 `data/editions/free/`、`data/editions/full/` 目录骨架。
   - 在 `vite.config.ts` 实现 `VITE_EDITION=free | full` 条件分包与 Workbox 隔离，编写构建后断言脚本验证 `free` 产物不含 `full` 词包。
   - 编写词库 Schema 自动质检脚本（检查 `senseId` 唯一、长词 `syllableBreaks`、`clozeAnswer` 匹配、干扰项不冲突、`visualRef` 合法）。

### 必跑测试与验收条件

- Vitest 全量通过 `LEARNING_ENGINE.md` **17 项核心用例（TC-01–TC-17）**。
- Vitest 通过 Dexie v1→v2 迁移、并发 `versionchange`、事务失败回滚、备份导出清空后 100% 恢复测试。
- `npm run typecheck && npm run lint && npm test && npm run build` 全绿，且验证 `ts-fsrs` 在 Vite 8 浏览器构建无 Node 内置模块报错。

---

## Batch 2：Semantic Poster System（SPS）视觉引擎与三主题/三动效基础设施

### 输入文件

- [docs/SEMANTIC_POSTER_SYSTEM.md](SEMANTIC_POSTER_SYSTEM.md)
- [docs/DESIGN_SYSTEM.md](DESIGN_SYSTEM.md)
- `prototypes/art-direction-v2/`（作为当前视觉、材质光影与去卡片化排版基准）

### 允许修改范围

- `src/styles/`、`src/features/poster/`

### 核心工程目标

1. **单词即海报一体化框架**：落地 `PosterStage`（Art Layer / 一体化无卡片排印 Content Layer / 固定底部 Thumb Dock），严格消除圆角释义卡片、AI 红蓝光晕与工程黑话；在精学（DEEP）较密文本场景下自动柔化背景艺术层透明度（`0.52`）。
2. **原创材质与构图原型库**：将经过 R1.2 视觉验收的 `progress`、`obstacle`、`pledge` 原创 SVG 材质光影构图（及后续扩展原型）模块化迁入 `src/features/poster/`。
3. **阶段门控与主动回忆防泄题**：强制保证 `recall` 与 `objective` 阶段**物理不挂载 Art Layer SVG 与内联笔触**并切换至中性无关联底色；核心中文释义直接排布于画布并保证高对比度。
4. **三主题 + 三动效 + 无障碍自适应**：独立外观设置支持「艺术（默认）/ 专注白底 / 舒适夜间」与「丰富跃动 / 轻柔 / 关闭（自动同步 `prefers-reduced-motion`）」；高频点击可随时中断动画；320–430px 视口确保中文主标题不拆断「艺术」。

### 必跑测试与验收条件

- 单元测试验证：在 `recall` 与 `objective` 阶段渲染树中不存在任何语义 SVG 或专属色板类名。
- 桌面浏览器模拟 320 / 390 / 430 CSS px 实测：全部 12 类词无横向溢出、核心 Dock 位置零跳动、触控热区 ≥ 44×44 px。

---

## Batch 3：完整 P0 产品闭环 UI（首页、学习、完整词条抽屉、词汇成篇、统计与设置）

### 输入文件

- [docs/PRD.md](PRD.md)
- [docs/LEARNING_ENGINE.md](LEARNING_ENGINE.md)

### 允许修改范围

- `src/app/`、`src/features/{onboarding,home,study,reading,stats,settings}/`、`public/`、`index.html`

### 核心工程目标

1. **编辑主义首页与四场景入口**：落地去 AI 光晕的「星期八号」品牌首页及 `速记 QUICK` / `精学 DEEP` / `刷词 FLOW` / `成篇 STORY` 四入口、断点续学与独立外观面板；免费版（50 词）提供克制购买入口，完整版提供五大考试词书与学习路径切换。
2. **自适应学习闭环（零手动阶段切换）**：接入自动会话状态机，速记落地「下一个 → 下一个 → 没想起来/想起来了 → 核对与一键纠错」闭环，精学落地渐进例句/搭配/词形与三档有效自评；随时可查「完整词条」抽屉且回忆前偷看自动取消独立成功资格；集成原生发音降级与完成页真实小结。
3. **词汇成篇模块**：内置原创短文 + 本地近期词匹配 + 目标词高亮/点词看核心义/逐句译文显隐 + 语境填空（结果写入客观统计）+ 自由选词一键复制外部 AI 提示词（零实时 API 调用）。
4. **三分统计与设置备份**：清晰分列主观自评、客观检验与跨日回忆统计；提供 JSON 备份导出/导入迁移界面、主题与动效设置、PWA 更新温和提示与开源/词库署名页。

### 必跑测试与验收条件

- 端到端闭环验证：首次引导 → 完整学习流（含主动回忆防泄题、难词补测、完整词条查看、客观校验）→ 完成页三分统计 → 词汇成篇填空与提示词复制 → 导出备份、重置并导入恢复。
- 网络面板核查：离线状态下 0 外部 API 请求、0 外链字体/图片/CDN 请求。

---

## Batch 4：双构建验证、工程验证版验收与真机清单交付

### 允许修改范围

- 测试脚本、构建修复、`docs/ACCEPTANCE.md`、`docs/PROGRESS.md`、新增 `docs/R2_HANDOFF.md`

### 核心工程目标

1. 分别执行 `VITE_EDITION=free npm run build` 与 `VITE_EDITION=full npm run build`，验证双产物隔离、Workbox 预缓存清单、断网刷新可用、跨版本 SW 更新不丢 IndexedDB 数据。
2. 执行 `npm run typecheck`、`npm run lint`、`npm run format:check`、`npm test`、`npm audit --omit=dev`。
3. 输出 `docs/R2_HANDOFF.md`，诚实列出已完成桌面验证项与待人工执行的真机 iOS/Android、HTTPS 托管、正式词库内容填充、商标与商业合规验收项。
