import assert from 'node:assert/strict';
import { access, readFile, readdir, stat } from 'node:fs/promises';
import path from 'node:path';
import { test } from 'node:test';
import { URL, fileURLToPath } from 'node:url';
import process from 'node:process';
import { openSourceAppUrl } from './site-parts.mjs';

const root = new URL('./dist/', import.meta.url);
const read = (file) => readFile(new URL(file, root), 'utf8');

async function filesIn(folder) {
  const entries = await readdir(folder, { withFileTypes: true });
  return (
    await Promise.all(
      entries.map((entry) =>
        entry.isDirectory()
          ? filesIn(new URL(entry.name + '/', folder))
          : Promise.resolve([new URL(entry.name, folder)]),
      ),
    )
  ).flat();
}

test('homepage sections, navigation anchors, FAQ and document routes are present', async () => {
  const index = await read('index.html');
  for (const id of [
    'main',
    'product',
    'contrast',
    'story',
    'flow',
    'guide',
    'install',
    'books',
    'faq',
    'privacy',
    'get',
  ]) {
    assert.match(index, new RegExp('id="' + id + '"'), id);
  }
  assert.equal((index.match(/<details>\s*<summary>/g) ?? []).length, 14);
  assert.match(index, /data-theme-toggle/);
  for (const text of [
    'iPhone / iPad',
    'Android',
    'Windows / Mac',
    '背单词，真的需要这么复杂吗？',
    '我们选择做减法。',
  ]) {
    assert.ok(index.includes(text), text);
  }
  for (const file of [
    'privacy/index.html',
    'release/index.html',
    '404.html',
    'robots.txt',
    'sitemap.xml',
    '_headers',
  ]) {
    assert.ok((await read(file)).length > 16, file);
  }
  assert.doesNotMatch(index, /@@[A-Z_]+@@|trycloudflare\.com/);
  assert.doesNotMatch(index, /href="#"/);
  for (const [, file] of index.matchAll(/(?:href|src)="\/(assets\/[^"]+)"/g)) {
    await access(new URL(file, root));
  }
  const ids = new Set([...index.matchAll(/id="([^"]+)"/g)].map((match) => match[1]));
  for (const [, anchor] of index.matchAll(/href="#([^"]+)"/g)) {
    assert.ok(ids.has(anchor), `missing anchor target #${anchor}`);
  }
  for (const page of ['privacy/', 'release/']) {
    assert.ok(index.includes('/' + page), page);
  }
});

test('image budget and asset coverage', async () => {
  for (const file of [
    'mobile-books.webp',
    'mobile-contact.webp',
    'mobile-second-contact.webp',
    'mobile-recall.webp',
    'mobile-answer-dark.webp',
    'mobile-answer-light.webp',
    'mobile-next.webp',
    'desktop-answer-dark.webp',
    'desktop-answer-light.webp',
    'og-weekday08.jpg',
  ]) {
    const details = await stat(new URL(path.posix.join('assets', file), root));
    assert.ok(details.size > 1024 && details.size < 180_000, file);
  }
});

test('open-source website exposes live app and GitHub links without paid/activation gates or redundant slogans', async () => {
  const index = await read('index.html');
  assert.match(index, /id="get"/);
  assert.match(index, /开始背词/);
  assert.match(index, /打开星期八/);
  assert.match(index, /GitHub 源码/);
  assert.ok(index.includes(openSourceAppUrl(process.env.WEEKDAY08_APP_URL)));
  for (const browser of [
    'vivo 自带浏览器',
    '华为浏览器',
    'HarmonyOS 5.0 及以上',
    '小米浏览器',
    'OPPO 浏览器',
    '三星浏览器',
    'Google Chrome 安卓版',
    'Microsoft Edge 安卓版',
    'Firefox 安卓版',
    '其他安卓浏览器',
    'Safari（iPhone / iPad）',
    'Chrome iOS',
    '微信、QQ 或小红书',
    '复制学习应用链接',
  ]) {
    assert.ok(index.includes(browser), `missing install tutorial item: ${browser}`);
  }
  assert.doesNotMatch(
    index,
    /开源体验|免费体验|免费开源|开源免费|立即在线体验/,
    'redundant promotional slogan found in index.html',
  );
  for (const page of ['index.html', 'privacy/index.html', 'release/index.html', '404.html']) {
    const content = await read(page);
    assert.doesNotMatch(
      content,
      /xiaohongshu\.com|xhslink\.com|小红书笔记|官方小红书|激活码|激活状态|已激活|如何购买|官方购买入口/,
      `legacy commercial/activation copy found in ${page}`,
    );
  }
  const siteJs = await read('assets/site.js');
  assert.doesNotMatch(
    siteJs,
    /['"]\/assets\//,
    'site.js must resolve assets relative to import.meta.url',
  );
});

test('no legacy activation code is published by the website build', async () => {
  for (const file of await filesIn(root)) {
    const body = await readFile(file, 'utf8').catch(() => '');
    assert.ok(!body.includes('WEEKDAY08-KNJP-AXHJ'), file.pathname);
  }
});

test('unconfigured releases withhold indexing', async () => {
  const index = await read('index.html');
  if (!index.includes('rel="canonical"')) {
    assert.match(index, /noindex, nofollow/);
    assert.match(await read('robots.txt'), /Disallow: \//);
    assert.doesNotMatch(await read('sitemap.xml'), /<loc>/);
  } else {
    assert.match(index, /property="og:image" content="https:\/\//);
    assert.match(await read('sitemap.xml'), /<loc>https:\/\//);
  }
});

test('every internal page, anchor and asset reference resolves', async () => {
  const rootPath = fileURLToPath(root);
  const files = await filesIn(root);
  for (const file of files.filter((item) => item.pathname.endsWith('.html'))) {
    const html = await readFile(file, 'utf8');
    const directory = path.dirname(fileURLToPath(file));
    for (const match of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
      const value = match[1];
      if (value.startsWith('#') || value.startsWith('mailto:') || value.startsWith('http'))
        continue;
      const target = value.startsWith('/')
        ? path.join(rootPath, value)
        : path.resolve(directory, value);
      const clean = target.split('?')[0].split('#')[0];
      let resolved = false;
      for (const candidate of [clean, path.join(clean, 'index.html'), clean + '.html']) {
        resolved = await access(candidate).then(
          () => true,
          () => false,
        );
        if (resolved) break;
      }
      assert.ok(resolved, `${file.pathname.replace(rootPath, '')} -> ${value}`);
    }
  }
});
