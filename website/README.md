# 星期八官方网站

官网为独立静态构建，生产目录为 `website/dist/`。官网只使用原 V1.2 词书数据统计和真实产品截图，构建不会复制词库内容、应用脚本、Service Worker、用户记录或备份文件。回忆算法、应用路由、数据库和 PWA 在现有应用中独立运行。

## 构建与预览

在项目根目录运行：

```sh
node website/build.mjs
node --test website/site-check.mjs
python3 -m http.server 43194 --bind 127.0.0.1 --directory website/dist
```

默认构建无正式域名、无应用入口、无购买链接，并标记为禁止收录。需要联调学习应用时，先以另一个端口提供完整版静态构建，再运行：

```sh
WEEKDAY08_PREVIEW=1 WEEKDAY08_APP_URL=http://127.0.0.1:43193/ node website/build.mjs
```

预览选项只允许本机 HTTP 地址，用于验收。浏览器打开 `http://127.0.0.1:43194/`。官网与应用必须使用不同的 origin；应用的激活状态只保存在应用自身 origin 的本地存储中。

## 商业配置

统一激活码和购买链接集中定义在 [`config/weekday08.json`](../config/weekday08.json)：

```json
{
  "activationCode": "WEEKDAY08-XXXX-XXXX",
  "xhsPurchaseNoteUrl": ""
}
```

- `activationCode`：所有购买者共用的通用激活码。它会被打包进完整版前端，属于可被提取的低成本授权方式，不是服务器秘密。官网构建不会把激活码写入公开页面，`site:check` 会扫描产出目录确认没有泄漏。
- `xhsPurchaseNoteUrl`：官方小红书笔记地址。默认空字符串，此时「获取完整应用」为不可点击按钮，并显示「官方购买入口即将开放」。填入正式笔记地址后重新构建，官网会输出可点击的外链，新标签页打开，`target="_blank" rel="noopener noreferrer"`。

购买链接只从这一处读取，不在多个组件中重复写死。构建会拒绝 `#`、HTTP、本机地址、非小红书域名、网站首页等无效或测试地址。

修改链接后：

```sh
node website/build.mjs
node --test website/site-check.mjs
```

然后重新上传 `website/dist/`。静态站点没有运行时配置接口，链接在构建时写入 HTML。

## 环境变量

| 变量                     | 用途与默认                                                                      |
| ------------------------ | ------------------------------------------------------------------------------- |
| `WEEKDAY08_SITE_ORIGIN`  | 正式官网 HTTPS origin。配置后生成 canonical、绝对社交分享图地址和可索引 sitemap |
| `WEEKDAY08_APP_URL`      | 学习应用的稳定 HTTPS 地址。留空时官网不显示应用入口，只保留获取状态与指南       |
| `WEEKDAY08_FEEDBACK_URL` | 实际反馈入口 HTTPS URL 或 mailto。留空时显示反馈渠道状态                        |
| `WEEKDAY08_PREVIEW`      | 设为 1 时可配置本机 HTTP 地址，始终保持禁止收录                                 |

这些都是公开地址，禁止放入密码或访问令牌。购买链接不通过环境变量配置，只使用 `config/weekday08.json`。

## 应用与官网的关系

官网和应用是两个独立静态构建：

- 官网：`website/dist/`，静态页面、截图、说明、购买入口。
- 应用：`dist/editions/full/`（本地默认）或另行部署的稳定 HTTPS origin。应用负责激活守卫、学习引擎、IndexedDB 与 Service Worker。

应用在根路径注册 `/sw.js` 并使用哈希路由，导航回退指向应用根 `index.html`。不要把应用挂到官网同一 origin 的 `/app/` 下，否则可能与官网资源冲突，并且会隔离现有 IndexedDB。官网通过 `WEEKDAY08_APP_URL` 跳转到应用；应用激活后写入自己的 `localStorage`，与官网无关。

## 生产部署

建议使用独立的静态托管项目承载官网，学习应用保留自己的稳定 origin。

1. 确认目标静态托管项目和最终官网域名。配置 `WEEKDAY08_SITE_ORIGIN` 与已获准公开的应用 `WEEKDAY08_APP_URL`，重新构建并执行 `node --test website/site-check.mjs`。
2. 购买入口开放前填写 `config/weekday08.json` 的 `xhsPurchaseNoteUrl`，重新构建，确认按钮从禁用变为外链。
3. 保留上一份成功构建和对应部署版本，然后上传 `website/dist/`。上传范围仅为该目录。
4. 绑定自定义域名后检查 HTTPS、首页、`/privacy/`、`/release/`、未知路径、社交图、robots.txt 与 sitemap.xml。
5. 官网页面和路由均有对应 HTML 文件，不依赖 SPA 通配回退。根 `404.html` 应返回 HTTP 404。应用仍使用自己的生产路由及 Service Worker 回退。
6. 静态主机按默认策略缓存 HTML 和 CDN 内容。官网 `_headers` 对资产添加短缓存，并设置安全标头。上线后用真实 HTTPS 地址核查响应头及实际移动端表现。
7. 回滚时恢复上一份已验证部署，或重新部署此前打包的静态目录。尚未配置的托管项不应宣称上线。

[Cloudflare Pages 自定义域名](https://developers.cloudflare.com/pages/configuration/custom-domains/) · [静态路由、404 和缓存](https://developers.cloudflare.com/pages/configuration/serving-pages/) · [响应标头](https://developers.cloudflare.com/pages/configuration/headers/)

## 发布范围

官网描述与 V1.0 开源版实际行为一致，包括真实产品截图、学习流程、词书数量、使用指南、安装说明、FAQ、隐私说明与在线体验/GitHub 开源入口。默认构建没有购买外链、分析追踪或激活门槛。

三套词书的原始文件公开再分发授权状态仍待项目所有者确认，详见仓库根目录 `THIRD_PARTY_NOTICES.md`。

## 素材清单

- `mobile-books.webp` 为当前极简版手机词书首页。
- `mobile-contact.webp`、`mobile-second-contact.webp`、`mobile-recall.webp`、`mobile-next.webp` 为实际接触、再次接触、主动回忆和确认后继续。
- `mobile-answer-dark.webp`、`mobile-answer-light.webp` 为同一核对步骤切换前后的真实截图。
- `desktop-answer-dark.webp`、`desktop-answer-light.webp` 为真实桌面学习界面（深色 / 浅色）。
- `og-weekday08.jpg` 为 1200 × 630 自有品牌排版，使用 V1.2 实拍图作为画面素材。
- `mark.svg` 为官网品牌标记。

全部应用截图采自隔离 Chrome 资料，以 V1.2 正式生产构建操作获得。使用 WebP 提供展示图，分享图使用 JPEG。官网字体采用设备系统字体，未新增外部字体请求。
