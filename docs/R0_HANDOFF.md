# R0 工程交接

2026-12-03。R0 工程验收通过，范围包括开发工具链、五词原型、IndexedDB 和桌面 Chrome 的生产构建离线验证。

## 环境与版本

- 工作区 `/Volumes/T9/VocabLab` 起始为空，可写。macOS 26.2（25C56），Apple Silicon arm64。
- 实际使用 Node.js 26.13.1 LTS、npm 11.20.0、Git 2.53.0、Chrome 158.0.8127.89。项目允许 Node.js 24 或 26 LTS，本轮在 26 上验证。
- React / React DOM 19.3.1、TypeScript 6.0.3、Vite 8.4.1、Vitest 5.1.2、Dexie 4.4.7、vite-plugin-pwa 2.0.0、Workbox 7.4.1、ESLint 10.16.0、Prettier 3.10.1。精确版本及完整依赖树见 `package.json` 和 `package-lock.json`。
- 默认沙箱限制 npm registry、回环监听与 `.git` 写入。这些操作使用获准的本地执行权限。

## 交付结构

| 路径                           | 交付内容                                                                                                     |
| ------------------------------ | ------------------------------------------------------------------------------------------------------------ |
| 根目录                         | `AGENTS.md`、`README.md`、入口 HTML、npm 清单和 lockfile、TypeScript/Vite/ESLint/Prettier 配置、`.gitignore` |
| `src/app/`                     | React 入口、数据库实例、Service Worker 注册与状态提示                                                        |
| `src/features/study/`          | 样本导航、释义隐藏与揭晓、自评和已保存状态                                                                   |
| `src/data/`、`data/`           | Dexie v1、读写逻辑和五词临时样本                                                                             |
| `src/styles/`、`public/icons/` | 手机单栏布局、192 和 512 像素本地图标                                                                        |
| `tests/`                       | IndexedDB 持久化自动化测试                                                                                   |
| `docs/`                        | PRD、架构、科学研究、学习引擎、词库、设计、验收、决策、进度及本交接                                          |

## 已验证功能

- pledge、obstacle、achieve、maintain、progress 均可切换，中文核心释义可显隐。每词保存最近一次自评及时间。
- 真实 IndexedDB 可写入并从刷新后恢复。Dexie schema v1 对应浏览器原生版本 10。
- 首次缓存后断网，Service Worker 为普通刷新提供 HTML、JS 与 CSS；断网状态下仍可学习、自评和刷新恢复。
- 生产预览中的模拟新版会提示等待，当前释义界面持续可用。关闭旧页面并重开后新版激活，既有自评仍可读取。

## 实际执行

| 检查                                   | 实际结果                                                                                                                                                 |
| -------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm install`、`npm ci`                | 通过。在空临时目录用 lockfile 复装成功                                                                                                                   |
| `npm run typecheck`                    | 通过。应用代码启用严格模式，跳过第三方声明文件内部的检查                                                                                                 |
| `npm run lint`、`npm run format:check` | 通过                                                                                                                                                     |
| `npm test`                             | 3 项通过。覆盖数据库重开、自评覆盖及只读事务失败后保留原记录                                                                                             |
| `npm run build`                        | 通过。生成 HTML、JS、CSS、manifest、两个图标、`sw.js` 和 Workbox 运行文件，共 6 个预缓存条目                                                             |
| `npm run dev -- --strictPort`          | 通过。回环地址 5173 返回入口 HTML 和经 Vite 转换的 React 入口                                                                                            |
| `npm run preview -- --strictPort`      | 通过。回环地址 4173 的 manifest 和 Service Worker 返回 HTTP 200                                                                                          |
| 无头 Chrome CDP 临时脚本               | 通过。五词、显隐、在线和离线刷新、原生数据库读取、更新等待与激活。320 / 390 CSS px 无横向溢出，按钮至少 44 CSS px，允许缩放。页面控制台无告警或错误      |
| `npm audit`、`npm audit --omit=dev`    | 复查均报告 0 个已知漏洞。初查报告 4 项中等等级，给 Workbox 构建链定向覆盖 glob 15.0.0 后复查通过                                                         |
| lockfile 许可证元数据检查              | 运行时 React、React DOM、scheduler 为 MIT，Dexie 为 Apache-2.0。构建与测试依赖均有许可证字段，包含 MPL-2.0、CC-BY-4.0 等，正式分发前再核对归属和署名义务 |

安装时 npm 提示可选传递依赖 `fsevents@2.3.3` 的安装脚本未被 allowScripts 覆盖。无头 Chrome 进程标准错误出现 allocator 与 macOS CVDisplayLink 诊断，页面控制台和上述断言均通过。

## 启动与复验

```bash
npm ci
npm run dev
```

开发预览默认 [127.0.0.1:5173](http://127.0.0.1:5173)。离线测试运行 `npm run build` 和 `npm run preview`，打开 [127.0.0.1:4173](http://127.0.0.1:4173)。看到离线就绪状态后，在 Chrome DevTools 模拟断网并普通刷新，再切换样本、揭晓、自评并刷新核对。

## Git 与后续

仓库初始化在本地 `main`，本文件随 R0 初始提交保存。用 `git log -1 --oneline` 查看提交。仓库没有远程地址。

未验证真实 Android/iOS 安装和离线行为、Node.js 24，以及后续生产环境的 HTTPS 托管。正式词库与素材授权、销售合规和学习效果均需后续验证。当前版只建立了数据库版本基础，后续实现并验证备份恢复和跨 schema 迁移。

R1 优先整理证据，确定状态机、自评与复习间隔的映射、会话队列、信息揭示规则和延迟保持指标。
