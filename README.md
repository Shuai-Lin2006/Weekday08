<div align="center">
  <img src="website/public/assets/mark.svg" width="64" height="64" alt="星期八 WEEKDAY 08 Logo" />
  <h1>星期八 · WEEKDAY 08</h1>
  <p><strong>背单词，原来如此简单。</strong></p>
  <p>为不爱背单词的人设计的极简英语应试背词 PWA（四级 · 六级 · 考研）</p>
</div>

---

## 简介

**星期八（WEEKDAY 08）** 是一款免费、开源、纯前端离线运行的极简英语应试背词工具，面向 **大学英语四级（CET-4）**、**大学英语六级（CET-6）** 与 **考研英语** 学习者。

**WEEKDAY 08** is a free, open-source, offline-first minimalist English vocabulary PWA built for CET-4, CET-6, and Kaoyan exam learners who dislike bloated study apps.

## 产品理念

- **只保留真正需要的信息**：优先展示考试高频核心义项，不堆砌例句、派生词和无关社交功能。
- **选择词书即刻开始**：无需登录、无需注册、无需会员或激活码，打开网页即可背词。
- **科学记忆调度**：内置 **FSRS-6** 动态间隔重复算法与 **MGE** 多阶段渐进学习队列，降低认知负担。

## 在线体验与官方网站

- **官方网站（GitHub Pages）**：https://shuai-lin2006.github.io/Weekday08/
- **实际应用（在线背词 PWA）**：https://shuai-lin2006.github.io/Weekday08/app/
- **GitHub 仓库**：https://github.com/Shuai-Lin2006/Weekday08

## 产品截图

| 手机端（`390×844`） | 桌面端（`1440×900`） |
| :---: | :---: |
| ![手机端词书首页](website/public/assets/mobile-books.webp) | ![桌面端暗色学习](website/public/assets/desktop-answer-dark.webp) |
| ![手机端暗色核对](website/public/assets/mobile-answer-dark.webp) | ![桌面端浅色学习](website/public/assets/desktop-answer-light.webp) |

## 核心功能

- **极简速记流程**：选择四级、六级或考研词书后直接开始；主动回忆阶段物理屏蔽释义与提示。
- **FSRS-6 + MGE 记忆引擎**：自动计算复习间隔，支持连续学习、跨日保持与多端进度兼容。
- **纯本地离线 PWA**：支持添加到手机主屏幕或桌面端安装，断网状态下仍可正常背词。
- **本地数据备份与恢复**：一键导出/合并 JSON 学习档案，不上传任何个人学习数据。

## 技术栈

- **前端框架**：React 19 + TypeScript 6 + Vite 8
- **本地存储**：Dexie 4（IndexedDB）
- **记忆算法**：`ts-fsrs`（FSRS-6）
- **离线能力**：`vite-plugin-pwa` + Workbox
- **测试工具**：Vitest + `fake-indexeddb` + Node `node:test`

## 项目结构

```text
├── src/
│   ├── app/            # 应用入口 (MinimalApp.tsx, main.tsx, PWA 生命周期)
│   ├── core/           # FSRS-6 调度器与 MGE 会话状态机
│   ├── data/           # IndexedDB (Dexie)、备份恢复与词库适配器
│   └── styles/         # 极简主题与排版样式
├── data/editions/      # 词库版本适配 (free / full)
├── website/            # 独立静态官网源码与校验脚本
├── .github/workflows/  # GitHub Pages 自动部署配置
└── tests/              # 单元测试、并发恢复与集成回归测试
```

## 本地安装与开发

环境要求：**Node.js 24 或 26**、**npm >= 11**。

```bash
# 1. 安装依赖
npm ci

# 2. 启动本地开发服务器
npm run dev

# 3. 类型检查与全量测试
npm run typecheck
npm test

# 4. 生产构建与双版本隔离检查
npm run build
npm run build:editions

# 5. 官网静态构建与校验
npm run site:build
npm run site:check
```

### 双站子路径部署构建（GitHub Pages）

```bash
# 1. 构建官方网站（部署到 /Weekday08/）
WEEKDAY08_SITE_BASE=/Weekday08/ \
WEEKDAY08_SITE_ORIGIN=https://shuai-lin2006.github.io \
WEEKDAY08_APP_URL=https://shuai-lin2006.github.io/Weekday08/app/ \
npm run site:build

# 2. 构建实际背词应用 PWA（部署到 /Weekday08/app/）
VITE_EDITION=full VITE_BASE=/Weekday08/app/ npm run build
```

## PWA 安装方式

1. 使用 Chrome / Edge / Safari 打开在线地址。
2. 在浏览器地址栏或分享菜单中选择 **「安装应用」** 或 **「添加到主屏幕」**。
3. 首次加载完成后，即可在完全离线环境下使用。

## 数据保存与隐私说明

- 所有学习进度、复习日志与主题偏好均保存在当前浏览器的 **IndexedDB** 与 **localStorage** 中。
- 本项目**无后端服务器**，不收集手机号、邮箱或任何个人学习数据。
- 更换设备或清理浏览器缓存前，请在首页点击 **「导出数据」** 保存 `.json` 备份文件。

## 开源许可证与第三方声明

- 项目源代码采用 [MIT License](LICENSE) 开源。
- 第三方依赖、视觉素材及考纲词库授权状态详见 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)。
- **重要提示**：当前 `data/editions/full/r9/` 中的考纲词库原始文件商业/公开再分发授权状态仍为 `unavailable`（未确认），在完成合法授权确认或词源替换前，请勿直接公开再分发原始词库文件。

## 贡献与反馈

- 提交 Bug 或功能建议：[GitHub Issues](https://github.com/Shuai-Lin2006/Weekday08/issues)
- 历史版本记录：[`docs/PROGRESS.md`](docs/PROGRESS.md) · [`docs/DECISIONS.md`](docs/DECISIONS.md)
