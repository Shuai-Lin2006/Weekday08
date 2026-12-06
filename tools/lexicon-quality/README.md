# R2-D 词库质量门禁

只读审计独立于 PWA 构建，从项目根目录执行。需要项目现有 Node.js，工具本身不依赖第三方包。

```sh
node tools/lexicon-quality/audit.mjs
node tools/lexicon-quality/audit.mjs --strict
node tools/lexicon-quality/audit.mjs --strict --out-dir /tmp/vocablab-audit-new
npm test
```

默认输出位于 `tools/lexicon-quality/results/baseline/`，包含 `audit.json` 和 `audit.md`。报告无运行时钟，记录输入指纹。输入相同、报告已存在且内容相同可直接复跑；输入变化请提供新目录。输出不会覆盖不同内容的已有文件。生成报告目录排除于 Git。可用 `--help` 查看输入替换参数。

| 退出码 | 含义                                                   |
| ------ | ------------------------------------------------------ |
| 0      | 生成报告；严格模式下还须通过门禁                       |
| 1      | 生成报告，严格模式下 P0、P1 或 P2 存在确定错误或待核验 |
| 2      | 输入、审核清单或输出操作失败                           |

## 输入与审核清单

默认仅以 `data/delivery/r2-wordlib-v1/lexicon/bundle-cet4-partial.json` 枚举词条及义项。制作文件只用于同词头的读音选择证据。配套字典为交付目录中的 `sources/cmudict.dict` 和 `sources/ipa_us.txt`。报告 `audit/qc-2026-12-03/05-issues.md` 中的两例已核实错误录入 `reviews.json`。其余条目应由审核人员填写证据，重新运行后才会影响状态。

| 分组            | ID        | 状态与字段                                                                                                            |
| --------------- | --------- | --------------------------------------------------------------------------------------------------------------------- |
| `pronunciation` | `senseId` | `verified` 或 `error`；`pos`、`meaning`、`observedIpa`、`evidence`；错误需有 `expectedIpa`                            |
| `meanings`      | `senseId` | `single-sense` 或 `multiple-senses`；`pos`、`meaning`、`evidence`                                                     |
| `morphology`    | `senseId` | `countable`、`uncountable` 或 `not-applicable`；`pos`、`meaning`、`evidence`。动词只接受经审核的例外 `not-applicable` |
| `britishIpa`    | `wordId`  | `temporarily-missing` 与 `evidence`                                                                                   |

`ipaUsVariant`、`ipaDictVariant` 和 `ipaUsOverride` 是制作输入字段，成品由 `pronunciation.ipaUs/ipaUk` 承载。制作指令只作证据与一致性检查，不能替代逐义项核验。过期的词性、释义或音标审核不会放行。P1 分隔符是自动识别的待审线索。P2 动词检查 `thirdPerson`、`past`、`pastParticiple`、`presentParticiple`，名词是否要求 `plural` 由义项级审核决定。P3 比较规范化整句，保留词内撇号和连字符。P4 相同的英美音标不会被推断为回退；没有来源记录时，工具也无法证实某读音被冒用。P5 提示单音节重音、dark L、长度符号或英美长音差异，建议审核后确定统一记法。

## 基线运行结果

| 项目 | 结果                                                                                                                                                   |
| ---- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 规模 | 1,950 词、1,978 义项；制作目录另外 113 个词头已排除                                                                                                    |
| P0   | 328 个多读音词头涉及 335 个义项。2 个有历史证据的确定错误，333 个待核验                                                                                |
| P1   | 原始分隔符命中 706 条，2 条只在成对括号内，704 条待核验                                                                                                |
| P2   | 96 词有词形记录，覆盖率 4.9%。历史口径有 434 词缺三单、999 个含名词词头缺复数。门禁发现 434 条动词义项缺必需字段，1,029 条名词义项待判定可数性或不适用 |
| P3   | 36 组跨词重复，规范化后组数与历史口径相同                                                                                                              |
| P4   | 113 词缺英式音标。385 词英美字段相同，仅保留为统计                                                                                                     |
| P5   | 1,853 条音标记录有待审核提示。同条可命中多项，单音节重音 1,425 次、dark L 564 次、长度差异 126 次                                                      |

基线严格模式返回 1。音标、义项与词形人工复核，以及经批准的音标风格规范仍待后续处理。英式音标缺口与重复例句保留为警告。

## 工程复验

`npm test` 共 58 项通过（含 8 项门禁测试），`npm run typecheck`、`npx --no-install eslint tools/lexicon-quality` 和 `npx --no-install prettier --check tools/lexicon-quality` 通过。R2-C 的 `npm run build:editions` 在独立临时快照通过，保留工作区已有构建。基线在不同输出目录重跑后，两种报告逐字节一致；三份词库 JSON 在执行前后的 SHA-256 一致。
