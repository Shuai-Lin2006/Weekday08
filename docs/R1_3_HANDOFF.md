# R1.3 跨媒介动态海报实验室交付报告（R1_3_HANDOFF）

> **任务定位**：在完整保留 R1–R1.2 科学研究、FSRS-6/MGE 规格、双构建方案与动态交错队列的前提下，从专业平面设计、编辑指导、动态字体与创意前端角度完成星期八号视觉艺术品质的代际突破。
> **工程边界**：本轮仅新建 `prototypes/art-lab/` 并更新必要设计/交接文档；基于 Git 检查点 `7bed2bc` 保留全部历史原型；**零修改 `src/`、数据库、依赖锁文件或构建配置**。

---

## 1. 真实浏览器专业设计调研摘要（详表见 [VISUAL_RESEARCH.md](VISUAL_RESEARCH.md)）

本轮通过内置浏览器实访 **9 个**国际一线设计、创意前端与官方交互页面（Host-Verified Origins）：

- **成功访问并吸收**：`studiofeixen.ch`（粗细极端反差与弹簧节奏）、`pentagram.com/typography`（美术馆留白与两行层级）、`tympanus.net` Codrops SVG Clip-Path & **MERSI 案例**（移动端用轻量 `clip-path` 幕帘取代重型桌面 Flip）、`developer.apple.com` **Apple HIG Materials**（铁律：液态玻璃只放控件层，严禁放入内容层）、`itsnicethat.com`（Studio Feixen 半调网点海报）、`awwwards.com/websites/art-direction/`（全出血摄影直排、`[01]`–`[07]` 艺术索引编码）。
- **如实记录的访问受限与性能教训**：`dia.tv/project/a-trak/` 外部样式被浏览器 `net::ERR_BLOCKED_BY_ORB` 拦截，未观察到其动画成片；`studiofeixen.ch` 首屏 MP4 被中止、Codrops Demo 卡在 `dragon.mp4` 预加载、Codrops Hub 多并发 WebGL 导致滚动卡顿——全部转化为本项目的移动端性能硬约束（零远程视频、零重型 WebGL、轻量本地 Canvas + 后台停帧）。

---

## 2. 跨媒介动态海报实验室成果（[prototypes/art-lab/index.html](../prototypes/art-lab/index.html)）

- **沉浸式摄影品牌首页（`DAY 08`）**：CC0 高山云雾全出血摄影 + 超大 `DAY 08` 与单行主张「背单词，本来就是一种艺术。」+ Apple HIG 控件层液态玻璃主胶囊（开始速记）与统一场景条（精学 / 刷词 / 成篇）。_诚实声明：Web 端使用 `backdrop-filter` 与边缘高光近似呈现通透玻璃质感，不等同苹果原生系统级 Liquid Glass 实时折射渲染。_
- **7 张独立艺术指导跨媒介海报**（零套模板换色）：
  1. [`rain`](../prototypes/art-lab/screenshots/04-rain-390.png)：CC0 雨窗实拍 + 实时 60.9 FPS 光学水滴滑落与湿痕 2D Canvas。
  2. [`sunlight`](../prototypes/art-lab/screenshots/05-sunlight-390.png)：CC0 密林丁达尔光束摄影 + `screen` 暖光呼吸 + 60.8 FPS 金色浮尘 Canvas。
  3. [`bloom`](../prototypes/art-lab/screenshots/06-bloom-390.png)：CC0 暗调毛茛花摄影 + 前景花瓣边缘遮罩轻触字母 `m` 顶部营造杂志封面景深，同时保证 5 个字母 100% 清晰、`/bluːm/ ♪` 胶囊位于最顶层零遮挡。
  4. [`progress`](../prototypes/art-lab/screenshots/07-progress-390.png)：CC0 极简画廊白楼梯建筑画框 + 瑞士黑字与朱红中文直排。
  5. [`pledge.`](../prototypes/art-lab/screenshots/08-pledge-390.png)：零图片丝绒黑印刷纸面 + SVG `feDisplacementMap` 湿墨渗染朱红笔触与巨型细线 `!`。
  6. [`tension`](../prototypes/art-lab/screenshots/09-tension-390.png)：零图片钴蓝半调网点印刷 + 弹簧弹性拉伸 `TEN / SION` + 点击单词即时物理回弹。
  7. [`nevertheless`](../prototypes/art-lab/screenshots/10-nevertheless-390.png)：零图片纯黑白单色编辑主义排印，证明抽象/虚词绝不强行配图仍具高出版物审美。
- **学习科学零妥协**：完整复用 R1.2 带约束动态交错队列（彻底消除 ABCABC 固定轮播），且 [`11-recall-neutral-390.png`](../prototypes/art-lab/screenshots/11-recall-neutral-390.png) 实证主动回忆态物理清空摄影、停帧 Canvas（`0` 帧）、隐藏花瓣遮罩与色彩情绪，杜绝一切语义泄题。

---

## 3. 逐像素视觉自审与返工记录（Section 9）

在首轮捕获 14 张桌面 Chrome Headless 移动视口截图后逐张肉眼检查，主动暴露并修复了 **4 项具体问题**：

1. **`bloom` 字母 `m` 被前景花瓣遮挡成 `bloo` + 音频胶囊被花瓣盖住**：将 `bloom` 排布下移至暗灰工作室留白区，重调 `mask-image` 仅截取下层花瓣极细底部边缘轻触字母 `m` 上肩，同时将 `.meta-strip` 提升至 `z-index: 6`，返工后 5 个字母与 `/bluːm/ ♪` 按钮 100% 清晰无遮挡。
2. **`rain` 初版水滴使用白色圆形描边偏卡通泡泡感**：改写为无描边径向光学折射水滴 + 下缘水透镜聚光高光 + 渐变透明滑落水痕，与底层实拍雨窗无缝融合，且帧率实测 **60.9 FPS**。
3. **`nevertheless` 初始字号略保守**：适度放大至 `clamp(2.9rem, 13.8vw, 3.85rem)`，在 390px 与 320px（[`14-nevertheless-320.png`](../prototypes/art-lab/screenshots/14-nevertheless-320.png)）下均零溢出且版面张力显著增强。
4. **`成篇` 页面词数文案不一致**：修正 `6 个核心词` 为与 7 个高亮词一致的 `7 个核心词`。

---

## 4. 实测指标、素材合规与未验证边界

- **本地化 CC0 素材体积**（全部登记于 [ASSET_LICENSES.md](ASSET_LICENSES.md)）：5 张全出血摄影总计 **632 KiB**（`47–193 KiB`/张，均值 `126 KiB`）；原型代码 `102.6 KiB` 原始体积，离线总计 `732 KiB`，零外链请求。
- **自动化验证实测结果**（桌面 Chrome Headless 模拟 320 / 390 / 430 CSS px）：
  - `320×680`、`390×844`、`430×932` 首页与全部 7 张海报、Deep 模式、Story 模式均 **0 横向溢出**、**0 控制台错误/异常**、中文主标题整行 **1 行不拆「艺术」**、全部可见按钮触控热区 **≥ 44px**。
  - Canvas 帧率：`rain` **60.9 FPS**，`sunlight` **60.8 FPS**；`lite` 轻量降级与非 Canvas 海报/回忆态均实测 **0 帧**（RAF 完全释放）。
  - 动态交错队列实测（Seed `202608`）：轨迹呈 `rain(e1) → nevertheless(e1) → sunlight(e1) → progress(e1) → nevertheless(e2) → sunlight(e2) → rain(e2) → nevertheless(recall) → ...`，确为动态交错、无固定 ABCABC 轮播。
- **尚未验证的真实物理限制（如实公开）**：
  - 本轮所有移动端尺寸、截图与帧率均来自 **macOS 桌面 Chrome Headless 移动视口模拟**，尚未在物理 iPhone / 中低端 Android 真机上实测 Safari `backdrop-filter` 渲染功耗、真机触摸手势流畅度及 PWA 安装更新。
  - 未录制 MP4/WebM 动态视频文件（以 14 张实测 PNG 截图 + 1.1s 真实 RAF 帧数计数作为实证；可在本地浏览器直接打开 `prototypes/art-lab/index.html` 交互体验完整 60fps 动态效果）。

---

## 5. 下一步交接状态

全部可扩展设计规格已同步更新至 [SEMANTIC_POSTER_SYSTEM.md](SEMANTIC_POSTER_SYSTEM.md)、[DESIGN_SYSTEM.md](DESIGN_SYSTEM.md)、[R2_IMPLEMENTATION_SPEC.md](R2_IMPLEMENTATION_SPEC.md)、[DECISIONS.md](DECISIONS.md) 与 [PROGRESS.md](PROGRESS.md)。请产品负责人体验验收并批复 [PENDING_DECISIONS.md](PENDING_DECISIONS.md) 中的待拍板项后再启动 R2 正式开发。
