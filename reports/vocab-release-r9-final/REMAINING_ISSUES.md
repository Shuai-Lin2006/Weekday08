# R9 全部剩余问题清单（诚实披露，不隐瞒、不伪造）

1. **商业再分发授权未确认（阻断 `commercialRightsReady` / `releaseReady`）**
   - 五套原始词库文件均无有效权利方商业再分发授权链（详见 [`COMMERCIAL_RIGHTS_REPORT.md`](COMMERCIAL_RIGHTS_REPORT.md) 与 [`COMMERCIAL_RIGHTS_VERIFICATION.json`](COMMERCIAL_RIGHTS_VERIFICATION.json)）。
   - 特别披露：R9 正确解码 UTF-16BE PDF 元数据后，确认高考 PDF 原件 `/Author` 为第三方机构名 **`盛世教育`**，考研 PDF 原件 `/Author` 为个人名 **`toms zheng`**，均无商用再分发条款。
   - **解决路径**：商业发布前执行 R8 已制定的最小成本合法替代方案（公开考纲词目 + MIT ECDICT 词形 + 本项目自有原创释义/例句），或向合法权利方采购书面商用授权。

2. **3 条原始源文件损坏/冲突词条（已在 R9 运行时严格排除出学习流程）**
   - `gaokao` · `w_import_84299c39260dd60296c9`（`ad.`）：损坏词头与 `w_either` 冲突。
   - `gaokao` · `w_shuttle`（`shuttle`）：`vn.` 词性歧义且释义错位。
   - `cet6` · `w_reasonable`（`reasonable`）：源文漏印「合」字（`adj情合理的…`）。
   - **当前状态**：已在 `data/editions/full/r9/*.json` 中排除，不进入 `book.entries`、复习队列或刷词流；清单保留在 [`QUARANTINED_EXCLUDED.json`](QUARANTINED_EXCLUDED.json)。

3. **开放词类词形缺口（4,689 / 19,696 适用开放类词）**
   - 因权威开源形态源（ECDICT）未收录对应词条的屈折变化，诚实留空，绝不通过机械加 `-s/-ed/-ing` 伪造错误词形；封闭词类误配缺陷为 `0`。

4. **全字段母语/教研人工逐词终审未签核（阻断 `qualityReady`）**
   - 全部 20,920 活跃词条已通过自动化结构、拼写、音标、词性、双语例句与词形交叉验收，但尚未完成母语/资深教研人员逐词人工签核，按诚实原则不虚标 `human_reviewed` 或 `qualityReady = true`。

5. **低风险已知现象（不阻断工程运行）**
   - 书内共有例句 155 处（来自 R2 原创语料中共现词共享自然例句，如 `teacher`/`young` 共享 `"A young teacher joined the school."`，语法自然、释义对应，非模板句）。
   - `gaokao` 23 条短语/专名/缩略词（如 `theAntarctic`、`table manners`、`Cheer up`、`DVD`）与 `zhongkao` 1 条情态动词 `must` 原件无词性标柱，按原件保留。
   - Vite 生产构建对 `>500 kB` 的 4 个大词书分包（`gaokao`/`cet4`/`cet6`/`kaoyan`）输出标准 chunk 体积提示，所有分包均小于 1.54 MB，全部通过 Workbox PWA 预缓存校验。
