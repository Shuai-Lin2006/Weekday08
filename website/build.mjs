import { cp, mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import process from 'node:process';
import console from 'node:console';
import { fileURLToPath, URL } from 'node:url';
import { pages } from './documents.mjs';
import {
  activationEntry,
  appEntryLine,
  headerCta,
  openSourceAppUrl,
  purchaseBlock,
  purchaseInline,
  releaseActions,
  releaseStatus,
} from './site-parts.mjs';

const directory = path.dirname(fileURLToPath(import.meta.url));
const output = path.join(directory, 'dist');
const preview = process.env.WEEKDAY08_PREVIEW === '1';
const escape = (value) =>
  String(value).replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
  );

function setting(name, { mail = false, origin = false } = {}) {
  const raw = process.env[name]?.trim();
  if (!raw) return '';
  const url = new URL(raw);
  const local = ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname);
  if (
    (url.protocol !== 'https:' &&
      !(preview && local && url.protocol === 'http:') &&
      !(mail && url.protocol === 'mailto:')) ||
    url.username ||
    url.password ||
    (local && !preview) ||
    (origin && (url.pathname !== '/' || url.search || url.hash))
  )
    throw new Error(`Unsafe or invalid ${name}`);
  return origin ? url.origin : url.href;
}

const rawSiteBase = process.env.WEEKDAY08_SITE_BASE?.trim() || '/';
const siteBase = `/${rawSiteBase.replace(/^\/+|\/+$/g, '')}/`.replace(/^\/\/+$/, '/');
const origin = setting('WEEKDAY08_SITE_ORIGIN', { origin: true });
const app = setting('WEEKDAY08_APP_URL');
const feedback = setting('WEEKDAY08_FEEDBACK_URL', { mail: true });
if (origin && app && new URL(app).origin === origin && new URL(app).pathname === siteBase) {
  throw new Error(
    'App path must be isolated from website root path so Service Worker scopes do not collide',
  );
}
const feedbackLink = feedback
  ? `<a href="${escape(feedback)}">反馈</a>`
  : '<a href="https://github.com/Shuai-Lin2006/Weekday08/issues" target="_blank" rel="noopener noreferrer">问题反馈</a>';
const image = 'og-weekday08.jpg';
const indexable = Boolean(origin && !preview);

function applySiteBase(html) {
  if (siteBase === '/') return html;
  return html
    .replaceAll('href="/assets/', `href="${siteBase}assets/`)
    .replaceAll('src="/assets/', `src="${siteBase}assets/`)
    .replaceAll('data-dark="/assets/', `data-dark="${siteBase}assets/`)
    .replaceAll('data-light="/assets/', `data-light="${siteBase}assets/`)
    .replaceAll('href="/privacy/"', `href="${siteBase}privacy/"`)
    .replaceAll('href="/release/"', `href="${siteBase}release/"`)
    .replaceAll('href="/release/#feedback"', `href="${siteBase}release/#feedback"`)
    .replaceAll('href="/#', `href="${siteBase}#`)
    .replaceAll('href="/"', `href="${siteBase}"`);
}

const openLexiconFile = path.join(
  directory,
  '..',
  'data',
  'editions',
  'public',
  'open-lexicon.json',
);
const openRows = JSON.parse(await readFile(openLexiconFile, 'utf8'));
if (!Array.isArray(openRows) || openRows.length === 0) {
  throw new Error('Missing open-source public lexicon');
}
const countTiers = (allowed) =>
  openRows.filter((row) => allowed.has(row[1])).length.toLocaleString('en-US');
const entries = [
  ['CET4', countTiers(new Set(['foundation', 'core']))],
  ['CET6', countTiers(new Set(['core', 'extended']))],
  ['KAOYAN', countTiers(new Set(['foundation', 'core', 'extended']))],
];

function meta(route) {
  if (!indexable) return '<meta name="robots" content="noindex, nofollow">';
  const cleanRoute = route.replace(/^\/+/, '');
  const url = escape(new URL(cleanRoute, `${origin}${siteBase}`).href);
  return `<link rel="canonical" href="${url}">
  <meta property="og:url" content="${url}">
  <meta property="og:image" content="${escape(origin)}${escape(siteBase)}assets/${image}">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="星期八 V1.2 的真实学习界面与品牌标题">
  <meta name="twitter:card" content="summary_large_image">`;
}

function article(page, notFound = false) {
  const blocks = page.sections
    .map(
      ([title, body]) =>
        `<section${title === '反馈' ? ' id="feedback"' : ''}><h2>${escape(title)}</h2><p>${escape(body)}</p>${title === '反馈' && feedback ? `<p>${feedbackLink}</p>` : ''}</section>`,
    )
    .join('\n');
  return `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escape(page.title)} · 星期八 WEEKDAY 08</title>
<meta name="description" content="${escape(page.description)}">
${notFound ? '<meta name="robots" content="noindex, nofollow">' : meta('/' + page.path)}
<link rel="icon" href="/assets/mark.svg" type="image/svg+xml"><link rel="stylesheet" href="/assets/site.css"><script type="module" src="/assets/site.js"></script>
</head>
<body>
<a href="#main" class="skip">跳到正文</a>
<header class="masthead"><div class="bound header-inner"><a class="brand" href="/"><img src="/assets/mark.svg" width="30" height="30" alt=""><span>星期八<small>WEEKDAY 08</small></span></a><button class="theme-switch" type="button" data-theme-toggle aria-label="切换到深色主题"><span class="theme-switch-mark" aria-hidden="true"></span><span data-theme-label>深色</span></button><a href="/">返回首页</a></div></header>
<main class="section bound document" id="main"><p class="eyebrow">WEEKDAY 08 · V1.2</p><h1>${escape(page.title)}</h1><p>${escape(page.description)}</p>
${blocks}<p><a href="/#guide">查看使用指南</a></p></main>
<footer class="footer"><div class="bound footer-main"><p>© 2026 星期八 WEEKDAY 08</p><nav aria-label="页脚"><a href="/privacy/">隐私说明</a><a href="/release/">发布说明</a>${feedbackLink}</nav></div></footer>
</body></html>`;
}

const publicFiles = path.join(directory, 'public');
const replacements = Object.fromEntries(
  entries.concat([
    ['HOME_META', meta('/')],
    ['HEADER_CTA', headerCta(app)],
    ['HERO_PURCHASE', purchaseInline(app)],
    ['APP_ENTRY_LINE', appEntryLine(app)],
    ['ACTIVATION_ENTRY', activationEntry(app)],
    ['PURCHASE_BLOCK', purchaseBlock(app)],
    ['RELEASE_ACTIONS', releaseActions({ appUrl: app })],
    ['RELEASE_STATUS', releaseStatus(app)],
    ['FEEDBACK_LINK', feedbackLink],
    ['APP_URL_TEXT', escape(openSourceAppUrl(app))],
  ]),
);
const template = await readFile(path.join(publicFiles, 'index.html'), 'utf8');
const index = template.replace(/@@([A-Z0-9_]+)@@/g, (_, key) => {
  if (!Object.hasOwn(replacements, key)) throw new Error(`Unknown site token ${key}`);
  return replacements[key];
});

await rm(output, { recursive: true, force: true });
await cp(publicFiles, output, { recursive: true });
await writeFile(path.join(output, 'index.html'), applySiteBase(index));
for (const page of pages) {
  const folder = path.join(output, page.path);
  await mkdir(folder, { recursive: true });
  await writeFile(path.join(folder, 'index.html'), applySiteBase(article(page)));
}
await writeFile(
  path.join(output, '404.html'),
  applySiteBase(
    article(
      {
        title: '这页走丢了',
        description: '这个地址没有可打开的页面，可以返回首页继续浏览。',
        sections: [],
      },
      true,
    ),
  ),
);
await writeFile(
  path.join(output, 'robots.txt'),
  indexable
    ? `User-agent: *\nAllow: /\nSitemap: ${new URL('sitemap.xml', `${origin}${siteBase}`).href}\n`
    : 'User-agent: *\nDisallow: /\n',
);
await writeFile(
  path.join(output, 'sitemap.xml'),
  '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
    (indexable
      ? ['', ...pages.map((page) => page.path)]
          .map(
            (route) =>
              `\n  <url><loc>${escape(new URL(route, `${origin}${siteBase}`).href)}</loc></url>`,
          )
          .join('')
      : '') +
    '\n</urlset>\n',
);

async function filesIn(folder) {
  const children = await readdir(folder, { withFileTypes: true });
  return (
    await Promise.all(
      children.map((entry) =>
        entry.isDirectory()
          ? filesIn(path.join(folder, entry.name))
          : Promise.resolve([path.join(folder, entry.name)]),
      ),
    )
  ).flat();
}

for (const file of await filesIn(output)) {
  const body = await readFile(file, 'utf8').catch(() => '');
  if (body.includes('WEEKDAY08-KNJP-AXHJ')) {
    throw new Error(`Legacy activation code leaked into public website output: ${file}`);
  }
}

console.log(`WEEKDAY 08 site built at ${output}`);
