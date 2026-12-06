const GITHUB_REPO = 'https://github.com/Shuai-Lin2006/Weekday08';
const GITHUB_ISSUES = `${GITHUB_REPO}/issues`;
const DEFAULT_APP_URL = 'https://shuai-lin2006.github.io/Weekday08/app/';

const escape = (value) =>
  String(value).replace(
    /[&<>"']/g,
    (character) =>
      ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;',
      })[character],
  );

export function openSourceAppUrl(appUrl) {
  return appUrl || DEFAULT_APP_URL;
}

export function purchaseInline(appUrl) {
  const target = openSourceAppUrl(appUrl);
  return `<div class="purchase-inline"><a class="button primary" href="${escape(target)}" target="_blank" rel="noopener noreferrer">开始背词<span class="external-mark" aria-hidden="true">↗</span></a><a class="button quiet" href="${GITHUB_REPO}" target="_blank" rel="noopener noreferrer">GitHub 源码<span class="external-mark" aria-hidden="true">↗</span></a></div>`;
}

export function purchaseBlock(appUrl) {
  const target = openSourceAppUrl(appUrl);
  return `<div class="actions"><a class="button primary large" href="${escape(target)}" target="_blank" rel="noopener noreferrer">开始背词<span class="external-mark" aria-hidden="true">↗</span></a><a class="button quiet large" href="${GITHUB_REPO}" target="_blank" rel="noopener noreferrer">GitHub 源码<span class="external-mark" aria-hidden="true">↗</span></a></div><p id="purchase-status" class="purchase-note">MIT 开源代码 · 数据仅保存在你的浏览器本地。</p>`;
}

export function headerCta(appUrl) {
  const target = openSourceAppUrl(appUrl);
  return `<a class="nav-cta" href="${escape(target)}" target="_blank" rel="noopener noreferrer"><span class="nav-cta-label">打开星期八</span><span class="nav-cta-state" aria-hidden="true">↗</span></a>`;
}

export function appEntryLine(appUrl) {
  const target = openSourceAppUrl(appUrl);
  return `<p class="hero-app-entry"><a href="#install">添加到手机桌面</a> · <a href="${escape(target)}" target="_blank" rel="noopener noreferrer">直接打开应用</a> · <a href="${GITHUB_ISSUES}" target="_blank" rel="noopener noreferrer">问题反馈</a></p>`;
}

export function activationEntry(appUrl) {
  const target = openSourceAppUrl(appUrl);
  return `<a href="${escape(target)}" target="_blank" rel="noopener noreferrer">打开学习应用</a>`;
}

export function releaseActions({ appUrl }) {
  const target = openSourceAppUrl(appUrl);
  return (
    `<a class="button quiet" href="${escape(target)}" target="_blank" rel="noopener noreferrer">打开星期八</a>` +
    `<a class="button quiet" href="${GITHUB_REPO}" target="_blank" rel="noopener noreferrer">GitHub 源码</a>` +
    '<a class="button quiet" href="/release/">发布说明</a>'
  );
}

export function releaseStatus(appUrl) {
  const target = openSourceAppUrl(appUrl);
  return `当前版本已就绪：<a href="${escape(target)}" target="_blank" rel="noopener noreferrer">打开星期八</a> · <a href="${GITHUB_ISSUES}" target="_blank" rel="noopener noreferrer">问题反馈</a>。`;
}
