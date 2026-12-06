# 星期八号 VocabLab · R9 五套词库最终独立验收与运行接入报告

- **冻结词库版本**：`r9-frozen-2026-12-05`
- **工作基线**：R8 交付目录 `reports/vocab-release-r8-candidate/`（SHA-256 25/25 核验通过，零修改）
- **运行接入目录**：`data/editions/full/r9/{zhongkao,gaokao,cet4,cet6,kaoyan}.json`（原 R5.1 基线 `data/editions/full/imported/` 完整保留以供一键回滚）
- **生成与复现脚本**：[`tools/vocab-import/r9_freeze_runtime.py`](../../tools/vocab-import/r9_freeze_runtime.py)

---

## 一、四项门禁最终判定（完全基于实测证据）

| 门禁字段 | 最终判定 | 实证依据 |
| :--- | :---: | :--- |
| **`qualityReady`** | **`false`** | 20,920 活跃词头在拼写、音标、词性、100% 双语例句、0 封闭类词形误配、3 条隔离词排除与 75/75 自动化回归测试上全部通过；但尚未完成全量人工母语/教研逐词终审签核，诚实维持 `false`。 |
| **`contentReady`** | **`false`** | 例句覆盖率达 **100.00%（20,920 / 20,920）**，但 3 条原件损坏词条已隔离排除（尚待替代或人工补录），且 4,689 条开放类词在权威形态源中无词形记录（诚实留空）。 |
| **`commercialRightsReady`** | **`false`** | 五份原始词库文件商业再分发授权均为 `unavailable`（高考 PDF 元数据含第三方机构名 `盛世教育`，考研 PDF 含个人作者 `toms zheng`，均无商用授权链）。 |
| **`releaseReady`** | **`false`** | 因上述三项门禁未全绿，严格阻断商业正式发布；**工程研发与内部产品功能开发可冻结使用 `r9-frozen-2026-12-05`**。 |

---

## 二、最终五套运行词库统计（详表见 [`FINAL_DATA_STATISTICS.csv`](FINAL_DATA_STATISTICS.csv)）

| 词库 | R8 审核词头 | R9 活跃学习词头 | 隔离排除 | 词性覆盖 | 音标覆盖 | 双语例句覆盖 | 词形覆盖（形态总数） | 历史兼容义项 | 运行 JSON 体积 |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **中考** | 1,597 | **1,597** | 0 | 99.94% | 99.06% | **100.00%** | 1,062 (2,083) | 171 | 408 KB |
| **高考** | 3,863 | **3,861** | 2 | 99.40% | 99.77% | **100.00%** | 2,600 (4,959) | 260 | 999 KB |
| **四级** | 4,424 | **4,424** | 0 | **100.00%** | **100.00%** | **100.00%** | 3,232 (5,653) | 8 | 1.43 MB |
| **六级** | 5,549 | **5,548** | 1 | **100.00%** | **100.00%** | **100.00%** | 4,034 (7,712) | 21 | 1.54 MB |
| **考研** | 5,490 | **5,490** | 0 | **100.00%** | **100.00%** | **100.00%** | 4,160 (8,206) | 14 | 1.51 MB |
| **合计** | **20,923** | **20,920** | **3** | **99.89%** | **99.89%** | **100.00%** | **15,088 (28,613)** | **474** | **5.89 MB** |

---

## 三、独立质量验收与运行接入结论

1. **独立质量交叉核验（不重复 R1–R8 劳动）**：
   - 核实 20,923 词头、21,274 例句、28,615 词形与 R8 `SHA256SUMS.txt` 全部一致；同时纠正 R8 报告正文一处笔误（高考词性实为 `3,838 / 3,863` 而非 `3,836`）。
   - 确认 0 非隔离拼写异常、0 西里尔/双空格坏音标、0 缺中文翻译例句、0 封闭词类误造词形；跨书 6,704 唯一词头按五级考纲自然递增重叠，各书保持独立 `requiredSenseIds` 与 `sourceDetails`。
   - 确认 **3 条隔离词条**（`gaokao`: `w_import_84299c39260dd60296c9`、`w_shuttle`；`cet6`: `w_reasonable`）已从 `data/editions/full/r9/*.json` 严格排除，不再进入正常背诵、复习队列与刷词流程。
2. **应用程序安全接入与回滚**：
   - 已安全接入 `data/editions/full/product.ts`、`vite.config.ts`、`studyFlow.ts`、`SourceDetails.tsx`、`StudyPage.tsx` 与 `FlowPage.tsx`；补齐了跨书历史义项回填 `basicExample` 的真实边界缺陷。
   - 474 条历史 `priorSenses` 全部保留，旧学习记录与备份导入导出 100% 兼容；主动回忆阶段零泄露；`data/editions/full/imported/` 未动，支持一键回滚。
3. **版本冻结与阶段转入建议**：
   - **词库工程与运行接入已全部通过实测验收，正式冻结词库工程版本为 `r9-frozen-2026-12-05`，结束词库反复迭代阶段，转入产品功能完善与正式发布准备。**
   - 后续仅在商业正式上架前，按 [`COMMERCIAL_RIGHTS_AND_ALTERNATIVES.md`](../vocab-release-r8-candidate/COMMERCIAL_RIGHTS_AND_ALTERNATIVES.md) 执行一次性合法商业词源替换与人工签核，不再进行工程性词库反复返工。

---

## 四、R9 交付清单索引

- 最终数据统计：[`FINAL_DATA_STATISTICS.csv`](FINAL_DATA_STATISTICS.csv) · [`RUNTIME_FREEZE_SUMMARY.json`](RUNTIME_FREEZE_SUMMARY.json)
- 全部剩余问题与隔离清单：[`REMAINING_ISSUES.md`](REMAINING_ISSUES.md) · [`QUARANTINED_EXCLUDED.json`](QUARANTINED_EXCLUDED.json)
- 商业授权核验报告与原始证据：[`COMMERCIAL_RIGHTS_REPORT.md`](COMMERCIAL_RIGHTS_REPORT.md) · [`COMMERCIAL_RIGHTS_VERIFICATION.json`](COMMERCIAL_RIGHTS_VERIFICATION.json)
- 最终构建与回归测试报告：[`BUILD_AND_REGRESSION_REPORT.md`](BUILD_AND_REGRESSION_REPORT.md)
- 冻结门禁清单与 SHA-256：[`MANIFEST.json`](MANIFEST.json) · [`SHA256SUMS.txt`](SHA256SUMS.txt)
