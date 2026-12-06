# R9 最终构建与回归测试报告

## 一、执行命令与真实结果

| 检查项 | 执行命令 | 真实结果 |
| :--- | :--- | :--- |
| TypeScript 类型检查 | `npm run typecheck` | **通过**（0 errors） |
| 全量单元与集成测试 | `npm test` (`vitest run`) | **通过**（10 test files / **75 tests passed**，含 R9 新增五书全量 20,920 词例句/词形/隔离/确定性随机序/跨书切换 IndexedDB 持久化测试） |
| 生产构建（默认） | `npm run build` | **通过**（119ms，13 PWA precache entries，1,363.06 KiB） |
| 双版本隔离与 PWA 校验 | `npm run build:editions` | **通过**：`free`（79ms，19 文件，0 考纲分包，隔离通过）；`full`（133ms，24 文件，5 个独立考纲分包 `exam-zhongkao/gaokao/cet4/cet6/kaoyan`，18 PWA precache entries，7,120.45 KiB，0 审计字段泄露，隔离通过） |
| R8 输入完整性核验 | `r9_freeze_runtime.py` 内置 SHA-256 校验 | **通过**（25/25 文件校验一致） |
| 基线零污染核验 | `git diff --stat data/editions/full/imported/ reports/vocab-quality-r5-1/ reports/vocab-release-r1/ reports/vocab-release-r6-candidate/ reports/vocab-release-r7-candidate/ reports/vocab-release-r8-candidate/` | **通过**（0 改动） |

## 二、本轮测试捕获并修复的真实接入缺陷

- **跨书历史义项回填例句缺陷**：在 `data/editions/full/product.ts` 接入过程中，新增全量 20,920 词测试发现当某 `senseId` 先被前置词书作为无例句的 `previous` 历史义项注册后，后续词书将其作为活跃义项注册时会跳过 `basicExample` 挂载。已在 `registerSense()` 补齐已存在义项的 `basicExample` 安全回填，随后 75/75 测试全部通过。

## 三、安全接入与一键回滚方案

- **当前接入**：`data/editions/full/product.ts` 读取冻结版 `data/editions/full/r9/{zhongkao,gaokao,cet4,cet6,kaoyan}.json`（`contentVersion = 'r9-frozen-2026-12-05'`）；`vite.config.ts` 兼容 `(?:imported|r9)` 分包规则；`StudyStep` 与 `FlowPage` 正常展示例句、翻译、词性、音标与词形，且主动回忆阶段严禁泄露。
- **一键回滚**：原 R5.1 基线 `data/editions/full/imported/*.json` 保持 100% 未修改；如需回滚，仅需将 `data/editions/full/product.ts` 中 5 行 `./r9/*.json` 改回 `./imported/*.json` 并重新构建即可。
