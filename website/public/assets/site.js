const { document } = globalThis;
const assetUrl = (file) => new globalThis.URL(file, import.meta.url).href;

const themeKey = 'weekday08.site.theme.v2';
const themeToggle = document.querySelector('[data-theme-toggle]');
const themeLabel = document.querySelector('[data-theme-label]');
const themeMeta = document.querySelector('meta[name="theme-color"]');

// Keep the checked copy intact in the HTML while setting deliberate display line breaks.
function splitTitle(id, first, second) {
  const title = document.getElementById(id);
  if (!title) return;
  title.replaceChildren(
    document.createTextNode(first),
    document.createElement('br'),
    document.createTextNode(second),
  );
}

splitTitle('contrast-title', '背单词，真的', '需要这么复杂吗？');
splitTitle('story-title', '我们选择', '做减法。');

function syncDesktopTheme(dark) {
  const picture = document.getElementById('desktop-picture');
  if (!picture) return;
  const source = dark ? picture.dataset.dark : picture.dataset.light;
  if (!source || picture.getAttribute('src') === source) return;
  picture.src = source;
  picture.alt = dark
    ? '桌面宽屏的星期八深色学习页面，显示单词、音标、释义与记忆反馈'
    : '桌面宽屏的星期八浅色学习页面，显示单词、音标、释义与记忆反馈';
}

function applyTheme(theme) {
  const dark = theme === 'dark';
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  if (themeLabel) themeLabel.textContent = dark ? '浅色' : '深色';
  if (themeToggle) {
    themeToggle.setAttribute('aria-pressed', String(dark));
    themeToggle.setAttribute('aria-label', dark ? '切换到浅色主题' : '切换到深色主题');
  }
  if (themeMeta) themeMeta.content = '#142536';
  syncDesktopTheme(dark);
}

let theme = 'dark';
try {
  theme = globalThis.localStorage.getItem(themeKey) === 'light' ? 'light' : 'dark';
} catch {
  // 浏览器限制本地存储时仍可使用默认主题。
}
applyTheme(theme);

themeToggle?.addEventListener('click', () => {
  theme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  applyTheme(theme);
  try {
    globalThis.localStorage.setItem(themeKey, theme);
  } catch {
    // 主题只在本次打开中生效，不阻断浏览。
  }
});

const menu = document.querySelector('.mobile-nav');
menu?.addEventListener('click', (event) => {
  if (event.target.closest('a')) menu.open = false;
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && menu?.open) {
    menu.open = false;
    menu.querySelector('summary').focus();
  }
});

// One-shot reveal: content is visible if motion is reduced or scripting fails.
const revealElements = [...document.querySelectorAll('[data-reveal]')];
if (
  revealElements.length > 0 &&
  !globalThis.matchMedia('(prefers-reduced-motion: reduce)').matches &&
  'IntersectionObserver' in globalThis
) {
  document.documentElement.classList.add('reveal-ready');
  const observer = new globalThis.IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('is-revealed');
        observer.unobserve(entry.target);
      }
    },
    { rootMargin: '0px 0px -8% 0px', threshold: 0.08 },
  );
  for (const element of revealElements) observer.observe(element);
}

function setSelected(buttons, active) {
  buttons.forEach((button) => button.setAttribute('aria-pressed', String(button === active)));
}

function setThemeCaption(mode) {
  const caption = document.getElementById('theme-caption');
  if (!caption) return;
  const label = mode === 'light' ? '浅色' : '深色';
  caption.replaceChildren();
  const tag = document.createElement('span');
  tag.className = 'mono';
  tag.textContent = 'MOBILE';
  caption.append(tag, document.createTextNode('手机端 · ' + label));
}

const themeButtons = [...document.querySelectorAll('[data-mode]')];
themeButtons.forEach((button) => {
  button.addEventListener('click', () => {
    const mode = button.dataset.mode;
    const screenshot = document.getElementById('theme-picture');
    if (!screenshot || !mode) return;
    const label = mode === 'light' ? '浅色' : '深色';
    screenshot.src = assetUrl('mobile-answer-' + mode + '.webp');
    screenshot.alt = '手机端' + label + '学习界面';
    setThemeCaption(mode);
    setSelected(themeButtons, button);
  });
});

const steps = {
  books: { image: 'mobile-books', label: '选择词书', index: '01' },
  contact: { image: 'mobile-contact', label: '认识单词', index: '02' },
  recall: { image: 'mobile-recall', label: '主动回忆', index: '03' },
  answer: { image: 'mobile-answer-light', label: '记忆反馈', index: '04' },
  next: { image: 'mobile-next', label: '动态安排复习', index: '05' },
};
const stepButtons = [...document.querySelectorAll('[data-step]')];
let flowToken = 0;

function setFlowCaption(step) {
  const caption = document.getElementById('flow-caption');
  if (!caption) return;
  caption.replaceChildren();
  const tag = document.createElement('span');
  tag.className = 'mono';
  tag.textContent = step.index + ' / ' + step.label;
  caption.append(tag);
}

function showStep(key) {
  const step = steps[key];
  const picture = document.getElementById('flow-picture');
  if (!step || !picture) return;
  const token = ++flowToken;
  picture.classList.add('is-switching');
  const preload = new globalThis.Image();
  preload.onload = () => {
    if (token !== flowToken) return;
    picture.src = assetUrl(step.image + '.webp');
    picture.alt = 'V1.2 ' + step.label + '的真实界面';
    picture.classList.remove('is-switching');
    setFlowCaption(step);
  };
  preload.onerror = () => {
    if (token !== flowToken) return;
    picture.classList.remove('is-switching');
  };
  preload.src = assetUrl(step.image + '.webp');
}

stepButtons.forEach((button) => {
  button.addEventListener('click', () => {
    const key = button.dataset.step;
    if (!key || !steps[key]) return;
    setSelected(stepButtons, button);
    showStep(key);
  });
});

// Preload the small real screenshots so switching feels immediate without a blank frame.
// Skip this on the simple privacy/release pages, which do not use these controls.
if (document.getElementById('theme-picture') || stepButtons.length > 0) {
  globalThis.addEventListener('load', () => {
    globalThis.setTimeout(() => {
      for (const mode of ['dark', 'light']) {
        const mobile = new globalThis.Image();
        mobile.src = assetUrl('mobile-answer-' + mode + '.webp');
        const desktop = new globalThis.Image();
        desktop.src = assetUrl('desktop-answer-' + mode + '.webp');
      }
      for (const step of Object.values(steps)) {
        const image = new globalThis.Image();
        image.src = assetUrl(step.image + '.webp');
      }
    }, 500);
  });
}

// Install guide: device tabs, Android/iOS browser selectors, and copy-URL button.
function bindTabGroup(buttonAttr, panelAttr) {
  const buttons = [...document.querySelectorAll(`[${buttonAttr}]`)];
  const panels = [...document.querySelectorAll(`[${panelAttr}]`)];
  if (buttons.length === 0 || panels.length === 0) return;

  const activate = (key) => {
    buttons.forEach((button) => {
      const selected = button.getAttribute(buttonAttr) === key;
      button.setAttribute('aria-selected', String(selected));
    });
    panels.forEach((panel) => {
      panel.hidden = panel.getAttribute(panelAttr) !== key;
    });
  };

  buttons.forEach((button) => {
    button.addEventListener('click', () => {
      const key = button.getAttribute(buttonAttr);
      if (key) activate(key);
    });
  });
}

bindTabGroup('data-device-tab', 'data-device-panel');
bindTabGroup('data-browser-btn', 'data-browser-panel');
bindTabGroup('data-ios-btn', 'data-ios-panel');

const copyButton = document.querySelector('[data-copy-app-url]');
const copyStatus = document.getElementById('install-copy-status');
copyButton?.addEventListener('click', async () => {
  const url = copyButton.getAttribute('data-url') || '';
  if (!url) return;
  let copied = false;
  if (globalThis.navigator?.clipboard?.writeText) {
    try {
      await globalThis.navigator.clipboard.writeText(url);
      copied = true;
    } catch {
      copied = false;
    }
  }
  if (!copied) {
    try {
      const input = document.createElement('textarea');
      input.value = url;
      input.setAttribute('readonly', '');
      input.style.position = 'fixed';
      input.style.opacity = '0';
      document.body.append(input);
      input.select();
      copied = document.execCommand('copy');
      input.remove();
    } catch {
      copied = false;
    }
  }
  if (copyStatus) {
    copyStatus.textContent = copied
      ? '已复制学习应用链接，可直接粘贴到手机浏览器打开。'
      : '请手动长按复制上方网址：' + url;
  }
});
