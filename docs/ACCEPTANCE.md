# 验收标准（ACCEPTANCE · R1.1）

## 阶段 0：R0 工程初始化（已通过）

- [x] 环境、依赖版本、lockfile、许可证与漏洞复查完成。
- [x] 类型检查、Lint、格式、3 项 Vitest 持久化测试与生产构建通过。
- [x] 五词原型、IndexedDB v1 与桌面 Chrome 离线刷新及 SW 更新等待验证通过（见 [R0_HANDOFF.md](R0_HANDOFF.md)）。

## 阶段 1：R1 / R1.1 研究、机制与动态视觉探索（已通过）

- [x] 认知科学依据（[SCIENCE.md](SCIENCE.md)）与 MGE 核心引擎规格（[LEARNING_ENGINE.md](LEARNING_ENGINE.md)）完成，已核验 `ts-fsrs@6.0.1`、严格区分 `Again/Hard` 语义、补充防饥饿与 17 项核心用例。
- [x] 统一词库与五大考试映射规范完成（[WORD_SCHEMA.md](WORD_SCHEMA.md)），明确免费体验版与付费完整版构建隔离与备份迁移机制。
- [x] 完成自主视觉研究（[VISUAL_RESEARCH.md](VISUAL_RESEARCH.md)）、Semantic Poster System 规模化规格（[SEMANTIC_POSTER_SYSTEM.md](SEMANTIC_POSTER_SYSTEM.md)）及 12 词动态交互原型（[prototypes/semantic-poster/](../prototypes/semantic-poster/index.html)）。
- [x] 桌面 Chrome 模拟移动端 **320 / 390 / 430 CSS px** 视口实测通过：12 词零横向溢出、主动回忆零语义 SVG 泄露、触控控件 ≥ 44px、完整学习流 0 控制台报错（_注：此为桌面浏览器模拟视口验证，不冒充手机真机测试_）。
- [x] 未触碰正式 `src/`、数据库实现、工程配置与锁文件，全仓库工程校验保持全绿。

---

## R2-A 核心工程门禁

- FSRS-6 调度与会话行为、Dexie v2 迁移、备份原子合并、词库共享和双构建隔离已验证。
- R0 回归、TC-13–TC-17 与现存规格可定位的记忆行为通过。TC-01–TC-12 缺少原逐项文本，编号对照暂缺。
- 桌面 Chrome 生产预览通过。正式视觉与真机完整验收继续适用下方的 R2 门禁。执行结果见 [R2-A 交接](R2_A_HANDOFF.md)。

## 阶段 2：工程验证版验收（R2 Batch 1–4 门禁）

- [ ] **MGE 与调度**：接入 `ts-fsrs@6.0.1` 显式锁定 `FSRS-6`，Vitest 全量通过 TC-01–TC-17（含防饥饿、1 词/2 词边界、幂等锁、历史重放与三分统计隔离）。
- [ ] **数据库与备份迁移**：Dexie v1→v2 无损迁移 R0 5 词旧记录；多标签页 `versionchange` 与事务失败回滚通过；JSON 备份导出/清空/导入 100% 恢复且跨版本去重。
- [ ] **SPS 语义海报与防泄题**：单元测试确认 `recall` 与 `objective` 阶段不渲染语义 SVG 与语义色板；三主题（艺术/专注/夜间）与三动效（丰富/轻柔/关闭）正常工作；高频点击可打断动画且无双写。
- [ ] **双构建隔离**：`VITE_EDITION=free` 产物与 SW 预缓存清单断言不含完整付费词库；离线状态 0 外链 API/字体/图片请求。
- [ ] **基础工程门禁**：`typecheck`、`lint`、`format:check`、`test`、`build`、`npm audit --omit=dev` 全通过。

## 阶段 3：免费公开体验版上线门禁

- [ ] 30–50 个高代表性词汇 100% 通过自动 Schema 质检与人工逐词精审，且全部 `senseId` 为完整版严格子集；配套 3–5 篇原创短文就绪。
- [ ] **真实手机设备 + HTTPS 安全上下文验收**：真实 iOS Safari 与 Android Chrome 验证安装到主屏幕、首次缓存后飞行模式刷新运行、低端机流畅度与动效降级、无英文离线语音包时的音标降级。
- [ ] 完整版购买入口克制且非强制，确认免费版零广告、零账号、零期限限制。

## 阶段 4：正式商业完整版上线门禁

- [ ] 中考、高考、四级、六级、考研五类词库均完成合法来源核验、大纲版本登记、自动化质检及每批 ≥ 10% 人工抽查（错误率 ≤ 2%）；「核心优先」无真题语料统计前绝不虚标真题高频。
- [ ] 实测体验版导出备份 → 完整版（不同域名/路径）导入恢复全链路，跨词库共用 `senseId` 零重复学习。
- [ ] 完成「星期八号」同名及商标风险检索、开源依赖（含 `ts-fsrs` MIT、`srs-kit` BSD-3-Clause）与词库署名页核对、静态托管与 2.99 元交付合规验证。
- [ ] 上线后启动延迟保持实证评估（7 日真实客观回忆率与自评校准误差，见 [SCIENCE.md](SCIENCE.md) 第 4 节）。
