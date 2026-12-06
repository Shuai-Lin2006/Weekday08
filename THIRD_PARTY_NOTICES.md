# Third-Party Notices / 第三方资源与授权声明

本声明列出 **星期八 WEEKDAY 08** 所使用的第三方开源依赖、静态素材及词库数据来源。项目源代码采用 MIT 协议，但不代表第三方资源或词库内容自动适用 MIT 协议。

## 1. 开源软件依赖（Runtime & Build）

| 依赖 | 许可证 | 用途 |
| :--- | :--- | :--- |
| `react` / `react-dom` (19.3.1) | MIT | 前端 UI 渲染 |
| `dexie` (4.4.7) | Apache-2.0 | 本地 IndexedDB 学习记录存储 |
| `ts-fsrs` (6.0.1) | MIT | FSRS-6 间隔重复记忆调度 |
| `vite` / `vite-plugin-pwa` / `workbox-*` | MIT | 构建与离线 PWA Service Worker |

## 2. 视觉与音频资源

- **系统字体与内联 SVG 图标**：使用系统默认无衬线/衬线字体栈及项目原创内联 SVG，无第三方字体包或外部图标库依赖。
- **本地发音**：调用浏览器原生 `window.speechSynthesis` 本地英语语音，仓库不含第三方音频文件。
- **静态摄影素材**：`src/assets/editorial/` 与 `website/public/assets/` 下的摄影与视觉素材来源记录于 [`docs/ASSET_LICENSES.md`](docs/ASSET_LICENSES.md) 与 [`public/notices/editorial-assets.txt`](public/notices/editorial-assets.txt)。

## 3. 考纲词库数据（重要：再分发授权未确认）

`data/editions/full/r9/` 中的冻结词库（`cet4.json`、`cet6.json`、`kaoyan.json`、`zhongkao.json`、`gaokao.json`）源自项目所有者提供的原始词表文件：

| 词库 | 原始文件名 | 实测元数据 | 商业/公开再分发状态 |
| :--- | :--- | :--- | :---: |
| **四级 (CET-4)** | `02.大学英语四级词汇完整带音标-可打印-可编辑-乱序版.pdf` | 无明确权利方与再分发许可 | **`unavailable`（未确认）** |
| **六级 (CET-6)** | `大学英语六级词汇完整版带音标-乱序版.pdf` | 无明确权利方与再分发许可 | **`unavailable`（未确认）** |
| **考研 (Kaoyan)** | `02.考研英语词汇乱序版.pdf` | PDF `/Author: toms zheng`，无再分发许可 | **`unavailable`（未确认）** |
| **中考 / 高考** | `中考英语大纲1600词汇.doc` / `高考大纲词3500个（乱序版）.pdf` | 高考 PDF `/Author: 盛世教育`，无再分发许可 | **`unavailable`（未确认）** |

**合规说明**：在取得合法书面授权或按 [`reports/vocab-release-r8-candidate/COMMERCIAL_RIGHTS_AND_ALTERNATIVES.md`](reports/vocab-release-r8-candidate/COMMERCIAL_RIGHTS_AND_ALTERNATIVES.md) 完成脱敏重建前，**不得将上述原始词库文件宣称为可自由再分发，也不得在未确认授权的情况下推送至公开 GitHub 仓库**。
