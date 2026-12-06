# 星期八官方网站（WEEKDAY 08 Website）

官网采用独立静态构建，产物输出至 `website/dist/`。官网仅展示产品理念、真实界面截图、学习流程、三套词书词数统计、使用指南、PWA 安装说明、隐私说明与开源入口，不打包词库正文、学习应用脚本或 Service Worker。

## 构建与校验

在项目根目录运行：

```bash
npm run site:build
npm run site:check
```

### 子路径生产构建（GitHub Pages）

官网部署在 `/Weekday08/`，实际背词 PWA 独立部署在 `/Weekday08/app/`，两者路径与 Service Worker 作用域完全隔离：

```bash
WEEKDAY08_SITE_BASE=/Weekday08/ \
WEEKDAY08_SITE_ORIGIN=https://shuai-lin2006.github.io \
WEEKDAY08_APP_URL=https://shuai-lin2006.github.io/Weekday08/app/ \
npm run site:build
```

本地预览可运行：

```bash
python3 -m http.server 43194 --bind 127.0.0.1 --directory website/dist
```

## 环境变量

| 变量                     | 用途与默认值                                                                           |
| :----------------------- | :------------------------------------------------------------------------------------- |
| `WEEKDAY08_SITE_BASE`    | 官网子路径前缀（默认 `/`，GitHub Pages 部署使用 `/Weekday08/`）                        |
| `WEEKDAY08_SITE_ORIGIN`  | 正式官网 HTTPS origin，用于生成 `canonical`、`og:image`、`robots.txt` 与 `sitemap.xml` |
| `WEEKDAY08_APP_URL`      | 在线背词应用地址（默认 `https://shuai-lin2006.github.io/Weekday08/app/`）              |
| `WEEKDAY08_FEEDBACK_URL` | 可选反馈链接（默认指向 GitHub Issues）                                                 |
| `WEEKDAY08_PREVIEW`      | 设为 `1` 时允许本机 HTTP 联调地址，同时始终保持 `noindex, nofollow`                    |

所有环境变量均为公开路由配置，不包含任何密钥或访问令牌。

## 素材清单

- `assets/mark.svg`：星期八品牌图标。
- `assets/mobile-books.webp`：手机端词书首页真实截图。
- `assets/mobile-contact.webp`、`assets/mobile-second-contact.webp`、`assets/mobile-recall.webp`、`assets/mobile-next.webp`：手机端初次接触、再次接触、主动回忆与复习推进真实截图。
- `assets/mobile-answer-dark.webp`、`assets/mobile-answer-light.webp`：手机端深色与浅色主题核对界面真实截图。
- `assets/desktop-answer-dark.webp`、`assets/desktop-answer-light.webp`：桌面端深色与浅色主题学习界面真实截图。
- `assets/og-weekday08.jpg`：1200 × 630 社交分享图。

`assets/site.js` 通过 `import.meta.url` 解析相对资源路径，确保在根路径 `/` 或任意子路径 `/Weekday08/` 下交互切图均不出现 404。
