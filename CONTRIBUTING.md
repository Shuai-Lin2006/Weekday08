# 贡献指南（Contributing to WEEKDAY 08）

感谢关注 **星期八 WEEKDAY 08**。本项目致力于打造一款极简、纯前端、离线优先的英语应试背词工具。

## 协作原则

在提交 Issue 或 Pull Request 前，请确认改动符合以下产品与工程边界：

1. **保持极简产品定位**：聚焦大学英语四级、六级与考研英语的高频背词体验，不引入账号系统、登录、社交打卡、游戏化或付费/广告模块。
2. **保护核心记忆算法与数据兼容性**：修改 `src/core/`（FSRS-6 / MGE）或 `src/data/`（Dexie Schema、JSON 备份格式）时，必须附带自动化回归测试，不得破坏旧版本学习记录迁移与跨设备备份合并。
3. **尊重数据与素材版权**：严禁向仓库提交未经许可的商业词典文本、真题原句、付费教辅截图或来源不明的第三方词表。任何词库贡献均须满足 [`docs/DATA_PROVENANCE.md`](docs/DATA_PROVENANCE.md) 中的可追溯许可要求。
4. **纯前端离线能力**：不引入需要实时后端或 API Key 才能运行的核心功能。

## 本地开发流程

环境要求：**Node.js 24 或 26**、**npm >= 11**。

```bash
git clone https://github.com/Shuai-Lin2006/Weekday08.git
cd Weekday08
npm ci
npm run dev
```

## 提交前必须通过的检查

所有 Pull Request 均会触发 GitHub Actions 自动检查，请在提交前本地运行：

```bash
npm run format:check
npm run lint
npm run typecheck
npm test
npm run site:build && npm run site:check
npm run build:editions
```

## 分支与提交建议

- 从 `main` 切出清晰的功能或修复分支（如 `fix/pwa-cache-scope`、`docs/provenance-update`）。
- 提交信息简明描述改动目的与影响范围。
- 如涉及词库数据或视觉界面变更，请在 PR 描述中附上真实运行验证说明或截图。
