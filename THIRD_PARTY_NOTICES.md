# Third-Party Notices / 第三方组件与数据声明

本仓库源代码采用根目录 [LICENSE](LICENSE) 中的 **MIT License** 开源。第三方开源软件依赖、静态素材以及词库数据遵循各自原有的许可证与再分发条款，**不自动适用 MIT License**。

---

## 1. 运行时与构建依赖（Software Dependencies）

| 依赖包                                   | 版本                  | 许可证       | 许可原文 / 用途                                                                                         |
| :--------------------------------------- | :-------------------- | :----------- | :------------------------------------------------------------------------------------------------------ |
| `react` / `react-dom`                    | 19.3.1                | MIT          | UI 渲染框架                                                                                             |
| `dexie`                                  | 4.4.7                 | Apache-2.0   | 本地 IndexedDB 学习数据存储                                                                             |
| `ts-fsrs`                                | 6.0.1                 | MIT          | FSRS-6 间隔重复记忆算法（见 [`public/notices/ts-fsrs-MIT.txt`](public/notices/ts-fsrs-MIT.txt)）        |
| `srs-kit`（`ts-fsrs` 传递依赖）          | 1.0.1                 | BSD-3-Clause | 调度辅助算法（见 [`public/notices/srs-kit-BSD-3-Clause.txt`](public/notices/srs-kit-BSD-3-Clause.txt)） |
| `vite` / `vite-plugin-pwa` / `workbox-*` | 8.4.1 / 2.0.0 / 7.4.1 | MIT          | 构建与离线 PWA Service Worker                                                                           |

## 2. 字体、图标、音频与静态视觉素材

- **系统字体与内联 SVG 图标**：使用设备系统默认字体栈与项目原创内联 SVG，不打包第三方商用字体或外部图标库。
- **本地英语发音**：直接调用浏览器原生 `window.speechSynthesis` API，不含第三方录音文件。
- **静态摄影与视觉素材**：`src/assets/`、`website/public/assets/` 与历史编辑素材的来源与许可详见 [`docs/ASSET_LICENSES.md`](docs/ASSET_LICENSES.md) 与 [`public/notices/editorial-assets.txt`](public/notices/editorial-assets.txt)。

## 3. 词库数据来源与再分发状态（重要阻塞说明）

`data/editions/full/r9/` 中的冻结考纲词库（四级 `cet4.json`、六级 `cet6.json`、考研 `kaoyan.json` 及兼容回归测试保留的 `zhongkao.json` / `gaokao.json`）**不适用 MIT License**。

经核验，上述词库中的原始词头顺序、原始音标与原始中文释义提取自项目所有者提供的第三方 PDF/DOC 词表原件，其公开再分发授权状态目前仍为 **`unavailable`（未确认）**，其中部分原件元数据标注了第三方个人或机构名称。

完整的逐词库、逐字段来源清单、已锁定的开源音标/原创释义覆盖率以及合规迁移方案详见：

- **[`docs/DATA_PROVENANCE.md`](docs/DATA_PROVENANCE.md)**

在完成原始文件授权确认或按照 `docs/DATA_PROVENANCE.md` 完成 100% 合规数据源重建前：

1. 不得将 `data/editions/full/r9/` 词库数据宣称为 MIT 或已通过开源再分发核验；
2. 不得将上述未授权数据作为正式公开商业/开源版本继续再分发。
