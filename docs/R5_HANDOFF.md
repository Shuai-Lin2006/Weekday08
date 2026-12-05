# R5 工程交接

2026-12-05 · 本地分支 `r5/exam-lexicons`，开工保护点 `checkpoint/r5-start@7b29cf8`。

## 运行

```bash
VITE_EDITION=full npm run dev
```

在「设置 → 词书」独立选择中考、高考、四级、六级或考研。根地址继续直接进入背诵。刷词按每书固定 `displayOrder` 浏览，MGE 会话仍动态交错复习。默认构建维持免费体验包隔离。

## 输入与复跑

使用用户附带的 ZIP，开工时实际位于 Downloads。压缩包 SHA-256 为 `598706276adf366fbabe3c7057f2b180aa806d9060dc87b4c3504101ee86a619`。包内五份文件与项目根目录的五个原件逐一同哈希。原件均保留。

本轮以 Python 3.12、pdfplumber 0.11.9 和 LibreOffice 26.8.2.2 运行。版式疑点用 Poppler 渲染、Tesseract 和图像对照核验。用专用临时目录复跑，避免覆写原件。

```bash
python3 tools/vocab-import/import_vocab.py "/path/to/approved.zip" --work "$(mktemp -d)"
python3 tools/vocab-import/verify_vocab.py
(cd tools/vocab-import && python3 -m unittest test_import)
(cd data/editions/full/imported && shasum -a 256 -c ../../../../reports/vocab-import-r5/SHA256SUMS.txt)
```

[导入报告](../reports/vocab-import-r5/VOCAB_IMPORT_REPORT.md)与[逐页表](../reports/vocab-import-r5/VOCAB_PAGE_AUDIT.csv)记录提取实数、完整率及所有编号异常。五份源记录 JSON 可由书目、页码与编号或行位逐条追溯。复跑使用另一临时目录，核对相同运行时文件、原始记录和审计输出。

## 数据与应用边界

- 正式完整版入口为 `data/editions/full/product.ts`。生产构建按书分为五个预缓存资源，审计目录与未审交付目录不会进入构建。设置页数量直接取词书条目长度。
- 同套规范词头汇聚多个原始出现，跨套仍分别保留书目、词性、展开释义、原音标及顺序。随机排序使用五个固定种子。同义项 ID 由资料中的核心释义和词性确定，扩大附加释义无需重新分配核心 ID。
- 沿用 Dexie Schema、备份格式和 FSRS-6 算法。旧词头与义项仍可解析，等义核心释义直接复用旧 ID。历史词义与导入释义冲突时保留独立义项，避免把已有记忆误迁移到不同释义。历史卡片在其词头仍属于所选书目时可复习。
- 既有成篇源词义、摄影海报和本地发音逻辑继续使用。原件没有可靠例句、词频分层及客观干扰项时，导入词条只呈现已知内容，学习以主动回忆及自评继续。三条学习路径当前共用相同资料分层。
- 高考两条 `#VALUE!` 隔离，五个印刷编号缺口无法辨认词条。考研 upgrade 原音标待复核。现有来源未构成人工语言审校或考试大纲独立认证。

## 校验

| 项目                                                                             | 实际结果                                                                                                                                                                                         |
| -------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 工作区 `npm test`                                                                | 10 个文件，72 项通过，含 R5 6 项和并行 R2-D 8 项                                                                                                                                                 |
| 隔离索引 `npm run typecheck`、`npm run lint`、`npm run format:check`、`npm test` | 9 个文件，64 项通过，含全部已提交回归                                                                                                                                                            |
| `npm run build`、`npm run build:editions`                                        | 免费 18 个产物，完整版 23 个产物；完整版的五个词库分包全部预缓存，免费版不含五书和审计数据                                                                                                       |
| `python3 tools/vocab-import/verify_vocab.py`、`python3 -m unittest test_import`  | 五书数据和 550 页账目校验通过，8 个提取/规范化用例通过                                                                                                                                           |
| Chrome 158 生产预览                                                              | 320／390／1440 px 通过。验证五书切换、稳定刷词顺序、直达背诵、刷新恢复、有效回忆写入、统计、备份导出及成篇点词。断网重载时五个词库资源均由 Service Worker 提供，免费版仍只有体验书，页面无错误。 |
| 兼容性边界                                                                       | 完整版有四个 JS 数据分包超过 Vite 默认 500 kB 提示阈值，最大约 898 kB，均在 Workbox 单文件预缓存上限内。尚待真实 iOS/Android 与听音验证                                                          |
