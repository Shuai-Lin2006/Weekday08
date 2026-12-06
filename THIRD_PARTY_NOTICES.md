# Third-Party Notices / 第三方组件与数据声明

本仓库源代码采用根目录 [LICENSE](LICENSE) 中的 **MIT License** 开源。第三方开源软件依赖、开源音标语料、静态素材以及词库数据遵循各自原有的许可证与再分发条款，**不自动适用本仓库代码许可证**。

---

## 1. 运行时与构建依赖（Software Dependencies）

| 依赖包                                   | 版本                  | 许可证       | 许可原文 / 用途                                                                                      |
| :--------------------------------------- | :-------------------- | :----------- | :--------------------------------------------------------------------------------------------------- |
| `react` / `react-dom`                    | 19.3.1                | MIT          | UI 渲染框架                                                                                          |
| `dexie`                                  | 4.4.7                 | Apache-2.0   | 本地 IndexedDB 学习数据存储                                                                          |
| `ts-fsrs`                                | 6.0.1                 | MIT          | FSRS-6 间隔重复记忆算法（[`public/notices/ts-fsrs-MIT.txt`](public/notices/ts-fsrs-MIT.txt)）        |
| `srs-kit`（`ts-fsrs` 传递依赖）          | 1.0.1                 | BSD-3-Clause | 调度辅助算法（[`public/notices/srs-kit-BSD-3-Clause.txt`](public/notices/srs-kit-BSD-3-Clause.txt)） |
| `vite` / `vite-plugin-pwa` / `workbox-*` | 8.4.1 / 2.0.0 / 7.4.1 | MIT          | 构建与离线 PWA Service Worker                                                                        |

## 2. 公开发布词库（`VITE_EDITION=public`）的开源音标与原创声明

在线部署的开源体验词库（[`data/editions/public/open-lexicon.json`](data/editions/public/open-lexicon.json)，2,063 个去重词头）由以下可追溯合规来源组成：

| 数据层                                        | 来源                                                                                      | 许可证       | 许可原文                                                                             |
| :-------------------------------------------- | :---------------------------------------------------------------------------------------- | :----------- | :----------------------------------------------------------------------------------- |
| 选词分级、中文核心释义、双语例句、词形        | 本项目原创撰写（WEEKDAY 08）                                                              | MIT          | [`LICENSE`](LICENSE)                                                                 |
| 美式 / 英式 IPA 音标（100% 美音、94.3% 英音） | [`open-dict-data/ipa-dict`](https://github.com/open-dict-data/ipa-dict)（© 2016 dohliam） | MIT          | [`public/notices/ipa-dict-MIT.txt`](public/notices/ipa-dict-MIT.txt)                 |
| 美式读音交叉核对参考                          | [`cmusphinx/cmudict`](https://github.com/cmusphinx/cmudict)（© 1993–2015 CMU）            | BSD-2-Clause | [`public/notices/cmudict-BSD-2-Clause.txt`](public/notices/cmudict-BSD-2-Clause.txt) |

## 3. 字体、图标、音频与静态视觉素材

- **系统字体与内联 SVG 图标**：使用设备系统默认字体栈与项目原创内联 SVG，不打包第三方商用字体或外部图标库。
- **本地英语发音**：直接调用浏览器原生 `window.speechSynthesis` API，不含第三方录音文件。
- **静态摄影与视觉素材**：详见 [`docs/ASSET_LICENSES.md`](docs/ASSET_LICENSES.md) 与 [`public/notices/editorial-assets.txt`](public/notices/editorial-assets.txt)。

## 4. 受限历史词库数据（`data/editions/full/r9/` — 禁止进入公开发布产物）

`data/editions/full/r9/` 中的历史考纲词库（四级 `cet4.json`、六级 `cet6.json`、考研 `kaoyan.json` 及兼容测试保留的 `zhongkao.json` / `gaokao.json`）**不适用 MIT License**，原始 PDF 文件的公开再分发授权目前仍为 **`unavailable`（未确认）**。

上述数据已由 `vite.config.ts` 的 `enforce-edition-isolation` 插件、`scripts/check-editions.mjs` 与 GitHub Actions 部署门禁**严格禁止打包进公开发布版本（`VITE_EDITION=public`）**，仅保留用于本地回归测试兼容性验证。完整的逐字段审计与合规迁移方案见 **[`docs/DATA_PROVENANCE.md`](docs/DATA_PROVENANCE.md)**。
