# WEEKDAY 08 原创视觉素材

## 素材与应用

生成使用 Codex 内置 ImageGen。用户截图仅用于观察石墨暗部、红橙透光、玻璃高光与杂志构图。运行时采用本轮生成的图像，标题、词汇、释义和交互由前端渲染。所有素材路径均相对于 `src/assets/weekday08/`。

| 素材     | 本地文件                          | 构图与使用                                                                             |
| -------- | --------------------------------- | -------------------------------------------------------------------------------------- |
| 首页手机 | `hero-portrait-{480,800}.webp`    | 4:5 独立生成，低视点近景，透光玻璃着重在右侧和中下部                                   |
| 首页桌面 | `hero-landscape-{960,1600}.webp`  | 16:9 独立生成，宽景，玻璃向右展开，左侧留给品牌字标                                    |
| 学习     | `study-studio-1200.webp`          | 石墨色棚景，低对比背景，橙光远离单词；主动回忆使用统一背景，既有语义图只随揭示状态出现 |
| 刷词棱镜 | `flow-prism-800.webp`             | 冷银几何玻璃，应用于双栏册与动势篇，也用于功能入口                                     |
| 刷词岩层 | `flow-strata-800.webp`            | 玄武岩与金属切面，应用于辨析板。其它构图继续使用其独立排版及已有语义艺术               |
| 成篇科技 | `story-technology-{480,960}.webp` | 图书馆设备廊和橙光，科技文章及成篇功能入口                                             |
| 成篇自然 | `story-nature-{480,960}.webp`     | 岩岸潮池低角落光，与科技封面使用一致暗部处理                                           |
| 成篇成长 | `story-growth-{480,960}.webp`     | 社区工作室，近距离环境人物摄影风格                                                     |
| 成篇社会 | `story-society-{480,960}.webp`    | 雨后的公交候车区，采用纪实摄影风格                                                     |

后续封面用 3:2 母图，拍摄感图像的主体保留在中央安全区。手机正文封面保持 3:2，桌面杂志跨栏使用较宽视窗。选题封面在内置文章中声明，自选及导入文章继续使用排版式标题。480 和 960 像素场景由 `srcset` 按实际宽度选择。除首页高优先级主画面外，目录和正文封面采用懒加载。

15 个 WebP 变体共 501,914 字节。预览视口下首页分别请求一个适配变体，其他图片按页面出现。双构建将 WebP 加入 Service Worker 预缓存。文件尺寸、原始生成文件标识和 SHA-256 见 [素材清单](WEEKDAY_08_ASSET_MANIFEST.json)。

## 前端玻璃

首屏主操作、移动导航与暗场学习控制使用真实背景模糊和饱和度、颜色透传、斜向高光及内侧描边。导航滑动后加深遮罩并略收边缘，按压和悬停改变边缘与实体反馈。玻璃渐变由 CSS 生成，在减少透明度、应用静态设置或缺少滤镜支持时使用实体底色。正文保持独立纸面，学习文字直接叠在低对比场景上。

功能层与内容层的处理参考 [Apple Materials](https://developer.apple.com/design/human-interface-guidelines/materials)，网页滤镜及回退参考 [MDN backdrop-filter](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/backdrop-filter)。

## 工程验收

- `npm run typecheck`、`npm run build` 和 `npm run build:editions` 均通过。正式工程 `npm test` 为 14 个文件、91 项全通过。本轮文件通过 Prettier 检查。
- `npm run build:editions` 通过。体验版预缓存 28 项，完整版 33 项，且完整版考试词库仍拆为五包。
- 新增三个回归用例，覆盖回忆无泄题及专注模式、四个封面家族和无封面阅读。
- `npm run lint` 仍报告 54 项既有错误。Vite 继续报告部分业务及词库分包大于 500 kB。
- 生产预览保存 22 张截图并记录 34 个检查项，未见未捕获的 JavaScript 异常；两种尺寸均断网验证首页和成篇封面可解码。
- Chrome 生产预览覆盖 390×844 与 1440×900，另检查 320 与 430 像素宽的首页和 390 像素宽 DPR 2 的图源。移动实体设备、Safari 与耗电尚未实测。

## 生成提示词

下面是九张母图的最终生成指令。尺寸版本使用保持比例的 WebP 编码，手机和桌面的母图分别生成。

### hero-portrait

Create an original cinematic premium key visual in a 4:5 portrait composition for a full-height phone page. An unmistakable monumental structure: two broad and very thick, folded clear smoke-glass plates touch at an offset and curl open like asymmetric wings, with a restrained vermilion-orange caustic glowing inside the crease, edge with a thin cool silver rim, black mineral studio floor, subtle atmospheric depth, asymmetry, not a ring, not architecture or a portal. Art-direct a close low-angle portrait, subject centered right at roughly 64% horizontal and 59% vertical, emerging toward the upper-right, framed with the complete bright core contained between 33% and 79% height. The upper left 37% and the lowest 18% must remain very quiet and dark for live typesetting. Do not fabricate a screen rendering. WEEKDAY 08 visual family only, no branding in the raster. High-end independent art publication: graphite-black shadows, restrained vermilion and burnt orange, occasional cool silver reflections, fine film grain; realistic materials, sophisticated optical depth. Absolutely no letters, signage, captions, symbols that resemble lettering, logo, watermark, UI, mockup, neon cyberpunk, stock-photo lighting, or plastic.

### hero-landscape

Create an original cinematic premium key visual in a 16:9 panoramic composition for a desktop website. An unmistakable monumental structure: two broad and very thick, folded clear smoke-glass plates touch at an offset and curl open like asymmetric wings, with a restrained vermilion-orange caustic glowing inside the crease, edge with a thin cool silver rim, black mineral studio floor, subtle atmospheric depth, asymmetry, not a ring, not architecture or a portal. Art-direct a separate much wider view of the same sculpture concept from three quarters, with translucent stacked planes on the right 55%, and faint caustics reflected across a depthful floor. Composition must stand on its own: almost-black negative space on the LEFT 43% for separate typography, sculpture in the right third, no central bright focal point. The visual should read as contemporary digital installation art. WEEKDAY 08 visual family only, no branding in the raster. High-end independent art publication: graphite-black shadows, restrained vermilion and burnt orange, occasional cool silver reflections, fine film grain; realistic materials, sophisticated optical depth. Absolutely no letters, signage, captions, symbols that resemble lettering, logo, watermark, UI, mockup, neon cyberpunk, stock-photo lighting, or plastic.

### study

Quiet immersive photographic environment, wide horizontal 3:2. Almost-black open studio with subtle overlapping smoked-glass panels. Soft warm orange light grazes the bottom right peripheral edge only, with faint cold silver lines at the extreme right. Keep the center and the whole left 65% physically dark graphite, clean, low contrast, with no prominent object so a white English word can be placed there. Edge highlights muted, no busy texture, no flares. WEEKDAY 08 visual family only, no branding in the raster. High-end independent art publication: graphite-black shadows, restrained vermilion and burnt orange, occasional cool silver reflections, fine film grain; realistic materials, sophisticated optical depth. Absolutely no letters, signage, captions, symbols that resemble lettering, logo, watermark, UI, mockup, neon cyberpunk, stock-photo lighting, or plastic.

### flow-prism

A monochrome macro editorial art photograph, landscape 3:2. Running through the right portion of the image, a pair of sharp-edged, frosted architectural glass prisms intersect and refract a single spare silver highlight. One genuinely tiny vermilion reflection. Strong geometry, huge dark negative space to left, striking diagonals, finely rendered texture, cool versus warm. WEEKDAY 08 visual family only, no branding in the raster. High-end independent art publication: graphite-black shadows, restrained vermilion and burnt orange, occasional cool silver reflections, fine film grain; realistic materials, sophisticated optical depth. Absolutely no letters, signage, captions, symbols that resemble lettering, logo, watermark, UI, mockup, neon cyberpunk, stock-photo lighting, or plastic.

### flow-strata

Landscape 3:2 next artwork in the same editorial geometry series, distinctly different composition: overhead study of sliced planes of rough black volcanic stone and matte stainless steel, two isolated slivers of vermilion light leaking along an off-axis seam. Matte photographic texture rather than glass. Brightest detail on the right, upper-left quiet, strong asymmetry, gallery print. WEEKDAY 08 visual family only, no branding in the raster. High-end independent art publication: graphite-black shadows, restrained vermilion and burnt orange, occasional cool silver reflections, fine film grain; realistic materials, sophisticated optical depth. Absolutely no letters, signage, captions, symbols that resemble lettering, logo, watermark, UI, mockup, neon cyberpunk, stock-photo lighting, or plastic.

### story-technology

Landscape 3:2 candid editorial architecture photograph, concrete and dark anodized aluminum service corridor beneath a contemporary research library, asymmetrically framed as a rectilinear rhythm with one richly rust-red lit equipment bay on right, room feels occupied but nobody present, no signage. Detailed real camera texture, shadows cool, restrained warm highlight. WEEKDAY 08 visual family only, no branding in the raster. High-end independent art publication: graphite-black shadows, restrained vermilion and burnt orange, occasional cool silver reflections, fine film grain; realistic materials, sophisticated optical depth. Absolutely no letters, signage, captions, symbols that resemble lettering, logo, watermark, UI, mockup, neon cyberpunk, stock-photo lighting, or plastic.

### story-nature

Landscape 3:2 realistic editorial nature photograph: a rain-dark flat rock ledge across a dark tidal pool beneath a windswept coastal cliff; long narrow late-evening warm copper light catches a seam in the foam, wet foliage or lichen at bottom edge. Authentic quiet atmosphere, extensive shadow, not a landscape wallpaper. WEEKDAY 08 visual family only, no branding in the raster. High-end independent art publication: graphite-black shadows, restrained vermilion and burnt orange, occasional cool silver reflections, fine film grain; realistic materials, sophisticated optical depth. Absolutely no letters, signage, captions, symbols that resemble lettering, logo, watermark, UI, mockup, neon cyberpunk, stock-photo lighting, or plastic.

### story-growth

Landscape 3:2 editorial photo essay frame. Unposed anonymous young adult seen from behind at a bench, sunlight grazing an open notebook and work-worn fingers in an otherwise dark community studio. Intimate and quietly determined, mid shot through translucent partition, face not distinctly visible, copper highlights, neutral graphite shadows, authentic film texture. WEEKDAY 08 visual family only, no branding in the raster. High-end independent art publication: graphite-black shadows, restrained vermilion and burnt orange, occasional cool silver reflections, fine film grain; realistic materials, sophisticated optical depth. Absolutely no letters, signage, captions, symbols that resemble lettering, logo, watermark, UI, mockup, neon cyberpunk, stock-photo lighting, or plastic.

### story-society

Landscape 3:2 candid documentary photography for an editorial magazine: an unbranded glass street shelter and a few small anonymous silhouettes at blue hour just after a rainstorm, restrained orangish reflections on the street from one window, building lines and urban depth, no recognizable location or legible signage. Strong asymmetry, cool graphite shadows. WEEKDAY 08 visual family only, no branding in the raster. High-end independent art publication: graphite-black shadows, restrained vermilion and burnt orange, occasional cool silver reflections, fine film grain; realistic materials, sophisticated optical depth. Absolutely no letters, signage, captions, symbols that resemble lettering, logo, watermark, UI, mockup, neon cyberpunk, stock-photo lighting, or plastic.
