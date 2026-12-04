# R4 工程基线

2026-12-04 · 接手时为 `r2c/editorial-integration@73aa3da`。从该提交建立本地保护分支 `checkpoint/r4-start` 和开发分支 `r4/product-closure`，切换前后逐路径工作区状态一致。

| 原分支                                             | 开工提交  |
| -------------------------------------------------- | --------- |
| `main`、`checkpoint/r2b-start`                     | `e76de78` |
| `r2b/product-foundation`、`checkpoint/r2c-start`   | `79b3580` |
| `r2c/editorial-integration`、`checkpoint/r4-start` | `73aa3da` |

完整分支、提交、状态、Git 补丁、未跟踪文件归档及逐文件 SHA-256 清单保存在 `/private/tmp/vocablab-r4-start.jMRPur`。开工状态 950 条路径记录，未跟踪归档约 96 MiB。保护范围包括本地文档改动、`staging/`、`reports/`、`data/delivery/`、R2-D 审计工具、历史原型和视觉交付包。

## 词库指纹

生产入口仍使用 `data/editions/free/` 与 `data/editions/full/` 的 8／15 词验证包。交付目录中的 1,950 词基线为待审内容，R3 `staging/` 为独立候选。

| 范围                                          | SHA-256                                                            |
| --------------------------------------------- | ------------------------------------------------------------------ |
| 正式输入与交付基线逐文件清单（8 个文件）      | `a8d56a511d21727d8186db310d21ba95853fb39f5511d704bd64d1a9d785e4e5` |
| `data/editions/free/index.ts`                 | `e8fa799e07ef967413783844da7f6138d2adafeb951e59f596de4884c86ab88a` |
| `data/editions/full/index.ts`                 | `32515f72a2c2e4d81add0dae163f10ea48d05384ef89856cd07af6eced76d0fd` |
| 1,950 词交付 bundle                           | `ffe660cd20d6e48a0226800abf07d1fa4fa8fb52e0ab15cf82c874db7af6badb` |
| R3 staging 逐文件清单（551 个 JSON／TS 文件） | `3df2baae29b62105b76c0d6a7b4581024ca706ddc682eeda30bd86b0b493f7c6` |
| `staging/shared-lexicon/master.json`          | `f0298ed92148ea5517295165643ab30b2347e8ec96091b2763f07d621165498f` |
| `staging/wordbooks/bundle-preview.json`       | `84f7ea62196d4748f1fc70293a37a53f324ac6c8a2045ffe13d6083a50084251` |
| `staging/wordbooks/cet4/bundle-preview.json`  | `ab97a9dbea25b4194278b26c885fab2ee8c1b22cd2f6a54be23c9f1d45d59f0c` |

开工 `npm test` 为 8 个文件、58 项通过，其中 8 项来自工作区尚未提交的 R2-D。工作区执行正式质量门禁 `audit.mjs --strict`，在临时目录输出报告并返回 1。该退出码反映词库实际质量阻塞。
