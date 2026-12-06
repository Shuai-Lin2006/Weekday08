# 视觉设计系统总览（DESIGN_SYSTEM · R1.3 更新版）

> **当前正式视觉基准（R1.3 跨媒介艺术突破）**：**Semantic Poster System v3（跨媒介动态语义海报系统）**——「**背单词，本来就是一种艺术。让每个词成为一张经过独立艺术指导的动态海报。**」
>
> - 最新动态海报实验室原型：[prototypes/art-lab/index.html](../prototypes/art-lab/index.html)（含 320 / 390 / 430px 实测截图目录 `prototypes/art-lab/screenshots/`）
> - 规模化多媒介工程规格与防泄题标准：[SEMANTIC_POSTER_SYSTEM.md](SEMANTIC_POSTER_SYSTEM.md)
> - 真实浏览器专业设计调研实录：[VISUAL_RESEARCH.md](VISUAL_RESEARCH.md)
> - 商业可用素材授权台账：[ASSET_LICENSES.md](ASSET_LICENSES.md)
> - R1.3 完整交付报告：[R1_3_HANDOFF.md](R1_3_HANDOFF.md)

---

## 1. 核心视觉铁律（R1.3 最终基准）

1. **跨媒介独立艺术指导，拒绝换色模板**：按词义本质自由组合 CC0 实拍摄影、轻量 2D Canvas 光学水滴/光尘、CSS 前景遮罩（如 `bloom` 花瓣边缘轻触字母顶部且不损拼读）、有机 SVG 渗墨笔触（`pledge.`）、弹性形变动态字（`tension`）与极简黑白出版排印（`nevertheless`）。
2. **控件层与内容层物理分离（Apple HIG 原则）**：液态玻璃（Web 端由 `backdrop-filter` 与边缘高光近似实现，不宣称等同苹果原生渲染）**严格只用于顶部胶囊、发音按钮与底部操作栏**；严禁在内容层用毛玻璃卡片框包裹英文单词或中文释义。
3. **无工程黑话与主动回忆零泄题**：正式界面无阶段切换条、无 `Stage`/`senseId`；主动回忆阶段物理清空全部摄影、Canvas 粒子、花瓣遮罩与色彩情绪，强制切回中性无提示纸面。
4. **学习策略、视觉主题与性能档正交**：速记（QUICK）/ 精学（DEEP）为共享数据的学习策略；`艺术 / 专注白底 / 舒适夜间`、`丰富跃动 / 轻柔 / 关闭`、`完整光学 / 轻量降级` 三组偏好完全独立，随时可切、切后台自动停帧。

---

## 2. 历史设计探索归档（保留对比参考，不作为 R2 视觉主实现）

- R1.2 矢量材质与动态队列基准：[prototypes/art-direction-v2/index.html](../prototypes/art-direction-v2/index.html)
- R1.1 初代语义海报原型（12 词探索）：[prototypes/semantic-poster/index.html](../prototypes/semantic-poster/index.html)
- R1 历史方案 A（纸墨纪）：[prototypes/concept-a/index.html](../prototypes/concept-a/index.html)
- R1 历史方案 B（暮光刻录）：[prototypes/concept-b/index.html](../prototypes/concept-b/index.html)
