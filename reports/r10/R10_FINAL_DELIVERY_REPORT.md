# 星期八号 VocabLab · R10 产品体验一体化开发交付报告

- **词库基线**：`r9-frozen-2026-12-05`（SHA-256 14/14 校验通过，零改动）
- **引擎基线**：FSRS-6 与 MGE 核心引擎、Dexie v2 数据库与备份 v1/v2 兼容性 100% 保留

---

## 一、本轮交付核心能力

1. **真正常驻首页与三栏底部导航（主控）**
   - 底部固定三栏毛玻璃导航（`首页` `#/`、`功能` `#/features`、`我的` `#/me`），全部采用内联 SVG 图标（满足 Workbox 离线预缓存规范），兼容全部历史子路由（`#/study`、`#/study/:id`、`#/flow`、`#/story`、`#/stats`、`#/settings`）。
   - **常驻首页**：移除自动跳转背诵的行为；以醒目的通透玻璃「开始箭头」作为唯一主视觉中心，展示当前词书、背诵方式与「继续学习 / 开始学习」状态；点击箭头直接恢复或开启 5 分钟固定预算背诵，无时长选择与冗余入口。
   - **功能中心（`FeaturesPage`）**：聚合「刷单词」与「词汇成篇」两大差异化入口卡片，展示当前词书上下文。
   - **我的中心（`MePage`）**：整合「设置与备份」（含五套词书切换、极速/正常背诵方式、外观/动效、JSON 备份导出与合并恢复、PWA 离线管理）、「学习统计」、「使用说明」与「关于作者」。

2. **刷单词 C 方案与趣味助记系统（Agent A）**
   - **沉浸式词卡 + 连续浏览**：保留词卡视觉中心与本地发音，支持展开/收起详情（词性、核心释义、音标、词形、双语例句、扩展释义）、显示当前进度与剩余词数、收藏/筛选已收藏词汇、切书独立保存与恢复进度、词书末尾明确结束态（不做无限循环）。
   - **统一趣味助记系统（`src/content/mnemonics/`）**：支持五类助记（`homophone` 谐音助记、`etymology` 词源拆解、`scene` 画面记忆、`meme` 趣味脑洞、`contrast` 易混辨析），严格绑定稳定 `wordId` / `senseId`。首批收录 **59 条**经独立自审的高质量原创助记（11 条谐音全部附带真实 IPA 发音提醒）；缺失助记时优雅隐藏、零空白占位；绝不虚报覆盖率。
   - **独立持久化**：存储于 `localStorage` 版本化键 `vocablab.flow.v1`，不触碰 FSRS 复习队列与 Dexie 学习表。

3. **词汇成篇 C 方案 + 本地优先 B 方案（Agent B）**
   - **自动推荐 + 自选成篇**：`推荐阅读` 优先匹配近期学习词（只读读取 `senseProgress` 近期词头），冷启动按当前词书推荐；`自选成篇` 支持在当前词书中检索/勾选 2–6 个目标词，基于真实 R9 双语例句本地生成精读短文与 3–5 道语境填空。
   - **扩展原创文章**：保留既有 3 篇原创短文并升级至每篇 3–4 题，新增 3 篇高质量原创短文（全量共 **6 篇 / 23 道语境填空**），全部高亮目标词均实证出现在正文中。
   - **本地优先外部 AI 扩展（B 方案）**：零 API Key、零运行时联网费用；提供一键复制外部 AI 成篇提示词（适配 ChatGPT / Claude / Gemini）。
   - **独立持久化**：阅读完成记录、填空成绩与掌握目标词持久化于 `localStorage` 版本化键 `vocablab.story.v1`，绝不污染 FSRS。

---

## 二、修改与新增文件清单

### 主控（首页、三栏导航、功能/我的中心、样式与总测）
- `src/app/routes.ts`（新增 `features`、`me`、`activePrimaryTab`，保留全部既有路由）
- `src/app/App.tsx`（重构为三栏底部导航壳，只读聚合 `recentWordIds` 给成篇推荐）
- `src/features/home/HomePage.tsx`（常驻首页 + 居中开始箭头 + 只读状态探查与点击启动）
- `src/features/hub/FeaturesPage.tsx`（新增功能中心）
- `src/features/me/MePage.tsx`（新增我的中心：设置与备份 / 学习统计 / 使用说明 / 关于作者）
- `src/features/settings/SettingsPage.tsx`（明确极速背诵 / 正常背诵标签）
- `src/styles/shell.css`（底部三栏毛玻璃导航、首页箭头舞台、功能/我的卡片与助记样式）
- `tests/r10ProductIntegration.test.tsx`（新增 R10 端到端集成与隔离回归测试）

### Agent A（刷单词 + 趣味助记）
- `src/content/mnemonics/types.ts`
- `src/content/mnemonics/curated.ts`（59 条高质量已审助记，已排除免费版隔离词 `nevertheless`）
- `src/content/mnemonics/lookup.ts`
- `src/content/mnemonics/index.ts`
- `src/features/flow/flowStorage.ts`
- `src/features/flow/flowSelection.ts`
- `src/features/flow/FlowPage.tsx`

### Agent B（词汇成篇 C 方案 + B 方案提示词）
- `src/content/stories/types.ts`
- `src/content/stories/free.ts`
- `src/content/stories/full.ts`
- `src/features/story/storyStorage.ts`
- `src/features/story/storyFlow.ts`
- `src/features/story/StoryPage.tsx`

---

## 三、新增功能与全量回归测试报告

| 验证命令 | 真实执行结果 |
| :--- | :--- |
| `npm run typecheck` | **通过**（0 errors） |
| `npm test` (`vitest run`) | **通过**（**11 个测试文件 / 81 项测试全部通过**，含新增 `r10ProductIntegration.test.tsx` 6 项完整集成与 FSRS 隔离测试） |
| `npm run build` | **通过**（132ms，13 PWA precache entries，1,416.00 KiB） |
| `npm run build:editions` | **通过**（`free`: 96ms / 19 文件 / 0 考纲分包 / 隔离通过；`full`: 145ms / 24 文件 / 5 考纲分包 / 18 PWA precache entries 7,181.01 KiB / 0 审计泄露 / 隔离通过） |
| `shasum -a 256 -c reports/vocab-release-r9-final/SHA256SUMS.txt` | **通过**（14/14 全部 `OK`，R9 冻结词库零改动） |

---

## 四、剩余问题清单

1. **趣味助记覆盖率**：当前已验证高质量助记为 **59 / 20,920 词**（约 0.28%），其余词条优雅隐藏不占位；后续按高频词分批人工/审校扩充，绝不用模板批量填充。
2. **真机交互与视口实测**：本轮已在 Node/Vitest 静态渲染与构建层面完成全量验收，尚未在真机 iOS Safari / Android Chrome 上实测触控手势、安全区与 PWA 安装更新。
3. **商业发布前置项（承自 R9）**：五套原始词库商业再分发授权仍为 `unavailable`（`commercialRightsReady = false`），正式商业上架前须执行 R8 制定的合法商业词源替换。

---

## 五、下一轮（R11）开发建议

1. **真机 PWA 与交互体验打磨**：在真实手机浏览器与桌面端进行 320px / 390px / 1440px 实测，打磨刷词滑动手势、成篇长文排版、夜间模式对比度与离线更新提示。
2. **助记内容分批扩充**：围绕中考/高考/四级最高频 500–1,000 词建立独立的助记内容生产与交叉审核流水线，直接接入 `src/content/mnemonics/` 既有稳定合同。
3. **商业上架准备**：执行合法商业词源替换与人工抽检签核，将首发构建流程与正式托管 HTTPS 域名对齐。
