# R2-C 整合交付

2026-12-03 · 星期八号。此版本可运行并可离线学习，采用现有验证词包。

## 整合范围

- 基线为 `79b3580`（R2-B 工程骨架）。安全分支 `checkpoint/r2c-start` 保留基线，整合位于 `r2c/editorial-integration`。原有未提交补丁、文件状态与未跟踪文件归档见 `/private/tmp/vocablab-r2c-start.gS4Cwc`。
- 视觉依据是 Antigravity 的 `r2b-visual-package.zip`、`DESIGN_SYSTEM_R2B.md` 和 `ASSET_LICENSES_R2B.md`。七张 JPEG 与 ZIP 中对应文件逐一做字节比较，并复查 Commons 的 CC0 标记。出处和作者随构建分发。 [生产素材清单](../public/notices/editorial-assets.txt)
- 生产页面复用 `App`、`StudyStep`、`sessionView`、`dispatchStudy` 与 `LearningRepository`。不同义项通过 `visualRefs` 绑定摄影、建筑、墨迹或排印构图；未绑定义项沿用纸面排印。视觉来自交付资产和构图规则。学习次序由现有引擎决定。
- 自由回忆和客观题阶段物理卸载照片、语义 SVG、Canvas 和发音组件。客观题仅显示引擎给出的候选文本。英文标题通过字号和字族适配，字形本身无样式变换。光尘与雨滴有有限播放窗口，静态设置卸载 Canvas，后台和系统减弱动态效果停止绘制。发音只调用浏览器提供的本地英语语音。

## 入口与词书进度

- 从根地址直接进入背诵，找到匹配的活动会话就恢复，查找和创建位于同一个 IndexedDB 事务，避免多标签同时创建重复会话。学习方式、词书、路径及外观仅在设置选择；沿用引擎现有 5 分钟默认预算，首页不询问时长。到达本轮末尾后停在小结。
- 有稳定词书上下文的新快照确认当前词书范围，符合条件的旧快照在首次续学时补上上下文。Dexie 仍为 v2，保留历史回忆、事务、备份及恢复逻辑。设置保存在本机；学习备份继续使用现有格式。
- 进度为「已接触的不同词头 / 当前词书不同词头」。完成有效接触（含「已会」）或存在真实调度记录的词头计一次，多义、复测、跨书遇到同词均不重复累加。R0 仅有旧自评的数据继续保留为历史。统计页依旧展示实际的主观、客观和跨日表现。
- 目录用尽后停在空小结；新一轮由用户继续，候选仍由真实词书与到期条件决定。

## 验收记录

- 分支基线 44 项，整合后 50 项。执行 `npm run typecheck`、`npm run lint`、`npm run format:check`、`npm test`、`npm run build`、`npm run build:editions`。最终产品快照全通过。
- 原工作区的全量 Lint 和格式检查扫描到未跟踪的并行词库交付包。Lint 全部 48 个错误来自该包的脚本，包含 Node 全局变量和重复键；格式检查报告该交付包 56 个文件。保留并行交付原样，完整门禁在暂存的产品快照独立运行。
- Chrome 158.0.8127.89 生产预览验证 320px、390px 和 1440px 桌面端。完成自动进入真实学习、首次接触去重、回忆阶段无语义资源、刷新恢复原题、自评纠错后统计、跨源备份合并和重复合并零新增。离线刷新由 Service Worker 提供页面和 JPEG。检查长词边界和标题无形变，以及减弱动态效果时停止光学绘制。
- 两版产物各预缓存 13 项，约 1.32 MiB。通过免费包和完整包的词库隔离检查。交付 JPEG 已纳入现有预缓存范围。无头 Chrome 进程有 macOS CVDisplayLink 和 allocator 诊断，页面控制台检查通过。

## 运行与遗留

- 开发运行 `npm ci` 与 `npm run dev`；完整版验证包运行 `VITE_EDITION=full npm run dev`。离线验收用 `npm run build:editions`，再运行 `npm run preview -- --outDir dist/editions/free`，等待设置页报告缓存就绪后断网刷新。
- 独立交付的待审词书清单标明 `commercialReleaseReady: false`。当前免费 8 词／完整验证包 15 词；正式 50 词体验包和五考词库需完成审校和发布确认。原型演示中的刷词和成篇仍待正式内容与接口交付。
- 真机 Safari/iOS/Android 安装、性能与续航及线上 HTTPS 仍待核验。D1–D3 的未决规则沿用原引擎。视觉多样性通过不同素材与构图实现，未将视觉偏好写入候选排序。
- 修改与资产清单见 `git show --stat HEAD`，实现集中在 `src/app`、`src/features`、`src/data`、`src/styles`、`data/editions` 与 `vite.config.ts`。
