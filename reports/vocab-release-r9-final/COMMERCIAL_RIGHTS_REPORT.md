# R9 商业授权专项核验报告

- **原始机器核验证据**：[`COMMERCIAL_RIGHTS_VERIFICATION.json`](COMMERCIAL_RIGHTS_VERIFICATION.json)
- **最小成本合法替代方案**：[`../vocab-release-r8-candidate/COMMERCIAL_RIGHTS_AND_ALTERNATIVES.md`](../vocab-release-r8-candidate/COMMERCIAL_RIGHTS_AND_ALTERNATIVES.md)

## 一、五套原始资料逐项核验结果

| 词库 | 原始文件名 | 字节数 | SHA-256 | 实测元数据与声明 | 商业再分发状态 |
| :--- | :--- | ---: | :--- | :--- | :---: |
| **中考** | `中考英语大纲1600词汇.doc` | 2,199,305 | `0e7a94cec4e2cd30816cef25abd8bf0cabe8f84725ec66d0ade22603af67c13d` | 无权利方、无商业授权条款 | **`unavailable`（未确认）** |
| **高考** | `高考大纲词3500个（乱序版）.pdf` | 1,207,702 | `bb893a155b95300389b7d51ae4a1fdb51385445f1fb042e8983c8d2eb6b5cb71` | `/Author: 盛世教育`、`/Creator: WPS 表格`；无授权声明 | **`unavailable`（未确认）** |
| **四级** | `02.大学英语四级词汇完整带音标-可打印-可编辑-乱序版.pdf` | 1,395,749 | `70a1121fdd0cea2a3ae425c41b800e7dca3e8964f1e337ece9264de95608caeb` | 无权利方、无商业授权条款 | **`unavailable`（未确认）** |
| **六级** | `大学英语六级词汇完整版带音标-乱序版.pdf` | 3,040,503 | `a679b421c2f785213858feb2174251c8be0d3bbe2901849190461c88864b358a` | 无权利方、无商业授权条款 | **`unavailable`（未确认）** |
| **考研** | `02.考研英语词汇乱序版.pdf` | 1,587,515 | `b97f2fbbf2a8a98d04d65ba371bf874b8963aeb554b911524bda1ba55b60f111` | `/Author: toms zheng`、`/Creator: WPS 表格`；无授权声明 | **`unavailable`（未确认）** |

## 二、合规结论

1. 严格区分「公开可下载 / 个人学习可用 / 项目内验证」与「合法商业再分发」：五份原件均**不具备**可核验的商业再分发授权链，其中高考原件标注机构名 `盛世教育`、考研原件标注个人名 `toms zheng`，存在明确版权风险。
2. 压缩流中偶发的字节子串（如 `MIT`/`CC0`/`GPL`）经核验非授权声明，不得采信。
3. 本轮严格维持 **`commercialRightsReady = false`** 与 **`releaseReady = false`**。
