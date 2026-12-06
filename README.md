<div align="center">
  <img src="website/public/assets/mark.svg" width="60" height="60" alt="星期八 WEEKDAY 08 Logo" />
  <h1>星期八 · WEEKDAY 08</h1>
  <p><strong>背单词，原来如此简单。</strong></p>
  <p>为不爱背单词的人设计的极简英语应试背词 PWA（四级 · 六级 · 考研）</p>
  <p>
    <a href="https://shuai-lin2006.github.io/Weekday08/">官方网站</a> ·
    <a href="https://shuai-lin2006.github.io/Weekday08/app/">在线体验</a> ·
    <a href="docs/ARCHITECTURE.md">技术架构</a> ·
    <a href="docs/DATA_PROVENANCE.md">数据来源与授权</a>
  </p>
  <p>
    <img src="https://img.shields.io/badge/React-19-142536?style=flat-square" alt="React 19" />
    <img src="https://img.shields.io/badge/TypeScript-6-142536?style=flat-square" alt="TypeScript 6" />
    <img src="https://img.shields.io/badge/Vite-8-142536?style=flat-square" alt="Vite 8" />
    <img src="https://img.shields.io/badge/FSRS--6-ts--fsrs-142536?style=flat-square" alt="FSRS-6" />
    <img src="https://img.shields.io/badge/PWA-Offline--First-142536?style=flat-square" alt="Offline-First PWA" />
    <img src="https://img.shields.io/badge/Code%20License-MIT-142536?style=flat-square" alt="MIT License" />
  </p>
</div>

---

## 项目简介

**星期八（WEEKDAY 08）** 是一款纯前端、离线优先的极简英语应试词汇记忆工具，面向 **大学英语四级（CET-4）**、**大学英语六级（CET-6）** 与 **考研英语** 学习者。

它专为讨厌复杂打卡、花哨社交、广告弹窗和冗余词条堆砌的学习者而做——打开网页，选好词书，只面对眼前的这一个单词。

> **WEEKDAY 08** is an offline-first, minimalist English vocabulary PWA built with React, TypeScript, IndexedDB (Dexie), and **FSRS-6** for CET-4, CET-6, and Kaoyan exam learners. Zero accounts, zero servers, zero distractions — open the page, choose a wordbook, and start studying immediately.

---

## 为什么做星期八

- **只保留真正需要的信息**：聚焦核心考纲释义与音标，降低每次记忆的认知负担。
- **打开网页即刻开始**：无账号注册、无登录、无会员墙、无广告、无实时 API 依赖。
- **科学记忆调度**：内置 **MGE** 多阶段穿插队列与 **FSRS-6** 动态间隔重复算法，主动回忆阶段严格隐藏释义，按真实核对结果计算复习时机。
- **本地优先与离线可用**：所有学习记录保存在当前浏览器 IndexedDB 中，支持一键 JSON 导出/合并恢复，以及 PWA 安装后的断网学习。

---

## 真实界面预览

以下截图均采自实际生产构建运行界面（手机端 `390×844` 与桌面端 `1440×900`）：

|                                   手机端 · 选择词书                                    |                                    手机端 · 主动回忆                                    |                                      手机端 · 深色核对                                       |                                       手机端 · 浅色核对                                       |
| :------------------------------------------------------------------------------------: | :-------------------------------------------------------------------------------------: | :------------------------------------------------------------------------------------------: | :-------------------------------------------------------------------------------------------: |
| <img src="website/public/assets/mobile-books.webp" alt="手机端选择词书" width="190" /> | <img src="website/public/assets/mobile-recall.webp" alt="手机端主动回忆" width="190" /> | <img src="website/public/assets/mobile-answer-dark.webp" alt="手机端深色核对" width="190" /> | <img src="website/public/assets/mobile-answer-light.webp" alt="手机端浅色核对" width="190" /> |

|                                         桌面端 · 深色模式                                         |                                         桌面端 · 浅色模式                                          |
| :-----------------------------------------------------------------------------------------------: | :------------------------------------------------------------------------------------------------: |
| <img src="website/public/assets/desktop-answer-dark.webp" alt="桌面端深色学习界面" width="420" /> | <img src="website/public/assets/desktop-answer-light.webp" alt="桌面端浅色学习界面" width="420" /> |

---

## 核心功能

- **三套开源体验词书**：基于 **2,063 个本项目原创释义词头 + MIT 开源音标（100% 美音覆盖）** 构建，覆盖四级体验（1,630 词）、六级体验（1,389 词）与考研体验（2,063 词）三个梯度，独立统计进度并随时切换。
- **持续速记流程**：初次接触 → 间隔再认 → 无提示主动回忆 → 核对反馈（`忘了` / `记住了`），自动滚动穿插新词与到期复习。
- **FSRS-6 + MGE 引擎**：基于 `ts-fsrs`（FSRS-6）进行长期复习调度，保留完整可重放 `reviewLogs`，支持多标签页事务冲突保护。
- **深浅双主题**：默认专注深色模式，一键切换浅色模式，刷新后保持偏好。
- **本地数据备份与合并**：支持一键导出 `.json` 学习档案，并在新设备通过去重重放安全合并记录。
- **纯前端离线 PWA**：支持 iOS Safari、Android Chrome 与桌面 Chrome/Edge 安装到主屏幕，完成缓存后离线可用。

---

## 技术架构

| 层次       | 技术选型                                   | 说明                                                 |
| :--------- | :----------------------------------------- | :--------------------------------------------------- |
| 前端框架   | React 19 + TypeScript 6 + Vite 8           | 严格模式 TypeScript，模块化单体构建                  |
| 记忆算法   | `ts-fsrs` 6.0.1（FSRS-6）+ 自研 MGE 状态机 | 短期动态穿插与长期间隔复习分离                       |
| 本地存储   | Dexie 4（IndexedDB）                       | 原子事务写入、版本迁移与 JSON 幂等合并               |
| 离线能力   | `vite-plugin-pwa` + Workbox                | 独立子路径 `/Weekday08/app/` 作用域隔离              |
| 自动化测试 | Vitest + `fake-indexeddb` + `node:test`    | 覆盖学习引擎、持久化、备份合并、双构建隔离与官网校验 |

仓库核心结构：

```text
Weekday08/
├── .github/workflows/   # CI 自动化检查与 GitHub Pages 双站部署
├── src/
│   ├── app/             # 正式极简入口 (main.tsx, MinimalApp.tsx, PWA 生命周期)
│   ├── core/            # FSRS-6 记忆适配与 MGE 会话状态机
│   ├── data/            # Dexie 数据库、事务仓库、备份恢复与词库目录
│   └── styles/          # 极简双主题响应式样式
├── data/editions/       # 词库版本装配（free / full）
├── website/             # 独立静态官网源码、构建脚本与校验测试
├── tests/               # 单元测试、并发恢复与连续学习回归测试
├── scripts/             # 双版本隔离检查与释义审计脚本
└── docs/                # 架构、PRD、学习引擎、设计系统、数据来源与验收报告
```

更多工程细节请阅读 [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) 与 [`docs/LEARNING_ENGINE.md`](docs/LEARNING_ENGINE.md)。

---

## 本地运行与构建

环境要求：**Node.js 24 或 26**、**npm >= 11**。

```bash
# 1. 克隆仓库并安装依赖
git clone https://github.com/Shuai-Lin2006/Weekday08.git
cd Weekday08
npm ci

# 2. 启动本地开发服务器
npm run dev

# 3. 运行完整工程检查（格式、Lint、类型、单测、官网校验、双构建隔离）
npm run format:check
npm run lint
npm run typecheck
npm test
npm run site:build && npm run site:check
npm run build:editions
```

### 双站生产构建（GitHub Pages）

```bash
# 构建官方网站（/Weekday08/）
WEEKDAY08_SITE_BASE=/Weekday08/ \
WEEKDAY08_SITE_ORIGIN=https://shuai-lin2006.github.io \
WEEKDAY08_APP_URL=https://shuai-lin2006.github.io/Weekday08/app/ \
npm run site:build

# 构建实际背词应用 PWA（/Weekday08/app/ — 公开可再分发开源体验版）
VITE_EDITION=public VITE_BASE=/Weekday08/app/ npm run build
```

---

## 隐私与数据安全

- 本项目**无后端服务器**，不收集手机号、邮箱、设备指纹或任何个人学习数据。
- 所有学习进度、复习历史与主题选择均仅保存在你当前浏览器的本地存储（IndexedDB / `localStorage`）。
- 更换设备或清除浏览器缓存前，请在应用首页点击 **「导出数据」** 保存本地 `.json` 备份文件。

---

## 许可证与数据来源说明

- **源代码许可证**：本项目原创源代码采用 [MIT License](LICENSE) 开源。
- **公开发布词库（`VITE_EDITION=public`）**：GitHub Pages 线上实际部署的是 **2,063 词开源体验词库**（[`data/editions/public/open-lexicon.json`](data/editions/public/open-lexicon.json)），全部英文选词分级、中文核心释义与双语例句为本项目原创，音标基于 `ipa-dict`（MIT）与 `CMUdict`（BSD-2-Clause）核验生成，许可原文已随包附于 `public/notices/`。
- **第三方依赖与素材**：详见 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) 与 [docs/ASSET_LICENSES.md](docs/ASSET_LICENSES.md)。
- **完整考纲词库边界说明**：`data/editions/full/r9/` 中的完整考纲历史数据因原始 PDF 公开再分发授权未确认（`unavailable`），**严格排除在公开发布构建之外**，仅保留用于本地兼容性测试，不适用 MIT 协议。完整逐字段审计与迁移计划详见 **[`docs/DATA_PROVENANCE.md`](docs/DATA_PROVENANCE.md)**。

---

## 参与贡献与反馈

- 阅读 [CONTRIBUTING.md](CONTRIBUTING.md) 了解协作规范与本地检查要求。
- 发现问题或提出建议请前往 [GitHub Issues](https://github.com/Shuai-Lin2006/Weekday08/issues)。
- 安全问题请遵循 [SECURITY.md](SECURITY.md) 的私密报告指引。
