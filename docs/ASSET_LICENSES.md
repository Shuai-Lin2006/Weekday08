# 视觉参考与可商用素材授权台账（ASSET_LICENSES · R1.3）

> **合规红线**：严格区分 **A 组（仅作审美与交互研究参考，严禁进入工程资产或商用）** 与 **B 组（核验清晰许可、已本地化优化、可直接用于产品与商用的合法素材）**。禁止直接抓取或二次裁切任何受版权保护的海报、杂志、工作室作品或未核验授权的网络图片。

---

## 1. A 组：仅作研究参考的视觉与网站资料（禁止商用/禁止引入代码）

| 来源                                                                                     | 用途范围                                               | 版权与使用约束                                         |
| ---------------------------------------------------------------------------------------- | ------------------------------------------------------ | ------------------------------------------------------ |
| `design-references/`（产品负责人提供的 20 张本地截图）                                   | 仅用于提取字体比例、材质纵深、图文直排与构图节奏规律   | 严禁直接裁剪、作为背景图或打包进任何构建产物           |
| Studio Feixen、Pentagram、Codrops、Apple HIG、It's Nice That、Awwwards、MERSI 官网公开页 | 仅用于真实浏览器研究国际平面、动态字体与移动端性能取舍 | 各自著作权归原作者与机构所有；仅吸收设计原则与工程教训 |

---

## 2. B 组：已核验可商用本地化视觉素材（`prototypes/art-lab/assets/`）

以下 **5 张**全出血摄影素材均通过 Wikimedia Commons MediaWiki API (`prop=imageinfo&iiprop=extmetadata|url|size`) 逐一核验为 **CC0 1.0 Universal (Public Domain Dedication)**，源自 Unsplash 早期 CC0 捐赠摄影作品，可免费用于商业与非商业产品、允许修改与裁剪、无强制署名限制（仍在此完整保留原始作者与页面来源以备审计）。

| 本地文件路径                                                                          | 应用场景                               | 原文件与来源页面                                                                                                                                              | 原作者                                        | 许可证      | 允许商用/修改                  | 本地化修改与压缩记录                                                             | 最终尺寸与体积                          |
| ------------------------------------------------------------------------------------- | -------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------- | ----------- | ------------------------------ | -------------------------------------------------------------------------------- | --------------------------------------- |
| [`home-mist.jpg`](../prototypes/art-lab/assets/home-mist.jpg)                         | 品牌首页 `DAY 08` 山雾背景             | `File:Mist over the mountain face (Unsplash).jpg` ([Wikimedia Commons](<https://commons.wikimedia.org/wiki/File:Mist_over_the_mountain_face_(Unsplash).jpg>)) | Paul Gilmore - Pastourmatzis (`paulgilmore_`) | **CC0 1.0** | 允许商用与修改；无强制署名要求 | macOS `sips` 等比缩放最长边至 960px，JPEG 质量优化                               | `960 × 540` · **128 KiB** (`130,807 B`) |
| [`rain-window.jpg`](../prototypes/art-lab/assets/rain-window.jpg)                     | 单词海报 `rain` 玻璃雨滴底图           | `File:Rain on window (Unsplash).jpg` ([Wikimedia Commons](<https://commons.wikimedia.org/wiki/File:Rain_on_window_(Unsplash).jpg>))                           | Francesco Gallarotti (`gallarotti`)           | **CC0 1.0** | 允许商用与修改；无强制署名要求 | macOS `sips` 等比缩放最长边至 860px，JPEG 质量优化                               | `860 × 572` · **193 KiB** (`197,465 B`) |
| [`sunlight-trees.jpg`](../prototypes/art-lab/assets/sunlight-trees.jpg)               | 单词海报 `sunlight` 密林光束底图       | `File:Sunlight through the trees (Unsplash).jpg` ([Wikimedia Commons](<https://commons.wikimedia.org/wiki/File:Sunlight_through_the_trees_(Unsplash).jpg>))   | Dawid Sobolewski (`buzzyrobot`)               | **CC0 1.0** | 允许商用与修改；无强制署名要求 | macOS `sips` 等比缩放最长边至 960px，JPEG 质量优化                               | `641 × 960` · **162 KiB** (`166,152 B`) |
| [`bloom-ready.jpg`](../prototypes/art-lab/assets/bloom-ready.jpg)                     | 单词海报 `bloom` 背景与前景花瓣遮罩层  | `File:Ready to bloom (Unsplash).jpg` ([Wikimedia Commons](<https://commons.wikimedia.org/wiki/File:Ready_to_bloom_(Unsplash).jpg>))                           | Anette Grolle (`lebenslustiger`)              | **CC0 1.0** | 允许商用与修改；无强制署名要求 | macOS `sips` 等比缩放最长边至 960px；CSS `mask-image` 局部提取花瓣边缘作前景纵深 | `640 × 960` · **102 KiB** (`104,225 B`) |
| [`progress-white-stairs.jpg`](../prototypes/art-lab/assets/progress-white-stairs.jpg) | 单词海报 `progress` 极简白阶梯建筑画框 | `File:White staircase (Unsplash).jpg` ([Wikimedia Commons](<https://commons.wikimedia.org/wiki/File:White_staircase_(Unsplash).jpg>))                         | Todd Quackenbush (`toddquackenbush`)          | **CC0 1.0** | 允许商用与修改；无强制署名要求 | macOS `sips` 等比缩放最长边至 960px，JPEG 质量优化                               | `960 × 630` · **47 KiB** (`48,360 B`)   |

- **B 组摄影资产总计**：5 张全出血移动海报摄影图，合计 **632 KiB**（`647,009 B`，磁盘占用 `640 KB`，单张均值 **~126 KiB**）。
- **无摄影依赖的纯排版/程序化媒介海报**（零图片体积）：
  - `pledge.`：原创内联 SVG `feTurbulence` + `feDisplacementMap` 湿墨渗染笔触 + 丝绒纸张噪点。
  - `tension`：原创纯 CSS 钴蓝半调网点印刷底 + Studio Feixen 风格弹簧形变排印。
  - `nevertheless`：原创纯黑白单色编辑主义排印与细线网格（抽象词无强行配图示范）。
- **字体栈**：全部采用零外链系统高质量字体栈（`-apple-system` / `SF Pro Display` / `Helvetica Neue` / `Georgia` / `Iowan Old Style` / `PingFang SC`），零商用字体授权风险与离线外链失败风险。

---

## 3. R2 正式工程扩展素材入库规范

未来在 R2 或内容扩充阶段新增任何摄影、插画、纹理或开源字体，必须满足：

1. 优先采用 **CC0 1.0** 或本项目原创制作素材；若使用 **CC BY / SIL OFL / Apache-2.0** 许可素材，必须逐项补录本台账并在应用内「关于与致谢」页列出署名。
2. 严禁运行时外链外部图床（确保离线可用且规避热链失效与版权漂移）；所有入库摄影须压缩至移动友好规格（建议转 AVIF/WebP，单张目标 **≤ 80–120 KiB**）。
