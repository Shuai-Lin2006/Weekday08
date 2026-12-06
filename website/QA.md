# 星期八官网与双站联调验收记录

本文记录开源 V1.0 官方网站（`/Weekday08/`）与实际背词应用 PWA（`/Weekday08/app/`）的自动化校验与真实浏览器验收要点。完整发布级验收报告详见 [`docs/RELEASE_QA.md`](../docs/RELEASE_QA.md)。

## 自动化站点门禁（`npm run site:check`）

- 首页必需区块、导航锚点、14 项 FAQ、`/privacy/`、`/release/` 与 `404.html` 全部生成且可解析。
- 全部真实产品截图（WebP 与社交分享图 `og-weekday08.jpg`）满足体积预算且无丢失。
- 扫描所有输出 HTML 与脚本，确认：
  - 官网入口直达在线背词应用与 GitHub 仓库；
  - 零遗留付费、会员、历史推广渠道或旧版门槛文案；
  - `assets/site.js` 严格使用相对 `import.meta.url` 解析图片路径，禁止硬编码 `/assets/`。
- 未配置 `WEEKDAY08_SITE_ORIGIN` 时自动输出 `noindex, nofollow` 防止测试构建被收录。

## 双站隔离与生产路径检查

- 官网构建使用 `WEEKDAY08_SITE_BASE=/Weekday08/`，不注册 Service Worker。
- 学习应用构建使用 `VITE_BASE=/Weekday08/app/`，Service Worker 与 `manifest.webmanifest` 严格限定在 `/Weekday08/app/` 作用域内。
- 桌面端（`1440×900`）、平板（`768×1024`）与移动端（`390×844` / `360×800`）视觉与交互验收结果均统一记录于 [`docs/RELEASE_QA.md`](../docs/RELEASE_QA.md)。
