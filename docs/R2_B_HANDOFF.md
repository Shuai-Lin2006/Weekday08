# R2-B 工程骨架交付

2026-12-03 · 星期八号。生产入口已接入业务页面，视觉接入与正式产品验收待后续完成。R2-A 状态及 D1–D3 建议见[最终收口](R2_A_FINAL_CLOSURE.md)。

## 页面与架构

| 页面 | 地址                      | 已接入                                                                       |
| ---- | ------------------------- | ---------------------------------------------------------------------------- |
| 首页 | `#/`                      | 词包、路径、时长，启动速记或精学，继续上次会话                               |
| 学习 | `#/study`、`#/study/<id>` | 默认提供续学入口；会话地址可直接刷新，显示接触、检测、核对、间隔、结束和续学 |
| 统计 | `#/stats`                 | 实时读取本地已确认日志，独立展示主观自评、客观校验与跨日回忆                 |
| 设置 | `#/settings`              | 版本化 JSON 下载与文件合并，安装提示、离线状态和手动检查更新                 |

路由以 hash 表示，离线和静态预览均使用现有 HTML 入口。后退／前进使用浏览器历史。Dexie 响应式查询读取会话与统计。写操作依然由已验证的 Repository 事务处理。会话等待按引擎给出的时间自动提交 `advance`，步骤事件携带已展示的 revision 和 attempt ID。

## 视觉接入接口

- `App({ repository, catalog })` 组成导航和页面。四个页面组件是视觉接入点。
- `StudyStep({ step, catalog, mode, onAction })` 渲染 `sessionView()` 的当前步骤。可见内容经 `projectStudyContent()` 缩窄。自由回忆只传拼写，客观题只传按引擎顺序排列的选项。正式视觉层也应在此前移除搭配、例句、释义和语义资产。
- `dispatchStudy()` 包装现有 Repository 事件。保持读取 `repository.load(id)` 和处理事务返回的快照，不从组件推算评分、间隔或复习资格。
- `StatsPage` 复用 `summarizeReviews()`，`SettingsPage` 复用备份服务与 `usePwa()`。保留安装和更新的可用、等待及错误状态。
- `shell.css` 只提供结构、换行、焦点和触控尺寸，Antigravity 的正式字体、色彩、视觉资产和动效可以在这些边界内接入。

支持浏览器提供安装事件时才显示页面内安装按钮。Service Worker 已缓存后显示离线就绪，检测到新版时等待旧页面关闭，不强制刷新学习会话。安装可用性和新版本生命周期按浏览器能力处理。 [安装提示接口](https://web.dev/learn/pwa/installation-prompt) · [Service Worker 生命周期](https://developer.chrome.com/docs/workbox/service-worker-lifecycle)

## 测试与复验

- 基线 37 项通过。最终 6 个测试文件、44 项通过，涵盖路由、无提示渲染、客观题投影、步骤事件与 PWA 生命周期。运行了 `typecheck`、`lint`、`format:check`、`test`、`build` 和 `build:editions`，双构建隔离检查通过。
- Chrome 158.0.8127.89 本地生产预览通过四条路由、320／390 CSS 像素无横向溢出、无提示回忆及核对、更正结果进入统计、生成实际备份文件并跨端口合并、重复合并零新增。切换到离线后直接刷新会话地址，Service Worker 返回 HTML、JS 和 CSS，原会话及统计可读取。
- Chrome 检查 manifest 及安装资格无错误。模拟新 Service Worker 文件并从设置点击检查更新，验证新版进入等待且学习会话保持可用。关闭旧页面重新打开后，新版激活，已保存统计仍可读。本轮未安装真实设备图标；无头 Chrome 进程有 macOS CVDisplayLink 和 allocator 诊断，页面控制台无告警或错误。
- 可执行 `npm run build:editions`，分别用 `npm run preview -- --outDir dist/editions/free` 或 `dist/editions/full` 预览。先在设置确认离线就绪，再从 DevTools 模拟断网并刷新会话地址。跨版本文件验证要用不同端口启动两个预览，使 IndexedDB 和 Service Worker 分属不同源。

工作区并行新增的 `data/delivery/` 包含独立打包脚本，根目录 `npm run lint` 扫描到该未跟踪脚本时报告 8 个 Node 全局变量错误。它和 `prototypes/r2b-visual/` 已保留。最终门禁与浏览器预览基于暂存快照在独立临时目录运行，排除了并行交付目录。

## 文件和 Git

- 页面入口与路由：`index.html`、`src/app/{main,App,PwaStatus}.tsx`、`src/app/{routes,pwaLifecycle,usePwa}.ts`。
- 业务组件与投影：`src/features/home/HomePage.tsx`、`src/features/study/{StudyPage.tsx,studyFlow.ts}`、`src/features/stats/StatsPage.tsx`、`src/features/settings/SettingsPage.tsx`、`src/data/useLocalQuery.ts`。
- 样式与测试：`src/styles/shell.css`、`tests/productShell.test.tsx`。
- 文档：`README.md`、`docs/PROGRESS.md`、`docs/R2_A_FINAL_CLOSURE.md` 与本文件。

开发分支为 `r2b/product-foundation`。安全分支 `checkpoint/r2b-start` 和原 `main` 均停在基线 `e76de78`。开发前的未提交补丁及未跟踪文件归档在 `/private/tmp/vocablab-r2b-start.XopUi5`。本轮提交可通过 `git log -1 --oneline` 查看。既有视觉原型、未提交文件、核心算法、Dexie schema 和依赖均保留。

## 已知边界

- A-01 至 A-12 与 D1–D3 等待产品确认。正式高保真视觉、真实 iOS/Android 安装、Safari 验证及线上 HTTPS 部署仍待验收。
- 现有开发词包继续使用。商业词库、刷词和成篇场景、视觉模式、正式语义海报与素材在后续范围。
- 统计按全量历史分三类显示。正式图表、筛选或细化指标尚未接入。
