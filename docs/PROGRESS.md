# 项目进度

## R0 · 2026-12-03

- 完成 React/TS/Vite/Dexie/Workbox 工程初始化、五词原型、IndexedDB v1、PWA 离线及桌面 Chrome 验证，验收通过（见 [R0_HANDOFF.md](R0_HANDOFF.md)）。

## R1 · 2026-12-03

- 完成认知科学证据表、MGE 初版架构、词库规范初稿、两套静态风格原型（纸墨纪 / 暮光刻录）及交接文档（见 [R1_DELIVERY_REPORT.md](R1_DELIVERY_REPORT.md)）。

## R1.1 · 2026-12-03（本轮完成）

- **科学机制集中修订（[LEARNING_ENGINE.md](LEARNING_ENGINE.md)）**：实查 npm registry 核验 `ts-fsrs@6.0.1`（MIT + `srs-kit` BSD-3-Clause），显式隔离包版本与 `FSRS-6` 算法版本；修订 `Again/Hard/Good` 精准中文文案；将渐进展示改为「默认路径 + 完整词条随时可查」；集中管理 `MGE_CONFIG` 参数；补充逾期防饥饿席位、1/2 词与重复点击幂等边界、取消机械 8 字释义限制并建立统计三分法。
- **产品与五大考试词库重构（[PRD.md](PRD.md)、[WORD_SCHEMA.md](WORD_SCHEMA.md)）**：取消 12 月 8 日强制发布期限；确立「背单词，本来就是一种艺术」品牌定位；设计单代码库双构建（免费体验版 30–50 词 + 付费完整版五大考试词库）及统一主库/分包离线/备份迁移规格。
- **原创动态视觉系统与原型（[VISUAL_RESEARCH.md](VISUAL_RESEARCH.md)、[SEMANTIC_POSTER_SYSTEM.md](SEMANTIC_POSTER_SYSTEM.md)、[prototypes/semantic-poster/](../prototypes/semantic-poster/index.html)）**：建立 Semantic Poster System，交付 12 词可交互动态海报原型（含 5 个 R0 词、17 字母长词、抽象纯排版降级词、多义词、主动回忆零泄题切换、艺术/专注/夜间三模式、丰富/轻柔/关闭三档动效及连续 12 词巡览）。
- **最终交接与检验（[R2_IMPLEMENTATION_SPEC.md](R2_IMPLEMENTATION_SPEC.md)、[R1_1_HANDOFF.md](R1_1_HANDOFF.md)、[PENDING_DECISIONS.md](PENDING_DECISIONS.md)）**：整理 Codex 四批次集中开发规格并打包待拍板决策清单；完成 320/390/430 CSS px 桌面浏览器模拟移动端实测与全仓库 `typecheck`/`lint`/`format:check`/`test`/`build` 核验。未触碰正式 `src/` 代码。

## R1.2 · 2026-12-03（本轮完成）

- **用户视觉参考实读**：完整逐张读取 `design-references/` 全部 20 张参考截图，提炼图文一体直排、纸感肌理与建筑投影纵深等核心设计规律（无 `DESIGN_DNA.md`）。
- **定向艺术重构与自适应交互原型（[prototypes/art-direction-v2/](../prototypes/art-direction-v2/index.html)）**：重构去 AI 光晕的编辑主义品牌首页（四入口 `QUICK / DEEP / FLOW / STORY`，320px 不拆断「艺术」）；精打磨 `progress`、`obstacle`、`pledge.` 三张无卡片一体化语义海报；实现全自动速记（2 次接触 + 间隔无提示检测 + 核对一键纠错 + `已会` 跳过仍测 + 小队列自动延期）与精学（深度渐进 + 三档有效自评 + 偷看词条取消独立成功资格）状态机；捕获并自审 320 / 390px 真实渲染截图。
- **R1.2 定向修复（基于检查点 `e300e17`）**：① 将首页重构为全出血沉浸式 `DAY 08` 海报 + 悬浮液态玻璃主胶囊与模式条（支持 `@supports` 降级，实测 320 / 390 / 430px 截图通过）；② 定位并根除 `ABC → ABC → ABC` 固定轮播，在 12 词上实现「滚动活跃词窗 + 四级优先级带 + 固定种子 PRNG」动态交错队列并实测全分支轨迹。未触碰 `src/` 及配置文件。

## 下一轮（等待验收 → R2 Codex 集中实施）

当前**暂停进入 `src/` 编码**，等待产品负责人验收 `prototypes/art-direction-v2/index.html` 与截图并批复 [PENDING_DECISIONS.md](PENDING_DECISIONS.md) 后，由 Codex 按 [R2_IMPLEMENTATION_SPEC.md](R2_IMPLEMENTATION_SPEC.md) 分 4 个批次实施。

## R2-A · 2026-12-03

- 完成 FSRS-6、义项状态、动态会话、Dexie v2 迁移、版本化备份合并与双构建隔离。包含 15 词开发样本及最小调试入口。
- 视觉验收继续约束 R2-B。真实设备、商业词库、授权、托管和正式 UI 仍需后续验收。详见 [R2-A 交接](R2_A_HANDOFF.md)。

## R2-A 验收收口 · 2026-12-03

- 完成速记状态机、FSRS 首胜、尾部队列以及备份迁移复验，修复时钟回拨后「已会」记录无法恢复的问题。
- 原 TC-01 至 TC-12 正文未能恢复。替代映射和现存交互差异见 [验收矩阵](R2_A_ACCEPTANCE_MATRIX.md)，待产品负责人确认。R2-A 正式验收仍开放。

## R2-B 工程骨架 · 2026-12-03

- 基于 `e76de78` 创建 `checkpoint/r2b-start` 和 `r2b/product-foundation`，保留原型和工作区已有改动。
- 已接入四页、学习状态、备份、统计与 PWA。R2-A 替代映射及 D1–D3 待确认，正式视觉待集成。见 [R2-A 收口](R2_A_FINAL_CLOSURE.md) 与 [R2-B 交付](R2_B_HANDOFF.md)。

## R2-C 视觉与业务整合 · 2026-12-03

- 已接入 Antigravity 编辑式摄影与排印、直达真实会话、设置及词书覆盖进度。继续使用已验证的 FSRS-6、Dexie v2 与备份。
- R2-C 工程验证、真实浏览器结果及发布边界见 [R2-C 交接](R2_C_HANDOFF.md)。

## R4 工程基线与产品收口（2026-12-04）

- 开工状态已保护于 `checkpoint/r4-start`，基线和缺口审计先提交为 `d453528`。正式输入及 staging 清单 559 项 SHA-256 均复核通过。
- 实现独立刷词与成篇，既有背诵、记忆算法、Dexie 和备份照常。隔离索引测试 58 项，实际工作区 66 项，构建及双版本隔离通过。
- 发布阻塞仍是词库审校与授权、质量门禁发布接线、真机 PWA。详见 [R4 交接](R4_HANDOFF.md)。

## R5 词书导入 · 2026-12-05

- 审计 550 个页面、21,151 条可见记录，五套词书独立入库 20,924 个词头。双构建隔离通过。
- 高考原件缺五个编号，两条 `#VALUE!` 行保持隔离。考研 upgrade 的音标待复核。详见 [导入报告](../reports/vocab-import-r5/VOCAB_IMPORT_REPORT.md) 与 [R5 交接](R5_HANDOFF.md)。

## R5.1 质量终审进展 · 2026-12-05

- 五套词书 21,151 个可见源记录及 20,924 个 R5 词头全量对照。新版测试词库含 20,923 个词头。内容终审尚未达到发布标准。
- [词库质量报告](../reports/vocab-quality-r5-1/VOCAB_QUALITY_FINAL_REPORT.md)记录修复和待复核，[学习流程审计](../reports/vocab-quality-r5-1/LEARNING_FLOW_AUDIT.md)记录只读核验及 R5.2 差异。
