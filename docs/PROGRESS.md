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

## R1.3 · 2026-12-03（本轮完成）

- **真实浏览器国际设计调研（[VISUAL_RESEARCH.md](VISUAL_RESEARCH.md)）**：实访 9 个国际一线平面/动态/人机交互页面（Studio Feixen、Pentagram、Codrops SVG Clip-Path / MERSI / Hub、Apple HIG Materials、It's Nice That、Awwwards Art Direction；并如实记录 `dia.tv` 跨源 ORB 拦截及部分 Demo MP4 卡顿教训），交叉提炼跨媒介视觉原则与移动端性能护栏。
- **可商用本地化 CC0 摄影素材库（[ASSET_LICENSES.md](ASSET_LICENSES.md)）**：通过 Wikimedia Commons API 逐项核验 CC0 1.0 许可并本地化压缩 5 张全出血摄影图至 `prototypes/art-lab/assets/`（总计 632 KiB，单张均值 126 KiB），严格隔离 A 组参考图与 B 组可商用素材。
- **跨媒介动态海报实验室（[prototypes/art-lab/index.html](../prototypes/art-lab/index.html)）**：基于 Git 检查点 `7bed2bc` 新建独立实验原型，交付沉浸式山雾摄影 `DAY 08` 首页（Apple HIG 控件层液态玻璃）及 7 张跨媒介独立艺术指导海报（`rain` 实拍雨窗 + 60.9 FPS 光学水滴 Canvas、`sunlight` 密林光束 + 60.8 FPS 金色浮尘、`bloom` 毛茛花摄影 + 不损拼读的前景花瓣边缘遮罩、`progress` 极简白楼梯画廊、`pledge.` 零图片湿墨渗染笔触、`tension` 钴蓝半调弹性交互动态字、`nevertheless` 抽象词纯黑白编辑排印），完整复用 R1.2 动态交错队列与主动回忆零泄题机制。
- **逐像素视觉自审与返工优化**：在桌面 Chrome Headless 模拟 320 / 390 / 430 CSS px 视口捕获 14 张截图并逐一肉眼检查，主动发现并修复 `bloom` 花瓣遮挡字母 `m` 及音频胶囊层级、`rain` 水滴描边偏圆润卡通、`nevertheless` 字号体量与 Story 词数文案 4 项问题后复测全过。同步更新 [SEMANTIC_POSTER_SYSTEM.md](SEMANTIC_POSTER_SYSTEM.md)、[DESIGN_SYSTEM.md](DESIGN_SYSTEM.md)、[R2_IMPLEMENTATION_SPEC.md](R2_IMPLEMENTATION_SPEC.md)、[DECISIONS.md](DECISIONS.md)、[PENDING_DECISIONS.md](PENDING_DECISIONS.md) 并交付 [R1_3_HANDOFF.md](R1_3_HANDOFF.md)。未触碰 `src/`、数据库实现与构建配置。

## 下一轮（等待验收 → R2 Codex 集中实施）

当前**暂停进入 `src/` 编码**，等待产品负责人体验验收 `prototypes/art-lab/index.html` 与 14 张实测截图并批复 [PENDING_DECISIONS.md](PENDING_DECISIONS.md) 后，由 Codex 按 [R2_IMPLEMENTATION_SPEC.md](R2_IMPLEMENTATION_SPEC.md) 分 4 个批次实施。

## R2-A · 2026-12-03

- 完成 FSRS-6、义项状态、动态会话、Dexie v2 迁移、版本化备份合并与双构建隔离。包含 15 词开发样本及最小调试入口。
- 视觉验收继续约束 R2-B。真实设备、商业词库、授权、托管和正式 UI 仍需后续验收。详见 [R2-A 交接](R2_A_HANDOFF.md)。

## R2-A 验收收口 · 2026-12-03

- 完成速记状态机、FSRS 首胜、尾部队列以及备份迁移复验，修复时钟回拨后「已会」记录无法恢复的问题。
- 原 TC-01 至 TC-12 正文未能恢复。替代映射和现存交互差异见 [验收矩阵](R2_A_ACCEPTANCE_MATRIX.md)，待产品负责人确认。R2-A 正式验收仍开放。

## R2-B 编辑式视觉系统与数字单词杂志原型 · 2026-12-03（本轮完成）

- **真实浏览器国际编辑/电影主视觉调研**：新增实访 CSS Design Awards、A24 Films 与 Kinfolk Magazine，结合既有 9 个国际站点与 `design-references/` 20 张参考图，提炼无卡片画布、暖白美术馆纸面（`#F3F2EE`）、电影暗部负空间与 1px 建筑细线原则（工作区无 `DESIGN_DNA.md`）。
- **可商用 CC0 摄影素材库扩展（[ASSET_LICENSES_R2B.md](ASSET_LICENSES_R2B.md)）**：新增核验并本地化 `obstacle-facade.jpg`（粗野主义混凝土建筑）与 `solitude-fog.jpg`（雾中悬索桥钢缆），与既有 5 张 CC0 摄影合共 7 张全出血资产（合计 949 KiB），零外链运行。
- **双编辑式构图方向同词对比（[prototypes/r2b-visual/compare.html](../prototypes/r2b-visual/compare.html)）**：以相同 3 词（`sunlight / obstacle / pledge.`）并排对比「方向 A · 胶片画报（Editorial Cinema）」与「方向 B · 建筑策展（Swiss Monograph Folio）」，给出「胶片画报为主魂、建筑策展为骨架」的融合推荐。
- **高保真数字单词杂志原型（[prototypes/r2b-visual/index.html](../prototypes/r2b-visual/index.html)、[DESIGN_SYSTEM_R2B.md](DESIGN_SYSTEM_R2B.md)）**：完整实现首页、速记、精学、刷词、成篇 5 大界面，覆盖摄影叙事 / 空间艺术 / 字体艺术三大支柱 8 个代表词、防连续重复视觉编排队列、三级动效（首次展示 / 日常背诵 / 静态降级）与主动回忆零泄题；严格遵守英文单词零拉伸变形铁律（实测 8 词均 `matrix(1, 0, 0, 1, ...)`）。在桌面 Chrome 实测 320 / 390 / 430px 捕获 16 张截图、59.8–59.9 FPS 光学 Canvas 与 0 控制台报错。未触碰 `src/`、数据库与工程配置。

## R2-B 工程骨架 · 2026-12-03

- 基于 `e76de78` 创建 `checkpoint/r2b-start` 和 `r2b/product-foundation`，保留原型和工作区已有改动。
- 已接入四页、学习状态、备份、统计与 PWA。R2-A 替代映射及 D1–D3 待确认，正式视觉待集成。见 [R2-A 收口](R2_A_FINAL_CLOSURE.md) 与 [R2-B 交付](R2_B_HANDOFF.md)。

## R2-B 词库生产 · 2026-12-03（第 01 批交付）

- **来源审计**：核验并留档 3 个可商用来源（CMUdict BSD-2、ipa-dict MIT、Britfone MIT 备用），明确列出 ECDICT/商业词典/教辅/真题的禁用理由，NGSL·NAWL·Wiktionary 的 CC BY-SA 边界标为待决策。五大考试词表规模只作「公开常见值·待核验」，未冒充官方统计。
- **生产流水线（[data/delivery/r2-wordlib-v1](../data/delivery/r2-wordlib-v1/README.md)）**：`authoring/` 人工撰写 → `build.mjs` 装配稳定 `wordId`/`senseId`、按词性选读音、自动门禁 → `validate.mjs` 独立复检（含 Schema 字段白名单）。任一阻断问题即非零退出，不会产出「像成品」的文件。
- **第 01 批数据**：四级 A–C 段 60 词 / 78 义项，18 个多义词；分层 foundation 22 / core 26 / extended 12；美式音标 60/60、英式 53/60。全部 `auto_checked`，词频一律 `unverified/null`。
- **实际发现并修复**：8 处例句变形未登记、4 处词表弱元音泛化、2 处词性—重音错配（conduct/combine）、1 处非标准次重音（abstract）、53 条英式重音标记位置机械归一化。修完后 CMUdict 交叉核对仅余 6 处记法差异。
- **实测**：`build` 与 `validate` 均 0 错误 0 告警；产物经 `createCatalog` 真实调用通过（full/core_first/foundation_boost 三路径 78 候选，分层排序正确）；`npm run typecheck` 通过，`npm test` 44 项通过。未触碰 `src/`、数据库与构建配置。
- **待关闭**：五考试大纲未核验、中文内容未做第二人审校、音标缺第三方审校、英式缺 7 词、`LexiconBundle.purpose` 类型无法表达生产包。详见 [未解决问题清单](../data/delivery/r2-wordlib-v1/audit/06-open-issues.md)。

## R2-B 词库生产 · 第 02 批（2026-12-03 续）

- **扩产**：四级主库 60 → **241 词 / 268 义项**（A 96 / B 60 / C 85），tier foundation 95 / core 116 / extended 30，词性 n. 131 / v. 94 / adj. 32 / adv. 5 / prep. 6。四级覆盖率 **241/4500 ≈ 5.4%**。
- **审校流程可执行化（[review/](../data/delivery/r2-wordlib-v1/review/README.md)）**：`review-sheet.mjs` 按固定种子抽 50 条（18.7%）生成 CSV；`apply-review.mjs` 回收 verdict，错误率 >2% 整批退回、≤2% 才把 `reviewStatus` 升为 `human_reviewed`。两条路径均用合成表实测（全 approve → 通过；3 条 reject → 6.0% 不通过、退出码 1）。
- **门禁结果**：`build` 与 `validate` 均 0 错误 0 告警；Schema 字段白名单通过；`createCatalog` 真实调用 268 候选、分层路径正确。第 02 批新增修复：4 处变形未登记、6 处长词音节切分、5 处上游音标弱元音/重音误配。
- **产物**：`bundle-cet4-partial.json` / `master-lexicon-cet4-partial.json` / `exam-book-cet4-partial.json`（词书 ID `book_cet4_partial_v1`，明确为**部分覆盖**）。
- **下一步**：四级 D–Z 段（剩余约 4200 词，按 180–300 词/批，约 15–23 批）→ 六级增量 → 考研增量 → 高考 → 中考。每批必须走「build + validate + 抽检 + apply-review」四步。

## R2-B 词库生产 · 第 03 批（目标轮 1）

- **扩产**：241 → **414 词 / 442 义项**（A 96 / B 60 / C 85 / D 86 / E 87），tier 136/213/65，四级覆盖率 **9.2%**。
- **自动化**：新增 `scripts/report.mjs`，一条命令重算覆盖率、质量统计、README 统计块与 MANIFEST，终结「每批手改五份文档」的数字漂移。
- **门禁**：build/validate 0 错误 0 告警；修复 4 处变形未登记、12 处长词音节切分、3 处过短例句；`createCatalog` 442 候选通过。
- **抽检表**：重新生成 50 条（442 义项的 11.3%），等待 verdict。
- **下一批**：F–G 段（约 150–200 词），继续「build + validate + report + 抽检」循环。

## R2-B 词库生产 · 第 04 批（目标轮 2）

- **扩产**：414 → **569 词 / 597 义项**（A 96 / B 60 / C 85 / D 86 / E 87 / F 91 / G 64），四级覆盖率 **12.6%**。
- **门禁**：build/validate 0 错误 0 告警；修复 7 处变形未登记、1 处过短例句；`createCatalog` 597 候选通过。
- **抽检**：按 597 义项的 10.1% 重新抽样 60 条。
- **下一批**：H–I 段。

## R2-B 词库生产 · 第 05 批（目标轮 3）

- **扩产**：569 → **720 词 / 748 义项**（新增 H 64 / I 87），四级覆盖率 **16.0%**。
- **门禁**：build/validate 0 错误 0 告警；修复 5 处变形未登记、6 处长词音节切分、`hundred` 词性越界（num. → n.）。
- **抽检**：按 748 义项重抽（10% 且 ≥50）。
- **下一批**：J–K–L 段。

## R2-B 词库生产 · 第 06 批（目标轮 4）

- **扩产**：720 → **855 词 / 883 义项**（新增 J 20 / K 18 / L 97），四级覆盖率 **19.0%**。
- **门禁**：build/validate 0 错误 0 告警；修复 2 处变形未登记、1 处过短例句。
- **抽检**：按 883 义项重抽（10% 且 ≥50）。
- **下一批**：M–N 段。

## R2-B 词库生产 · 第 07 批（目标轮 5）

- **扩产**：855 → **1019 词 / 1047 义项**（新增 M 109 / N 55），四级覆盖率 **22.6%**，跨过 1000 词。
- **门禁**：build/validate 0 错误 0 告警；修复 5 处变形未登记、1 处过短例句、1 处单字释义、`nothing` 词性越界（pron. → n.，Schema 无代词）。
- **抽检**：按 1047 义项重抽（10% 且 ≥50）。
- **下一批**：O–P 段。抽检表自 855 词起未再人工填写，建议在 1500 词前完成一次。

## R2-B 词库生产 · 第 08 批（目标轮 6）

- **扩产**：1019 → **1233 词 / 1261 义项**（新增 O 41 / P 173），四级覆盖率 **27.4%**。
- **门禁**：build/validate 0 错误 0 告警；修复 7 处变形未登记、2 处长词音节切分；`nothing` 之外再确认 `own` 例句已改正（首稿误写占位句）。
- **下一批**：Q–R 段。

## R2-B 词库生产 · 第 09 批（目标轮 7）

- **扩产**：1233 → **1358 词 / 1386 义项**（新增 Q 13 / R 112），四级覆盖率 **30.2%**，跨过 30% 线。
- **门禁**：build/validate 0 错误 0 告警；修复 5 处变形未登记；确认 `rain` 已存在（README 免费词）故未重复收录。
- **下一批**：S 段（S 是最大字母段之一，预计一批做完主要动词/名词）。

## R2-B 词库生产 · 第 10 批（目标轮 8）

- **扩产**：1358 → **1599 词 / 1627 义项**（S 段 241 词），四级覆盖率 **35.5%**。
- **门禁**：build/validate 0 错误 0 告警；修复 10 处变形未登记、4 处长词音节切分、`secure` 首稿占位例句。
- **下一批**：T–U 段。

## R2-B 词库生产 · 第 11 批（目标轮 9）

- **扩产**：1599 → **1753 词 / 1781 义项**（新增 T 126 / U 28），四级覆盖率 **39.0%**。
- **门禁**：build/validate 0 错误 0 告警；修复 3 处变形未登记、4 处长词音节切分、1 处单字释义。
- **下一批**：V–W 段（V 少、W 多）。

## R2-B 词库生产 · 第 12 批（目标轮 10）

- **扩产**：1753 → **1874 词 / 1902 义项**（新增 V 36 / W 85），四级覆盖率 **41.6%**。
- **门禁**：build/validate 0 错误 0 告警；修复 4 处变形未登记、1 处长词音节切分。
- **下一批**：X–Y–Z 收尾 A–Z 首轮，随后转入五考试增量与题库。

## R2-B 词库生产 · 第 13 批（目标轮 11）

- **扩产**：1874 → **1950 词 / 1978 义项**（X–Y–Z 收尾 + A 段补漏 62 词），四级覆盖率 **43.3%**，**A–Z 26 个字母全部覆盖**。
- **修复工程缺陷**：`buildBook` 用原始 headword 推导 tier 键，遇到 `x-ray` 这类含连字符的词头会失配（tier undefined），已改为统一 `toWordId()`；同步修正 `W01` 的 wordId 校验。
- **门禁**：build/validate 0 错误 0 告警；修复 2 处变形、5 处长词音节切分、`x-ray` 释义混入拉丁字母（Schema 不允许）。
- **下一批**：开始第二批——六级增量与考研增量（需先从公开词表构造差集），或继续四级低频词。

## R2-C 视觉与业务整合 · 2026-12-03

- 已接入 Antigravity 编辑式摄影与排印、直达真实会话、设置及词书覆盖进度。继续使用已验证的 FSRS-6、Dexie v2 与备份。
- R2-C 工程验证、真实浏览器结果及发布边界见 [R2-C 交接](R2_C_HANDOFF.md)。

## R2-D 词库质量门禁 · 2026-12-03

- 已建立独立的只读 P0–P5 门禁，稳定复现 1,950 词／1,978 义项基线，排除制作目录中尚未合并的 113 词。严格基线因现存问题返回 1。命令、判定规则和复验见 [运行说明](../tools/lexicon-quality/README.md)。

## R3 词库预生产 · 第 1 轮（2026-12-04）

- **环境与基线复核**：`r2c/editorial-integration` @ `73aa3da`；正式词库 1950 词 / 1978 义项、候选 113、多读音 328、合并义项 704（括号内并列不计）、词形覆盖 4.9%、重复例句 36 组、缺英式 113、音标告警 1853 —— **全部重新计算，未沿用历史结论**。
- **staging 建立**（[staging/](../staging/README.md)）：来源登记、统一主库派生、CET4/CET6 候选、整改映射、质量报告、检查点。与正式库严格隔离，只读派生。
- **来源调查**：取得 CET4/CET6 词表快照（6100+/1693 条，来自《全国大学英语四、六级考试大纲（2016 修订版）》第三方镜像，仓库 MIT、原文版权归考试委员会 → `rights_unclear`）；考研/高考/中考**未取得官方原件**，标记 `blocked_no_source`，未生成任何词条。
- **范围比对**：CET4 词表展开斜杠并列并归一拼写后，现有 1950 词中 1938 命中、12 越界、缺失候选 4272；CET6 列表为增量口径，新增候选 1711。
- **整改映射**：P1 704 条拆分给出旧/新 `senseId` 映射建议（旧 ID 保留，新义项顺延编号），状态 `proposed`，未落库。
- **发布就绪**（[release-readiness.md](../staging/quality-reports/release-readiness.md)）：五套词库均不可发布；CET4 仅可内部测试。
- 未修改正式词库、MANIFEST、Schema；`bundle` SHA-256 与 MANIFEST 一致。

### R3 第 1 轮补充（来源调查结果修正）

- **高考**：取得第三方 3500 词表（仓库 MIT、内容出处未注明，`rights_unclear`），**仅抽取词头** 3606 个：与主库重合 1602，新增候选 **2004**；未复制其音标/释义/例句。官方课标原件仍缺。
- **考研**：唯一可得词表 `exam-data/NETEMVocabulary`（基于 2024 大纲 5530 词）为 **CC BY-NC-SA 4.0** —— NC 禁商业、SA 传染，与本项目不兼容。**登记权利、不生产候选**；解除条件为取得官方大纲原件或可商用授权词表。
- **中考**：无全国统一词表，需先定地区，维持 `blocked_no_source`。
- 来源登记状态：`rights_unclear` 3 个（CET46 镜像、高考第三方、中考）、`noncommercial_sharealike` 1 个（考研）、`machine_checked` 1 个（主库派生）。

### R3 第 2 轮（2026-12-04）

- **CET4 首批候选生产**：`staging/wordbooks/cet4/batch-01.json`，60 词（全部来自 CET4 词表缺失段，释义/搭配/例句为原创），状态 `proposed`。
- **批次门禁落地**：`staging/tools/check-batch.py` 实现任务书第六部分 10 类检查；批次 01 **60/60 通过**，报告 `staging/quality-reports/batch-R3-CET4-B01.{json,md}`，含批次 SHA-256。
- **音标建议**：`batch-01-pronunciation.json` 由 ipa-dict 自动填入（`machine_checked`，未按词性核对，多读音风险同 P0）。
- **检查点**：`CP-R3-02`。质量报告已并入批次统计；README 与发布就绪报告同步。
- 未改动正式词库、MANIFEST、Schema；未合并候选。

### R3 第 3 轮（2026-12-04）

- **批次 02**：`staging/wordbooks/cet4/batch-02.json`，60 词（C 段收尾 44 + D 段 16），全部来自缺失候选；门禁 60/60。
- **词形变化建议**：新增 `staging/tools/enrich-inflections.py`，为批次 01/02 共 120 词生成 `*-inflections.json`：规则可推 → `proposed`（96 条）；不规则/双写/复数易错 → `needs_dictionary_check`（10 条）；不可数名词与副词 → `not_applicable`（14 条）。**不猜不规则形式**。
- **门禁增强**：`check-batch.py` 增加第 11 项词形校验（完整性、待核条目不得预填、不适用需说明），两批均通过。
- 累计候选 120 词，全部 `machine_checked`，未进正式库。

### R3 第 4 轮（2026-12-04）

- **批次 03**：`staging/wordbooks/cet4/batch-03.json`，60 词（E 段），门禁 60/60；词形建议 proposed 50 / 待核 2 / 不适用 8。
  - 生产中被门禁拦下 1 例：`enrol` 无 ipa-dict 美式读音（源只收 `enroll`），改用 `enroll` 后通过。
- **缺失范围抽样**：`staging/quality-reports/scope-sample-200.json`。200 词样本中基础词 144（72%）、派生 56（28%）；外推真实缺失基础词 ≈3076、派生 ≈1196。据此可知 CET4 完整化工作量远大于「4272 个词头」的直观感受。
- **P0 修复预案**：`staging/remediation/p0-fix-proposal.md`，给出 `live`/`lead` 的精确 authoring 覆盖字段、复验命令与风险；**未执行**。特别标注：跑 `build` 会一并并入未构建的 b3/c3 113 词，执行前必须决策。
- 累计候选 180 词（3 批），全部 machine_checked，正式库未变。

### R3 第 5 轮（2026-12-04）

- **批次 04**：`staging/wordbooks/cet4/batch-04.json`，60 词（F 段 40 + G 段 20），门禁 60/60；词形 proposed 50 / 待核 1 / 不适用 9。
  - 门禁拦下 1 例：`flesh` 释义「肉」仅 1 个汉字，改为「果肉」后通过。
- **113 词决策备忘**：`staging/remediation/pending-113-decision.md`。核查出两个此前未暴露的事实——113 词中 **107** 在 CET4 缺失候选内、**6** 越界；且其中 **13 个** 与 staging 批次 01–04 重复。结论建议 **暂不并入**（保持 1950 基线），并给出 A/B/C 三选项与风险。
- 累计候选 240 词（4 批），正式库未变。

### R3 第 6 轮（2026-12-04）

- **批次 05**：`staging/wordbooks/cet4/batch-05.json`，60 词（H 段 30 + I 段 30），门禁 60/60；词形 proposed 41 / 待核 4 / 不适用 15。
- **可执行 Schema 预览包**：新增 `staging/tools/export-bundle-preview.py`，把 5 批 300 词导出为 `LexiconBundle` 形状（`edition: full`、`purpose: development`、`provenance.reviewStatus: draft`），**不写入正式库**。
  - 用真实代码验证：`createCatalog()` 解析成功，`candidates(full)` 返回 300 条、唯一词头 300、全部含 `senseId`，音标 300/300。
  - 这一步证明候选数据**能被产品代码直接消费**，而不是停留在自定义 JSON。
- 累计候选 300 词（5 批），正式库未变。

### R3 第 7 轮（2026-12-04）

- **批次 06**：`staging/wordbooks/cet4/batch-06.json`，60 词（I 段 48 + J 段 12），门禁 60/60；词形 proposed 43 / 待核 1 / 不适用 16。
  - 两个真实问题被拦下：①`jetlag` 在 ipa-dict 中无读音（源只有 `jet lag`），替换为 `justification` + `just`；②批次条目一度只有 59（漏计 1 个），补齐后 `count` 与数组一致。
- **预览包扩至 360 词**：`bundle-preview.json`，`createCatalog()` 复核通过，candidates 360 条。
- 累计候选 360 词（6 批），正式库未变。

### R3 第 8 轮（2026-12-04）

- **CET6 首批内容**：`staging/wordbooks/cet6/batch-01.json`，60 词（A 段：abide / abrupt / absurd / adjacent / adverse / alleviate / allocate / ambiguous / amend…），门禁 60/60；词形 proposed 45 / 待核 2 / 不适用 13。这是第一次把生产流水线跑在第二套考试上。
- **门禁加固**（重要）：
  - 新增 `count` 声明数与实际条目数比对；
  - 失败时**非零退出**（此前只打 "failed" 却 exit 0，CI 不会中断）；
  - 用负例验证：`count=61`+实际 60 → 退出码 1；正例 → 0。
  - `check-batch.py` 按 `batch.exam` 选择候选范围表，支持多考试。
- **多考试预览包**：`staging/wordbooks/bundle-preview.json` 420 词 / 2 词书；`createCatalog()` 对 `book_cet4_preview_v1`（360）与 `book_cet6_preview_v1`（60）均返回正确候选数。

### R3 第 9 轮（2026-12-04）

- **高考首批内容**：`staging/wordbooks/gaokao/batch-01.json`，60 词（含基础词 air/apple/arm/art 与中级词 academy/accelerate/acquaintance/astronomy…），门禁 60/60；词形 proposed 49 / 待核 1 / 不适用 10。
- 门禁拦下 3 条：`aeroplane` 无 ipa-dict 美式读音（源用 airplane）→ 换 `actress`；`anchor`/`arrow` 单字释义 → 改「船锚」「箭头」。
- **三词书预览**：`bundle-preview.json` 480 词 / 3 词书（cet4 360 / cet6 60 / gaokao 60），`createCatalog()` 全部解析，candidates 数与 entries 一致。

### R3 第 10 轮（2026-12-04）

- **中考来源检索（失败，如实记录）**：两次检索均未找到可用开源词表；5 个候选站点（renrendoc / 百度文库 / 小红书 / 公众号 / linux.do）因授权不明全部拒绝。检索过程与拒绝理由写入 `staging/source-register/zhongkao.json` 的 `searchLog`，**不生成任何词条**，维持 `blocked_no_source`。
- **CET4 批次 07**：`batch-07.json` 60 词（K 段 11 + L 段 49），门禁 60/60；词形 proposed 48 / 待核 8 / 不适用 4。
  - 门禁拦下 5 条：3 个单字释义（knot/lick/lump）、1 个无音标词（knowhow）、1 个搭配含所有格导致词头匹配失败（landlord's）。
- **预览包扩至 540 词 / 3 词书**，catalog 全部解析。

### R3 第 11 轮（2026-12-04）

- **考研与中考来源打通**：找到 `KyleBing/english-vocabulary`（**BSD-3-Clause**，允许商业使用），内含考研、初中等词表。
  - 仅抽取**词头**做范围比对，不复制其中文释义与音标（出处未注明）。
  - 考研：5047 个唯一词头 → 主库已含 1577，新增候选 **3472**。
  - 中考：1987 个唯一词头 → 主库已含 1147，新增候选 **851**。
  - 权利状态记为 `permissive_headwords_only`：许可允许商用，但内容出处未核实，因此只使用事实性词头。
- **五考试范围首次齐备**：CET4 4272 / CET6 1711 / 考研 3472 / 高考 2004 / 中考 851（均为候选词头，非已生产词条）。
- 更新 `postgraduate`、`zhongkao` 的 STATUS 与来源登记；NETEM（CC BY-NC-SA）继续存档但排除。

### R3 第 12 轮（2026-12-04）

- **五套考试全部有内容**：新增 `postgraduate/batch-01.json`（60 词）与 `zhongkao/batch-01.json`（60 词），门禁均 60/60。
  - 考研词选：abound / abundance / accelerate / accordance / adolescent / affluence 类中高频词。
  - 中考词选：able / about / afraid / although / article / autumn 类基础词（面向基础薄弱用户）。
- **共享词条模型验证**：导出器发现同一词（如 academy）同时属 CET4 与考研时会被去重丢弃——已改为「词条唯一 + 词书归属独立」，最终 **599 个唯一词条支撑 660 个词书条目（61 个跨书共享）**，五本词书 `catalog` 解析全部通过。这正是任务要求的主库/归属分离模型。
- 门禁拦下 5 条（ache 搭配不匹配、also/bag/ball 单字释义、bear 已在主库）。

### R3 第 13 轮（2026-12-04）

- **多义项管线打通**：批次格式新增可选 `senses[]`，门禁逐义项校验，导出按 `.s1..sN` 生成 `senseId`。
- **批次 08**：`cet4/batch-08.json` 65 词 / 70 义项（L–M 段），含 5 个双义项词条（mode/mount/organ/outline/output），门禁 70/70。
  - 检查器修复：CVC 双写未识别导致 `nod` 的例句 `nodded` 被判失败（改为 `h+c+ed` 规则）。
  - `enrich-inflections.py` 支持多义项条目（取首义项词性）。
- **预览包**：652 唯一词条 / 657 义项 / 5 词书 / 713 词书条目，catalog 全部解析。

### R3 第 14 轮（2026-12-04）

- **P1 义项拆分提案落地**：`staging/remediation/p1-split-batch-01.json`，15 个正式库多义词（miss / match / matter / mind / master / mark / market / move / notice / object / offer / order / line / list / load）拆为 **30 个义项**，状态 `proposed`。
  - 规则：旧 `senseId` 保留（历史 FSRS 归第一义项），新义项 `.s2` 从零开始；释义不得再含「；」。
  - 新增独立校验器 `staging/tools/check-split-proposal.py`：检查 ID 冲突、词性、释义长度、例句含词头且不与正式库重复。
  - 校验拦下 4 条：3 个例句与正式库重复、1 个单字释义。修正后 issues 为空。
- 说明：这批词正是审计 P1 里的合并义项样本（如 miss「错过；想念」），提案给出了可落库的具体拆分，但**未修改正式库**。

### R3 第 15 轮（2026-12-04）

- **免费 50 词体验包**：`staging/wordbooks/free-trial-selection.json`（22 foundation + 28 core，全部来自已产出词条，不新增内容）；导出为第 6 本词书 `book_free_trial_preview_v1`（`category: free_trial`），catalog 解析 50 条。
- **P1 拆分提案 02**：`staging/remediation/p1-split-batch-02.json`，15 词 / 30 义项，校验通过。
  - 关键判断：**近义并列不拆**（如「绝对的；完全的」「充足的；丰富的」），只拆真实不同义项（acquire 获得/习得、admission 入场/录取、authority 权威/当局）。
  - 校验拦下 10 条例句与正式库重复——说明我在写"第一义项"时不自觉地复用了原文，已逐条改写。
- 预览包：652 词条 / 657 义项 / **6 词书** / 763 条目。

### R3 第 16 轮（2026-12-04）

- **CET6 批次 02**：60 词（A–B 段：aesthetics / affirmation / alleviate 系 / arc / arena / artifact / ascertain / aspire / atlas / audit / augment…），门禁 60/60。
- 门禁拦下 3 条：`ape`/`arc` 单字释义；`auctioneer` 搭配含所有格（`auctioneer's`）——**这是所有格匹配问题第二次出现**，已记入待办：检查器应统一处理 `'s`。
- **发布就绪报告刷新**：712 词条 / 717 义项 / 6 词书；五考试候选范围 12310；P1 提案 30 词；可发布词库仍为 0。
- 预览包：`createCatalog()` 对 6 本词书全部解析通过。

### R3 第 17 轮（2026-12-04）

- **检查器所有格修复**：`contains_headword` 统一去除 `'s` 与撇号，`landlord's`/`auctioneer's` 不再误报；全 10 个批次回归通过。这是同一类误报第二次出现后的一次性根治。
- **P1 拆分提案 03**：`staging/remediation/p1-split-batch-03.json`，15 词 / 30 义项（care / channel / character / charity / degree / dear / declare / defend / department / earth / element / entertain / experience / fail / desperate），校验通过。
- P1 提案累计：**45 词 / 90 义项**。

### R3 第 18 轮（2026-12-04）

- **P1 拆分提案 04**：`p1-split-batch-04.json`，15 词 / 30 义项（fairly / event / essential / equal / energy / eliminate / dirt / develop / desk / deliver / dead / casual / cartoon / catch / complain），校验通过。
- **P1 提案累计 60 词 / 120 义项**，索引见 `staging/remediation/p1-proposals-index.json`（含各文件 SHA-256）。
- 校验拦下 4 条例句重复，其中 `event` 连改两次才通过——说明"第一义项复用原文"是稳定出现的偏差，必须靠硬校验兜住。

### R3 第 19 轮（2026-12-04）

- **中考批次 02**：60 词（b 段基础：beautiful / because / begin / between / birthday / blackboard / bread / breakfast / bridge / brush / buy…），门禁 60/60；词形 proposed 43 / 待核 7 / 不适用 10。中考词书累计 120 词。
- 门禁拦下 **8 个单字释义**（bed/bell/bird/book/bowl/bridge/brush/buy）——基础词最容易写成单字，已统一补到 2–4 字。
- 预览包：772 词条 / 777 义项 / 6 词书 / 883 条目，catalog 全部解析。

### R3 第 20 轮（2026-12-04）

- **高考批次 02**：60 词（aboard / abolish / accessible / agricultural / algebra / allowance / analyze 系 / appointment / assessment / astronomer / batch 02…），门禁 60/60；词形 proposed 42 / 待核 2 / 不适用 16。高考词书累计 120 词。
- 门禁拦下 4 条，其中 **`analyze`/`apologize` 已存在于正式库**（美式拼写），属“看似新词、实则重复”，已移除并补入 beer/bingo/beginning。
- 预览包：832 词条 / 837 义项 / 6 词书 / 943 条目，catalog 解析通过。

### R3 第 21 轮（2026-12-04）

- **考研批次 02**：60 词（abdomen / acrobat / aerial / allegiance / ambitious / amplifier / appraisal / archaeology / attorney / auditorium / automation / aviation / axis / bacterium / ballot / bankrupt / banquet / barren / bewilder / blueprint / blunder…），门禁 60/60；词形 proposed 44 / 待核 3 / 不适用 13。考研词书累计 120 词。
- 至此**五套考试词书全部达到 120 条以上**（CET4 473 / 其余各 120），预览包 892 词条 / 897 义项 / 6 词书 / 1003 条目，catalog 全部解析。
- 门禁拦下 axis/barrel 单字释义。

### R3 第 22 轮（2026-12-04）

- **P1 拆分提案 05**：15 词 / 30 义项（figure / light / log / net / note / party / pick / plant / play / point / pound / present / quarter / range / rest），校验通过。
- **P1 累计 75 词 / 150 义项**，索引 `staging/remediation/p1-proposals-index.json` 已刷新（含各文件 SHA-256）。
- **P0 验收脚本**：`staging/tools/verify-p0.py`（只读）。当前运行结果：`live`/`lead` 均不符，退出码 1；修复后应通过并退出 0。修复动作仍需授权。
- 校验拦下 8 条：5 个单字释义（光/灯/网/玩/磅）+ 3 条例句与正式库重复。

### R3 第 23 轮（2026-12-04）

- **CET4 批次 09**：61 词（M–N 段：machinery / magnificent / maintenance / mammal / marathon / mechanism / microscope / microwave / mighty / migrant / misery / missile / monetary…），门禁 61/61；词形 proposed 47 / 待核 1 / 不适用 13。CET4 累计 **534 条目**。
- 门禁拦下 3 条：`meter`/`ministry` 单字释义；**`modernization` 不在 CET4 范围**——词表用英式 `modernisation`，这是又一类"拼写变体导致的假缺词"，换成 `modification`。
- 预览包：953 词条 / 958 义项 / 6 词书 / 1064 条目。

### R3 第 24 轮（2026-12-04）

- **P1 拆分提案 06**：15 词 / 30 义项（game / gift / glass / goal / grade / heart / hunt / image / industry / instant / instrument / interview / gym / gap / globe），**首次一次通过校验**（无例句与正式库重复）。
- **P1 累计 90 词 / 180 义项**，索引已刷新。
- 说明：本轮无新增词条生产，专注整改数据；正式库未动。

### R3 第 25 轮（2026-12-04）

- **CET4 批次 10**：60 词（O–P 段：obedience / obligation / occupation / opponent / optimism / oral / orientation / ornament / orphan / outbreak…），门禁 60/60；词形 proposed 44 / 待核 0 / 不适用 16。CET4 累计 **594 条目**。
- **发现并修复一个静默数据丢失缺陷**：导出器 glob 写的是 `batch-0[0-9]`，**漏掉 batch-10 且不报错**，导致该批 60 词完全没进预览包（词条数停在 953）。改为 `batch-*.json` + 正则过滤后：953 → **1013 词条**，CET4 534 → 594。
  - 教训：批次编号进入两位数时，任何 `0[0-9]` 写法都会静默截断；已在脚本中改为不限位数的匹配。
- 门禁拦下 `overhear`/`overtake`：例句用了不规则过去式（overheard/overtook），检查器只认规则形式 → 改写例句，而不是放宽规则。
- 预览包：1013 词条 / 1018 义项 / 6 词书 / 1124 条目，catalog 全部解析。

### R3 第 26 轮（2026-12-04）

- **CET4 批次 11**：60 词（P–Q 段：packet / parade / paradox / parallel / parliament / participant / particle / passionate / password / patience / pedestrian / penalty / perception / permission / perspective / pessimism / philosophy / physician / pillar…），门禁 60/60；词形 proposed 54 / 待核 1 / 不适用 5。
- **验证上一轮 glob 修复**：CET4 条目 594 → **654**（正好 +60），确认 batch-11 已正确纳入预览包，两位数批次不再被静默跳过。
- 门禁拦下 2 条：`paw` 单字释义；`persuade` **已在正式库且不在缺失候选**（重复词），移除并补 `pessimist`/`physicist`。
- 预览包：1073 词条 / 1078 义项 / 6 词书 / 1184 条目。

### R3 第 27 轮（2026-12-04）

- **候选词条自审抽样**（首次对自己产出的数据做质量判读）：固定种子从 1153 条义项中抽 30 条，逐条核对「释义—搭配—例句」一致性。
  - 结果：通过 26（86.7%）、需打磨 3（10%）、实质错误 1（3.3%）。
  - 外推：全部候选词条约 **38 条实质错误、115 条需打磨**。
  - 典型实质错误：`astray` 释义「迷路」，但例句 “One letter went astray” 意为「信件寄丢了」——**结构门禁无法发现这类语义错位**。
  - 偏差声明：审阅者与生产者同源，错误率估计偏低，真实值应不低于此。
- 报告：`staging/quality-reports/self-audit-01.{json,md}`。

### R3 第 28 轮（2026-12-04）

- **回补自审发现的 4 条问题**（均改 staging 批次，不改正式库）：
  - `ethic`：释义「伦理」→「道德准则」，搭配补全为 `a strong work ethic`
  - `financial`：释义「财务的」→「资金的」，与例句 `financial support` 对齐
  - `arrogance`：搭配 `his arrogance` → `show arrogance`（原为所有格短语，不构成搭配）
  - `astray`：释义「迷路」→「寄丢」，与例句 `One letter went astray` 对齐
- **检查器补规则**：释义禁止中文逗号（与「；、」同等对待），全批次回归通过。
- **产出《候选词条自查清单》**：`staging/authoring-checklist.md`，把自审暴露的 6 类问题写成可执行自查项（释义-例句一致、搭配可替换、释义口径、单字释义、例句复用、拼写变体假缺词）。
- 三条受影响批次重新过门禁均 60/60；预览包 1073 词条不变（仅内容修正）。

### R3 第 29 轮（2026-12-04）

- **CET4 批次 12**：60 词（R–S 段：rabbit / radical / rally / ratio / rational / readily / realm / reap / rebel / recall / receipt / recession / recite / recognition / recommendation / recovery / recruit / refine / reflection / reform / regulate / reinforce / religion / remote / render / renew / renovate / repay…），门禁 60/60；词形 proposed 45 / 待核 5 / 不适用 10。
- **按《自查清单》撰写**：逐条核对释义-例句一致性、搭配可替换性，本批一次通过结构门禁。
- **二次抽查**：从本批随机抽 15 条人工判读，**15/15 通过**（首轮 30 条为 26 通过 / 3 需打磨 / 1 实质错误）。
  - 已声明局限：样本更小、撰写时已对照清单，与首轮不可直接比较，仅作方向性观察。
- 预览包：1133 词条 / 1138 义项 / 6 词书 / 1244 条目。

### R3 第 30 轮（2026-12-04）

- **高考批次 03**：60 词（b 段：armchair / attraction / bonus / bookmark / bookshelf / botany / boundary / brake / brand / broadcast / brochure / bucket / buffet / burial / butcher…），门禁 60/60；高考词书累计 180。
- **R3 状态总览**：`staging/R3-STATUS.md`，汇总 30 轮的数据规模、考试范围完成度、质量状态、许可状态与未完成项；明确结论「可测试、可追溯、不可发布」。
- 门禁拦下：`button` 例句与正式库重复；`best-seller`/`body-building`/`boat-race` 因词表写作双连字符导致范围校验失败，已替换。
- 累计：1193 词条 / 1198 义项 / 6 词书 / 1304 条目。

### R3 第 31 轮（2026-12-04）

- **CET6 批次 03**：60 词（blackmail / bleach / blink / boycott / breach / brigade / brink / bronze / bruise / buffer / bureaucracy / burglary / calcium / cannon / canoe / capsule / captive / caravan / cardinal / carve / casualty / catastrophe / cathedral / celebrity / census / ceramic / chant / chapel / choir / chord / chronic…），门禁 60/60。CET6 词书累计 **180**。
- 门禁拦下 3 条：`brigade`/`calcium` 单字释义；`carve` **已在正式库**（第 N 次假缺词）→ 换 `clan`。
- 累计：1253 词条 / 1258 义项 / 6 词书 / 1364 条目。

### R3 第 32 轮（2026-12-04）

- **考研批次 03**：60 词（caress / carrier / cassette / catalog / cautious / cellar / censorship / chaos / characteristic / cherish / chorus / circuit / circumference / circumstance / civilian / civilisation / clarity / classic / classical / classification / clergy / climax / clockwise / clone / closet / clumsy…），门禁 60/60。考研词书累计 **180**。
- 门禁拦下 3 条：`cent`/`claw` 单字释义；`clown` 不在考研候选表（凭记忆挑词又踩坑）→ 换 `clumsy`。
- 累计：1313 词条 / 1318 义项 / 6 词书 / 1424 条目。

### R3 第 33 轮（2026-12-04）

- **中考批次 03**：60 词（calculator / camel / carrot / cheap / check / chemistry / chopsticks / chore / cinema / clean / clerk / clever / climb / coach 系 / coin / cola / collect / college / comedy / comfortable / communicate / competition…），门禁 60/60。中考词书累计 **180**。
- **五套词书全部达到 180 条以上**：CET4 714 / CET6 180 / 高考 180 / 考研 180 / 中考 180，加免费包 50，共 **1484 条目**。
- 门禁拦下 4 条：3 个单字释义（cat/cloud/coal）；`center` 已在正式库 → 换 cough/countryside/courage。

### R3 第 34 轮（2026-12-04）

- **产出《合并 Runbook》**：`staging/MERGE-RUNBOOK.md`，把 staging → 正式库的路径拆成四阶段（P0 → P1 → 候选词条 → 重签 MANIFEST），每阶段给出命令、判据、回滚方式。
- 三个必须提前知道的风险写进 Runbook：
  1. **`build` 会一并并入 `words-b3/c3` 的 113 词**（1950 → 2063），执行前必须先决定去留；
  2. `report.mjs` 与 `review-sheet.mjs` 执行顺序颠倒会导致 MANIFEST 哈希失配（当前那 1 处不一致的成因）；
  3. P0 与 P1 不宜同轮落库（回滚面差异大）。
- 基线记录进检查点：1950 词 / 1978 义项 / bundle SHA-256。

### R3 第 35 轮（2026-12-04）

- **CET4 批次 13**：60 词（S–T 段：sack / sacrifice / salesman / satisfactory / scandal / scarce / scatter / scenery / scholarship / scissors / scope / scratch / script / sector / semester / seminar / sensitive / sequence / shelter / shortage / shrink / shuttle…），门禁 60/60。CET4 累计 **774 条目**。
- 门禁拦下 3 条单字释义（sew/shell/shrimp），改为缝补/外壳/小虾后通过。
- 累计：1433 词条 / 1438 义项 / 6 词书 / 1544 条目。

### R3 第 36 轮（2026-12-04）

- **新增批次总账**：`staging/tools/build-batch-index.py` 生成 `BATCH-INDEX.json/.md`，逐批记录编号、考试、条目/义项、来源、状态、SHA-256 与门禁结果。
  - 25 个批次 / 1506 条目 / 1511 义项；**门禁 25/25 通过，SHA 不一致 0**。
  - 对账：批次条目 1506 → 预览唯一词条 1433，**73 个词跨考试共享**（同词多书属设计预期，非重复）。
- 至此每个批次都有独立的 SHA 与门禁记录，符合任务书「每批必须有编号/时间/数量/来源/状态/SHA」的要求。

### R3 第 37 轮（2026-12-04）

- **P1 拆分提案 07**：15 词 / 30 义项（host / hurt / illustrate / impact / institute / interpret / introduce / heat / hire / hold / horrible / heavy / greet / govern / grasp），校验通过。
- **P1 累计 105 词 / 210 义项**（7 个提案文件），旧 `senseId` 全部保留，未落库。
- 校验拦下 1 条：`heat` 释义「热」为单字 → 改「热量」。

### R3 第 38 轮（2026-12-04）

- **CET4 批次 14**：60 词（T–U 段：tablet / tackle / tangible / taxation / technician / tedious / telescope / temper / temple / tense / terminal / terrify / textbook / textile / theft / therapy / thermometer / thesis / thrive / thrust / tighten / timber / tissue / tobacco / tolerate / toll / torch…），门禁 60/60。CET4 累计 **846 条目**。
- 门禁拦下 2 条单字释义（thread/ton）。
- 批次总账刷新：**26 批 / 1566 条目 / 门禁 26/26 / SHA 不一致 0**。
- 预览包：1493 唯一词条 / 6 词书 / 1604 条目。

### R3 第 39 轮（2026-12-04）

- **第二次自审抽样**：仅抽自查清单启用后撰写的 7 个批次（CET4 12–14、CET6/考研/中考/高考 03），固定种子抽 30 条。
  - 结果：通过 **28**（93.3%）/ 需打磨 2（6.7%）/ 实质错误 **0**。
  - 第一轮（清单前）为 26 / 3 / 1。两轮均由同一模型判读，存在同源盲区，差异仅作方向性参考，**不构成「错误率归零」的结论**。
  - 剩余 2 条：`chancellor` 释义未限缩语境（大学校长 vs 大臣）；`thrive` 释义「兴旺」与例句「植物茂盛」略偏。
- 报告：`staging/quality-reports/self-audit-02.{json,md}`。

### R3 第 40 轮（2026-12-04）

- **修正自审 02 的两条问题**：`chancellor` 释义限缩为「大学校长」；`thrive` 释义改「茂盛」，与植物例句对齐。
- **CET4 批次 15**：60 词（U–V 段：uncertain / uncover / underestimate / undergo / underground / undermine / undertake / undoubtedly / unemployed / unity / upgrade / upload / vacant / vague / valid / variable / vegetarian / vendor / venture / verify / veteran / veto / viewpoint / violate / virtue / visa / vitamin / vivid…），门禁 60/60。CET4 累计 **906 条目**。
- 门禁拦下 4 条：`undergo`/`undertake` 例句用了不规则过去式（underwent/undertook），检查器只认规则形式 → 改写例句；`versus`/`vinegar` 单字释义。
- 累计：27 批 / 1626 条目 / 1553 唯一词 / 6 词书 1664 条目。

### R3 第 41 轮（2026-12-04）

- **检查器支持连字符词头**：`well-known` / `well-being` / `well-off` 此前被切成 `well` + `known` 导致匹配失败。现比对时去掉连字符，**全 28 批次回归通过**。
  - 这次选择修检查器而不是改词：连字符词本来合法，改词等于向工具妥协。
- **CET4 批次 16**：60 词（V–W 段：vapor / volcano / voluntary / voyage / vulnerable / wardrobe 系 / warehouse / warrior / waterproof / weaken / wealthy / weave / webcast / weekday / weird / well-being / well-known / whale / whereas / whistle / widen / widespread / wildlife / willpower / withstand…），门禁 60/60。CET4 累计 **966 条目**。
- 门禁另拦 3 个单字释义（wax/whereas/wolf）。
- 累计：28 批 / 1686 条目 / 1613 唯一词 / 6 词书 1724 条目。

### R3 第 42 轮（2026-12-04）

- **CET6 批次 04**：60 词（coral / cordial / corporal / correlate / corrode / counterfeit / courtesy / cradle / crave / credibility / crip 系 / culminate / curfew / custody / cynical / dazzle / deadlock / debris / debut / decimal / deduce / defer / degrade / delicacy / denote / depict / deplete / deploy / depot / derail / designate / desolate…），门禁 60/60。CET6 累计 **240**。
- **检查器新增 `meaning_no_latin`**：`degenerate` 的释义被我误写成「degenerate 恶化」（混入英文），结构检查原本放行。新增规则后全 29 批次回归通过。这是释义层第 3 类被发现的缺陷（前两类：单字、含分隔符）。
- **重要观察**：CET4 的"基础词池"明显变薄（按后缀排除派生词后，W–Z 只剩 47 个、且多为功能词），后续生产重心应转向 CET6/考研/高考/中考。
- 累计：29 批 / 1746 条目 / 1673 唯一词 / 6 词书 1784 条目。

### R3 第 43 轮（2026-12-04）

- **考研批次 04**：60 词（C 段逻辑连接与抽象名词群：conference / confidence / confidential / consensus / consequence / consequently / conservative / considerable / consistent / consolidate / conspicuous / constant / constitute 系 / constrain / contemplate / contemporary / context / continual / continuous / contradiction / contrive / controversy / conventional / conversely…），门禁 60/60。考研累计 **240**。
- 这批刻意多选**逻辑连接词与抽象名词**（consequently / conversely / consensus / contradiction），因为考研阅读的第一道坎是"看不出转折与因果"。
- 累计：30 批 / 1806 条目 / 1733 唯一词 / 6 词书 1844 条目。

### R3 第 44 轮（2026-12-04）

- **高考批次 04**：60 词（D 段：curriculum / cushion / custom / daily / damp / darkness / database / daylight / deed / deliberately / dentist / departure / description / dessert / detective / determination / diagram / diploma / disabled / disadvantage / discovery / discrimination / dismiss / disobey / distinction / distinguish / distribute / disturb / diverse / divorce…），门禁 60/60。高考累计 **240**。
- 门禁拦下 3 个单字释义（deer/dip/dog）。
- 累计：31 批 / 1866 条目 / 1793 唯一词 / 6 词书 1904 条目。

### R3 第 45 轮（2026-12-04）

- **中考批次 04**：60 词（E–F 段：elementary / elephant / enough / entertainment / escalator / etiquette / everyday / exam / exhibition / factory / family / fisherman / flu / foreigner / found / freeze / friendship / frustrate / furniture / future…），门禁 60/60。中考累计 **240**。
- **里程碑：五套考试词书全部达到 240 条以上**（CET4 966 / 其余各 240），免费包 50。
- 门禁拦下 3 条：`favorite` 已在正式库（第 N 次假缺词）→ 换 `friday`；`five`/`four` 单字释义。
- 累计：32 批 / 1926 条目 / 1853 唯一词 / 6 词书 1964 条目。

### R3 第 46 轮（2026-12-04）

- **CET6 批次 05**：60 词（E–F 段：elasticity / elicit / eligible / eloquent / embark / embody / emigrate / empirical / enact / endorse / entail / entity / envisage / epidemic / epoch / equation / eradicate / erode / errand / erupt / escalate / esteem / evacuate / evade / evaporate / evoke / exempt / exotic / expedition / expire / extinct / extract / extravagant / fabricate / fabulous…），门禁 60/60 一次通过。CET6 累计 **300**。
- 累计：33 批 / 1986 条目 / 1913 唯一词 / 6 词书 2024 条目。

### R3 第 47 轮（2026-12-04）

- **考研批次 05**：60 词（D 段：denial / density / dependence / deprive / descendant / descent / desperate 系 / detach / detain / deteriorate / deviate / diagnose 系 / diameter / dictate / differentiate / diffuse / diligent / dilute / diminish / diplomatic / discern / discharge / disclose / discourse / discrepancy / discriminate / disguise / dismay / dispatch / disperse / displace / disposal / dispose / dispute / disregard / disrupt / dissolve / distinct / distort / distress / district / disturbance…），门禁 60/60 一次通过。考研累计 **300**。
- 累计：34 批 / 2046 条目 / 1973 唯一词 / 6 词书 2084 条目。

### R3 第 48 轮（2026-12-04）

- **高考批次 05**：61 词（E–H 段：framework / freedom / frequent / frighten / frontier / frost / fuel / function / fundamental / funeral / gale / garlic / gifted / giraffe / gradually / graduation / grandchild / granddaughter / grandparents / gravity / grocer / guidance / gymnastics / handful / handkerchief / handwriting / harmless / hay / headteacher / helicopter / helmet / herb / hibernate / hillside / hometown…），门禁 61/61。高考累计 **301**。
- 门禁拦下 3 个单字释义（frost/gram/hawk）。
- 累计：35 批 / 2107 条目 / 2034 唯一词 / 6 词书 2145 条目。

### R3 第 49 轮（2026-12-04）

- **中考批次 05**：60 词（H–S 段：professional / province / purse / recipe / recorder / relative / restroom / retell / riddle / robot / rocket / saying / scared / scarf / schoolbag / shampoo / shark / silk / singular / skate / sleepy / slice / snowy / sofa / sour / southeast / speaker / spider / stream / subway / suggestion / suitcase…），门禁 60/60。中考累计 **300**。
- 门禁一轮拦下 6 条，其中 **4 个是假缺词**（`prize`/`program`/`realize`/`size` 已在正式库，美式拼写），换为 4 个序数词。
- **里程碑：五套考试词书全部达到 300 条以上**（CET4 966 / CET6 300 / 高考 301 / 考研 300 / 中考 300），免费包 50。
- 累计：36 批 / 2167 条目 / 2094 唯一词 / 6 词书 2205 条目。

### R3 第 50 轮（2026-12-04）

- **第 50 轮对账**：新增 `staging/tools/build-reconciliation.py`，从实际文件计算四张表，输出 `staging/reconciliation-50.json` 与 `staging/RECONCILIATION-50.md`。
  - 数据：正式库 1950 词 / 1978 义项；staging 36 批 / 2167 条目 → **2094 唯一词 / 2099 义项 / 6 词书 2205 条目**。
  - 字段覆盖（staging）：美式音标 **99.6%**（正式库 100%）、词形变化 **78.4%**（正式库仅 4.9%）。
  - 质量：门禁 **36/36**，SHA 不一致 0；自审 01（26/3/1）、自审 02（28/2/0）；**人工审校 0**。
  - 许可：CET46 镜像与高考 = `rights_unclear`；考研/中考 = `permissive_headwords_only`。
  - 整改：P0 未修；P1 105 词 / 210 义项未落库。
- 未改 DECISIONS：本轮无产品级决策确认，「分层生产」仍属待研究，不写入已确认项。

### R3 第 51 轮（2026-12-04）

- **首个多义项批次**：`staging/wordbooks/cet4/batch-17.json`，30 词 / **60 义项**，每词 2 个真实不同义项（bracket 括号/支架、bolt 螺栓/逃跑、code 代码/准则、core 核心/果核、crown 王冠/牙冠、drill 钻头/演练、drum 鼓/油桶、fund 基金/资助…）。
- **端到端验证通过**：`check-batch`（60/60）→ `enrich-inflections` → `export-bundle-preview`。预览包出现 **35 个多义词条**，`crane` 的 `w_crane.s1/s2` 各自有独立释义、搭配、例句。
- 意义：这条链路此前只跑单义项；现在证明「一义项一释义」模型可以真正落到数据里，而不只是 P1 提案里的 JSON。
- 门禁拦下 5 处单字释义（column/crane/drum×2/horn）。
- 累计：37 批 / 2197 条目 / 2124 唯一词 / 2159 义项 / 6 词书 2235 条目。

### R3 第 52 轮（2026-12-04）

- **CET4 批次 18（多义项）**：30 词 / 60 义项（pin 别针/固定、pit 深坑/果核、plug 插头/堵住、poll 民调/投票、pump 水泵/打气、punch 拳打/打孔、sketch 素描/概述、sleeve 袖子/套筒、span 跨度/持续、spark 火花/引发、spill 洒出/泄露、spin 旋转/纺线、spray 喷雾/喷洒、spur 马刺/激励、stack 堆放、stake 木桩/赌注、stem 茎干/源于、straw 稻草/吸管、strip 条带/脱去、stroke 中风/笔画、swallow 吞下/燕子、trunk 树干/后备箱、tune 曲调/调音、nail→strap/rod/nap…），门禁 60/60。
- 门禁拦下 9 处：`nail` **已在正式库**、`loop`/`wedge` **不在候选表**（假缺词 3 个），以及 3 处单字释义。
- 预览包多义词条：35 → **62**。
- 累计：38 批 / 2227 条目 / 2154 唯一词 / 6 词书 2265 条目。

### R3 第 53 轮（2026-12-04）

- **CET6 批次 06（混合格式）**：30 词 / **42 义项**。其中 12 个词按多义项拆分（convict 定罪/囚犯、flush 冲洗/齐平、fringe 边缘/刘海、fuse 保险丝/融合、gauge 计量器/判断、grid 网格/输电网、grill 烤架/盘问、hinge 铰链/取决于、lever 杠杆/手段、levy 税款/征收、loom 织布机/逼近、lure 引诱/诱惑物），另 18 个单义项。
- **混合格式验证通过**：单义项与多义项可在同一批次共存，门禁 42/42。
- 预览包多义词条：65 → **77**；CET6 累计 **330**。

### R3 第 54 轮（2026-12-04）

- **考研批次 06（多义项，含熟词僻义）**：30 词 / 60 义项。重点取考研阅读常见"熟词僻义"：`count` 计数/重要、`court` 法庭/球场、`draft` 草稿/征兵、`duty` 义务/关税、`prime` 首要的/最佳的、`shot` 射击/照片、`sole` 唯一的/脚底、`strain` 压力/拉紧、`pine` 松树/思念、`pitch` 音高/投掷…
- 门禁 60/60（修正 3 处单字释义后）。
- 预览包多义词条：77 → **107**；考研累计 **330**。
- 累计：40 批 / 2317 条目 / 2244 唯一词 / 6 词书 2395 条目。

### R3 第 55 轮（2026-12-04）

- **高考批次 06**：60 词（I–P 段：multiply / nationality / nationwide / necklace / ninety / nobody / non-stop / northeast / novelist / nowadays / nursery / nutrition / offence / offshore / omelette / optimistic / optional / outspoken / overweight / paddle / pancake / paperwork / parrot / part-time / passive / pension / performer / perfume / pest / photographer…），门禁 60/60。高考累计 **361**。
- 门禁拦下 `organisation`：词表用 `organization` 且已在库 → 换 `porter` / `passer-by`。
- **观察**：高考候选池中多义词稀缺（基础多义词多在正式库中），因此多义项批次以 CET-4 / 考研为主，高考/中考以单义项推进更有效。
- 累计：41 批 / 2347 条目 / 2274 唯一词 / 6 词书 2425 条目。

### R3 第 56 轮（2026-12-04）

- **考研批次 07（混合）**：30 词 / **44 义项**。14 个多义词（sanction 制裁/批准、shaft 竖井/转轴、slope 斜坡/倾斜、sphere 球体/领域、stain 污渍/玷污、stalk 茎秆/跟踪、stitch 针脚/缝制、swing 摇摆/秋千、symptom 症状/征兆、toss 抛掷/辗转、trail 小路/落后、trim 修剪/整齐、vein 静脉/风格…）+ 16 个单义项。
- 门禁拦下 4 条：3 个单字释义（shaft/stitch/toss）、1 个不规则过去式（swung）。
- **重要观察**：中考候选池剩余仅 25 个、且基本是功能词（what/when/who/you）与专名，**中考单义项池已近枯竭**；后续中考只能靠已有 300 条 + 少量补充。
- 累计：42 批 / 2377 条目 / 2304 唯一词 / 6 词书 2455 条目。

### R3 第 56 轮（2026-12-04）

- **考研批次 07（混合）**：30 词 / **44 义项**。14 个多义词（sanction 制裁/批准、shaft 竖井/转轴、slope 斜坡/倾斜、sphere 球体/领域、stain 污渍/玷污、stalk 茎秆/跟踪、stitch 针脚/缝制、swing 摇摆/秋千、symptom 症状/征兆、toss 抛掷/辗转、trail 小路/落后、trim 修剪/整齐、vein 静脉/风格…）+ 16 个单义项。
- 门禁拦下 4 条：3 个单字释义（shaft/stitch/toss）、1 个不规则过去式（swung）。
- **操作事故**：修正脚本只按多义项结构遍历，遇到单义项条目抛 `KeyError: 'senses'` 中止，导致首轮修正未生效；改为兼容两种结构后通过。教训：混合批次必须两种结构都处理。
- **重要观察**：中考候选池剩余仅 25 个、基本是功能词与专名，**中考单义项池已近枯竭**。
- 累计：42 批 / 2377 条目 / 2304 唯一词 / 6 词书 2455 条目。

### R3 第 57 轮（2026-12-04）

- **CET4 批次 19（混合）**：30 词 / **46 义项**。16 个多义词（slim 苗条/渺茫、smash 打碎/扣杀、spoil 宠坏/破坏、squeeze 挤压/紧缩、steer 驾驶/引导、stiff 硬的/生硬的、sting 蜇刺/刺痛、stir 搅拌/激起、stride 大步走/进展、substance 物质/实质、surge 激增/涌动、surgery 手术/诊所、surplus 剩余/过剩、sweat 汗水/出汗、sweep 打扫/席卷…）+ 14 个单义项。
- 门禁拦下 **13 处**（本轮最多）：3 个单字释义、3 个不规则过去式（stung/strode/swept）、**9 个假缺词**（thrift/tickle/tidy/timid/toil/tease/slam/sled/swan 均不在 CET-4 候选表）、1 处同词双义项例句重复。
- 累计：43 批 / 2407 条目 / 2334 唯一词 / 6 词书 2485 条目。

### R3 第 58 轮（2026-12-04）

- **CET6 批次 07**：48 词（hypothesis / hypothetical / icon / ideology / ignite / illicit / illiterate / illuminate / immerse / imminent / impair / impart / imperative / impetus / imprison / inaugurate / incorporate / incumbent / incur / indebted / indefinite / indict / indigenous / indignant / indulge / inertia / inflict / infringe / ingenious / ingenuity / inherent / inhibit / inject / inmate / innumerable / insulate / integral / intellect / intelligible / interim / intermittent / interrogate…），**门禁 48/48 一次通过，零返工**。
- **方法变更（本轮最重要）**：不再凭记忆挑词，而是**从候选表按顺序切片取词**。对比第 57 轮（凭记忆）13 处失败含 9 个假缺词，本轮 0 处失败。
  - 结论：选题来源从"记忆"改为"候选表"后，假缺词问题从流程上消失，而不再依赖门禁事后拦截。
- 累计：44 批 / 2455 条目 / 2381 唯一词 / 6 词书 2533 条目。

### R3 第 59 轮（2026-12-04）

- **考研批次 08**：38 词（drastic / drawback / dread / drift / drought / drown / dubious / durable / duration / dwarf / dwell / dye / dynamic / dynasty / eagle / earnest / eccentric / eclipse / economical / edible / editorial / ego / eject / elaborate / elapse / elastic / elevate / embrace / endeavor / endurance / energetic / engagement / enlighten / enthusiastic / employer…），门禁 38/38 一次通过（修正 2 处后）。
- 门禁拦下 2 条：`eagle` 单字释义；`emphasize` **已在正式库**——即使按候选表取词，仍会与正式库交叉，说明该检查不可省。
- 累计：45 批 / 2493 条目 / 2419 唯一词 / 6 词书 2571 条目。

### R3 第 60 轮（2026-12-04）

- **高考批次 07**：54 词（rigid / ripe / ripen / roast / rob / roller / rooster / rot / roundabout / rugby / runner / sailing / saucer / savage / sceptical / schoolmate / seagull / seaman / seashell / seaside / seaweed / secondhand / selfish / semicircle / separately / settler / shabby / sharpener / shaver / shopkeeper / shortly / sickness / sideways / sightseeing / signature / simplify / sincerely / skateboard / skilled / skyscraper / slavery / smelly / smog / snack / sneeze / sniff / snowball / sob / socket / sorrow…），门禁 54/54。
- 门禁拦下 4 条：2 个单字释义、`seize` **已在正式库**、`signify` **不在高考候选表**（我把它当基础词挑了，实际是考研词）。
- **结论**：候选表顺序法能消除"假缺词"，但 `not_in_master`（与正式库撞车）和 `in_scope`（选错考试）两项检查仍必须常开——它们挡的不是记忆问题，是数据边界问题。
- 累计：46 批 / 2547 条目 / 2471 唯一词 / 6 词书 2625 条目。

### R3 第 61 轮（2026-12-04）

- **中期报告**：`staging/MIDTERM-R3-61.json/.md`，由 `build-midterm-report.py` 从实际文件生成：46 批 / 2547 条目 / 2471 唯一词 / 2608 义项 / 6 词书 2584 条目 / 门禁 46/46。
- **发现并修复一个可追溯性缺陷**：门禁报告文件每次运行**覆盖**，历史失败类型全部丢失。中期报告初版因此显示"失败 0 次"——那会误导为"从未失败"。
  - 已给 `check-batch.py` 增加 **append-only 失败日志** `staging/quality-reports/gate-failure-log.jsonl`，并**用一次人为构造的失败批次做负向测试**，确认写入生效（随后清理测试产物）。
  - 报告里明确标注：日志自第 61 轮启用，更早历史不可追溯。
- 各考试覆盖比：CET4 24.4% / CET6 22.1% / 高考 20.7% / 考研 11.5% / 中考 35.2%。

### R3 第 62 轮（2026-12-04）

- **考研批次 09**：53 词（fulfill / fume / fur / furious / furnace / furnish / furthermore / fuss / futile / galaxy / gallop / gasp / generalize / generator / genetics / genre / glacier / glamour / glide / glitter / gloomy / glorious / glow / gorgeous / gossip / governor / grab / grace / graceful / gracious / graphic / gratitude / graze / grease / greenhouse / grieve / grim / grin / groan / gross / guideline / guilt / gulf / gum / hamper / harassment / headquarters / heave / hemisphere / herd…），门禁 53/53。
- 门禁拦下 `harbor`：**已在正式库**（英式 harbour）→ 移除。
- 累计：47 批 / 2600 条目 / 2524 唯一词 / 6 词书 2637 条目。

### R3 第 63 轮（2026-12-04）

- **技术债清理：英美拼写变体归一化**。新增 `staging/tools/normalize-spelling-variants.py`，扫描候选词与正式库的异体拼写重合（-our/-or、-ise/-ize、-re/-ter、-ogue/-og、双写辅音）：
  - 候选池重合：CET4 1（instal↔install）、考研 2（dialog↔dialogue、theater↔theatre）、中考 1。
- **同时发现了自己的一个真缺陷**：考研批次 05 里的 `dialog` **与正式库 `dialogue` 重复**——之前 46 批全过是因为检查器没有变体规则。
  - 已给 `check-batch.py` 新增 `not_variant_of_master` 检查，清除 `dialog`（60→59），**全量 47 批回归通过**。
- 意义：这类重复在预览包里表现为两个词条（`dialogue` 与 `dialog`），用户会看到"两个一样的词"；且 wordId 不同，学习记录会分裂。属于必须修的类型。

### R3 第 64 轮（2026-12-04）

- **CET4 批次 20**：63 词（dull / duly / durability / dusk / dusty / dynamics / earnings / ecological / economics / economist / educational / educator / eggplant / eighteen / eighth / electrical / electrician / electron / electronic / electronics / elegance / elevation / elimination / embarrassment / emergence / emission / emotional / emphatic / employment / encouragement / ending / endless / enforcement / enhancement / enquiry / enrol / enterprising / entertaining / enthusiast / entirety / envious / environmental / equality / equip / equivalent / err / erroneous / establishment / estimation / eternity / ethics / evaluation / eventual / exaggeration / examination / exceedingly / excel…），门禁 63/63。
- 门禁拦下 `election`（已在正式库）→ 移除。
- 累计：48 批 / 2662 条目 / 2586 唯一词 / 6 词书 2699 条目。

### R3 第 65 轮（2026-12-04）

- **CET6 批次 08**：65 词（milestone / militant / militia / mindset / mingle / miniature / mint / missionary / moan / mock / molecule / momentum / monarch / monarchy / monopoly / monotonous / monotony / morale / mortal / mortality / mosquito / mourn / mow / multilateral / multitude / murmur / mute / mutter / naive / navigate / negligence / negligent / negligible / nickname / nil / nitrogen / nominal / nominate / nomination / nominee / nonetheless / noteworthy / notoriety / notorious / notwithstanding / numerical / nurture / oak / oar / oath / obscure / obscurity / observatory / obsess / obsession / obstruct / obstruction / offset / offspring / onset / opaque / oppress / optical / optimal…），门禁 65/65。
- **操作事故**：首次生成时 tuple 元数为 8（多写了 tier）却按 7 解包，脚本抛 `ValueError` 中断，未产生文件。修正后一次通过。已记录：批次写成元组时字段数必须与解包一致。
- 门禁拦下 2 个单字释义（nil/nitrogen）。
- 累计：49 批 / 2727 条目 / 2651 唯一词 / 6 词书 2764 条目。

### R3 第 66 轮（2026-12-04）

- **考研批次 10**：65 词（instability / installation / installment / instantaneous / instrumental / insure / integrate / integrity / intelligence / intensity / intensive / interact / interface / interfere / interference / interior / intermediate / intersection / intervene / intimate / intimidate / intricate / intrigue / intrinsic / intrude / intuition / invade / invalid / invaluable / invariable / invariably / invasion / inventory / inverse / invert / investment / invisible / inward / irony / irrespective / irrigate / irritate / isle / isolate / ivory / jargon / jolly / journalist / judicial / junction / juvenile / kidnap / kidney / kindness / knob / lad / landlady / lantern / lapse / latent / lateral / latitude / layman / layoff…），门禁 65/65。
- 门禁拦下 `labor`：**已在正式库（英式 labour）**，属变体重复 → 移除。
- **里程碑：批次总数达到 50 批**。
- 累计：50 批 / 2792 条目 / 2716 唯一词 / 6 词书 2829 条目。

### R3 第 67 轮（2026-12-04）

- **高考批次 08**：66 词（teamwork / teapot / telegraph / temptation / tentative / thankful / thermos / thrill / thriller / thunderstorm / timetable / tomb / toothache / toothbrush / toothpaste / tortoise / tourism / tournament / tractor / traditional / trainer / tram / translation / translator / transparent / traveler / tremble / triangle / troop / troublesome / tutor / twelve / twentieth / twenty / typewriter / typhoon / typist / unbearable / unbelievable / uncomfortable / unconditional / unconscious / understanding / unfair / unfit / unfold / unfortunate / unhappy / unhealthy / unimportant / universal / unknown / unlike / unmarried / unpleasant / unrest / unsafe / unsuccessful / untrue…），门禁 66/66。高考累计 **481**。
- 门禁拦下 `tiresome`：**不在高考候选表**——源词表里写的是 `tiresomev`（拼写瑕疵）。说明候选池本身带有源数据噪声，`in_scope` 检查是必要的。
- 累计：51 批 / 2858 条目 / 2782 唯一词 / 6 词书 2895 条目。

### R3 第 68 轮（2026-12-04）

- **CET4 批次 21**：70 词（geometric / gloom / goodbye / goose / grammatical / grandchildren / grandfather / grandparent / graphic 系 / grassy / gravitation / gray / grocery / guardian / guitarist / gymnasium / hack / hacker / hairy / halfway / handicapped / happiness / hasten / hateful / hazardous / haze / hazy / heading / headmistress / healthful / heartfelt / heated / heating / hectare / heiress / hell / helpless / hereby / heroic / heroism / hesitant / hesitation / high-tech / highly / hijack / hinder / hindrance / hip / historian / historic / historical / holiness / homeless / homely / honesty / honey / honeymoon / honorable / honorary / hopeful / hopeless / horizon / horizontal / horrify / horror / horsepower / hospitable / hospitality…），门禁 70/70。CET4 累计 **1176**。
- 门禁拦下 1 处单字释义（goose）；另主动规范了 `hell`、`hesitation` 两处表述。
- **里程碑：义项总数达到 3000+**。
- 累计：52 批 / 2928 条目 / 2852 唯一词 / 6 词书 2965 条目。

### R3 第 69 轮（2026-12-04）

- **CET6 批次 09**：69 词（premise / premium / prerequisite / preside / prestige / prestigious / presumably / presume / pretext / prey / probe / profile / prolong / prone / proofread / propaganda / propagate / propel / propeller / prosecute / prosecution / prosper / prosperity / prosperous / protocol / prototype / proximity / psychiatric / psychiatrist / psychiatry / pudding / pumpkin / pyramid / quart / query / quest / quiver / radiant / radiate / radiation / radiator / radioactive / radioactivity / ranch / rash / ratification / ratify / ration / rattle / reassurance / reassure / recede / reciprocal / reckless / reconcile / reconciliation / rectify / recur / recurrence / redundancy / redundant / reel / referee / referendum / refuge / refugee / refund / refutation / refute…），门禁 69/69。CET6 累计 **512**。
- 门禁拦下 `random`（已在正式库）→ 移除。
- **里程碑：义项总数突破 3000**。
- 累计：53 批 / 2997 条目 / 2921 唯一词 / 6 词书 3034 条目。

### R3 第 70 轮（2026-12-04）

- **考研批次 11**：66 词（motivate / mould / municipal / muscular / mysterious / myth / naked / namely / napkin / narrative / nasty / naughty / naval / necessitate / necessity / neutron / nightmare / nostalgic / notable / noticeable / notify / nourish / novelty / nucleus / nuisance / obesity / objective / obsolete / occasional / odour / offensive / operational / optimum / orchard / orderly / organic / organism / organization / oriental / original / orthodox / outer / outfit / outing / outrage / overflow / overhaul / overlap / overpass / overthrow / overturn / overwhelming / owing / owl / oxide / pact / pail / pamphlet / panorama / paradigm / paradise / paralyse / parameter / parasite…），门禁 66/66。考研累计 **581**。
- 门禁拦下 5 条：2 个单字释义（namely/pail）、`neighbour` 不在候选表、`organize` 已在正式库、`overthrow` 例句用不规则过去式 `overthrew`。
- 累计：54 批 / 3065 条目 / 2987 唯一词 / 6 词书 3102 条目 / 义项 3126。

### R3 第 71 轮（2026-12-04）

- **高考批次 09**：59 词（bang / bookstore / cab / cafeteria / canteen / carriage / catalogue / celebration / chairwoman / challenging / changeable / cheerful / cheers / chemical / chemist / cheque / chick / childhood / chips / choke / christian / cigarette / circus / citizen / civilization / cleaner / clearly / click / cloth / co-worker / cock / cocoa / coincidence / coke / collar / colleague…），门禁 59/59。高考累计 **540**。
- **一次 12 条失败的教训**：我只看了候选表切片的前 90 个词，然后"照着印象"继续补词，结果 12 条里大部分 `in_scope` 失败（`colour`/`comment`/`commercial`/`comparison`/`complaint`/`compliment`/`composer`/`concentration`/`confidence`/`confusion`/`congratulations`/`consumer` 都不在高考候选表）。
  - 这不是数据错误，是我的方法错误：**"从候选表取词"必须是逐词取自输出，不能凭记忆扩展**。
  - 已修正为严格取自切片，并补入 3 个确在切片中的词（bookstore / cab / catalogue）。
- 累计：55 批 / 3122 条目 / 3043 唯一词 / 6 词书 3159 条目 / 义项 3181。

### R3 第 72 轮（2026-12-04）

- **新增工具 `staging/tools/pick-slice.py`**：`pick-slice.py <exam> <offset> <count>` 输出候选切片（已排除已用词），作者必须**逐词照抄**。这是把第 71 轮的教训固化成工具，而不是靠记性。
- **CET4 批次 22**：49 词（clue / coarse / coastal / coherence / cohesion / cohesive / coinage / collaboration / collaborative / collective / colon / colonial / colonialism / colonise / colorful / columnist / combat / combative / combination / comma / commander / commencement / commentary / commentator / commerce / commercialise / commitment / commodity / commonplace / commune / communicative / communism / commute / commuter / companionship / comparable / comparative / compass / compatibility / compatible / compelling / compensation / compensatory / competence / competent / competitive / completion / complexity / compliance），**门禁 49/49 零失败**。
- 累计：56 批 / 3171 条目 / 3084 唯一词 / 6 词书 3208 条目 / 义项 3220。

### R3 第 73 轮（2026-12-04）

- **CET6 批次 10**：52 词（sergeant / serial / shatter / shepherd / shield / shipyard / shorthand / shove / showcase / shred / shrewd / shrub / signify / simulate / simulation / simultaneous / sinister / skeptical / skim / skull / slack / slash / slaughter / slot / slum / slump / smuggle / smuggler / smuggling / snail / snap / snatch / sneak / snob / snobbish / sober / sodium / solicit / solicitor / solidarity / solitary / solitude / solo / soothe / sovereign / sovereignty / spaghetti / spear / speciality / specialty / spectacle / spectacular），门禁 52/52（修正 2 处单字释义）。
- 全程使用 `pick-slice.py` 取词，无 in_scope 失败。
- 累计：57 批 / 3223 条目 / 3136 唯一词 / 6 词书 3260 条目 / 义项 3273。

### R3 第 74 轮（2026-12-04）

- **考研批次 12**：51 词（probability / probable / procedure / proceed / proceeding / procession / proclaim / productive / productivity / proficiency / profitable / profound / progressive / prohibit / projector / prominent / promising / pronoun / prophet / proportion / proposal / proposition / prose / prospect / prospective / protein / provided / provision / provoke / prudent / psychology / pub / publication / publicity / puff / pulse / punctual / puppet / purchase / purify / pursue / pursuit / qualification / qualify / qualitative / quantify / quantitative / quarterly / quartz / queer / quench），**门禁 51/51 零失败**。
- 累计：58 批 / 3274 条目 / 3187 唯一词 / 6 词书 3311 条目 / 义项 3324。

### R3 第 75 轮（2026-12-04）

- **CET6 批次 11**：49 词（subscription / subsidise / subsidy / subsistence / subtle / subtlety / sue / suffice / suicidal / suicide / suite / sulfur / summon / superintendent / superstition / superstitious / suppress / suppression / suppressive / surpass / surveillance / susceptible / swamp / swap / symmetric / symmetrical / symmetry / symphony / symposium / syndicate / syndrome / synonym / synthesis / synthesise / synthetic / taboo / tack / tact / tactful / tactic / tan / tangle / tanker / tariff / temperament / tempo / temporal / tempt / tenant），门禁 49/49。
- **里程碑：CET6 达到 613 条，超过 600**。至此三套书过 600（CET4 1225 / 考研 632 / CET6 613）。
- 累计：59 批 / 3323 条目 / 3236 唯一词 / 6 词书 3360 条目 / 义项 3373。

### R3 第 76 轮（2026-12-04）

- **高考批次 10**：59 词（disturbing / dormitory / download / downstairs / downtown / downward / dozen / drawer / drawing / driver / drug / drunk / duck / dumpling / dustbin / easily / east / easter / editor / eight / enjoyable / exact / exactly / existence / expectation / explanation / explorer / extension / extremely / eyewitness / facial / fairness / feast / ferry / fighter / fingernail / firefighter / hibernation / hive / hostess / housewife / housework / howl / hug / hooray…），门禁 59/59。
- **里程碑：高考达到 599 条，四套书全部超过 600**（CET4 1225 / 考研 632 / CET6 613 / 高考 599）。
- **又一次方法事故**：我在切片末尾之外凭印象补了 10 个词，全部 `in_scope`/`not_in_master` 失败。已全部替换为切片内词。
  - 说明 `pick-slice.py` 只能保证"给我的词是对的"，**不能阻止我自己越界加词**。这条需要在下轮固化为流程约束（每批只允许使用切片输出）。
- 累计：60 批 / 3382 条目 / 3295 唯一词 / 6 词书 3419 条目 / 义项 3432。

### R3 第 77 轮（2026-12-04）

- **难度分层（tier）审计**：新增 `staging/tools/audit-tiers.py`，输出 `staging/quality-reports/tier-audit.json` 与 `TIER-AUDIT.md`。
- **发现一个系统性缺陷**：tier 实际上**是按批次给的常量**，不是按词的难度。
  - 绝大多数批次内部 tier 完全单一（CET6 一批全标 extended、中考一批全标 foundation）；
  - 分布严重失衡：CET4 45/510/683、CET6 1/50/562、高考 55/458/86、考研 11/93/528、中考 185/109/6；
  - 同一词在不同考试被标成不同 tier 的有 6 个；
  - 用「词形长度+后缀」的确定性规则比对，与现有标注 **61.4% 不一致**。
- **结论**：`tier` 目前**不能代表难度**，对外不得宣称"按难度分级"。真实分层需词频（BNC/COCA）或考纲分级依据，属**待研究项**。
- 处理：只出审计报告，**未改动任何批次数据**；分层规则需批准后再统一。

### R3 第 78 轮（2026-12-04）

- **高考批次 11**：39 词（incorrect / inland / instruction / interpreter / inventor / irrigation / jewelry / judgement / kangaroo / keeper / kind-hearted / labourer / latest / leading / learned / left-handed / leftover / lemonade / letter-box / liberation / lifetime / literary / living / locust / loudly / loudspeaker / lounge / mailbox / man-made / maple / marble / married / mat / maybe / means / meanwhile / melon / memorize / mentally），门禁 39/39。
- **纪律执行**：本批所有词**严格取自 pick-slice 输出**，不再越界补词（对照第 76 轮 10 条失败）。
- **里程碑：四套书全部 ≥600** —— CET4 1225 / 考研 632 / CET6 613 / **高考 638**；中考 300（候选池枯竭）。
- 累计：61 批 / 3421 条目 / 3333 唯一词 / 6 词书 3458 条目 / 义项 3470。

### R3 第 79 轮（2026-12-04）

- **交付索引**：新增 `staging/tools/build-delivery-index.py` 生成 `staging/DELIVERY-INDEX.md`，按任务书 A–F 归类全部产物，逐项标注路径、规模、可用性，并**校验每个列出的文件是否真实存在**（首次运行时自身文件尚未生成被标 ⚠️，重跑后正常）。
- 索引结论：
  - **可进入正式发布：0 套**（人工审校为 0）；
  - 仅可内部测试：5 套 + 6 词书预览包；
  - 需人工审核：全部 3333 词条；
  - 还缺：人工审校、P0/P1 落库、MANIFEST 重签、真实难度分层。
- 给出「今晚最少操作」五步（113 词去留 → P0 → P1 → 重签 MANIFEST → 抽检签字）。

### R3 第 80 轮（2026-12-04）

- **三份报告口径统一**：新增 `staging/tools/build-status.py`，`R3-STATUS.md` 全部数值由脚本从实际文件计算；重跑 `build-midterm-report.py` 并把输出从 `MIDTERM-R3-61` 更名为 `MIDTERM-R3`（round 字段同步为 80）。
- 三份文档现在一致：`R3-STATUS.md`（状态）、`MIDTERM-R3.md`（中期）、`DELIVERY-INDEX.md`（交付索引）。
- 核对：3333 词 / 3470 义项 / 61 批 / 79 检查点 / 门禁 61/61 / 正式库未变。

### R3 第 81 轮（2026-12-04）

- **合并清单**：新增 `staging/tools/build-merge-plan.py` → `MERGE-PLAN.json/.md`，按「数据完整度 × 许可」双维度分档：
  - A 档（音标+义项齐全）：**3122 条**（其中 2361 条含词形、761 条无词形）；
  - B 档（缺音标）：211 条；C 档（义项不全）：0。
- **⚠️ 重大事实纠正**：核对 `staging/source-register/` 四个登记文件后发现，此前多轮记录的「考研/中考 = BSD-3 permissive_headwords_only」**不符合实际文件**：
  - `SRC-CET46-2016` = rights_unclear
  - `SRC-GAOGAOKO-3500-MIT` = rights_unclear
  - `SRC-ZHONGKAO-LOCAL` = rights_unclear（未确认）
  - `SRC-KAOYAN-NETEM` = **CC BY-NC-SA（禁止商用）**
  - 结论：**五套词书没有任何一套具备可商用许可**。已按实际文件修正 MERGE-PLAN 与相关表述。
- 说明：这是我此前汇总时的错误，不是文件变化。以登记文件为准。

### R3 第 82 轮（2026-12-04）

- **来源许可分层核查**：新增 `staging/SOURCE-LICENSE-MEMO.md`，逐层实读许可文件：
  - **L2 音标是干净的**：`sources/cmudict.LICENSE` = CMU 的 BSD 型许可（保留声明即可商用）；`sources/ipa-dict.LICENSE` = **MIT**。
  - 此前把音标来源一并归入"来源不明"**不准确**；真正的阻塞只在 **L1 选词依据**（考纲词表）。
- 给出三条路径：A 取得授权 / B 改用明确许可的频率表重建选词（`wordfreq` MIT、MWords 公有领域）/ C 法务认定词头列表为事实。
- 网络调研：检索到上述候选来源，但**本机未安装**，未验证内容、未写入任何数据（如实记录）。
- 关联发现：第 77 轮"tier 不可信"与本次"L1 不可商用"是同一根因——**缺一个可信、许可清晰的词频依据**。

### R3 第 83 轮（2026-12-04）

- **成功引入 `wordfreq`（MIT）**：本机 pip 安装成功，实测 `zipf_frequency` 可用（the 7.73 / ephemeral 2.99 / ubiquitous 3.42 / obscure 3.85）。
- 新增 `staging/tools/enrich-frequency.py` → `staging/shared-lexicon/frequency.json` + `quality-reports/FREQUENCY-TIERS.md`，为 3333 个词条计算 zipf 词频并给出分级建议（foundation ≥5 / core 4–5 / extended <4）。
- **解释了第 77 轮的疑惑**：staging 是正式库 1950 词的**补集**，天然偏"难尾"——CET4 仅 18 个 foundation、CET6 为 0，属预期而非标注错误。
- 意义：第 77 轮「tier 不可信」与第 82 轮「L1 选词无许可」同源，现在有了**许可清晰（MIT）的词频依据**，方案 B 具备落地条件。
- 未改动任何批次 tier 字段（需授权）。

### R3 第 84 轮（2026-12-04）

- **wordfreq 登记为正式来源**：新增 `staging/source-register/frequency-wordfreq.json`（`SRC-WORDFREQ-MIT`，MIT，`rightsStatus=permissive`），并登记入 `index.json`。至此来源表区分开：**考试范围来源（许可不明）** 与 **词频依据（许可清晰）**。
- **词频排序可学性审计**：新增 `staging/tools/audit-learning-order.py` → `quality-reports/learning-order.json` 与 `LEARNING-ORDER.md`。
  - **免费体验包不适合新手**：50 词中 20 个 zipf<4（40%），前 15 词含 `contract`/`civil`/`bond`/`contrast`，作为"第一课"明显过难。
  - **CET-6 无入门段**：前 300 词 219 个 zipf<4、中位 3.85——因为该书是正式库的补集。
  - CET-4 与高考前 300 词 extended=0，可学性正常。
- 建议（未执行）：免费包改按 `zipf>=5` 选词；CET6/考研混入正式库高频词形成梯度。

### R3 第 85 轮（2026-12-04）

- **两份选词调整提案**（未改动任何数据）：`staging/tools/propose-selection-fixes.py` → `remediation/free-trial-reselection-proposal.json`、`cet6-ramp-proposal.json`、`SELECTION-PROPOSALS.md`。
  - 提案 1（免费包）：改为从正式库取 **zipf 4.8–5.6 的常用内容词** 50 个。首版规则用"zipf 降序前 50"得到 time/new/people/some 这类**过高频功能词**，教学价值低，因此加入区间约束。结果首 15 词：let / real / set / thought / however / government / group / public / top / care / start / system / week / case / nothing。
  - 提案 2（梯度）：CET6 补 40 词、考研补 30 词（正式库中 zipf≥5），但**跨库引用属产品决策**，需先定规则。
- 两份提案均标注 `status: proposed`，未触碰 `free-trial-selection.json` 与任何批次。

### R3 第 86 轮（2026-12-04）

- **问题台账**：新增 `staging/tools/build-issue-ledger.py` → `ISSUE-LEDGER.json/.md`，把 86 轮里散落的问题收成 **20 条带编号的台账**，并**自动校验每条引用的证据文件是否存在**（当前缺失 0 处）。
- 状态分布：已修复 6、待授权 6、阻塞待授权 2、提案待批 2、部分完成 1、已诊断 1、待决策 1、已接受约束 1。
- 台账把三类事分开列清：**已修复（可复核）**、**需要授权**、**提案待批**——避免"问题都堆在一起看不出该谁动"。

### R3 第 87 轮（2026-12-04）

- **运行时 Schema 校验**：新增 `staging/tools/validate-preview-schema.py`，按 `src/data/lexicon/types.ts` 逐字段校验预览包，**首次运行报 32 个错误**，两类真实缺陷：
  - **R3-021**：31 个词条的 `pronunciation` 对象存在但缺 `ipaUs`（Schema 中 ipaUs 必填）→ 改为缺 ipaUs 时整体省略该字段；
  - **R3-022**：`book.category` 使用 `postgraduate`，而 Schema `ExamCategory` 只允许 `kaoyan`——**这会导致运行时按分类查找词书失败** → 导出时映射为 `kaoyan`，并同步修正 5 个下游脚本（build-status / build-merge-plan / audit-learning-order / reconciliation / midterm）。
- 修复后：**0 错误 / 0 警告**，3333 词、3470 义项、6 本书，category 全部合法；并用 Node 独立复核 categories 与 tier 枚举。
- 意义：此前只验证「我自己定的结构」，这次才对「应用真正要求的结构」。R3-022 是会在用户端直接炸的类型。

### R3 第 88 轮（2026-12-04）

- **正式库运行时 Schema 校验（只读）**：按 `types.ts` 校验 `bundle-cet4-partial.json` → **1950 词 / 1978 义项 / 1 本书 / 0 错误**。
  - 结论：正式库**结构合法**，不存在第 87 轮那类 Schema 违规；它的问题在**内容层**（P0 音标、词形缺失等），不在结构层。
  - 这条很重要：此前担心"正式库也许结构就是坏的"，现在有证据说"不是"。
- **台账更新到 23 条**：新增 R3-021（pronunciation 缺 ipaUs）、R3-022（category 非法）、R3-023（正式库 Schema 校验通过，info/verified）。

### R3 第 89 轮（2026-12-04）

- **三实现交叉验证**（`staging/CROSS-VALIDATION.md`）：
  1. 我的 Schema 校验器（只读）→ 正式库 **0 错误**；
  2. 项目自带 `scripts/validate.mjs` → **门禁通过**，0 错误 0 告警，全部 `auto_checked`；
  3. 独立审计 `tools/lexicon-quality/audit.mjs --strict` → **门禁未通过**：P0 error 2 / P1 pending 704 / **P2 error 434** / pending 1029 / P3 warning 36。
- 三点结论：结构层合法（两套独立实现一致）；**内容层未通过**（P0 两条 + P2 434 条实错）；三个校验器分工不同、不可互相替代。
- 记录副作用：`audit.mjs` 会重写 `tools/lexicon-quality/results/baseline/`（该工具自身输出目录，非交付物）。
- 顺带修正我此前的表述：正式库 `provenance.reviewStatus` 全为 **`auto_checked`**（不是 draft），所以"未人工精审"依然成立，但状态词不准确。

### R3 第 90 轮（2026-12-04）

- **P2 434 条实错归因**：全部是**同一类**——动词的四个词形全缺（`thirdPerson/past/pastParticiple/presentParticiple`），不是五花八门的问题。因此可以批量处理。
- **词形填表提案**：`staging/tools/propose-p2-verb-forms.py` → `remediation/p2-verb-inflections-proposal.json`、`P2-VERB-FORMS.md`：
  - **规则变化 353 个**（已生成四形，抽样校验通过）；
  - **不规则 81 个**（标记 `needs_dictionary_check`，不猜测）。
- **修正了我自己生成器的三处错误**（都在抽样时发现）：
  1. `-ing` 未双写：`admit→admiting`（应 admitting）；
  2. CVC 判定过宽：`aid→aidded`、`open→openned`、`visit→visitted`、`prefer→prefered`；
  3. 改为「按元音组数判音节 + 仅单音节 CVC 或重读末音节后缀（-fer/-cur/-mit/-pel…）才双写」，复验 `occur/refer/prefer/open/visit/admit/stop/tie/travel/enjoy` 全部正确。
- 未写入正式库。

### R3 第 91 轮（2026-12-04）

- **P2 pending 1029 归因**：**1004 条为「名词仅缺复数」**，另 25 条审计未给出缺失项（需人工判断）。
- **复数填表提案（谨慎版）**：`staging/tools/propose-p2-noun-plurals.py` → `p2-noun-plurals-proposal.json`、`P2-NOUN-PLURALS.md`：
  - 918 条按规则生成复数，但状态标为 **`proposed_requires_countability_review`**；
  - 25 条不规则（-f/-fe、man/woman 等）→ `needs_dictionary_check`；
  - 61 条疑似不可数 → `not_applicable_proposed`；25 条 → `needs_manual_review`。
- **为什么不直接标"可用"**：任务书写明「不能为不可数名词强行生成复数」。可数性属语义判断，规则无法可靠区分（`abstract` 可数、`accommodation` 通常不可数），因此一律要求人工过一遍分类。
- 抽样校验：abstract→abstracts、ability→abilities、accident→accidents、accommodation→不生成、roof/leaf→待查词典。

### R3 第 92 轮（2026-12-04）

- **整改执行表**：新增 `staging/tools/build-remediation-table.py` → `REMEDIATION-TABLE.json/.md`，把 P0–P5 七项整改统一成一张表（量 / 前置条件 / 执行者 / 判据 / 风险 / 状态），并补入 `MERGE-RUNBOOK.md` 第 9 节。
- 状态：**6 项「待授权即可执行」**，**1 项（P2-名词）卡在人工可数性分类**。
- 关键判断：
  - P0/P1/P3/P4/P5 与 P2-动词的判据都明确，工程可执行；
  - **P1 是唯一动 `senseId` 的项**，必须保证旧 ID 保留，否则 FSRS 历史断链；
  - P2-名词风险最高（语义判断），即使形式正确也不可直接落库。

### R3 第 93 轮（2026-12-04）

- **例句可读性审计**：新增 `staging/tools/audit-example-difficulty.py` → `quality-reports/example-difficulty.json`、`EXAMPLE-DIFFICULTY.md`。
  - 结果：3470 个义项，**平均句长 5.8 词、中位 6、最长 10**；**过长 0 条**；**含过难词 0 条**；例句内容词平均 zipf **5.03**。
  - 结论：例句层达到"短句、用词常见"的要求。
- **方法本身修了两版**（都是误报）：
  1. 首版阈值写作 `min(4.0, 目标词zipf-2)`，对 zipf≈3 的难词阈值塌缩到 1.0，**永远不可能命中**——结果必然全 0，属假绿；
  2. 第二版把**目标词自身**算作过难词（`gadget`/`indispensable`/`grassy`/`glides`），已排除目标词及其屈折形式。
- 教训：审计器出现"全 0"时，先怀疑指标而不是先庆祝。

### R3 第 94 轮（2026-12-04）

- **义项一致性全量审计**（3470 个义项）：新增 `staging/tools/audit-sense-consistency.py` → `sense-consistency.json`、`SENSE-CONSISTENCY.md`。
  - **A（硬规则）例句不含词头/词形：77 条（2.2%）**。根因不是内容错，而是 **bundle 里 `inflections` 为空**，例句用了 `bans`/`caters`/`clings` 等屈折形式——**P2 缺口在消费端的直接后果**（应用想高亮目标词会找不到）。
  - **B（严格字面匹配）搭配未逐字出现：666 条（19.2%）**。归一化目标词词形与数字写法后，剩余多为「其他词的复数变化」或「近义改写」（`a strong bias` vs `a clear bias`），**不应按违规处理**，也不能据此批量改数据。
  - **C（启发式）中文翻译与释义无共同汉字：102 条（2.9%）**，多为近义替换（`boom` 繁荣/热潮、`delight` 喜悦/高兴），属可接受。
- 结论：A 类 77 条把 P2 的优先级又抬高一层——它不只是"词形缺失"，还导致例句无法被程序正确识别目标词。

### R3 第 95 轮（2026-12-04）

- **P2 影响面简报**：`staging/P2-IMPACT-BRIEF.md`。核心数据：正式库 1950 词中 **仅 96 词（4.9%）有词形数据**，其中动词四形全缺 434、名词仅缺复数 1004。
- 论证 P2 不只是"数据缺失"，而是**三类功能不可用**：词形变化展示、例句目标词识别（staging 77 个义项）、变形式练习生成。
- 给出**按性价比而非编号**的执行顺序：**P0（2 条，分钟级）→ P2-动词（353 可自动）→ P1（105 词）→ P2-名词（需人工分类）→ P3/P4/P5**。
- 一句话结论：词形缺失 95% 的词库，用户看到的是「背了单词却练不了变形」。

### R3 第 96 轮（2026-12-04）

- **回到生产**：CET4 批次 23，40 词（abolition / absorption / abusive / academician / acceleration / accidental / accomplishment / accountability / accountable / accountancy / accounting / accumulation / accusation / acknowledgement / acting / activist / adaptive / addiction / addictive / adequacy / adequately / administrative / admiration / admittance / admittedly / adoption / adulthood / advancement / advantageous / adventurer / adventurous / advertising / adviser / advisor / advisory / advocacy / affectionate / affluence / affordability / acidity），**门禁 40/40 零失败**。
- 按 `pick-slice.py` 输出逐词取用，并剔除源表噪声项（`accordingto`、`ace`）。写完后复跑 `validate-preview-schema.py`，结构仍 0 错误。
- 累计：62 批 / 3461 条目 / 3373 唯一词。

### R3 第 97 轮（2026-12-04）

- **CET4 批次 24**：39 词（apparently / appealing / appreciative / approximation / aptitude / arbitrarily / arguable / argumentative / armament / astonishment / astronomical / atmospheric / atomic / attachment / attainment / attentive / attic / attributable / authenticity / authorise / authoritative / automatically / availability / avoidance / awareness / backup / backwards / backyard / banker / banking / banknote / bankruptcy / basically / battalion / beautify / bedding / auntie…），门禁 39/39（修正 `battalion` 单字释义）。
- 剔除源表噪声项：`apt.`（词性缩写）、`april`（专名）、`ass`（不适合词库）、`authorisation`（与 authorise 重复变形）。
- 写完复跑 Schema 校验：0 错误。
- 累计：63 批 / 3500 条目 / 3412 唯一词。

### R3 第 98 轮（2026-12-04）

- **CET4 批次 25**：47 词（blur / boastful / bodily / boiler / bold / bony / bowel / brag / brand-new / brandy / brass / breadth / breakdown / breeze / bribe / bribery / briefcase / briefing / brighten / brilliance / broaden / broker / brow / browse / browser / brutal / brutality / bubble / buck / buckle / bud / buddy / budgetary / bug / bulky / bull / bullet / bulletin / bully / bumper / bundle / bureau / burger / bushy / buyer / bypass / bystander），门禁 47/47（修正 `bowel` 单字释义）。
- 累计：64 批 / 3547 条目 / 3459 唯一词 / 义项 3596。

### R3 第 99 轮（2026-12-04）

- **CET4 批次 26**：41 词（circulation / citation / citizenship / civilise / clarification / classified / clear-cut / clerical / client / climatic / clinical / clown / comb / complicate / complicated / complication / component / comprehend / comprehension / comprehensive / compulsory / computation / compute / computerise / comrade / concealment / conceptual / concerned / concerning / concerted / conclusive / concrete / condemnation / condensation / conditional / conditioner / confession / confinement / confirmation / conformity / confrontation），**门禁 41/41 零失败**。
- 剔除源表变体与已在库项：`colour` / `colourful`（变体）、`come`、`comparison`、`complaint`、`composer`（已在库）。
- 累计：65 批 / 3588 条目 / 3500 唯一词 / 义项 3637。

### R3 第 100 轮（2026-12-04）——百轮汇总

- 新增 `staging/tools/build-round100-summary.py` → `staging/ROUND-100-SUMMARY.md`（全部数字由脚本计算）。
- 里程碑：**65 批 / 3588 条目 / 3500 唯一词 / 3637 义项 / 6 词书 3625 条目**；门禁 65/65，SHA 不一致 0，检查点 99 → 100。
- 五套词库：CET-4 1392 / 高考 638 / 考研 632 / CET-6 613 / 中考 300 / 免费包 50。
- 四条结论：**数据能跑、数据不能发、最大短板是词形、最刺眼的错（live/lead）还没修**。
- 给出今晚最小动作五步（P0 → P2-动词 → P1 → 重签 MANIFEST → 抽检签字）。

### R3 第 101 轮（2026-12-04）

- **CET4 批次 27**：41 词（converse / conversion / convertible / conveyance / convince / convincing / cooker / cookie / cooperate / cooperation / cooperative / coordinate / coordination / coordinator / cop / copper / copyright / cornerstone / corporate / corporation / corps / correction / corrective / correspondence / correspondent / corresponding / corruption / cosmic / cosmos / costly / costume / cottage / cotton / couch / council / counsel / counterpart / courageous / courtyard / cowboy / crack），门禁 41/41。
- 门禁拦下 4 条：`copper`/`corps` 单字释义；`countless`/`cradle` **不在候选表**（又是在切片末尾之外凭印象补的）→ 移除。
- 教训复用：越界补词是本项目第 4 次同类错误，`pick-slice` 只保证"给的对"，不阻止"自己加"。
- 累计：66 批 / 3629 条目 / 3543 唯一词。

### R3 第 102 轮（2026-12-04）

- **CET4 批次 28**：33 词（criticise / criticism / crocodile / crossing / crowded / cruel / cruelty / cruiser / crystal / cube / cubic / cucumber / cultivate / cultivation / cultural / cupboard / curable / curb / curiosity / curl / currency / currently / curtain / customary / customer / customs / cute / cyberspace / cycling / dairy / dampen / daring / darken），门禁 33/33。
- **第 5 次越界补词**：我在切片末尾之外又加了 `decay`/`deceive`/`decent`/`decisive`/`decorate`/`decimal` 六个词（其中 2 个被门禁拦下）。已按纪律**全部移除**，本批只保留切片内的词。
- 说明：这不是数据问题，是我的操作纪律问题。`pick-slice.py` 只保证"给的对"，无法阻止我"自己加"。已在检查点标注。
- 累计：67 批 / 3635 条目 / 3549 唯一词。

### R3 第 103 轮（2026-12-04）

- **把「不越界」从提醒变成机制**（针对前 5 次越界补词）：
  - `pick-slice.py` 新增第 4 参数，可把切片存成文件；
  - 新增 `staging/tools/write-batch.py`：**逐词断言字面存在于切片文件**，否则拒绝写入，并检查批次内重复。
- 首次运行即生效：拒绝 `dependable`——因为切片里对应行是拼接损坏的 `dependencedependable`。**机制第一次跑就抓到了一个我肉眼没注意到的候选表缺陷。**
- 另修一个自身 bug：`batch-B29.json` 文件名推导错误 → 已改为取末尾数字。
- **CET4 批次 29**：38 词，门禁 38/38。累计 68 批 / 3700 条目 / 3610 唯一词。

### R3 第 104 轮（2026-12-04）

- **候选表脏数据扫描**：新增 `staging/tools/audit-candidates.py` → `quality-reports/candidate-dirt.json`、`CANDIDATE-DIRT.md`（只读扫描，用 cmudict 117k 词表 + wordfreq 判定）。
- **真实缺陷 2 处（已修，保留备份 `candidates.backup-104.json`）**：
  - `dependencedependable` → 拆为 `dependence` + `dependable`；
  - `reformationreformist` → 拆为 `reformation` + `reformist`。
- 修复后 `tooLong` 归零；候选 `missing` 由 4272 → 4274。
- 同时如实记录**误报**：`concatenated` 21 条多为合法复合词与英式拼写（`aeroplane`/`well-known`/`motorway`/`ageing`/`favourable`）；`nonAlpha` 3 条中 `o'clock`、`résumé` 合法，仅 `apt.` 是缩写。
- 附带结论：五套候选表**两两交集均为 0**（分库在候选层就已互斥）。

### R3 第 105 轮（2026-12-04）

- **CET4 批次 30**：33 词（doctoral / doctorate / documentary / dolphin / dominance / dominant / dominate / domination / donate / donation / donkey / donor / doom / dorm / dosage / dose / doubtful / doubtless / dove / downwards / dragon / drainage / drama / dramatic / dramatically / drastically / dreamy / drip / dropout / drunkard / drunken / dryer / dual），门禁 33/33。
- **机制第二次生效**：我又在切片末尾加了 6 个词（dubious/dull/dump/durable/duration/dusk），`write-batch.py` 在**写文件之前**全部拒绝，批次文件未被污染。这是第 6 次越界，但第一次做到「零污染」。
- 门禁另拦下 `donkey`/`dragon` 单字释义。
- 累计：69 批 / 3733 条目 / 3643 唯一词。

### R3 第 106 轮（2026-12-04）

- **CET4 批次 31**：35 词（exciting / exclaim / exclamation / exclusion / excursion / execute / execution / executive / exemplary / exemplify / exert / exertion / exhaustion / exhaustive / exile / existent / existing / expansion / expansive / expectancy / expel / expend / expenditure / experienced / experimental / expertise / explanatory / exploitation / exploration / explosion / explosive / exportation / exposure / expressive / expressway）。
- **首次做到三零**：零越界（35 词全在切片内）、零门禁修正、一次通过。`write-batch.py` 未触发任何拒绝——说明只要严格照着切片写，机制就不必出手。
- 累计：**70 批 / 3768 条目 / 3678 唯一词 / 义项 3905**。

### R3 第 107 轮（2026-12-04）

- **CET4 批次 32**：34 词（fiber / fictional / figurative / filling / finalise / finding / fireman / fireplace / fireworks / firstly / fishing / fist / fixation / fixed / fixture / flawless / flexibility / flourish / fluctuate / fluctuation / fluency / foggy / following / forceful / foremost / foreseeable / foresight / forestry / forever / forgery / forgetful / forgettable / forgiving / formality）。
- **连续第二轮三零**：零越界、零门禁修正、一次通过。
- 累计：**71 批 / 3802 条目 / 3712 唯一词 / 义项 3939**。

### R3 第 108 轮（2026-12-04）

- **发现候选表一段区域不可用**：CET4 偏移 392–428 的 36 个词里绝大多数是**功能词**（get / give / her / him / his / here / hers / have / hello / how）和专名（god / homo / gay），不具备词卡价值。已跳过该区间。
- **CET4 批次 33**：改用偏移 430 起的内容词切片，34 词（hostile / hostility / hourly / housing / humanity / humbly / humorous / hunger / hunter / hunting / hurriedly / hurtful / hut / hydrogen / hyphen / idealism / idealistic / ignorance / illustrative / imaginary / imaging / imitative / immensely / immensity / immigration / immunise / immunity / imperialism / imperialist / implementation / importation / imposing / imposition / impressive），门禁 34/34。
- 修 `hydrogen` 释义中的乱码字节。
- 累计：72 批 / 3836 条目 / 3744 唯一词。

### R3 第 109 轮（2026-12-04）

- **候选词分类 sidecar**：新增 `staging/tools/filter-candidates.py`，把五套候选词分为 `usable / functional / too_short / dirty`，写入各书 `candidates.classes.json`（**不改原文件**）。
  - CET4：usable 6069 / functional 108 / too_short 28 / dirty 5；高考 3469/105/26/6；考研 5031/9/4/3；中考 1851/107/27/2；CET6 1710/0/0/2。
- **pick-slice 升级**：只取 `usable`，并**排除正式库已有词**（避免写出必被 `not_in_master` 拒绝的条目）。
- **CET4 批次 34**：23 词（girl / give / given / globalise / good / gramme / granted / green / grievous / gut / hat / helplessly / hiding / hot / hotdog / ice-cream / idly / impulsive / incidental / incidentally / inclined / increasingly / incredibly），门禁 23/23。
- 说明：上轮判断"392 段不可用"过于武断——经正式库排除后，`girl/give/good/green` 等其实是有效候选。
- 累计：73 批 / 3859 条目 / 3769 唯一词。

### R3 第 110 轮（2026-12-04）

- **CET4 批次 35**：30 词（insistent / inspector / inspirational / instalment / instinctive / institutional / instructive / instructor / intake / intangible / integration / intensify / intent / intentional / interaction / interactive / interested / intermediary / interpretation / interruption / interviewee / interviewer / intimacy / introductory / intruder / intrusion / invader / invasive / investigation / investigator）。
- 三零：零越界、零门禁修正、一次通过（第 3 次）。
- 剔除切片噪声：`instal`（英式拼写）、`instalation`（拼写错误），保留正确形式 `instalment`。
- 累计：74 批 / 3889 条目 / 3799 唯一词 / 义项 4026。

### R3 第 111 轮（2026-12-04）

- **CET4 批次 36**：27 词（learner / lecturer / legalise / legendary / legislate / legislative / legislator / leisurely / liability / liable / lighting / linear / lioness / listener / liter / literal / literally / liver / living-room / lobbyist / locality / locker / lodging / lover / luncheon / luxurious / madden）。
- **机制第三次生效**：我又在切片末尾加了 3 个词（magnify / majestic / makeup），写入前被全部拒绝，文件零污染。这是第 7 次越界。
- 门禁另拦 `liter` 单字释义。
- 累计：75 批 / 3916 条目 / 3826 唯一词。

### R3 第 112 轮（2026-12-04）

- **CET4 批次 37**：29 词（maximise / meaningful / meantime / measurable / measurement / meaty / mechanics / mechanisation / mechanise / medicinal / membership / memorandum / memorise / mentality / merriment / metre / metric / metro / microscopic / microwavable / middle-class / milky / millimetre / minimise / mining / ministerial / minority / misleading / mist）。
- 零越界；门禁拦 `metre` 单字释义。
- 累计：76 批 / 3945 条目 / 3855 唯一词 / 义项 4082。

### R3 第 113 轮（2026-12-04）

- **CET4 批次 38**：29 词（mug / mule / multiplication / municipality / murderous / mythical / mythology / narrate / narration / narrator / narrowly / nationalism / nationalist / naturally / necessarily / needy / negate / negation / neglectful / negotiable / negotiation / networking / neutralise / neutrality / nicety / nightly / nobility / normalisation / normalise）。
- 三零：零越界、零门禁修正、一次通过（第 4 次）。
- 累计：77 批 / 3974 条目 / 3884 唯一词 / 义项 4111。

### R3 第 114 轮（2026-12-04）

- **CET4 批次 39**：27 词（openly / orbital / organisational / originality / ornamental / outsider / outwards / overwhelmingly / paddy / paradoxical / parental / parenting / parliamentary / partially / participation / particularly / pat / pavement / peculiarity / penalise / penetration / pensioner / perceptive / perfection / peril / perilous / periodic）。
- **机制第四次生效**：切片末尾之外加的 3 个词（permanently / persistence / persistent）在写入前被拒绝，文件零污染。第 8 次越界。
- 累计：78 批 / 4001 条目 / 3911 唯一词 / 义项 4138。

### R3 第 115 轮（2026-12-04）

- **CET4 批次 40**：29 词（pity / placement / plague / planetary / planner / planning / plantation / platform / playground / pleasing / pledge / plentiful / plough / plunge / plural / podcast / poetic / poetry / pointless / poisonous / polar / policeman / polish / politeness / politician / pollster / pollutant / pollute / pond）。
- 零越界；门禁拦 `plough` 单字释义。
- 累计：79 批 / 4030 条目 / 3940 唯一词 / 义项 4167。

### R3 第 116 轮（2026-12-04）

- **CET4 批次 41**：30 词（predictable / prediction / preface / preferable / preference / preferential / pregnancy / pregnant / prejudice / preliminary / premier / preparation / preparatory / prescribe / prescription / presence / presentation / presently / preservation / preservative / presidency / presidential / pressing / pretence / prevail / prevalence / prevalent / prevention / preventive / preview）。
- 三零（第 5 次）。累计：80 批 / 4060 条目 / 3970 唯一词 / 义项 4197。

### R3 第 117 轮（2026-12-04）

- **CET4 批次 42**：30 词（protective / protest / proverb / proverbial / provincial / provocation / provocative / psychological / psychologist / publicise / publicly / punctuality / punishment / purity / purposeful / pushy / puzzlement / quake / quarrelsome / questionnaire / quota / quotation / racism / racist / ragged / raging / railroad / rainbow / rapidity / rarity）。
- **发现门禁缺口**：`publicly` 的中文例句误写成「公开known」（混入英文），门禁未拦——因为现有检查只覆盖 `coreMeaningZh`，未覆盖 **例句/搭配的中文翻译**。已修正该条，并列为待补检查。
- 累计：81 批 / 4090 条目 / 4000 唯一词（整）/ 义项 4227。

### R3 第 118 轮（2026-12-04）

- **补门禁缺口**（针对第 117 轮「公开known」漏网）：新增 `example_zh_no_mixed_script`、`collocation_zh_no_mixed_script`、`collocation_zh_cjk_ok`。
- **首版规则过严，误伤 7 条合法数据**：直接禁止拉丁字母，把 `verb`（例句「go 是常见动词」）、`abbreviation`（「UN 是…缩写」）等**整词引用**判为违规。
- **修正为**：只禁止 CJK 与拉丁字母**直接相邻**（`公开known` 违规，`go 是` 合法）。全量 **81 批回归 0 失败**。
- 教训重复：规则收紧后必须全量回归，否则会连带改写本来正确的数据。

### R3 第 119 轮（2026-12-04）

- **CET4 批次 43**：32 词（regrettable / regularity / regulator / regulatory / reinforcement / relativity / remarkable / remedial / remembrance / reminder / removal / rendering / renewable / renewal / renovation / rental / reparable / repayment / repetition / repetitive / replacement / reporter / representation / representative / reproduce / reproduction / reproductive / republic / republican / reputation / requirement / researcher）。
- 门禁 32/32；其中 `reproduce` 搭配中文「重现已结果」为手误（非脚本识别范围），自查发现并改为「重现结果」。
- 累计：82 批 / 4122 条目 / 4032 唯一词 / 义项 4259。

### R3 第 120 轮（2026-12-04）

- **CET4 批次 44**：31 词（restrictive / resultant / resume / resumption / retail / retailer / retain / retelling / retention / retired / retirement / retreat / reunification / reunion / reunite / revelation / revenue / reversal / reverse / reversible / reviewer / revise / revision / revolutionary / revolve / rewarding / rhythm / rhythmic / rib / ribbon / rider）。
- 门禁拦 `retreat` 释义误写成英文单词本身 → 改为「隐居地」。
- 累计：83 批 / 4153 条目 / 4063 唯一词 / 义项 4290。

### R3 第 121 轮（2026-12-04）

- **正式库整词级 P2 提案**：新增 `staging/tools/propose-p2-formal.py` → `remediation/p2-formal-proposal.json`，覆盖正式库**全部 1854 个无词形词条**（此前只有 434 动词 + 1029 名词两批，且基于 sense 级）。
  - 规则动词 350（四形齐全）／不规则动词 81（待查）
  - 规则名词 920（复数已生成，**可数性待确认**）／不规则复数 13（待查）／疑似不可数 61
  - 形容词 348（单音节 -er/-est，多音节 more/most，语法正确）
  - 其他（adv/prep/conj）81 → 不适用
- **发现并修复自身 bug**：三单规则误写为 `carry + ies = carryies`，已改为 `carry → carries`，复验 study/try/watch/pass 正确。
- 至此 P2 从「有清单」升级为「可直接执行的全量提案」。

### R3 第 122 轮（2026-12-04）

- **用 cmudict 交叉校验 P2 提案**：新增 `staging/tools/verify-p2-forms.py` → `quality-reports/p2-form-verification.json`、`P2-FORM-VERIFICATION.md`。
  - 首轮：2379 命中 / **109 未命中**。
- **据此修正 6 类规则缺陷**（都是真实错误，非误报）：
  1. 双写过宽：`differ→differred`、`offer→offerred`、`suffer→sufferred`、`limit→limitted`（重音在首音节不应双写）→ 改为仅单音节 + 双音节白名单；
  2. 不规则动词缺 `arise/sleep/awake/slide/sow`（`arise→arised`、`sleep→sleeped`）→ 补入；
  3. `-o` 名词复数：`photo/piano/radio/video/studio/zoo` 应加 `-s`；
  4. 已复数/集合/不可数名词（`cattle/goods/jeans/mathematics/physics`）不应再生成复数；
  5. 不可分级形容词（`least/less/left/next/own/such/main/worth`）不生成比较级；
  6. `quiz→quizzes`；`emphasis/thief/gentleman` 归入不规则。
- **结果：109 → 10 未命中**，且剩余多为 cmudict 未收录的合法词形（`dignities`/`statuses`/`decorates`/`x-rays`），少数为非正式用法。

### R3 第 123 轮（2026-12-04）

- **P2 提案按证据强度分级**：新增 `staging/tools/grade-p2-proposal.py` → `remediation/p2-graded.json`、`P2-GRADED.md`。
  - **A 可直接执行：738 条**（规则动词 345 + 多音节形容词 312 + 副词/介词/连词 81）
  - **B 需抽样复核：132 条**（名词复数形式可查但可数性未证 93、不可分级形容词 36、动词 3）
  - **C 必须人工判定：984 条**（名词可数性 901 + 不规则动词 83）
- **修正分级器 bug**：首版把 `more careful` 这类**含空格的多词形式**当成"无生成结果"，导致 293 个形容词被误判为 C；已改为 A（`more/most` 结构语法必然正确）。
- 意义：P2 从"一份 1854 条提案"变成"**738 条能立刻用、984 条必须人看**"的可执行清单。

### R3 第 124 轮（2026-12-04）

- **CET4 批次 45**：30 词（scarcity / scenic / scholarly / scholastic / schooling / scripture / seasonal / second-hand / secondary / secretarial / secretive / seedling / seeming / segmental / selective / selfless / semi-colon / senator / seniority / sensible / sensitivity / sensor / separatist / sequential / serving / settlement / severity / sexual / shameful）。
- 机制拦下 `shelter`（切片外），第 9 次越界、第 6 次零污染拦截。
- 累计：84 批 / 4183 条目 / 4093 唯一词 / 义项 4320。

### R3 第 125 轮（2026-12-04）

- **CET4 批次 46**：31 词（skating / skeleton / sketchy / skiing / skillful / skinny / skyline / slave / sleepiness / slender / slightly / slippery / slogan / smartphone / smoggy / smoky / so-called / soar / sociable / socialise / socialism / socialist / sociologist / sociology / soda / soften / solely / solemn / solemnity / solidify / solidity）。
- 三零（第 6 次）。累计：85 批 / 4214 条目 / 4123 唯一词 / 义项 4352。

### R3 第 126 轮（2026-12-04）

- **CET-4 实用密度分析**：新增 `staging/tools/analyze-cet4-density.py` → `quality-reports/cet4-density.json`、`CET4-DENSITY.md`。
- **证伪了我上一轮的假设**：我以为"越往后越是派生词、词频越低"，但数据显示——
  - 已入库 2015 词：中位 zipf **3.84**
  - 剩余候选 2127 词：中位 zipf **3.96**（反而更高）
  - 原因：`pick-slice` 按**字母序**取词，不是按词频序；t–z 区间仍有大量常用词。
- **顺带发现**：剩余候选 Top20 多为功能词（`one`/`like`/`out`/`more`/`get`/`first`），已把 FUNCTION 词表从 108 扩到 **161**；清洗后 usable 6069 → 6016。
- **另一个待办**：剩余 Bottom10 仍是**候选表拼写噪声**（`fiarly`/`summrise`/`oughtto`/`owingto`/`instalation`），这类不含长拼接，现有脏数据检测抓不到。
- 结论：CET-4 **可以继续生产**；停止点应由产品决定，不由词频推断。

### R3 第 127 轮（2026-12-04）

- **候选表零频噪声检测**：`filter-candidates.py` 新增规则——`zipf_frequency==0` 判为可疑；但先排除合法英式拼写（`-ise/-isation/-our` 对应 `-ize/-or` 可查者归 `british_variant`）。
  - 结果：**dirty_unknown 19 条**（`fiarly`/`oughtto`/`owingto`/`summrise`/`acut`/`cassettle`/`commericia`/`scepticalskeptic`/`gasolene` 等）、**british_variant 5 条**（`computerise`/`globalise`/`hospitalise`/`urbanise`/`seise`）。
  - **避免了误报**：首版把 5 个合法英式拼写判成噪声。
  - 这些词已自动排除在 `pick-slice` 之外，不会再进生产。
- **CET4 批次 47**：29 词（sponsor / sponsorship / spontaneity / spontaneous / spoonful / sportsman / sportswoman / spouse / spy / stabilise / stability / stadium / stainless / staircase / stale / standardisation / standardise / standpoint / staple / starry / starter / startle / starvation / starve / statesman / stationary / statistic / statistical / statue），门禁 29/29。
- 累计：86 批 / 4243 条目 / 4152 唯一词。

### R3 第 128 轮（2026-12-04）

- **CET4 批次 48**：28 词（stylish / subjective / submission / submissive / subsequent / substantial / substitute / substitution / subtract / subtraction / suburban / succession / successive / successor / suck / suddenly / suffering / sufficient / suggestive / summarise / summit / sunlight / sunny / sunrise / sunset / sunshine / superb / superficial）。
- 门禁拦 `suck` 单字释义。
- 累计：87 批 / 4271 条目 / 4180 唯一词 / 义项 4317。

### R3 第 129 轮（2026-12-04）

- **CET4 批次 49**：28 词（suspicion / suspicious / sustain / sustainability / sustainable / swear / sweater / swimmer / swimming / swipe / symbolic / sympathetic / sympathise / sympathy / systematic / systematically / tailor / talented / teaching / tech / telecommunications / telescopic / teller / telling / terrific / terrorism / terrorist / therapeutic）。
- 门禁拦 `swear`：例句用了不规则过去式 `swore`，但词形表未声明 → 改写例句改用原形（规则：例句不得出现未声明词形）。
- 累计：88 批 / 4299 条目 / 4208 唯一词 / 义项 4345。

### R3 第 130 轮（2026-12-04）

- **CET4 批次 50（整）**：28 词（transmission / transmit / transmitter / transparency / transplant / transplantation / transportation / trash / tray / treaty / tremendous / triangular / tricky / trifle / trigger / triple / triumph / triumphant / trolley / trustee / truthful / trying / tuition / tumor / tunnel / turkey / tutorial / tyre）。
- 刷新 `R3-STATUS.md` 与 `MIDTERM-R3.md` 到第 130 轮口径。
- 累计：89 批 / 4327 条目 / 4236 唯一词 / 义项 4373；CET-4 词书 2128 条。

### R3 第 131 轮（2026-12-04）

- **门禁支持「已声明的不规则词形」**：`check-batch.py` 的 `example_has_headword` 现在会读取同名 `-inflections.json` sidecar，把已声明的词形（如 `swore`/`children`）纳入允许集合。
  - 起因：第 129 轮 `swear` 因例句用了 `swore` 而失败，被迫改写成原形——这属于**规则过严**，把正确英语判成错误。
  - **正反双向测试**：声明 `past=swore` 后同一例句通过；不声明时仍然失败（规则未被放松到失效）。
- **全量回归**：89 批 0 失败。
- 意义：门禁从"只认规则后缀"升级为"认已声明的事实"，减少对正确数据的无谓改写。

### R3 第 132 轮（2026-12-04）

- **CET4 批次 51**：27 词（voluminous / voter / waiter / waken / ware / washing / wasteful / watchful / watertight / wed / weekly / westerner / whatsoever / wholly / widower / willingness / wireless / withdrawal / woolen / wording / workforce / workout / workshop / worried / worship / worthiness / worthless）。
- 三零（第 7 次）：零越界、零门禁修正、一次通过。
- 累计：**90 批** / 4354 条目 / 4263 唯一词 / 义项 4400；CET-4 词书 2155 条。

### R3 第 133 轮（2026-12-04）

- **CET4 批次 52**：19 词（affordable / aged / allegation / alleged / allegedly / alphabetic / alphabetical / alteration / aluminium / amazement / amidst / amongst / amusing / analyst / analytical / ancestry / anchorage / anew / annoyance）。
- **一个操作层面的发现**：`pick-slice` 的 `offset` 是**剩余池索引**，随着批次增加会整体前移；本轮 `offset=956` 时剩余仅 945 → 返回空段。正确做法是**固定用 `offset 0` 取下一段**（因为已入库词会被自动排除）。
- 剔除同批变体重复：`aluminum`/`aluminium`、`aging`/`ageing` 只取一个。
- 累计：91 批 / 4373 条目 / 4282 唯一词。

### R3 第 134 轮（2026-12-04）

- **CET4 批次 53**：16 词（accumulative / administrate / anticipation / apologetic / argumentation / arousal / atop / attributive / beforehand / beggar / behavioral / anyhow / anyway / anywhere / app / auto）。
- **池头部可用率下降**：切片给 30 词，实际只收 16 条（约 53%），原因是剩余池头部积压了此前被跳过的噪声与变体：
  - 噪声/专名：`accordingto`、`ace`、`aids`、`air-conditioner`、`april`、`ass`、`bbq`；
  - 变体重复：`behavioural`/`behavioral`、`ageing`/`aging`、`aluminum`（已入库 `aluminium`）。
- 说明：这是历次跳过筛选的自然结果——**越往后，池头的"可用密度"越低**。
- 累计：92 批 / 4389 条目 / 4298 唯一词。

### R3 第 135 轮（2026-12-04）

- **建立干净候选池**（解决第 134 轮「池头脏、可用率降到 53%」的问题）：
  - 新增 `staging/tools/build-clean-pool.py` → `wordbooks/<book>/candidates.pool.json`（**原 `candidates.json` 未修改**）；
  - `pick-slice.py` 优先读干净池。
- **分类规则扩充**（`filter-candidates.py` 新增三类）：
  - `proper_noun`：月份/星期/国家/语言/宗教专名（april、bible、english…）；
  - `concatenated`：整词不在 cmudict 且可切成两个 zipf≥4.5 的常见词（accordingto、oughtto…）；
  - `excluded_manual`：人工判定不入库（ace、aids、bbq、ass、anything…），**可回溯**。
- 池子规模：CET4 4272 → **4056**；高考 2004 → 1766；考研 3472 → 3408；中考 851 → 660。
- **CET4 批次 54**：25 词，门禁 25/25，池头已干净（`belongings`、`beneficiary`、`berry`…）。
- 累计：93 批 / 4414 条目 / 4323 唯一词。

### R3 第 136 轮（2026-12-04）

- **CET4 批次 55**：26 词（biotechnology / blonde / calling / calorie / cancellation / candidacy / cane / capability / capitalist / cardboard / cart / cartoonist / cashier / celsius / cement / centimeter / centralise / ceremonial / chairperson / championship / chaotic / characterise / charitable / charming / childish / chilly）。
- 跳过：`break`/`broke`（已在库）、`bitch`（不适合）、**`celcius`（拼写错误，正确为 celsius）**——切片自带错误拼写，仍需人工识别。
- 累计：94 批 / 4440 条目 / 4349 唯一词。

### R3 第 137 轮（2026-12-04）

- **CET4 批次 56**：15 词（cholesterol / choosy / chopstick / concentration / congratulation / congratulatory / congressional / connect / conqueror / consciousness / consequent / considering / consistency / consolidation / constitutional）。
- **第 10 次越界**：我在切片末尾之外又写了 13 个词（contagious 起），被 `write-batch` 全部拦下，文件零污染。
- 现象：切片前 10 位仍混有 `bitch`/`break`/`broke`/`celcius`/`chin`/`cigaret`/`colour`/`come`/`comparison`/`complaint` ——说明 SKIP 表与过滤规则还需补齐（英式拼写变体、已在库词、错误拼写）。
- 累计：95 批 / 4455 条目 / 4364 唯一词。

### R3 第 138 轮（2026-12-04）

- **干净池加入「已入库变体排除」**：`build-clean-pool.py` 现在会把 staging 各批已写词及其拼写变体一并排除。
- **暴露一个重要的量级错误**：CET-4 干净池从 4056 骤降到 **788**，其中 `variant_of_authored` 剔除 **3252** 条。
  - 原因：`candidates.json` 的 `missing` 是**早期按正式库 1950 词**算出来的；现在已入库 2200+ 词，绝大多数"缺失候选"其实**已经写过或只差变体**。
  - 结论：**CET-4 实际剩余不足 800，不是 4000+**。按每批 25–30 计，约 30 批后枯竭。
- **CET4 批次 57**：26 词（consultation / consultative / consumer / containment / contamination / contemptible / contention / contentious / contestant / contextual / continental / continuation / continuity / contraction / contractor / contradictory / contributor / cook / cool / copy / corn / corner / correct / corridor / councillor / counsellor），门禁 26/26。
- 累计：96 批 / 4481 条目 / 4390 唯一词。

### R3 第 139 轮（2026-12-04）

- **统一产能口径**：新增 `staging/CAPACITY.md`，并把 `R3-STATUS.md` / `MIDTERM-R3.md` / `ROUND-100-SUMMARY.md` 的「候选池」一栏全部改为**剩余干净池**。
- **纠正一个会误导排期的数字**：此前写"候选池 4000+"，那批数字是按**正式库 1950 词**为分母算的，已过时。
  - 真实剩余：CET-4 762 / CET-6 887 / 考研 737 / 高考 **307** / 中考 **128**，合计 **2821**。
  - 按每批 25 词估算：**约 113 批见底**，不是"能写数百批"。
- 修 `build-status.py` 一个取数 bug：用 `postgraduate` 键查词书导致显示 0，已加 `kaoyan` 别名。
- 结论写入 CAPACITY：**若要把 CET-4 做到 4500，必须引入新来源**，现有池不够。

### R3 第 140 轮（2026-12-04）

- **CET4 批次 58**：28 词（control / cost / countdown / country / county / couple / coupon / course / cousin / coverage / cow / coward / cowardice / cowardly / cracker / craze / crazy / cream / creamy / create / creation / creative / creator / creature / creditable / crime / criminal / criterion）。
- 门禁拦 2 处：`county` 单字释义；**`coward` 搭配中文写成「known 的懦夫」**（中英混排）。
- 累计：97 批 / 4509 条目 / 4418 唯一词。

### R3 第 141 轮（2026-12-04）

- **CET4 批次 59**：27 词（critical / cross / crowd / cry / culture / cup / dad / daddy / darling / dating / datum / day / deadly / dealer / dealing / dean / debtor / decay / deceit / deceive / deception / deceptive / decisive / declaration / declarative / decorative / deem）。
- 三零（第 8 次）。累计：98 批 / 4536 条目 / 4445 唯一词 / 义项 4582。

### R3 第 142 轮（2026-12-04）

- **CET4 批次 60**：27 词（defection / defective / defendant / defensive / defiance / defiant / deficiency / deficient / deficit / definite / definitely / diligence / dim / dime / dimensional / diner / diplomacy / diplomat / director / disability / disagreement / disappearance / disappointing / disapproval / disapprove / disc / disciplinary）。
- 三零（第 9 次）。累计：99 批 / 4563 条目 / 4472 唯一词 / 义项 4609。

### R3 第 143 轮（2026-12-04）——第 100 个批次

- **CET4 批次 61**：24 词（disciplined / disco / discriminatory / disintegrate / disintegration / disk / dismissal / display / disputable / disruption / disruptive / distinctive / distinguishable / distract / distraction / distribution / distributive / ditch / diversify / diversity / divisive / domestic / door / double）。
- **里程碑：批次总数达到 100**。四份报告（STATUS / MIDTERM / ROUND-100-SUMMARY / CAPACITY）已同步刷新到 100 批口径。
- 累计：**100 批 / 4587 条目 / 4496 唯一词 / 义项 4633**；CET-4 词书 2388 条。

### R3 第 144 轮（2026-12-04）

- **CET4 批次 62**：24 词（distressful / doubt / dream / drink / dumb / dying / eat / elective / electronically / empress / emptiness / energetically / enlightening / enlightenment / enquire / enrollment / enthusiastically / entrepreneurial / environmentalist / equivalence / euro / eve / evenly / eventful）。
- 门禁拦 `drink`/`eat` 单字释义（单字释义是本项目最高频的门禁问题，已修正为「饮用」「吃下」）。
- 累计：101 批 / 4611 条目 / 4520 唯一词 / 义项 4657。

### R3 第 145 轮（2026-12-04）

- **CET4 批次 63**：24 词（eventuality / evolutionary / examinee / examiner / excellence / exception / exceptional / excessive / excitement / exclamatory / extended / extensive / extent / exterior / extinguish / extremity / eyebrow / fable / facilitation / factor / factual / faithful / falsehood / familiarise）。
- 机制拦下 3 个越界词（fatigue / feasible / federal），第 11 次，零污染。
- 累计：102 批 / 4635 条目 / 4544 唯一词。

### R3 第 146 轮（2026-12-04）

- **CET4 批次 64**：21 词（familiarity / farming / farther / fascinating / fascination / fashionable / fatal / fatality / fatherly / favorable / fearful / feasibility / federation / fellowship / fertiliser / fertility / feverish / formation / formulation / forth / forthcoming）。
- 机制拦下 5 个越界词（fortunate / foundation / fraction / fragile / fragment），第 12 次，零污染。
- 跳过同批变体：`favourable`（与 `favorable` 重复）、`fertilizer`/`fertiliser` 取一、`enrolment`/`enrollment` 取一。
- 累计：103 批 / 4656 条目 / 4565 唯一词 / 义项 4702。

### R3 第 147 轮（2026-12-04）

- **CET4 批次 65**：19 词（forum / fossil / founder / founding / fraction / fragment / fragmentary / fragmentation / frank / freeway / frequency / freshman / fright / frosty / fruitful / frustrating / frustration / fulfil / fulfillment）。
- 机制拦下 7 个越界词（第 13 次）。
- 跳过同批变体与不当词：`favourable`、`fertilizer`、`enrolment`（重复）、`fuck`（不当）。
- 累计：104 批 / 4675 条目 / 4584 唯一词 / 义项 4721。

### R3 第 148 轮（2026-12-04）

- **CET4 批次 66**：14 词（functional / funding / gadgetry / gangster / gardener / gardening / gathering / generally / genetically / geographic / geographically / geological / geologically / geometrically）。
- **问题复现**：切片前 12 位又是 `councilor`/`counselor`/`damn`/`enrolment`/`favourable`/`fertilizer`/`fuck`/`fulfilment`/`get`/`grey` 这类顽固噪声——它们既不在 SKIP、也不被变体规则捕获，**每轮都占位又被跳过**。
- 机制拦下 11 个越界词（第 14 次）。
- 累计：105 批 / 4689 条目 / 4598 唯一词。

### R3 第 149 轮（2026-12-04）

- **把 11 个顽固噪声补入 SKIP**：`councilor`/`counselor`/`damn`/`enrolment`/`favourable`/`fertilizer`/`fuck`/`fulfilment`/`gay`/`gaol`/`get`/`grey`。这些词此前每轮占位又被跳过。
- 池子变化：CET4 568 → **542**、高考 283 → 276、考研 696 → 653、中考 105 → **100**。
- **CET4 批次 67**：23 词（finally / further / indicative / indicator / individualism / indoors / inducement / industrialise / inference / inferiority / infinitive / influenza / informant / inheritance / initially / initiation / initiative / injurious / innovative / inquisitive / insanity / insertion / insider），门禁 23/23。
- 说明：补 SKIP 后切片前段已不再被噪声占据（本轮 28 条里用了 23 条）。
- 累计：106 批 / 4712 条目 / 4621 唯一词。

### R3 第 150 轮（2026-12-04）

- **CET4 批次 68**：18 词（including / insightful / insistence / investor / inviting / involved / involvement / ironic / ironically / irrational / irregular / isolation / journalism / joyful / joyous / judgment / juror / kilogramme）。
- 刷新 STATUS / MIDTERM 到第 150 轮口径。
- 累计：**107 批 / 4730 条目 / 4639 唯一词 / 义项 4776**；剩余池 2417。
- 仍存在的问题：切片前段还有 `honourable`/`honourary`/`humourous`/`instal`/`instalation`/`jetlag`/`jewelery` 这类变体与拼写噪声，说明**变体规则依赖后缀配对，覆盖不全**。

### R4（2026-12-04）五大考试权威词表来源冻结与差集准备

- 新建 `staging/r4-source-audit/`（不影响既有 staging）：8 份交付文件 + 4 份原始文件 + 4 个可复跑脚本。
- **中考（义务教育三级词汇表）已提取 1709 词**，全部通过内容级可回溯校验（1709/1709）；二级词汇表提取 500 词（499 校验通过，`zero` 因 OCR 写成 `z00` 归一化）。
- 官方口径为 1600 词（含二级 505 词，用 `*` 标出）；本次带星仅 429，**星号在数字文本中系统性丢失**，属未完成复核项。
- **高考、CET-4/6、考研三套未取得官方文件**，对应 RAW 文件为 `not_extracted` 骨架（空 entries），未凭记忆填充任何词。
- 授权：课标原件与数字文本均标 `rights_unclear`；未取得的两套无法判定。
- 正式库 SHA 未变；既有 staging / delivery / MANIFEST / 检查点均未改动。

## R4 工程基线与产品收口（2026-12-04）

- 开工状态已保护于 `checkpoint/r4-start`，基线和缺口审计先提交为 `d453528`。正式输入及 staging 清单 559 项 SHA-256 均复核通过。
- 实现独立刷词与成篇，既有背诵、记忆算法、Dexie 和备份照常。隔离索引测试 58 项，实际工作区 66 项，构建及双版本隔离通过。
- 发布阻塞仍是词库审校与授权、质量门禁发布接线、真机 PWA。详见 [R4 交接](R4_HANDOFF.md)。

### R4 第二轮（2026-12-04）

- **五套词表都有实际提取结果**（考研英语二除外，如实标 not_obtained）：
  - 中考 三级词汇表 **1709**、小学二级词汇表 **500**
  - 高考 附录2 **2953**（无标记 1483 / 单星 485 / 双星 985）
  - CET 共享母表 **8000**、四级映射 **6282**、六级增量映射 **1723**
  - 考研英语（一）**5528**
- **新获取来源**：高中课标 2017 版数字文本（附录2 含 3000 词与三级星号）、四六级大纲 2016 官方 PDF（AES 加密、文本层无词表）、CET-4/6 派生 txt、考研英语一 5530 词派生 json（只取词头）。
- **未完成**：中考 76 个星号未恢复（需 OCR 扫描件）；高考较官方 3000 缺 47 词（15 条重复合并 + 32 条数字文本漏行）；CET 星号层级缺失，统一 `tier_unassigned`；英语（二）词表未取得。
- 交叉比对：四库并集 8358，四库共现 1472；高考相对中考新增 1398 词（`GAOKAO_NEW_VS_ZHONGKAO.json`）。
- OCR 链路（pypdf 拆页 + sips 渲染）已跑通，本机 `tesseract` 安装中，故星号恢复顺延。
- 正式库 SHA 未变；既有 staging / delivery / MANIFEST / 检查点均未改动。

#### R4 第二轮补充：OCR 恢复星号（tesseract 就绪后）

- 安装 `tesseract 5.5.5`（Homebrew）。
- **PDF 页渲染链路修正**：`sips` 对部分页渲染为空，改用 **PDFKit（osascript JXA）+ 3 倍缩放**，成功渲染中考课标词表页 104–137。
- **星号口径统一**：官方说明「星号 = 二级词汇表成员」，因此星号集合以二级表为准，OCR 仅用于补二级表缺口。
  - 小学二级词汇表：500 → **505**（OCR 补入 5 词，与官方口径一致）
  - 中考三级词汇表：1709 → **1732**（OCR 补入 23 个二级表成员在三级表中漏检的词）
  - 星号：429 → **505（与官方口径完全一致，缺口 0）**
- CET PDF 的词汇表页多次渲染 + OCR 均无文本，暂无法恢复星号，保持 `tier_unassigned`，理由记入未决清单。

### R5（2026-12-05）五大现成词库导入与整合

- 来源：`KyleBing/english-vocabulary`（BSD-3-Clause），取 `full_line_jsonl/sentence/正序/` 五份 jsonl（初中/高中/四级/六级/考研，共 31,992 行）。`git clone` 在该网络下未能完成（仓库 180MB），改为按文件直取并保留 LICENSE。
- 产出 `staging/r5-ready-made/`：5 份候选词库 + catalog + source_manifest + merge/quality/gaps 三份报告。
- 唯一词头：初中 1987 / 高中 3743 / 四级 4544 / 六级 3991 / 考研 5047，合计 **19,312**。
- 与 R3 合并：交集 604/1585/2294/2100/2753，新增 1383/2158/2250/1891/2294；`r3WordId`/`r3SenseIds` 保留兼容映射。
- 重复行按词头合并义项与例句（合并 1236/2265/2964/1660/4555 行），未丢弃数据。
- 全部词条 `qualityStatus=machine_imported`、`rightsStatus=review_required`；未声称 commercial_release_ready。
- 已知口径问题：六级文件含四级词（3991 中仅 946 属六级增量）；四级 4544 与任务所述 5418、R4 派生 6282 三种口径并存，待用官方大纲正文定稿。

## R5 词书导入 · 2026-12-05

- 审计 550 个页面、21,151 条可见记录，五套词书独立入库 20,924 个词头。双构建隔离通过。
- 高考原件缺五个编号，两条 `#VALUE!` 行保持隔离。考研 upgrade 的音标待复核。详见 [导入报告](../reports/vocab-import-r5/VOCAB_IMPORT_REPORT.md) 与 [R5 交接](R5_HANDOFF.md)。

## R5.1 质量终审进展 · 2026-12-05

- 五套词书 21,151 个可见源记录及 20,924 个 R5 词头全量对照。新版测试词库含 20,923 个词头。内容终审尚未达到发布标准。
- [词库质量报告](../reports/vocab-quality-r5-1/VOCAB_QUALITY_FINAL_REPORT.md)记录修复和待复核，[学习流程审计](../reports/vocab-quality-r5-1/LEARNING_FLOW_AUDIT.md)记录只读核验及 R5.2 差异。

## R1 五套词库全量终审接手与独立复核 · 2026-12-05

- **真实基线核查（`62cae50`）**：核实 `reports/vocab-release-r1/` 尚为空框架（0 条应用修改），`/tmp/vocablab-r1/` 中考/高考/四级仅有局部提案且独立审批未落地，六级 562 条与考研 14 条尚未经独立复核。
- **独立候选交付（[reports/vocab-release-r1-candidate/INDEPENDENT_REVIEW_REPORT.md](../reports/vocab-release-r1-candidate/INDEPENDENT_REVIEW_REPORT.md)）**：新增 [`tools/vocab-import/r1_candidate_audit.py`](../tools/vocab-import/r1_candidate_audit.py) 完成全量 21,151 源行 / 20,923 词头对账与独立交叉复核，落地 **635 词 / 660 字段**有证据修复（中考 18、高考 6 含新检 `w_windbreaker`、四级 3、六级 597 含 562 几何重建+26 异形符+10 粘连词性、考研 11）、**248 词**明确缺陷隔离（含六级 229 条未解错位音标、`w_subtle`、`w_reasonable`、考研 `w_they`、`w_cue`、`w_sophomore`、四级 `w_compound`、中考 `w_asleep` Schema 冲突）与 **240 条**冲突/驳回记录。
- **门禁与哈希**：候选目录 17 个文件全部通过 `shasum -a 256 -c SHA256SUMS.txt`；未覆盖任何原始资料、R5.1 基线、`data/editions/full/imported/` 或其他 Agent 文件；`releaseReady`、`contentReady`、`commercialRightsReady` 严格保持 `false`，全字段人工终审剩余 20,923 词（缺例句、结构化词形与商业再分发授权）。等待主控验收。

## R6 五套词库最终质量收口 · 2026-12-05

- **缺陷与高考词性逐项收口（[reports/vocab-release-r6-candidate/R6_FINAL_QUALITY_REPORT.md](../reports/vocab-release-r6-candidate/R6_FINAL_QUALITY_REPORT.md)）**：基于 R1 候选新增 [`tools/vocab-import/r6_closure.py`](../tools/vocab-import/r6_closure.py)，逐项处理全部 248 项明确缺陷（修复 79 项：74 条六级严格字符多重集守恒还原音标 + 5 条六级词性提正；维持隔离 169 项）及高考全部 101 项缺失词性（修复 74 项，高考词性覆盖率 97.39% → 99.30%，核验 23 条无词性短语/专名，新检出并隔离 3 条损坏词头 `w_turningn`/`w_kilometr`/`ad.` 及 1 条歧义 `w_shuttle`）。R1+R6 累计已验证字段修复达 **965 条**，剩余明确缺陷隔离 **173 词**。
- **例句、词形与商业授权核查**：实证 5 份原件例句数为 `0 / 21,151`，嵌入词形仅 164 条（0.78%），明确保留为未关闭产品需求、不编造不静默删除；逐文件核查 5 份原件二进制元数据（含考研 PDF 个人作者 `toms zheng`），全部维持 `commercialRedistribution = unavailable`。
- **验证与门禁**：`npm run typecheck`、`npm test`（10 文件 74 项全通过）、`npm run build`、R6 候选 14 文件 `SHA256SUMS.txt` 及 21,151 源行一致性复验全通过（另公开默认 Python 3.14 缺 `pdfplumber` 致旧 `test_import/test_r51` 无法导入）。零覆盖原始基线与 R1 候选，**`releaseReady = false`**，停止等待主控验收。

## R7 五套词库最终交付冲刺 · 2026-12-05

- **三路并行与独立交叉审核（[reports/vocab-release-r7-candidate/R7_FINAL_DELIVERY_REPORT.md](../reports/vocab-release-r7-candidate/R7_FINAL_DELIVERY_REPORT.md)）**：基于 R6 候选启动 3 个并行子 Agent（Agent A 中考/高考、Agent B 四级/六级、Agent C 考研）独立输出至 `reports/vocab-release-r7-candidate/agents/`，再由主控脚本 [`tools/vocab-import/r7_cross_audit_and_assemble.py`](../tools/vocab-import/r7_cross_audit_and_assemble.py) 对全部 20,923 词条、306 处字段变更、173 项缺陷与全部例句/词形执行独立交叉复核与装配。
- **173 项缺陷与全量巡检**：173 项 R6 隔离缺陷中 **104 项修复并交叉验证**、**5 项裁定原值有效**、**64 项诚实维持隔离**；全量巡检额外修复 174 词（共 278 词 / 306 字段变更），四级与考研词性/音标均达 **100.00%**，五书整体词性 **99.86%**、音标 **99.89%**。
- **例句与词形补齐（零伪造、零模板句）**：基于本项目自有原创例句库经严格词性/词形/长度过滤，覆盖 **16,548 / 20,923 词（79.09%，16,899 条双语例句，剩余 4,375 词规范留空）**；基于 ECDICT `exchange` 按词性严格过滤覆盖 **15,088 / 20,923 词（72.11%，28,615 条形态，不适用词保持 `[]`）**。
- **验证与准入**：五书加载/切换/466 条历史 `priorSenses`/确定性随机序验证、`npm run typecheck`、`npm test`（10 文件 74 项全通过）、`npm run build` 及 17 个交付文件 `SHA256SUMS.txt` 全通过；零覆盖原始资料与 `62cae50`/R1/R6 基线；因剩余 64 条明确缺陷隔离、4,375 词例句缺口、全字段人工终审及 5 套商业再分发授权未确认，**`releaseReady` 严格保持 `false`**。

## R8 五套词库最终质量收口 · 2026-12-05

- **全量例句补齐与独立审查（[reports/vocab-release-r8-candidate/R8_FINAL_QUALITY_REPORT.md](../reports/vocab-release-r8-candidate/R8_FINAL_QUALITY_REPORT.md)）**：基于 R7 交付将全部 4,375 条缺失例句去重为 2,251 个 `(norm, normPos)` 词义对并分 10 路并行撰写原创自然双语例句，经 [`tools/vocab-import/r8_assemble_and_audit.py`](../tools/vocab-import/r8_assemble_and_audit.py) 完成全量独立验收，五套词库例句覆盖率达 **20,923 / 20,923（100.00%，共 21,274 条双语例句，0 模板句、0 跨词重复）**。
- **64 项剩余隔离收口与新检严重源错修复**：64 项 R7 隔离缺陷中 **61 项六级错位音标**通过精确 `ə`-slot 还原（六级西里尔/错位音标归零），**3 项**真实源损坏/冲突词条（高考 `w_import_84299c39260dd60296c9`、`w_shuttle` 与六级 `w_reasonable`）诚实维持隔离、未删改；独立审查额外发现并修复 **8 项**高危源错误（中考 `w_november` 误写十二月、高考 `w_dance` 误植 cool 释义、`w_diverse`、六级 `w_dignity`/`w_notable`/`w_obedient`、考研 `w_notable`/`w_naval`）。本轮共修改 69 词 / 71 字段。
- **词形审核与商业授权替代方案**：全量 20,923 词词形审核确认 19,696 开放类适用词（已覆盖 15,007 词，剩余 4,689 词因 ECDICT 无记录诚实留 `[]`）、1,227 封闭类/短语/专名（0 误造缺陷）；5 份原始词库商业再分发授权维持 `unavailable`，已输出最低成本合法商业替代方案（[COMMERCIAL_RIGHTS_AND_ALTERNATIVES.md](../reports/vocab-release-r8-candidate/COMMERCIAL_RIGHTS_AND_ALTERNATIVES.md)）。
- **验证与四项诚实门禁**：五书加载/切换/474 条历史 `priorSenses`/100% 例句覆盖/确定性随机序验证、`npm run typecheck`、`npm test`（10 文件 74 项全通过）、`npm run build` 及 25 个交付文件 `SHA256SUMS.txt` 校验全通过；零覆盖原始资料与 `62cae50`/R1/R6/R7 基线；四项门禁诚实设为 **`contentReady = false`、`qualityReady = false`、`commercialRightsReady = false`、`releaseReady = false`**。

## R9 五套词库最终独立验收与运行接入 · 2026-12-05

- **安全运行接入与版本冻结（[reports/vocab-release-r9-final/R9_FINAL_ACCEPTANCE_REPORT.md](../reports/vocab-release-r9-final/R9_FINAL_ACCEPTANCE_REPORT.md)）**：新增 [`tools/vocab-import/r9_freeze_runtime.py`](../tools/vocab-import/r9_freeze_runtime.py)，校验 R8 `SHA256SUMS.txt` 后生成冻结版运行时词库 `data/editions/full/r9/{zhongkao,gaokao,cet4,cet6,kaoyan}.json`（`contentVersion = 'r9-frozen-2026-12-05'`），**3 条原件损坏隔离词条**（`gaokao`: `w_import_84299c39260dd60296c9`、`w_shuttle`；`cet6`: `w_reasonable`）已严格排除出活跃学习词书，五书活跃词头共计 **20,920**（例句 100.00% 覆盖、词形覆盖 15,088 词 / 28,613 条形态、474 条历史 `priorSenses` 完整保留）。原 R5.1 基线 `data/editions/full/imported/` 保持零改动，支持一键回滚。
- **应用层接入与实测修复**：更新 `data/editions/full/product.ts`、`vite.config.ts`、`src/features/study/studyFlow.ts`、`SourceDetails.tsx`、`StudyPage.tsx` 与 `FlowPage.tsx`，使背诵（仅揭示后）与刷词正确渲染例句、中文翻译与词形；测试中真实捕获并修复跨书历史义项覆盖导致后序词书 `basicExample` 未挂载的边界缺陷。
- **商业授权专项实证**：解码 UTF-16BE PDF 元数据实证高考原件 `/Author = 盛世教育`、考研原件 `/Author = toms zheng`，五份原件商业再分发授权全部维持 `unavailable`。
- **最终回归与门禁**：`npm run typecheck`、`npm test`（10 文件 75 项全通过）、`npm run build`（119ms）、`npm run build:editions`（`free` 19 文件 0 考纲分包 / `full` 24 文件 5 考纲分包 18 PWA 预缓存，0 审计泄露）、R9 `SHA256SUMS.txt` 全部通过，基线 0 污染。四项门禁诚实判定 **`qualityReady = false`、`contentReady = false`、`commercialRightsReady = false`、`releaseReady = false`**；工程词库正式冻结为 **`r9-frozen-2026-12-05`**，结束词库反复迭代阶段，转入产品功能与发布准备。

## R10 产品体验一体化开发 · 2026-12-05

- **首页、三栏导航与中心整合（[reports/r10/R10_FINAL_DELIVERY_REPORT.md](../reports/r10/R10_FINAL_DELIVERY_REPORT.md)）**：重构 `src/app/routes.ts`、`src/app/App.tsx` 与 `src/styles/shell.css`，落地固定底部三栏毛玻璃导航（`首页`、`功能`、`我的`）并兼容全部既有子路由；`HomePage.tsx` 改为真正常驻首页，以居中开始箭头作为唯一主视觉中心，只读探查当前词书与学习状态、点击直接进入/恢复学习；新增 `FeaturesPage.tsx`（功能中心）与 `MePage.tsx`（整合设置与备份、学习统计、使用说明、关于作者）。
- **刷单词 C 方案与趣味助记系统（Agent A）**：新增 `src/content/mnemonics/`（五类助记合同 + 59 条绑定稳定 `wordId` 的已审高质量助记，无助记优雅隐藏）与 `src/features/flow/flowStorage.ts`（`vocablab.flow.v1` 独立持久化每书进度与收藏），升级 `FlowPage.tsx` 支持卡片展开/收起、剩余计数、收藏筛选与明确末尾态，零污染 FSRS。
- **词汇成篇 C 方案与本地优先 B 方案（Agent B）**：扩展 `src/content/stories/` 至 6 篇原创短文 / 23 道语境填空，新增 `src/features/story/storyStorage.ts`（`vocablab.story.v1` 独立持久化）与 `recommendStories` / `buildCustomReadingTask` / `buildExternalAiPrompt`，实现近期学习词自动推荐、自选词本地精读填空与免 Key 外部 AI 提示词复制，零污染 FSRS。
- **回归验证**：新增 `tests/r10ProductIntegration.test.tsx`，`npm run typecheck`、`npm test`（**11 文件 / 81 项全通过**）、`npm run build`（132ms）、`npm run build:editions`（`free` 19 文件 0 考纲分包 / `full` 24 文件 5 考纲分包 18 PWA 预缓存）与 R9 `SHA256SUMS.txt`（14/14 OK）全部通过。

## 星期八 V1 完整产品视觉与交互系统实施 · 2026-12-05

- **统一设计系统与 8 套原创单词视觉母版（[reports/v1-final/V1_FINAL_DELIVERY_REPORT.md](../reports/v1-final/V1_FINAL_DELIVERY_REPORT.md)）**：新增 `src/components/Icons.tsx`（全套线性 SVG 图标，零 Emoji）、`src/components/BackHeader.tsx` 及 `src/features/wordVisual/`（`composition.ts` + `WordPlate.tsx`），实现 8 套确定性结构化视觉构图母版（`typography`/`editorial_split`/`kinetic`/`morphology`/`story`/`contrast`/`quiet`/`minimal`）与长词专项排印（`data-long`/`data-xl`）。
- **16 个核心页面全量实现**：在冻结三栏导航（移动端底部三栏、桌面端 228px 左栏）下完整实现首页、功能中心、我的总览、词书选择（`BooksPage.tsx`）、虚拟滚动词库搜索与浏览（`LexiconBrowsePage.tsx`，5,548 词仅渲染可视窗口 ~20 行）、单词详情（`WordDetailPage.tsx`）、正常/极速背诵区分、刷词纵向流与预览条、杂志风词汇成篇与完成证书、统计/设置/备份恢复/使用说明/关于作者。
- **全量回归与真实浏览器视觉验收**：新增 `tests/v1VisualAndPages.test.tsx`，`npm run typecheck`、`npm test`（**12 文件 / 85 项全通过**）、`npm run build`、`npm run build:editions`（`free` 19 文件 / `full` 24 文件 5 考纲分包）及 R9 `SHA256SUMS.txt`（14/14 OK）全通过；在 `http://127.0.0.1:4173` 完成 `390×844` 与 `1440×900` 真实浏览器走查，现场修复深色锚点文字对比度及桌面端成篇横向溢出 3 项真实视觉缺陷并复验归零，留存 11 张实测截图至 `reports/v1-final/screenshots/`。五套原始词库商业再分发授权诚实维持 `unavailable`。

## 词汇成篇（Story）完整产品化开发 · 2026-12-05

- **三入口极简信息架构与主题文章库**：将 `StoryPage.tsx` 收敛为「推荐 / 自选 / 导入」三个轻量入口，新增「静读模式」隐藏目录实现纯净阅读；扩充 `src/content/stories/full.ts` 至 **9 篇高质量原创短文 / 35 道语境填空**（覆盖社区协作、校园日常、城市叙事、公共观察、科学与自然五大主题），补充阅读时长估算与主题筛选。
- **外部 AI 内容导入（本地优先、零 API 费用）**：新增 `src/features/story/storyImport.ts`（支持 JSON 与带 `**目标词**` 的双语 Markdown 自动解析，严格绑定真实词库 `senseId`、自动推导语境填空并内置一键体验示例），扩展 `storyStorage.ts`（`vocablab.story.v1` 独立持久化导入文库与删除能力，零污染 FSRS）。
- **测试、构建与本地可测服务**：新增 `tests/storyComplete.test.tsx`，`npm run typecheck`、`npm test`（**13 文件 / 88 项全通过**）、`npm run build`、`npm run build:editions`（`free` 19 文件 / `full` 24 文件 5 考纲分包）及 `390×844` 真实浏览器全流程交互验收全部通过；已保持完整版预览服务运行于 `http://127.0.0.1:4173/` 供产品负责人直接实测。

## 星期八 V1.1 · 2026-12-05

- 首页胶片海报、桌面左导航、移动浮动栏、两种背诵、八构图刷词、杂志式成篇及个人设置已重新排版。详见 [V1.1 设计系统与验收](V1_1_DESIGN_SYSTEM.md)。
- 正式工程实测 13 文件、88 项通过，双构建通过，五考纲分包隔离。Chrome 两种尺寸通过核心页面、真实交互及离线刷新。整库 ESLint 仍报告 54 项既有问题，移动真机仍待验证。

## WEEKDAY 08 原创艺术素材整合 · 2026-12-05

- 已把 9 张原创图及 15 个压缩变体接入首页、真实学习流程、刷词与成篇。保留既有词汇数据、学习算法和本地存储格式。详见 [素材及交付说明](WEEKDAY_08_ASSETS.md)。
- Vite 双构建均已纳入 WebP 离线预缓存，完整版保留 5 个考纲分包。浏览器用手机与桌面尺寸验收，真机裁剪与材质仍待确认。
- 正式工程实测 14 文件、91 项通过，类型检查、单构建和双构建通过。Chrome 保存 22 张真实运行截图，首页与成篇封面断网加载通过。整库 ESLint 仍报告 54 项既有错误。

## WEEKDAY 08 V1.2 全局重设计 · 2026-12-05

- 依据补充参考完成冷银画册首页、分化的两种背词布局、移动光学导航、成篇目录搜索、杂志式阅读和桌面设置分栏。详见 [V1.2 设计与实现](WEEKDAY_08_V1_2_FINAL.md)。
- 正式工程 14 文件 91 项测试通过，双构建及五考纲隔离通过。移动与桌面浏览器测试覆盖核心页面、目录搜索与离线读取。整库 ESLint 仍报告 54 项既有错误。

## 星期八极简速记 · 2026-12-05

- 正式入口已收缩为选词书首页和速记。沿用原会话状态机、学习日志和备份格式。见 [极简版交付](MINIMAL_RELEASE.md)。
- 实际通过类型检查、93 项回归和双构建。390×844 与 1440×900 浏览器验证了旧链接归首页、真速记、刷新恢复、备份往返和离线。

## 速记互动修复与两种主题 · 2026-12-05

- 修正两触、先回忆后核对、提前揭晓和已通过进度，仅增加右上角主题切换。详见 [流程和验证](FINAL_STUDY_INTERACTION.md)。
- 类型检查、正式工程 95 项测试、单构建与双词库构建通过。Chrome 两尺寸走通接触、查看答案、核对恢复与重复确认，移动测试另覆盖到期回忆、失败补触和三次延期。整库 lint 仍有既有错误。

- V1.2 发布前修复涉及速记候选轮转、事务内切换、间隔提示、揭晓确认和三书释义审计。验收及发布阻塞记录见 [V1_2_RELEASE_QA.md](V1_2_RELEASE_QA.md)。

- V1.2 持续速记采用同一会话滚动补入新词和到期任务，移除正式入口的学习预算终止和倒计时。旧速记地址首次打开沿用原记录并恢复为持续模式，数据库版本和复习历史保持兼容。测试结果另见 [持续速记验收](CONTINUOUS_LEARNING_QA.md)。

- V1.2 发布候选已修复共享义项旧核对卡死、清理全仓 Lint 并定点修正三项混杂释义。工程门禁与词库许可分别记录，详见 [发布候选报告](V1_2_RELEASE_CANDIDATE.md)。

- 星期八官网采用独立静态构建。官网与 V1.2 应用分别预览和发布，现有学习引擎、数据库、应用路由及 Service Worker 保留。已加入实际产品截图、使用说明、FAQ、隐私与部署配置，见 [官网文档](../website/README.md)。

## 星期八官网品牌升级、通用激活码与商业流程 · 2026-12-06

- **官网品牌升级（[完整验收报告](../reports/commercial-release/ACCEPTANCE_REPORT.md)）**：按「首屏 → 产品反差 → 做减法故事 → 真实产品 → 学习流程 → 词书 → 使用指南 → PWA 安装 → FAQ → 隐私 → 获取完整版」重组首页；新增 14 项 FAQ、10 项使用指南、iPhone/iPad、Android、Windows/Mac 安装说明和官网深浅主题切换。真实截图新增当前词书首页与激活页。
- **通用激活码与授权守卫**：新增 `config/weekday08.json`、`src/features/access/access.ts` 与 `ActivationPage.tsx`；`MinimalApp` 首帧同步读取 `weekday_access_v1`，未激活时整个应用只显示激活页，`#/study/...` 直链不能绕过；激活成功进入词书选择。只保存已激活标记与时间，不保存原始激活码。
- **购买入口单点配置**：官网购买链接只读取 `xhsPurchaseNoteUrl`。当前为空字符串，首屏和获取区按钮均为禁用状态并显示「官方购买入口即将开放」；临时填入正式小红书地址验证了启用态后已恢复为空。官网构建扫描产出目录，确认不包含激活码。
- **真实浏览器验收**：Chrome 158 独立无头资料通过 390×844、768×1024、1440×900；首页无横向溢出，14 项 FAQ 可展开收起，手机菜单、深浅主题与持久化、所有懒加载图片均通过。激活测试覆盖错误码、大小写/空格、刷新、浏览器重启、独立浏览器资料、清除全部站点数据、断网 Service Worker 续用；真实连续学习 32 步覆盖 10 个词与 contact/recall/verify，未出现「本轮」等错误概念；导出/导入真实文件往返成功。PWA manifest 与安装资格检查 0 错误，Service Worker 预缓存 9 项。
- **工程门禁**：最终以真实执行结果记录于验收报告；未绑定正式域名、未购买小红书笔记、未在 iOS/Android 真机安装、未确认三套词库商业再分发授权，均明确列为未执行或待人工确认。

## WEEKDAY 08 V1.0 开源发布工程准备与双站部署 · 2026-12-06

- **移除激活码与商业付费门槛**：删除 `src/features/access/` 与 `config/weekday08.json`，清理 `src/app/MinimalApp.tsx` 中的 `ActivationPage`、`readAccess` 与激活状态栏，改为直接进入选书/学习；清理 `website/public/assets/mobile-activation.webp`；更新 `tests/access.test.tsx` 验证无激活拦截直达体验；保留 FSRS-6、MGE、`LearningDb`、备份导入导出与 PWA 核心机制零改动。
- **双站独立子路径架构与 Service Worker 隔离**：
  - 网站 A（官方网站）部署于 `/Weekday08/`（无 Service Worker），`website/build.mjs` 支持 `WEEKDAY08_SITE_BASE` 子路径改写，所有 CTA 统一指向在线应用与 GitHub 仓库。
  - 网站 B（实际背词应用 PWA）部署于 `/Weekday08/app/`，`vite.config.ts` 与 `src/app/usePwa.ts` 支持 `VITE_BASE` 动态注册 `scope: /Weekday08/app/` 的独立 Service Worker 与 Manifest，避免与官网互相干扰。
  - `.github/workflows/deploy-pages.yml` 自动分别构建官网与完整版 PWA 并合装发布至 GitHub Pages。
- **开源文档与 120 词连续学习压力测试**：新增 `LICENSE`（MIT）、`THIRD_PARTY_NOTICES.md`（如实披露依赖、素材与三套原始考纲词库 `unavailable` 再分发状态），更新 `README.md` 与双站地址；在 `tests/continuousLearning.test.ts` 中补齐 120 词 / 340 步模拟时间连续学习测试。
- **全量本地工程验证**：`npm run typecheck`、`npx eslint src/ website/ tests/ vite.config.ts`、`npx vitest run --testTimeout=20000`（**20 文件 / 114 项全通过**）、`npm run build:editions`（`free` 12 文件 / `full` 15 文件）、`npm run site:build && npm run site:check`（6/6 全通过）及双站子路径构建演练全部通过。
- **GitHub 公开仓库上线与线上双站真实浏览器验收**：已创建并推送公开仓库 `https://github.com/Shuai-Lin2006/Weekday08`（`main` 提交 `9d65292` → `62fe253`），开启 GitHub Pages（`workflow` 模式）并完成自动部署（Run `47632722439`、`47633384985` 均 `success`）。线上真实浏览器对 **官方网站 `https://shuai-lin2006.github.io/Weekday08/`** 与 **实际背词 PWA `https://shuai-lin2006.github.io/Weekday08/app/`** 完成桌面（`1440×900`）、平板（`768×1024`）、手机（`390×844`）三端实测；首轮发现并当场修复官网子路径图片 404（`site.js` 改用 `import.meta.url`、`build.mjs` 补齐 `data-dark`/`data-light` 改写）与旧版购买/激活码文案残留，复测全部归零通过（0 报错、0 404、0 横向溢出、PWA Manifest/SW 正常、学习刷新恢复与 JSON 导出通过）。

## WEEKDAY 08 V1.0 专业开源仓库整改与数据溯源审计 · 2026-12-06

- **安全备份与独立分支**：在 `main@04ddca1` 创建标签 `backup/pre-v1-public-cleanup` 与本地完整 Git Bundle 备份，切出 `release/v1.0-public-cleanup` 分支执行全量整改（未直接修改 `main`、未 force push）。
- **仓库专业化瘦身与元数据修复**：移除 `prototypes/`、`reports/`、`data/editions/full/imported/`、`tools/vocab-import/` 及 35 份内部过程文档，追踪规模从 **305 文件 / 58 MB** 精简至 **~183 文件 / 9.3 MB**；将 `package.json` / `package-lock.json` 统一为 `weekday08@1.0.0`（保留 `private: true`）；将 `LICENSE` 恢复为纯标准 MIT 正文以修复 GitHub `NOASSERTION`；重制 `README.md` 并补齐 `CONTRIBUTING.md`、`SECURITY.md`、Issue 模板及 `docs/{ARCHITECTURE,PRD,DESIGN_SYSTEM,DATA_PROVENANCE,RELEASE_QA}.md`，彻底清理 `website/{README,QA}.md` 遗留商业/激活文案。
- **数据来源审计与发布阻断（[`docs/DATA_PROVENANCE.md`](DATA_PROVENANCE.md)）**：逐词库、逐字段核验四级（4,424 词）、六级（5,548 词）、考研（5,490 词，合并去重 6,089 词头）；实测本地 MIT/BSD-2 开源音标覆盖率 99.5%（US）/ 93.1%（UK），本项目自有原创释义覆盖 5,047 / 6,089 词（82.9%），尚缺 1,042 词原创释义且三份原始 PDF 仍处于 `unavailable` 状态；诚实维持词库公开再分发阻断结论并输出 4 步合规迁移路径。
- **CI 强化与四视口线上验收（[`docs/RELEASE_QA.md`](RELEASE_QA.md)）**：升级 `.github/workflows/deploy-pages.yml`（PR + `main` 全量运行 `format:check` / `lint` / `typecheck` / `test` / `site:check` / `build:editions`，全绿后仅 `main` 允许构建并部署双站 Pages）；上线前切换公开构建至 **100% 合规可再分发的 `VITE_EDITION=public` 开源体验词库**（`data/editions/public/open-lexicon.json`，2,063 词原创释义 + 100% MIT `ipa-dict` 美音 + BSD-2 `CMUdict` 核验，四级 1,630 / 六级 1,389 / 考研 2,063，CI 与 Vite 强制阻断 `r9/` 进入公开发布包）；新增 `tests/publicEdition.test.ts`，全量本地 CI 一次性通过（**21 文件 / 116 项单测**，`free`/`public`/`full` 三版隔离全通过）。

## 官网全平台添加到桌面教程与全产品文案去冗余 · 2026-12-06

- **全平台添加到桌面交互教程（`website/`）**：升级官网 `#install` 为「把星期八，放进你的桌面。」，新增桌面端导航直达入口、学习应用网址与一键复制按钮、微信/QQ/小红书内置浏览器跳出指引、设备分类切换（Android / iPhone & iPad / Windows & Mac）、Android 9 大浏览器选择器（vivo / 华为含 HarmonyOS 5.0+ 与较早版本双路径 / 小米 / OPPO / 三星 / Chrome / Edge / Firefox / 其他安卓浏览器）、iOS Safari & Chrome 教程、清晰大号步骤卡片与标注「操作示意」的矢量示意图、5 项注意事项及返回顶部入口。
- **全产品文案精简**：移除学习应用词书标题中的「· 开源体验」后缀（统一为「大学英语四级」「大学英语六级」「考研英语」）并删除首页底部「开源免费 · 本地离线运行」状态行；同步清理官网按钮与区块中重复的「免费开源」「开源体验」「立即在线体验」等宣传短语，按钮统一为「开始背词 / 打开星期八」；保留全部功能性文案与法律声明；在 `tests/publicEdition.test.ts`、`tests/access.test.tsx` 与 `website/site-check.mjs` 中新增文案防回归断言。
- **工程验证**：`format:check`、`lint`、`typecheck`、`npm test`（**21 文件 / 118 项全通过**）、`site:build && site:check`（6/6 全通过）与 `build:editions`（`free` / `public` / `full`）全部通过；变更提交至分支 `feat/install-guide-and-copy-polish` 并通过 PR #2 云端 CI 审查。

## 完整词库正式接入与生产发布整改 · 2026-12-06

- **生产构建与部署切换至完整词库**：将 `vite.config.ts` 默认构建版本恢复为 `full`，将 `.github/workflows/deploy-pages.yml` 正式部署从 `VITE_EDITION=public` 切换为 `VITE_EDITION=full`，并在 CI 部署校验中验证 `exam-cet4`、`exam-cet6`、`exam-kaoyan` 三个完整分包均正确产出且全部进入 `sw.js` PWA 离线预缓存；同步更新 `website/build.mjs`、`website/documents.mjs`、`README.md`、`THIRD_PARTY_NOTICES.md` 与 `docs/DATA_PROVENANCE.md`，官网与文档词数与完整词库完全一致（四级 **4,424**、六级 **5,548**、考研 **5,490**）。
- **旧用户数据无缝兼容（`public` `.s1` → `full` `r9`）**：在 `data/editions/full/buildProductLexicon.ts` 中为每个词条自动登记 `${wordId}.s1` 兼容保留义项（`retainedSenseIds`），无需清空或改写 IndexedDB，即可保证旧版体验用户已通过词汇计数、未完成会话恢复、历史复习日志及 JSON 备份导入导出 100% 保留。
- **完整度与兼容自动化验证**：新增 `tests/fullLexiconCompleteness.test.ts`，逐项核验三书源记录与运行时数量一致、0 重复词头/ID、0 空释义、0 异常音标、100% 完整学习队列及 `public → full` 升级数据兼容；同步执行全量 8 项本地门禁与 `VITE_EDITION=full VITE_BASE=/Weekday08/app/ npm run build` 生产构建验收并部署至 GitHub Pages。
