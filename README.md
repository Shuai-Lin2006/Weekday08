# VocabLab

VocabLab 是移动端优先的英语词汇学习 PWA 的临时工程代号。R0 用五个样本词验证释义揭晓、本地自评、刷新恢复和离线加载。

## 启动

需要 Node.js 24 或 26 LTS、npm 11 及 Git。依赖从 npm registry 安装。

```bash
npm ci
npm run dev
```

打开 Vite 输出的本地地址，默认 [开发预览](http://127.0.0.1:5173)。

## 工程检查

```bash
npm run typecheck
npm run lint
npm run format:check
npm test
npm run build
npm run preview
```

离线检查使用 [生产构建预览](http://127.0.0.1:4173)。首次在线打开，等待页面显示离线资源已缓存，再关闭该页面的网络并普通刷新。依次验证揭晓释义、自评、刷新后恢复。开发与预览服务使用不同端口，各自有独立的 IndexedDB。

- [产品需求](docs/PRD.md)
- [工程架构](docs/ARCHITECTURE.md)
- [验收标准](docs/ACCEPTANCE.md)
- [R0 交接](docs/R0_HANDOFF.md)
