# 工程架构

React + TypeScript + Vite 构成模块化单体，产物位于 `dist/`。

| 目录                  | 当前职责                                   |
| --------------------- | ------------------------------------------ |
| `src/app/`            | React 入口、数据库实例、PWA 状态和更新交互 |
| `src/features/study/` | 样本导航、释义显隐、自评表单及反馈         |
| `src/data/`           | 读取本地样本，管理 IndexedDB schema 与写入 |
| `src/styles/`         | 原型基础样式                               |
| `data/`               | 随构建打包的临时样本                       |
| `public/`             | 本地图标                                   |
| `tests/`              | Vitest 持久化测试                          |
| `docs/`               | 需求、决策与验证记录                       |

应用启动后，界面读取 IndexedDB，显示当前样本最近一次自评。提交时由 Dexie 按 `wordId` 原子写入，成功后更新界面。数据库 schema 从 v1 开始，未来以新增 Dexie 版本和显式迁移升级。当前记录包含词 ID、自评与毫秒时间戳。

Workbox 预缓存同源构建文件。新版 Service Worker 等待所有旧页面关闭后自然激活，用户下次打开时进入新版本。资源缓存和 IndexedDB 分别管理。R1 有独立领域逻辑时建立 `src/core/memory/` 与 `src/core/session/`。预览以站点根路径为部署假设。
