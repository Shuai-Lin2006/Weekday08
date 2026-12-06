# 星期八 WEEKDAY 08 · 工程架构（V1.0）

**星期八 WEEKDAY 08** 是一个纯前端、离线优先的模块化单体应用（React 19 + TypeScript 6 + Vite 8 + Dexie 4 + `ts-fsrs` + Workbox），与独立静态官网共同托管于同一仓库。

---

## 1. 双站部署隔离架构

| 站点                      | 部署路径          | 构建命令                                  | 职责与隔离策略                                                                                                                          |
| :------------------------ | :---------------- | :---------------------------------------- | :-------------------------------------------------------------------------------------------------------------------------------------- |
| **官方网站（Website A）** | `/Weekday08/`     | `npm run site:build`                      | 纯静态 HTML/CSS/JS，展示产品理念、真实截图、使用指南、FAQ 与源码入口；**不注册 Service Worker**                                         |
| **学习应用（Website B）** | `/Weekday08/app/` | `VITE_BASE=/Weekday08/app/ npm run build` | 独立 PWA（`scope: /Weekday08/app/`、`start_url: /Weekday08/app/`、`sw.js` 预缓存核心资源），承载词书选择、FSRS-6/MGE 背词与本地备份恢复 |

采用独立子路径隔离后，官网静态访问不会触发学习应用的 SPA 导航回退，学习应用的离线缓存与 IndexedDB 也能在 `/Weekday08/app/` 作用域下独立演进。

---

## 2. 核心目录与模块职责

```text
src/
├── app/
│   ├── main.tsx               # V1.0 正式应用入口（挂载 MinimalApp）
│   ├── MinimalApp.tsx         # 极简产品外壳：词书首页、速记学习流、主题切换、JSON 备份导入导出
│   ├── usePwa.ts              # 基于 BASE_URL 的 Service Worker 注册与更新状态管理
│   └── PwaStatus.tsx          # 轻量离线与更新提示条
├── core/
│   ├── memory/                # FSRS-6 适配层（ts-fsrs@6.0.1）、义项进度、可重放回忆日志与统计模型
│   └── session/               # MGE 持续学习队列、动态穿插、主动回忆零泄题状态机
├── data/
│   ├── learningDb.ts          # Dexie v2 Schema（senseProgress / reviewLogs / sessionSnapshots / legacy）
│   ├── learningRepository.ts  # 事务级命令执行、并发 revision 校验、共享义项冲突退休机制
│   ├── backup.ts              # 版本化 JSON 备份导出与幂等去重合并（兼容 v1/v2）
│   ├── bookCoverage.ts        # 按已确认 Good 计算各词书真实掌握进度
│   └── lexicon/               # 词库类型、目录索引与学习释义收敛规则
└── styles/
    └── minimal.css            # 极简深浅双主题与移动/桌面响应式排版
```

### 关于保留的历史功能模块

当前生产构建入口 `src/app/main.tsx` 仅打包 `MinimalApp`、`src/core/`、`src/data/` 与 `src/styles/minimal.css`（Tree-shaking 自动排除未引用模块，并由 `scripts/check-editions.mjs` 校验构建产物不包含旧路由与旧内容）。仓库内仍保留 `src/app/App.tsx`、`src/features/*`、`src/content/*`、`data/editions/full/product.ts` 等历史模块，原因如下：

- 既有 7 组回归测试文件直接验证了这些底层目录解析、跨词书兼容及组件契约；
- 遵循「不通过删除既有测试来伪造绿色 CI」原则，在确认无迁移价值并完成对应测试重写前，暂保留上述源码而不将其引入正式构建产物。

---

## 3. 核心数据流与并发安全

1. **命令驱动事务**：UI 提交携带 `sessionRevision` 与 `attemptId` 的动作；`LearningRepository` 在单个 IndexedDB 事务内读取最新快照、调用纯函数状态机，并原子写入更新后的会话快照、`senseProgress` 与 `reviewLogs`。
2. **多标签页与共享义项保护**：若同一稳定义项（`senseId`）已在另一标签页或备份导入中被更新，过期的核对尝试会在事务内安全退休并自动推进队列，不覆写较新记忆状态。
3. **离线缓存独立性**：Service Worker 的资源预缓存与 IndexedDB 学习数据库生命周期完全独立；版本更新默认等待旧标签页关闭后激活（`skipWaiting: false`），并在界面给出温和更新提示。
4. **跨设备数据迁移**：采用确定性事件 ID 去重与时间序重放机制，可将多台离线设备导出的 `.json` 备份安全合并。
