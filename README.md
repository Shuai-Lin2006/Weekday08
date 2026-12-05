# 星期八号 · VocabLab

背单词，本来就是一种艺术。

本仓库是星期八号的移动端纯前端 PWA 工程。R2-C 接入编辑式摄影、真实背诵、词书覆盖、统计和设置。打开应用即开始或继续背诵，学习记录保存在本机 IndexedDB。

## 启动

需要 Node.js 24 或 26 LTS、npm 11 及 Git。本轮实际使用 Node.js 26。

```bash
npm ci
npm run dev
```

默认打开免费体验包 [127.0.0.1:5173](http://127.0.0.1:5173)。运行 `VITE_EDITION=full npm run dev` 后，在「设置 → 词书」可切换 R5 从原始资料导入的五套考试词库。

## 检查与预览

```bash
npm run typecheck
npm run lint
npm run format:check
npm test
npm run build
npm run build:editions
npm run preview -- --outDir dist/editions/free
```

双构建产物为 `dist/editions/free` 和 `dist/editions/full`。在生产预览 [127.0.0.1:4173](http://127.0.0.1:4173) 等待离线就绪，再模拟断网、普通刷新并继续上次会话。不同端口拥有独立的 IndexedDB，可在设置页导出或合并备份 JSON。

- [R5 词库导入报告](reports/vocab-import-r5/VOCAB_IMPORT_REPORT.md)
- [R5 工程交接](docs/R5_HANDOFF.md)
- [R2-C 整合交付](docs/R2_C_HANDOFF.md)
- [R2-B 工程交付](docs/R2_B_HANDOFF.md)
- [R2-A 最终收口](docs/R2_A_FINAL_CLOSURE.md)
- [产品需求](docs/PRD.md)
- [工程架构](docs/ARCHITECTURE.md)
- [R0 交接](docs/R0_HANDOFF.md)
