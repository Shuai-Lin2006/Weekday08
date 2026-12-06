# R2-B 视觉素材来源与商业授权台账（ASSET_LICENSES_R2B）

> **版权合规原则**：所有正式用于 `prototypes/r2b-visual/` 的图片素材均已**本地保存**、**不依赖任何外部图床链接运行**，且全部通过 Wikimedia Commons MediaWiki API (`prop=imageinfo&iiprop=extmetadata|url|size`) 逐一核验为 **CC0 1.0 Universal（公有领域奉献）**。严禁将无商业授权的现成海报、杂志截图或受版权保护的作品搬入软件。

---

## 一、可商用本地化摄影资产清单（`prototypes/r2b-visual/assets/`）

| 本地文件路径                                                                             | 应用词条 / 页面           | 原始来源页面（Wikimedia Commons）                                                                                                         | 原作者                                        | 许可证      | 署名要求与商业许可                                         | 本地尺寸与体积                          |
| ---------------------------------------------------------------------------------------- | ------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------- | ----------- | ---------------------------------------------------------- | --------------------------------------- |
| [`home-mist.jpg`](../prototypes/r2b-visual/assets/home-mist.jpg)                         | `DAY 08` 杂志封面首页     | [`File:Mist over the mountain face (Unsplash).jpg`](<https://commons.wikimedia.org/wiki/File:Mist_over_the_mountain_face_(Unsplash).jpg>) | Paul Gilmore - Pastourmatzis (`paulgilmore_`) | **CC0 1.0** | 允许商用与二次裁剪修改；无强制署名要求（保留作者记录备查） | `960 × 540` · **128 KiB** (`130,807 B`) |
| [`sunlight-trees.jpg`](../prototypes/r2b-visual/assets/sunlight-trees.jpg)               | `sunlight`（摄影叙事）    | [`File:Sunlight through the trees (Unsplash).jpg`](<https://commons.wikimedia.org/wiki/File:Sunlight_through_the_trees_(Unsplash).jpg>)   | Dawid Sobolewski (`buzzyrobot`)               | **CC0 1.0** | 允许商用与二次裁剪修改；无强制署名要求                     | `641 × 960` · **162 KiB** (`166,152 B`) |
| [`rain-window.jpg`](../prototypes/r2b-visual/assets/rain-window.jpg)                     | `rain`（摄影叙事）        | [`File:Rain on window (Unsplash).jpg`](<https://commons.wikimedia.org/wiki/File:Rain_on_window_(Unsplash).jpg>)                           | Francesco Gallarotti (`gallarotti`)           | **CC0 1.0** | 允许商用与二次裁剪修改；无强制署名要求                     | `860 × 572` · **193 KiB** (`197,465 B`) |
| [`obstacle-facade.jpg`](../prototypes/r2b-visual/assets/obstacle-facade.jpg)             | `obstacle`（空间艺术）    | [`File:Black and white facade (Unsplash).jpg`](<https://commons.wikimedia.org/wiki/File:Black_and_white_facade_(Unsplash).jpg>)           | Osman Rana (`osmanrana`)                      | **CC0 1.0** | 允许商用与二次裁剪修改；无强制署名要求                     | `768 × 960` · **236 KiB** (`241,709 B`) |
| [`bloom-ready.jpg`](../prototypes/r2b-visual/assets/bloom-ready.jpg)                     | `bloom`（空间艺术）       | [`File:Ready to bloom (Unsplash).jpg`](<https://commons.wikimedia.org/wiki/File:Ready_to_bloom_(Unsplash).jpg>)                           | Anette Grolle (`lebenslustiger`)              | **CC0 1.0** | 允许商用与二次裁剪修改；无强制署名要求                     | `640 × 960` · **102 KiB** (`104,225 B`) |
| [`progress-white-stairs.jpg`](../prototypes/r2b-visual/assets/progress-white-stairs.jpg) | `progress`（空间艺术）    | [`File:White staircase (Unsplash).jpg`](<https://commons.wikimedia.org/wiki/File:White_staircase_(Unsplash).jpg>)                         | Todd Quackenbush (`toddquackenbush`)          | **CC0 1.0** | 允许商用与二次裁剪修改；无强制署名要求                     | `960 × 630` · **47 KiB** (`48,360 B`)   |
| [`solitude-fog.jpg`](../prototypes/r2b-visual/assets/solitude-fog.jpg)                   | `tension`（字体艺术底图） | [`File:San Francisco Fog (Unsplash).jpg`](<https://commons.wikimedia.org/wiki/File:San_Francisco_Fog_(Unsplash).jpg>)                     | Axel Antas-Bergkvist (`abl`)                  | **CC0 1.0** | 允许商用与二次裁剪修改；无强制署名要求                     | `638 × 960` · **81 KiB** (`83,316 B`)   |

- **7 张 CC0 摄影总计**：**949 KiB**（`972,034 B`），单张均值 **~135 KiB**（正式生产包转为 AVIF/WebP 后预计可进一步降至 ~450–550 KiB）。
- **零外部图片纯代码原创视觉**：
  - `pledge.`：原创内联 SVG `feTurbulence` + `feDisplacementMap` 湿墨渗染笔触 + 暗房丝绒底。
  - `nevertheless`：原创暖白美术馆纸面（`#F3F2EE`）+ 1px 建筑细线网格。
  - 光学雨滴与阳光浮尘：全部由本项目原生 HTML5 2D Canvas 实时程序化绘制。
- **字体栈**：100% 本地系统高质量展示无衬线与衬线字体栈（`-apple-system`、`SF Pro Display`、`Iowan Old Style`、`Georgia`、`PingFang SC`），零商用字体授权风险，零外链字体加载延迟。

---

## 二、仅作灵感研究参考、严禁入库商用的外部资料（研究隔离区）

以下资料仅用于本轮构图、留白、网格与交互节奏研究，**未复制任何完整作品，未截取或打包任何图片进入代码**：

- CSS Design Awards (`cssdesignawards.com`)、A24 Films (`a24films.com`)、Kinfolk (`kinfolk.com`)、Studio Feixen (`studiofeixen.ch`)、Pentagram (`pentagram.com`)、Codrops (`tympanus.net`)、Apple HIG (`developer.apple.com`)、It's Nice That (`itsnicethat.com`)、Awwwards (`awwwards.com`)。
- 工作区 `design-references/` 下的 20 张用户参考截图（仅作审美分析，严禁直接裁剪或打包进构建产物）。
