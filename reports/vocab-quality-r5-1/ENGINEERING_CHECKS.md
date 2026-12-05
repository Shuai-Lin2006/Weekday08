# R5.1 工程验证

| 检查                                                                                | 结果                                                                                                                                                            |
| ----------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 工作区 npm test                                                                     | 10 个文件，74 项通过。包含并行 R2-D 的 8 项测试。                                                                                                               |
| 隔离 Git 索引副本的 npm run typecheck、npm run lint、npm run format:check、npm test | 通过。索引副本含 9 个测试文件、66 项。                                                                                                                          |
| npm run build、npm run build:editions                                               | 通过。免费 18 件产物、完整 23 件产物，五书分包只在完整版并全部预缓存，审计字段未进入任何构建。Vite 提示四个数据分包大于 500 kB，最大约 899 kB。                 |
| python3 -m unittest test_import test_r51                                            | 在 tools/vocab-import 运行，共 13 项通过。                                                                                                                      |
| python3 tools/vocab-import/verify_r51.py                                            | 五书、全量来源映射、稳定顺序、词义及音标与运行时对应、SHA-256 校验通过。                                                                                        |
| python3 tools/vocab-import/verify_r51.py --release                                  | 按预期拒绝发布，退出 1。                                                                                                                                        |
| Chrome 158 生产预览                                                                 | 五书切换、刷词顺序、直接背诵、刷新恢复、回忆、统计、备份导出并在独立缓存环境恢复、成篇释义、断网重载五书资源及免费隔离通过。页面控制台未报告应用错误。          |
| 引擎范围与历史状态                                                                  | MGE、FSRS-6、session、queue、Dexie、Repository 和备份均无代码差异。回归覆盖旧释义 ID、新释义 ID、隔离词条排除，以及六级 5,549 条候选在默认预算仅入选 4 个新项。 |

Chrome 使用本地生产构建检查 320、390、1440 px。头部打印 macOS CVDisplayLink 图形环境提示，浏览器 DOM 验证通过。未进行真实 iOS 或 Android 设备验收。
