# 星期八 WEEKDAY 08 · V1.0 发布验收报告（RELEASE QA）

- **验收日期**：2026-12-06
- **清理分支**：`release/v1.0-public-cleanup`（基于 `main@04ddca1`，未直接改写 `main`，未执行 force push）
- **本地完整备份**：Git Tag `backup/pre-v1-public-cleanup` + 仓库外完整 Git Bundle 备份
- **代码仓库**：https://github.com/Shuai-Lin2006/Weekday08
- **官方网站**：https://shuai-lin2006.github.io/Weekday08/
- **学习应用**：https://shuai-lin2006.github.io/Weekday08/app/

---

## 1. 发布门禁总览（诚实判定）

| 维度                                          |                  状态                  | 说明                                                                                                                                                                                                                                     |
| :-------------------------------------------- | :------------------------------------: | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **代码仓库专业化清理**                        |                **通过**                | 追踪文件从 `305 文件 / 58 MB` 精简至 `190 文件 / 9.5 MB`（减少 ~84%），无历史报告、废弃原型与重复旧数据                                                                                                                                  |
| **自动化工程测试与三构建隔离**                |                **通过**                | `format:check`、`lint`、`typecheck`、`test`（21 文件 / 116 项）、`site:check`（6/6）、`build:editions`（`free` / `public` / `full`）全部 0 错误通过                                                                                      |
| **生产环境四视口真实浏览器验收**              | **部分通过（离线断网受沙箱限制未测）** | `360×800`、`390×844`、`768×1024`、`1440×900` 四视口渲染、学习闭环、刷新恢复、JSON 导出/导入往返、Manifest 与活跃 SW 全部通过；浏览器沙箱不支持 `context.setOffline`，真断网重载与真机安装待补测                                          |
| **公开发布词库门禁（`VITE_EDITION=public`）** |         **通过（开源体验版）**         | 线上发布已切换至 100% 合规的 **2,063 词原创开源体验词库 + MIT `ipa-dict`（100% 美音）/ BSD-2 `CMUdict`**，零未授权 PDF 数据进入公开发布产物；完整官方考纲数据仍严格隔离且不宣称开源授权，详见 [`DATA_PROVENANCE.md`](DATA_PROVENANCE.md) |
| **是否可安全合并 `main` 并公开部署**          |       **是（以开源体验版形式）**       | 代码工程与公开发布词库均满足 MIT/BSD-2 开源门禁与全量 CI；不宣称完整官方考纲已获开源授权                                                                                                                                                 |

---

## 2. 仓库清理与变更明细

### 2.1 删除或移出公开仓库的目录与文件

- `prototypes/`（22 文件，约 11 MB）：早期静态/语义海报原型及原型截图，零代码引用。
- `reports/`（48 文件，约 34 MB）：R5/R5.1/R9/R10/V1 中间审计 CSV、JSON 与历史截图，零运行时引用。
- `data/editions/full/imported/`（5 文件，约 3.3 MB）：R5.1 重复历史词库快照，已被 `r9/` 取代，零源码与测试引用。
- `tools/vocab-import/`（16 文件，约 280 KB）：依赖已移除历史 `reports/` 与 `imported/` 的旧导入脚本。
- `docs/` 中 35 份内部阶段交接、调研与旧原型文档（如 `R0_HANDOFF.md`–`R5_HANDOFF.md`、`VISUAL_RESEARCH.md`、`SEMANTIC_POSTER_SYSTEM.md` 等），完整历史已保留于备份 Bundle 与 Git Tag 中。

### 2.2 新增与重构的公开工程文件

- 元数据与许可：`package.json` / `package-lock.json`（统一为 `weekday08@1.0.0`，保留 `private: true`，移除失效 `build:release`）、`LICENSE`（恢复纯标准 MIT 21 行正文以修复 GitHub `NOASSERTION` 识别）、`THIRD_PARTY_NOTICES.md`。
- 开源社区与文档：`README.md`（编辑主义中英双语重制）、`CONTRIBUTING.md`、`SECURITY.md`、`.github/ISSUE_TEMPLATE/{bug_report,feature_request}.yml`、`docs/{ARCHITECTURE,PRD,DESIGN_SYSTEM,DATA_PROVENANCE,RELEASE_QA}.md`、`website/{README,QA}.md`。
- CI 工作流：`.github/workflows/deploy-pages.yml`（新增 PR 与 `main` 全量质量门禁 Job，全绿后仅 `main` 允许构建并部署双站 Pages，含 PWA Manifest/SW 与子路径资产断言）。

### 2.3 保留的旧模块及原因

- `src/app/App.tsx`、`src/features/*`、`src/content/*`、`src/components/*`、`src/assets/*`、`src/styles/{shell,art-direction,v12,weekday08}.css` 与 `data/editions/full/{product.ts,r9/zhongkao.json,r9/gaokao.json}`：
  - **保留原因**：正式入口 `src/app/main.tsx` 仅挂载 `MinimalApp.tsx` 与 `data/editions/full/minimal.ts`，构建期 Tree-shaking 与 `scripts/check-editions.mjs` 已保证旧路由及中考/高考数据**不会进入正式生产产物**；但现有 7 组 Vitest 回归测试仍验证了这些历史模块及跨词书兼容逻辑。遵循「不得通过删除既有测试换取绿色 CI」原则，本轮暂予保留并如实说明。

---

## 3. 自动化测试真实执行记录

全部命令均在 `release/v1.0-public-cleanup` 分支真实执行（2026-12-06）：

| 命令                                       | 执行结果 | 关键指标                                                                                                                               |
| :----------------------------------------- | :------: | :------------------------------------------------------------------------------------------------------------------------------------- |
| `npm run format:check`                     | **通过** | 全仓 Prettier 风格检查 0 差异                                                                                                          |
| `npm run lint`                             | **通过** | `eslint .` 0 error / 0 warning                                                                                                         |
| `npm run typecheck`                        | **通过** | `tsc --noEmit` 0 error                                                                                                                 |
| `npm test`                                 | **通过** | **21 测试文件 / 116 项测试全通过**（含 `publicEdition.test.ts`、120 词模拟时间连续学习、并发恢复、备份合并与 `tools/lexicon-quality`） |
| `npm run site:build && npm run site:check` | **通过** | **6/6 项通过**，扫描 0 遗留付费/激活文案，0 硬编码 `/assets/`，词数与公开体验版 100% 一致（1,630 / 1,389 / 2,063）                     |
| `npm run build:editions`                   | **通过** | `free`（14 文件 / 6 预缓存）、**`public`（15 文件 / 7 预缓存 / 697.51 KiB，0 未授权数据泄漏）**、`full`（17 文件 / 9 预缓存）全通过    |

---

## 4. 生产环境四视口真实浏览器验收记录

验收对象为已部署的线上公开站点 `https://shuai-lin2006.github.io/Weekday08/` 与 `https://shuai-lin2006.github.io/Weekday08/app/`：

| 检查项                                            |     `360×800`     |     `390×844`     |    `768×1024`     |     `1440×900`      | 实测结论                                                                                                                                                     |
| :------------------------------------------------ | :---------------: | :---------------: | :---------------: | :-----------------: | :----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 官网 HTTP 200 / 0 控制台报错 / 0 资源 404         |       通过        |       通过        |       通过        |        通过         | 9/9 图片正常加载，深浅主题切换正常，CTA 正确指向 `/Weekday08/app/`                                                                                           |
| 官网无横向溢出与无遮挡                            | 通过（`345≤360`） | 通过（`375≤390`） | 通过（`753≤768`） | 通过（`1425≤1440`） | 0 溢出元素、0 顶栏重叠                                                                                                                                       |
| 学习应用直达三套词书（无登录/激活门槛）           |       通过        |       通过        |       通过        |        通过         | 34 条网络请求 0 失败，0 控制台报错                                                                                                                           |
| 学习应用词书页 & 背诵页无横向溢出                 | 通过（`360/360`） | 通过（`390/390`） | 通过（`768/768`） | 通过（`1440/1440`） | 两页面四视口均 0 溢出元素                                                                                                                                    |
| 真实学习流（接触 → 无提示回忆 → 核对 → 刷新恢复） |       已测        |       已测        |       已测        |        已测         | `diagram` 接触 → `combination` 主动回忆（揭晓前物理隐藏释义）→ `看答案` → `记住了`（`0/4424 → 1/4424`）→ `reload()` 后完整恢复                               |
| 本地备份导出与导入闭环                            |       已测        |         —         |         —         |          —          | 导出 `weekday08-learning.json`（1,242 B，v2 / FSRS-6），回传至 `导入数据` 显示「已合并学习数据。」且进度保持 `1 / 4424`                                      |
| PWA Manifest 与活跃 Service Worker                |       已测        |         —         |         —         |          —          | `/Weekday08/app/manifest.webmanifest` 与 `/Weekday08/app/sw.js` 均为 HTTP 200；探测 `/Weekday08/app/sw-active-probe` 命中缓存 SPA 外壳，确认 SW 已控制作用域 |
| 断网离线重载 & 离线学习恢复                       |     **未测**      |     **未测**      |     **未测**      |      **未测**       | 沙箱浏览器 API 未提供 `context.setOffline`，需在真实 Chrome DevTools Offline 或真机飞行模式下补测                                                            |

---

## 5. 仍需项目所有者处理或手动确认的事项

1. **词库授权阻断（最高优先级）**：按 [`DATA_PROVENANCE.md`](DATA_PROVENANCE.md) 第 4 节完成三套词库权利确认或剩余 1,042 个去重词头的原创释义替换，在此之前**请勿将未授权词库作为完全合规公开版本长期分发**。
2. **审核并决定是否合并 `release/v1.0-public-cleanup` 至 `main`**：本轮按规范保留清理成果在独立分支，未擅自修改 `main` 或执行 force push。
3. **GitHub 仓库 Social Preview 图片（仅支持网页端手动上传）**：请在 GitHub 仓库 `Settings → General → Social preview → Edit` 上传 `website/public/assets/og-weekday08.jpg`（1200 × 630）。
4. **真机 PWA 安装与飞行模式离线复测**：请在物理 iPhone（Safari 添加至主屏幕）与 Android（Chrome 安装应用）上实际验证安装、断网续学与版本更新提示。
