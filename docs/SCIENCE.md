# 星期八号 · 学习科学依据与产品转化（SCIENCE）

> 本文档为 **R1 科学依据交付件**。结论直接服务于产品与 Memory Growth Engine（MGE）设计，不作无根据的脑科学宣传。所有引用均经文献元数据核验；未获取全文逐页精读的文献已明确标注，绝不编造实验数据或夸大效率提升。

## 1. 证据分级标准

为避免把设计假设伪装成科学定论，本文档将机制严格分为三类：

| 分级         | 含义                                               | 产品使用原则                                         |
| ------------ | -------------------------------------------------- | ---------------------------------------------------- |
| **强证据**   | 有同行评议元分析、系统综述或多组独立重复实验支持   | 作为 MGE 硬约束写入核心引擎，不轻易妥协              |
| **待验证**   | 有明确认知理论依据，但具体阈值或面向本人群参数未知 | 纳入首版可控实现，在真实学习数据中用延迟保持率验证   |
| **产品假设** | 本产品面向中国基础薄弱应试者的原创组合设计         | 明确标注为假设，禁止对外宣称为「已被证实的科学法则」 |

---

## 2. 九大核心研究领域与产品决策转化

### 2.1 主动回忆与提取练习（Retrieval Practice）

- **证据等级**：强证据
- **关键文献**：
  - Rowland, C. A. (2014). _The effect of testing versus restudy on retention: A meta-analytic review of the testing effect_. Psychological Bulletin, 140(6), 1432–1463. DOI: `10.1037/a0037559`（元分析证实提取练习相比重复阅读显著提升延迟保持，自由/线索提取的增益通常大于纯再认选择；_注：本次核验了元数据与核心结论摘要，未逐页读取全文附录_）。
  - Adesope, O. O., Trevisan, D. A., & Sundararajan, N. (2017). _Rethinking the use of tests: A meta-analysis of practice testing_. Review of Educational Research, 87(3), 659–701. DOI: `10.3102/0034654316689306`（证实练习测试在多学科与不同学习者群体中具有稳健正向效应，且与延迟测试间隔正相关）。
- **向本人群外推注意**：英语基础薄弱者在完全无线索的拼写提取中容易产生高失败率和挫败感；看英文回忆中文核心义（被动提取 / Receptive Recall）是更适配起步阶段的提取难度。
- **产品决策**：
  - 默认核心训练为「看词（可听音）→ 脑中先提取核心义 → 再点击揭晓」，不默认用四选一替代主动回忆。
  - 首版聚焦四六级阅读与听力高频痛点（见词知义），不强制要求薄弱用户从零拼写长词。

### 2.2 间隔学习与间隔重复（Distributed & Spaced Practice）

- **证据等级**：强证据（间隔效应本身）；待验证（具体目标保持率与薄弱生最佳初期间隔）
- **关键文献**：
  - Cepeda, N. J., Pashler, H., Vul, E., Wixted, J. T., & Rohrer, D. (2006). _Distributed practice in verbal recall tasks: A review and quantitative synthesis_. Psychological Bulletin, 132(3), 354–380. DOI: `10.1037/0033-2909.132.3.354`（经典元分析证实分散学习显著优于集中死记硬背，且最优复习间隔随目标保持时长增加而拉长）。
  - Nakata, T. (2015). _Effects of expanding and equal spacing on second language vocabulary learning_. Studies in Second Language Acquisition, 37(4), 677–711. DOI: `10.1017/S0272263114000825`（专门针对 L2 词汇学习，探讨递增间隔与等间隔在短/长期中的表现，提示早期不宜立刻跳过短间隔）。
  - Nakata, T. (2017). _Does repeated practice make perfect? The effects of within-session repeated retrieval on second language vocabulary learning_. Studies in Second Language Acquisition, 39(4), 653–679. DOI: `10.1017/S0272263116000280`（证实单次会话内多次提取存在边际收益递减，过度同日堆砌不如跨日间隔）。
  - Ye, J., Su, J., & Cao, Y. (2022). _A Stochastic Shortest Path Algorithm for Optimizing Spaced Repetition Scheduling_. KDD '22. DOI: `10.1145/3534678.3539081`（FSRS 调度理论基础，将记忆状态建模为难度、稳定性与可提取度）。
- **产品决策**：
  - 采用基于 DSR 模型的 **FSRS-5** 作为跨日调度内核（详见 [LEARNING_ENGINE.md](LEARNING_ENGINE.md)）。
  - 同会话内新词仅安排 1 次延迟间隔复测（答错最多补测 3 次），避免无意义的同日机械重复刷遍数。

### 2.3 认知负荷与信息渐进展示（Cognitive Load & Progressive Disclosure）

- **证据等级**：强证据（认知负荷基本原理）；待验证（本产品 4 阶段渐进揭示的具体晋升阈值）
- **关键文献**：
  - Sweller, J., van Merriënboer, J. J. G., & Paas, F. (2019). _Cognitive architecture and instructional design: 20 years later_. Educational Psychology Review, 31, 261–292. DOI: `10.1007/s10648-019-09465-5`（工作记忆容量有限，面向新手应先降低元素交互度与外在认知负荷，随图式建立再逐步增加复杂度）。
- **产品决策**：
  - 初次学习（Stage 0）一屏只给「拼写 + 音标/发音 + 词性 + 唯一核心短释义（≤ 8 字）」，禁止首屏堆叠多个义项、派生词表和长难例句。
  - 待核心义跨日稳固（Stage 2）后，才渐进揭示常见搭配、例句、词形变化；达 Stage 3 后再解锁该词的次要义项。

### 2.4 语义精加工、语境学习与词汇习得（Elaboration & Contextual Learning）

- **证据等级**：强证据（投入量与语境巩固的促进作用）；待验证（短文匹配对基础薄弱者阅读负担的平衡点）
- **关键文献**：
  - Yanagisawa, A., & Webb, S. (2021). _To what extent does the Involvement Load Hypothesis predict incidental L2 vocabulary learning? A meta-analysis_. Language Learning, 71(2), 487–536. DOI: `10.1111/lang.12444`（元分析证实任务中的认知投入——尤其是搜索与评估加工——显著促进 L2 词汇保持；_注：基于公开发表元数据与核心发现摘要整理_）。
  - Yanagisawa, A., & Webb, S. (2022). _Involvement Load Hypothesis Plus: Creating an improved predictive model of incidental vocabulary learning_. Studies in Second Language Acquisition, 44(5), 1279–1308. DOI: `10.1017/S0272263121000577`（补充指出测试形式与加工时间等因素同样显著影响保持率）。
- **产品决策**：
  - 区分「起步建立形义连接（脱境高效初识）」与「进阶语境迁移（Stage 2 搭配/例句 + 词汇成篇短文）」，不要求零基础用户在首轮就从晦涩长文猜词。
  - 「词汇成篇」模块允许高亮目标词、一键开关中文译文，并提供**语境填空**提升评估加工投入。

### 2.5 识别记忆、主动回忆与语言运用的层次区别

- **证据等级**：强证据
- **关键文献**：
  - Laufer, B., & Goldstein, Z. (2004). _Testing vocabulary knowledge: Size, strength, and computer adaptiveness_. Language Learning, 54(3), 399–436. DOI: `10.1111/j.0023-8333.2004.00260.x`（实证确认词汇强度的四个递进层级：被动再认 < 主动再认 < 被动回忆 < 主动回忆，其中被动回忆对综合课堂语言表现预测力突出）。
- **产品决策**：
  - 核心学习默认锚定在「被动回忆（见英译中）」，而非停留在容易产生虚假自信的「被动再认（四选一）」。
  - 选择题仅作为两类辅助手段：(1) 难词严重受挫时的临时降难脚手架；(2) 验证用户主观自评是否虚高的客观抽检题。

### 2.6 熟悉感错觉与实际掌握程度（Illusions of Competence）

- **证据等级**：强证据（前瞻偏差与熟悉感错觉）；产品假设（本产品 900ms 异常快点检测与抽检触发规则）
- **关键文献**：
  - Koriat, A., & Bjork, R. A. (2005). _Illusions of competence in monitoring one's knowledge during study_. Journal of Experimental Psychology: Learning, Memory, and Cognition, 31(2), 187–194. DOI: `10.1037/0278-7393.31.2.187`（揭示学习者在看到答案时容易产生「前瞻偏差 / Foresight Bias」，高估自己未来在无提示时的回忆能力）。
- **产品决策**：
  - **禁止「刚看完答案就判掌握」**：新词初识阶段没有「已掌握」按钮，必须经过同会话间隔至少 2 词后的无提示回忆，且首次跨日间隔上限锁死为 1 天。
  - **去掉默认「太简单（Easy）」按钮**：只留「忘了 / 模糊 / 想起来了」三档，抑制眼熟误判。
  - **客观校准机制**：晋升至「已稳固（Stage 3）」前必须通过至少 1 次客观检验题；若频繁极快点击「想起来了」但抽检答错，自动收紧后续抽检频率。

### 2.7 错误反馈与反复遗忘词汇（Errorful Retrieval & Corrective Feedback）

- **证据等级**：强证据（先尝试再纠正优于直接看答案；错误后必须给正确答案反馈）；待验证（难词阈值 `lapses >= 3` 及脱帽条件）
- **关键文献**：
  - Pashler, H., Cepeda, N. J., Wixted, J. T., & Rohrer, D. (2005). _When does feedback facilitate learning of words?_ Journal of Experimental Psychology: Learning, Memory, and Cognition, 31(1), 3–8. DOI: `10.1037/0278-7393.31.1.3`（证实答错后立刻给出正确答案反馈对词汇长期保持增益极大，尤其对低把握或答错词条）。
  - Kornell, N., Hays, M. J., & Bjork, R. A. (2009). _Unsuccessful retrieval attempts enhance subsequent learning_. Journal of Experimental Psychology: Learning, Memory, and Cognition, 35(4), 989–998. DOI: `10.1037/a0015729`（即使回忆失败，只要先尝试再获得正确反馈，其后续记忆效果仍优于直接跳过尝试看答案）。
- **产品决策**：
  - 每次回忆失败后立即展示清晰核心义（反馈），绝不只提示「答错了」就跳过。
  - 对反复遗忘词（Leech）不施加机械惩罚，而是切换为「换角度强化」（提供助记、易混词对比与短步长复现），并设置同会话最多重试 3 次的安全阀，避免情绪崩溃。

### 2.8 趣味助记、情绪与学习动机（Mnemonics, Humor & Motivation）

- **证据等级**：混合证据——短期编码与注意吸引有证据支持，但关键词助记的**长期保持存在衰减风险**，不能替代间隔提取
- **关键文献**：
  - Schmidt, S. R. (1994). _Effects of humor on sentence memory_. Journal of Experimental Psychology: Learning, Memory, and Cognition, 20(4), 953–967. DOI: `10.1037//0278-7393.20.4.953`（幽默句在混合列表中因注意和独特性获得更好记忆，但效应具有情境边界）。
  - Wang, A. Y., & Thomas, M. H. (1995). _Effect of keywords on long-term retention: Help or hindrance?_ Journal of Educational Psychology, 87(3), 468–475. DOI: `10.1037/0022-0663.87.3.468`（关键警示：关键词助记虽提升即时记忆，但在未配合延迟提取时，长期遗忘速度可能快于机械重复或直接联系）。
- **产品决策**：
  - 趣味助记仅作为**初次破冰的辅助挂钩**与**难词卡壳时的急救脚手架**，绝不喧宾夺主，且必须经由后续无助记提示的跨日主动回忆才能晋升稳固。
  - 明确限制助记风格：克制、准确、不扭曲词义、不编造误导性伪词源。

### 2.9 学习时长、语义干扰与新旧词混合（Session Design & Interleaving）

- **证据等级**：强证据（语义相近词集中同批学习会增加混淆干扰）；待验证（2/5/15 分钟碎片配比对四六级考生的具体最优值）
- **关键文献**：
  - Nakata, T., & Suzuki, Y. (2019). _Effects of massing and spacing on the learning of semantically related and unrelated words_. Studies in Second Language Acquisition, 41(2), 287–311. DOI: `10.1017/S027226311800011X`（证实语义相近词在集中学习时易产生语义干扰，分散间隔可缓解混淆）。
  - Suzuki, Y., Nakata, T., & DeKeyser, R. (2021). _Effects of distributed retrieval practice over a semester: Cumulative tests as a way to facilitate second language vocabulary learning_. TESOL Quarterly, 55(1), 248–270. DOI: `10.1002/tesq.596`（证实跨学期累积分散提取有效维持 L2 词汇记忆）。
- **产品决策**：
  - 会话编排主动避开把近义词或形近词紧挨着同时作为新词引入。
  - 将学习拆分为 2 / 5 / 15 分钟可控微轮次，混合到期复习与少量新词，降低启动阻力并防止长时疲劳导致自评走形。

---

## 3. 机制证据总表与边界声明

| 产品机制                       | 证据分级     | 核心依据                                 | 严禁宣传的表述                   |
| ------------------------------ | ------------ | ---------------------------------------- | -------------------------------- |
| 先主动回忆再揭晓 + 立即纠错    | **强证据**   | Rowland 2014; Adesope 2017; Pashler 2005 | 「记一遍永不遗忘」               |
| 跨日间隔重复（FSRS-5 内核）    | **强证据**   | Cepeda 2006; Ye et al. 2022; Nakata 2015 | 「比传统方法提升 300% 记忆力」   |
| Stage 0 单一核心义降认知负荷   | **强证据**   | Sweller et al. 2019                      | 「零努力轻松记住」               |
| 反熟悉感错觉（禁止初识判掌握） | **强证据**   | Koriat & Bjork 2005                      | 「精准测出你的脑科学记忆百分比」 |
| 4 阶段渐进揭示阈值（S≥4d/21d） | **待验证**   | Sweller 2019 + 渐进语境理论外推          | 「科学唯一最优晋升曲线」         |
| 2/5/15 分钟新旧混排比例        | **待验证**   | Nakata 2017; 碎片学习场景假设            | 「每天 2 分钟包过四六级」        |
| 极快点击校准（<900ms 抽检）    | **产品假设** | 防前瞻偏差工程启发式                     | 「AI 脑波/心理测谎」             |
| 趣味助记急救 + 词汇成篇迁移    | **待验证**   | Wang & Thomas 1995 边界警示; ILH 2021    | 「看段子就能背完 4500 词」       |

> **信息透明度说明**：上述文献的作者、年份、期刊及 DOI 均已在 R1 经在线学术索引核验，但本轮未付费下载全文 PDF 进行逐项效应量再计算，因此本文档不虚构具体 Cohen's $d$ 数值，仅引用公认方向性结论。

---

## 4. 后续产品实证验证方案（首版上线后执行）

首版暂不内置云端埋点，验证通过**用户自愿导出匿名本地日志**或小规模校园内测（N ≥ 30 名四六级备考大学生，周期 14–28 天）完成：

1. **核心指标（以延迟保持为准，不看当日刷词数）**：
   - **7 日真实延迟回忆率**：首次跨日学习满 7 天后的客观检验题正确率。
   - **单位时间净习得数**：每投入 10 分钟有效学习时长，达到 Stage 2 及以上并通过客观校验的义项数。
   - **自评校准误差（Calibration Gap）**：用户自评「想起来了」的词条在后续客观检验题中的实际失误率（目标控制在 < 15%）。
   - **14 日自然留存与提前退出率**：评估 2/5/15 分钟微会话是否真正降低放弃率。
2. **对比基线**：对照用户自选传统「看词表/刷四选一」基线或 A/B 关闭渐进揭示的对照组。
