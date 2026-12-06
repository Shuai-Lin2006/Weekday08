# 星期八 · WEEKDAY 08 V1.1

## 视觉语言

首页是一张朱红胶片海报。大字标和中空的 08 与光带共同构图，底部印刷边栏承载当前词书、已接触进度和唯一主操作。功能中心使用一大一小的摄影跨栏，阅读使用暖纸和衬线标题，统计与设置用分隔线组织。暗色侧栏固定在桌面左侧，手机使用浮动三栏导航。

| 维度     | 已应用规范                                                                                                                        |
| -------- | --------------------------------------------------------------------------------------------------------------------------------- |
| 色彩     | 暖纸 `#f3eee4`、黑墨 `#24201b`、朱红 `#a73220`、明亮信号红 `#ff603d`，并保留夜间配色和明确的成功状态                              |
| 字体     | Helvetica Neue / Avenir Next 与苹方组合用于显示和操作，Iowan Old Style / 宋体用于阅读和海报副题，系统等宽字体用于词数、期号和进度 |
| 栅格     | 4 px 间距基准，按内容宽度调整内边距，870 px 起阅读目录与正文分栏，960 px 起切换桌面导航；正文约 59ch                              |
| 材质     | 浮动导航与首页主按钮使用半透明底、高光、描边、阴影和背景模糊。设置、正文和回忆提示使用清晰的纸面或原有语义场景                    |
| 输入反馈 | 约 145 ms 的按压反馈、220 ms 的路由或图文出现、150 ms 的释义揭晓、520 ms 的完成反馈。支持的浏览器在功能中心对图片启用短幅滚动位移 |
| 降级     | 尊重减少动态效果与应用静态设置。低核心数设备关闭装饰性过渡、场景粒子和导航模糊。正文、主操作与进度在关闭动效后仍然可用            |

令牌与组件规则集中在 `src/styles/weekday08.css`，接在原样式之后。首页底图是本轮生成的本地 JPEG，库内路径为 `src/assets/editorial/weekday-film.jpg`。功能中心复用仓库已有的建筑、树林图片。没有新增网络字体或 npm 依赖。

## 页面与行为

- 首页保持开始或续学入口，覆盖指标继续读取词书的唯一词头接触进度。
- 两种背诵使用真实会话。英文主词在桌面字号放大，点按区有最大宽度，回忆时仍由真实会话状态决定是否提供释义、例句、发音和评分按钮。
- 刷词保留 typography、editorial_split、kinetic、morphology、story、contrast、quiet、minimal 八套构图。选型仍由词汇内容和原有规则决定。暂停关闭滚轮、手势、快捷键与场景粒子，仍可用显式的上一词和下一词按钮；退出后可续读。
- 成篇使用杂志目录和双栏阅读。手机选文进入静读，桌面保留目录和正文。原有推荐、自选、导入、主题过滤、高亮词释义、双语切换和语境填空共用真实文章状态。
- 单词详情复用八构图排版及原有词书收录、收藏、发音和相邻词导航。个人页使用当前词书的实际接触与回忆数字，设置、备份恢复和统计入口均保留。
- 词书、稳定 ID、MGE、FSRS、Dexie 与备份格式保持现有实现。修改范围见以下文件。

`index.html`、`vite.config.ts`、`src/app/App.tsx`、`src/app/main.tsx`、`src/features/home/HomePage.tsx`、`src/features/hub/FeaturesPage.tsx`、`src/features/study/StudyPage.tsx`、`src/features/flow/FlowPage.tsx`、`src/features/story/StoryPage.tsx`、`src/features/me/MePage.tsx`、`src/styles/weekday08.css`、`src/assets/editorial/weekday-film.jpg`。

## 设计参考

| 来源                                                                                                                          | 参考区域                                                                                     | 应用与取舍                                                                       |
| ----------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| [Apple HIG · Materials](https://developer.apple.com/design/human-interface-guidelines/materials.md)                           | Materials 官方文档，普通网页需要 JavaScript，使用官方 Markdown                               | 借鉴功能层与内容层的对比、轻重两种材质。原生材质参数和系统外观由各平台自己处理   |
| [Apple · Meet Liquid Glass](https://developer.apple.com/videos/play/wwdc2025/219/?time=360)                                   | 6:00 Adaptivity 视频章节与逐字稿，侧栏、标签栏与滚动边缘                                     | 采用浮动控制面和滚动时加深材质。浏览器实现使用透明度和模糊，不复刻原生实时折射   |
| [Mobbin · Mobile App Design](https://mobbin.com/explore/mobile/screens/mobile-app-design)                                     | 公开列表第 4 项 TIDE，观察其启动、结束与顶部控制类别；单张样图未完整确认                     | 高频主动作位置稳定，结束与阅读动作有独立入口。界面不采用冥想应用的任务与订阅结构 |
| [Godly · Design Inspiration](https://godly.design/)                                                                           | 公开首页及 Hero 分类入口，单张图像 CDN 请求未成功                                            | 按封面、功能和正文设计各自层级，避免用陈列式作品墙占据入口                       |
| [Readwise Reader · Appearance](https://docs.readwise.io/reader/docs/faqs/appearance)                                          | [移动端排版面板截图](https://docs.readwise.io/images/paged-scroll.png)，以及正文行宽设置说明 | 采用有限行宽、明确行距与靠近正文的阅读控制。保持星期八现有成篇操作规模           |
| [It’s Nice That · Magazine](https://www.itsnicethat.com/media/magazine)                                                       | 杂志专题页、期刊条目与总编排                                                                 | 使用目录、期号和跨栏形成节奏。产品入口保留短路径，避免编辑媒体的信息密度         |
| [Julie Grechukh · Experimental Typography](https://www.behance.net/gallery/183744643/Experimental-Typography-Magazine-Covers) | Issue 48 设计对照图                                                                          | 在固定品牌字标之下改变构图和层级。字形变形、模糊和字间叠压不应用于学习词头       |

## 验收与边界

- `npm run typecheck` 通过。 `npm test` 在正式工程实跑 13 文件、88 项全通过，测试源码保持原样。
- `npm run build:editions` 通过，体验包 20 个构建文件，完整版 25 个文件、5 个考纲分包，新摄影资源进入离线预缓存。Vite 仍提示部分现有包超过 500 kB。
- ESLint 在原始源码和本次暂存副本均报告同一组 6 项源码问题，涉及 Flow/Home/Lexicon/WordDetail 的 React hooks 和 Story 的两个已有问题。正式工程全量 `npm run lint` 共 54 项错误，其中 48 项位于本轮范围外的词库交付脚本。源代码视觉改动未引入新的 ESLint 错误。
- Chrome 自动化在 390×844 与 1440×900 分别走查 10 个页面状态，检查页面不横向溢出、两种真实背诵、刷新恢复、刷词暂停和游标、阅读点词、译文和语境填空入口，以及减少动态效果。两种尺寸均在生产构建中通过 Service Worker 离线刷新与首页底图加载。
- 低端设备的帧耗、耗电、iOS Safari 与实际触摸设备仍需实机确认。五书商业内容授权沿用工程的独立验收记录，视觉验收不改变商业发布状态。
