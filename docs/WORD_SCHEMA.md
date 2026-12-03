# 统一词库架构与数据规范（WORD_SCHEMA · R1.1）

> 本文档扩展 R1 的 `wordId` / `senseId` 双级稳定主键规范，确立**统一主词汇资源库 + 五大考试映射 + 三种学习路径 + 免费/付费构建隔离 + SPS 视觉绑定**的数据架构。本轮仅确立标准与少量样例，不批量生成数千词。

R2-A 的可执行数据接口位于 `src/data/lexicon/types.ts`。开发验证词包只有 15 词，免费子集 8 词。以下含未来商业词库要求。音标、语料频率、正式来源和视觉资源等字段由后续内容制作与授权流程补齐。视觉引用只保存资源标识与种类，供 R2-B 扩展。

---

## 1. 统一主库与五大考试映射架构

为避免同一单词在中考、高考、四级、六级、考研五套词库中重复建档、导致用户切换考试后学习状态丢失，采用**「主词条库（Master Lexicon）+ 考试词书映射（Exam Book Manifest）」**两层模型：

```text
Master Lexicon（全局唯一 wordId & senseId）
 ├── w_maintain
 │    ├── w_maintain.s1 ("维持；保持")   ──▶ 被 中考 / 高考 / CET4 / CET6 / 考研 共同引用
 │    └── w_maintain.s2 ("坚持认为；断言") ──▶ 仅被 CET6 / 考研 标为必学核心义，四级标为进阶拓展
 └── ...

Exam Book Manifests（只存引用关系与学习路径分层，不复制词条正文）
 ├── book_zhongkao   (中考)
 ├── book_gaokao     (高考)
 ├── book_cet4       (大学英语四级)
 ├── book_cet6       (大学英语六级)
 ├── book_kaoyan     (考研英语)
 └── book_free_trial (免费体验包：从 50 个体验词选择的 senseId，为完整版严格子集)
```

### 跨词库去重与状态共享规则

1. **学习状态挂钩 `senseId`，不挂钩 `bookId`**：用户在四级词书中把 `w_maintain.s1` 学至 `Stage 3`，切换到六级或考研词书时，系统自动识别 `w_maintain.s1` 已稳固（零重复劳动），仅将六级/考研新增要求的 `w_maintain.s2` 排入待学队列。
2. **三种学习路径（由 `ExamBookEntry.tier` 驱动）**：
   - **完整学习（`full`）**：包含该考试大纲核验范围内的全部 `tier`（`foundation` + `core` + `extended`）。
   - **核心优先（`core_first`）**：优先编排 `tier: 'core'` 义项，完成后再平滑衔接其余义项。
   - **基础补强（`foundation_boost`）**：面向基础薄弱学生，先扫清该考试词书中的 `tier: 'foundation'` 基础义项（或自动前置关联中学/通用基础义项），再推进高阶词。
3. **严禁虚标真题考频**：`core` 分层若源于教学筛选，必须标注 `selectionBasis: 'pedagogical_curated'`；只有在接入经过核验的真实考试语料频次表后，才可标注 `corpus_verified` 并写入 `frequencyMeta`。

---

## 2. TypeScript 核心数据结构

### 2.1 主词条与义项（`MasterLexiconEntry` & `WordSense`）

```ts
export type ExamCategory = 'zhongkao' | 'gaokao' | 'cet4' | 'cet6' | 'kaoyan' | 'free_trial';
export type LearningTier = 'foundation' | 'core' | 'extended';
export type CoreSelectionBasis = 'corpus_verified' | 'pedagogical_curated';
export type ReviewStatus = 'draft' | 'auto_checked' | 'human_reviewed' | 'published';

export interface MasterLexiconEntry {
  wordId: string; // 稳定不可变，如 'w_maintain'
  legacyR0Id?: string; // 仅用于 R0 5 词迁移，如 'maintain'
  headword: string;
  syllableBreaks?: string[]; // 长词安全断行提示，如 ['inter', 'dis', 'ci', 'pli', 'na', 'ry']
  ipaUs: string;
  ipaUk?: string;
  inflections: Partial<
    Record<
      | 'past'
      | 'pastParticiple'
      | 'presentParticiple'
      | 'plural'
      | 'comparative'
      | 'superlative'
      | 'thirdPerson',
      string
    >
  >;
  confusableGroup?: string; // 同组近义/形近词防同批干扰
  confusableNote?: string;
  frequencyMeta: {
    source: string; // 如 'NGSL-1.2' | 'unverified'
    rank: number | null;
  };
  senses: WordSense[]; // 至少 1 个义项
  provenance: ProvenanceMeta;
}

export interface WordSense {
  senseId: string; // 全局稳定主键，如 'w_maintain.s1'
  order: number;
  isDefaultPrimary: boolean;
  pos: 'n.' | 'v.' | 'adj.' | 'adv.' | 'prep.' | 'conj.' | 'phr.';
  coreMeaningZh: string; // 简洁准确优先（通常 2-10 字，不为凑字数扭曲词义）
  selectionBasis: CoreSelectionBasis;
  mnemonic?: {
    text: string;
    type: 'imagery' | 'etymology_verified' | 'contrast' | 'scene';
  };
  primaryCollocation: { en: string; zh: string };
  basicExample: { en: string; zh: string };
  extraMeaningsZh: string[];
  extraCollocations: Array<{ en: string; zh: string }>;
  examStyleExample: { en: string; zh: string; clozeAnswer: string };
  distractorMeaningsZh: [string, string]; // 同词性不冲突干扰项，离线出客观校验题
  visualRef: SenseVisualBinding; // 关联至语义海报系统（详见 SEMANTIC_POSTER_SYSTEM.md）
}

export interface SenseVisualBinding {
  strategy: 'semantic_metaphor' | 'typographic_editorial';
  archetypeId: string; // 如 'ascending_steps' | 'monolith_cut' | 'editorial_pivot'
  paletteId: string; // 如 'terracotta_alabaster' | 'obsidian_crimson'
  motionPresetId: string; // 如 'step_climb' | 'slam_cut' | 'elastic_expand'
  semanticTags: string[]; // 如 ['upward', 'incremental', 'momentum']
  accentWordNote?: string; // 可选：画面隐喻说明（仅供开发审核，不喧宾夺主）
}

export interface ProvenanceMeta {
  source: string;
  license: string;
  contentVersion: string;
  reviewStatus: ReviewStatus;
  updatedAt: string; // ISO-8601
}
```

### 2.2 考试词书映射与分包清单（`ExamBookManifest`）

```ts
export interface ExamBookManifest {
  bookId: string; // 如 'book_cet4_v1' | 'book_free_trial_v1'
  edition: 'free' | 'full';
  category: ExamCategory;
  title: string; // 如 '大学英语四级'
  syllabusReference: string; // 明确标出核验依据的官方大纲版本/年份，未核验须标 'pending_verification'
  contentVersion: string;
  chunkFiles: string[]; // 分包 JSON 路径，支持按需下载与离线缓存状态追踪
  totalWords: number;
  totalSenses: number;
  entries: Array<{
    wordId: string;
    requiredSenseIds: string[]; // 该考试必学义项
    optionalSenseIds?: string[]; // 拓展义项
    tier: LearningTier;
    selectionBasis: CoreSelectionBasis;
  }>;
  attributionText: string;
}
```

### 2.3 短文规范（`ContextPassage`）

沿用 R1 结构：`passageId`、`titleEn`、`titleZh`、`difficulty`（`'free_trial' | 'zhongkao' | 'gaokao' | 'cet4' | 'cet6' | 'kaoyan'`）、`wordCount`（60–140 词）、`targetSenseIds`、`segments`（含 `highlights` 与 `isClozeCandidate`）及 `provenance`。

---

## 3. 免费版与付费版构建隔离、分包离线与数据迁移

### 3.1 构建期强隔离（防止免费版泄露付费全量词库）

- 目录分离：
  - `data/editions/free/`：仅存放 50 词免费体验词包 与 3–5 篇体验短文。
  - `data/editions/full/`：存放五大考试主库分片（按词书与字母/批次拆分为 ~100–200 KB/chunk 的静态 JSON）与完整短文库。
- 构建脚本约束：
  - `VITE_EDITION=free` 时，Vite 别名与 Workbox `globPatterns` **仅打包并预缓存 `data/editions/free/`**；CI 自动断言 `dist/` 中不含任何 `book_cet4` / `book_kaoyan` 等付费分包文件。
  - `VITE_EDITION=full` 时，首屏仅预缓存应用壳与基础元数据；用户选择某考试词书后按需下载对应分片并写入 Cache Storage，界面明确显示该词书的「已离线就绪 / 下载中 / 未缓存」状态。

### 3.2 体验版 → 完整版学习数据无缝迁移

- 由于体验版与付费版大概率部署在不同路径或子域名下，**不假设共享 IndexedDB**。
- 导出备份采用统一版本化信封（`format: 'eighth-day-backup'`、`backupVersion: 2`），同时保存：`schedulerModel`、`schedulerConfigVersion`、`senseProgress`、`reviewLogs`（保留完整历史用于未来重放）、`userSettings`。
- 导入时执行：① Schema 与校验和验证；② 按 `senseId` 匹配主库（体验版全部 `senseId` 均为完整版严格子集，100% 无损继承）；③ 按全局唯一回忆事件 ID 去重，保留不同 ID 的同刻真实回忆；④ 原子合并后按义项重放，发现同 ID 异内容时回滚。

---

## 4. 五大考试合法来源核验与内容质检策略

### 4.1 合法来源候选与版权红线（沿用并扩展 R1）

- **安全可商用骨架**：Open English WordNet（**CC BY 4.0**，词形/词性/义项骨架）、CMU Pronouncing Dictionary（无限制/公共领域风格，美式音标转换）。
- **需注意 ShareAlike 边界**：NGSL / NAWL（**CC BY-SA 4.0**）、Wiktionary / kaikki.org（**CC BY-SA 4.0**）。若直接衍生发布，须履行署名与同协议共享义务，或仅用于内部核对而不直接复制其文本。
- **高风险禁止项**：**严禁直接拷贝 ECDICT 来源不明的中文释义**；**严禁照搬任何商业教辅书（红宝书/星火/真题书）的中文释义、例句、助记和真题原句**。
- **五大考试词表核验要求**：在正式商业完整版发布前，逐一核验中考、高考、四级、六级、考研对应公开课标/考试大纲词头范围及版本年份，记录入 `syllabusReference` 与覆核报告；中文释义、搭配、例句、助记、短文与 `visualRef` 标签 100% 由本项目离线原创生产并过审。

### 4.2 自动化校验与人工抽查门禁

1. **自动质检脚本（合入前必跑）**：校验 `senseId` 全局唯一、长词含 `syllableBreaks`、干扰项无同义/重复、`examStyleExample.en` 精确包含 `clozeAnswer`、`visualRef` 指向已注册合法 `archetypeId/paletteId/motionPresetId`、免费体验包 ID 100% 存在于完整版主库。
2. **人工抽查门禁**：
   - **免费体验版 30–50 词**：100% 逐词人工精审释义、例句、助记与视觉语义贴合度。
   - **付费完整版每批 500 词**：按考试分层抽检 ≥ 10%（≥ 50 词），错误率 > 2% 整批退回返工；仅 `reviewStatus: 'published'` 词条可进入发布构建。
