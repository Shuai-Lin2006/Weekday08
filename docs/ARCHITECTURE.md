# 工程架构

React、TypeScript 与 Vite 构成模块化单体。产品内容和学习数据均可在本地使用。

| 路径                                              | 职责                                             |
| ------------------------------------------------- | ------------------------------------------------ |
| `src/core/memory/`                                | 义项进度、FSRS-6 适配、可重放日志及三类统计      |
| `src/core/session/`                               | 候选排序、动态交错、核对、自评纠错和可序列化会话 |
| `src/data/learningDb.ts`、`learningRepository.ts` | Dexie schema 和迁移，事务内处理会话命令          |
| `src/data/backup.ts`                              | 可移植 JSON、版本校验及原子合并                  |
| `src/data/lexicon/`、`data/editions/`             | 主词条、稳定义项、考试映射和构建期词包选择       |
| `src/app/`、`src/features/study/`                 | React 入口、PWA 状态和核心调试入口               |

界面提交带会话 revision 和 attempt ID 的命令。Repository 读取最新快照并调用纯会话状态机，在一个 IndexedDB 事务中提交快照、受影响的义项状态和确认后的回忆日志。多个页面同时复习同一义项时，以最新已提交的回忆为准。备份可以将离线设备各自真实完成的回忆并入同一义项，按确定性顺序重放。

数据库 `vocablab-study` 的 Dexie v2 保留原始 `studyRecords`。五个已知词 ID 对应稳定义项，迁移到 `legacy` 字段。新数据分为 `senseProgress`、`reviewLogs` 和 `sessionSnapshots`。词库文本随构建交付，缓存生命周期独立于数据库。新版 Service Worker 等待旧页面关闭后自然激活；正式托管仍需验证站点根路径假设及 HTTPS。
