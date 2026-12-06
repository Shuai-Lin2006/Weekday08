# 星期八 V1.2 发布前验收

## 根因与修复

| 问题           | 代码原因与处理                                                                                                                                                                                                                                |
| -------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 少数词反复出现 | 每轮先截取新词预算，接触过但未评分的词仍被视为新词，稳定词书顺序会让同一批词再次入选。速记在同组内优先选未接触词，其次选接触时间较早的词。到期任务首轮仍优先，根据阶段、活跃词数及间隔动态交错。                                              |
| 等待下一词     | 学习操作保存后由独立 UI effect 提交 advance，可能遇到已有提交锁或使用较早的渲染时间。现在同一 Repository 事务可提交现有动作、预备下一步并保存快照，等待计时器在释放提交锁后继续工作。只有真实间隔才显示倒计时。                               |
| 释义粘连       | 部分正式源数据已丢失义项之间的分隔符。按原 sense ID 和词书提供 8 个经核对的展示修正，其他条目仅处理明确分隔符并保留括号补充。程序审计标记需复查的条目。                                                                                       |
| 容易误读进度   | 进度实际依据关联义项的最近 Good，使用唯一词头去重。同词头、不同义项隔离，真正共享的义项共享记录。接触写接触元数据，提前揭晓写会话状态，Again 写失败事件，均不计入该进度。最近 Good 仅代表已确认成功，长期复习由现有 FSRS 卡片和到期时间决定。 |

两次带释义接触 → 无提示回忆 → 看答案进入核对 → 记住了（Good）或忘了（Again）。主动回忆前可选「尚未回想，直接看」，继续后等待有效检测。已会跳过接触，仍进入检测。到期词直接检测。已有失败补触、三次失败延期、跨日 FSRS 调度及间隔常量继续使用现有实现。

## 文件与数据保护

- `src/core/session/queue.ts` 修正速记候选纳入和已有优先级。
- `src/core/session/session.ts`、`src/core/session/types.ts` 区分回忆后核对和无效揭晓。
- `src/data/learningRepository.ts` 在已有事务内提交下一步。
- `src/app/MinimalApp.tsx`、`src/styles/minimal.css` 接入状态、倒计时、「已会」位置和逐行释义。
- `src/data/lexicon/studyMeaning.ts`、`scripts/audit-study-lexicon.mjs` 实现按稳定 ID 修正和正式数据结构检查。
- `data/editions/full/minimal.ts` 提供完整版修正数据，`data/editions/free/index.ts` 返回空覆盖，`src/data/lexicon/edition.d.ts` 声明现有版本入口导出。
- `tests/releaseFlow.test.ts` 覆盖候选更新、并发幂等、核对恢复、Good/Again 与词书覆盖隔离。

Git 基线为 `r5-1/lexicon-quality` 的 `62cae50`，修复基于当前工作树。沿用 Dexie schema、FSRS-6 参数、稳定 ID 及备份格式。浏览器实测使用独立资料，回归套件包含已有备份和恢复测试。

## 三套正式词库

| 词书  |  词头 | IPA 字段缺失 | 释义含分隔符 | 结构错误 | 复核标记 |
| ----- | ----: | -----------: | -----------: | -------: | -------: |
| CET-4 | 4,424 |            0 |        1,436 |        0 |       26 |
| CET-6 | 5,548 |            0 |          688 |        0 |    1,130 |
| 考研  | 5,490 |            0 |        3,722 |        0 |       70 |

运行 `node scripts/audit-study-lexicon.mjs` 输出全部标记。复核标记是启发式结果，含合法括号、长释义等情况，结构通过仅表示扫描规则通过。正式 JSON 保留原样。8 处修正参考词书原始扩展义及词典常见用法，目前没有可验证的考试义项频次证据。[Cambridge maintenance](https://dictionary.cambridge.org/dictionary/english-chinese-simplified/maintenance) [Cambridge tractor](https://dictionary.cambridge.org/us/dictionary/english-chinese-simplified/tractor) [Cambridge workshop](https://dictionary.cambridge.org/dictionary/english-chinese-simplified/workshop)

## 浏览器实际验证

独立 Chrome 测试上下文连续操作正式 CET-4 词书，移动视口 390 × 844 完成 13 个步骤，桌面视口 1440 × 900 完成 14 个步骤。两端均涉及四个不同词头，观察到两次带答案接触、无提示回忆、核对后恢复、Good、Again、提前揭晓无日志和失败补触。深浅主题截图均未发现横向溢出，浏览器未捕获 JavaScript 异常。

移动端 7 次已具备资格的接触切换为 391–841 ms，桌面端 4 次为 299–969 ms。测量包含 CDP 点击、轮询和本机负载，仅作为本次实测记录。真实学习间隔不计入这些样本。生产完整版另在 localhost 安装 Service Worker 后模拟断网，刷新仍恢复当前学习步骤。真实手机、跨浏览器及正式托管环境未在本轮验证。第一轮离线脚本在首次打开时等待接管超时，按当前 Service Worker 策略正常刷新后重新验证通过。

## 工程门禁

- `npm run typecheck` 通过。
- `npm test -- --cache=false --testTimeout=30000 --maxWorkers=4` 通过，17 个文件共 101 项。首次并行运行出现两项超时，其中一项为既有审计 CLI 用例。本轮将新增统计用例缩至一条真实同词跨书映射并降低并行度，重跑通过。
- 修改文件的 ESLint 检查通过。全仓 `npm run lint` 报告 54 个错误，路径位于历史数据工具及退出正式入口的旧页面，本轮未改动这些文件。
- `npm run build -- --outDir ../production` 和 `npm run build:editions` 均通过，免费和完整版产物通过词库隔离及预缓存检查。完整版的三个考试词库 chunk 仍有 Vite 体积警告。

## 发布状态

词库未完成全量语义复核，仓库商业再分发许可记录仍缺充分凭据。继续保持发布门禁关闭。
