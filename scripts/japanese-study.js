(() => {
  'use strict';

  const root = document.documentElement;
  const settings = document.getElementById('settings');
  const languages = ['zh-CN', 'zh-TW', 'en', 'ja'];
  const modes = ['auto', 'light', 'dark'];
  const accents = ['graphite', 'blue', 'violet', 'green', 'orange'];
  const system = matchMedia('(prefers-color-scheme: dark)');
  const page = document.body.dataset.studyPage;
  const catalogPage = window.JYCatalog.find(item => item.id === document.body.dataset.catalogPage);
  const isHub = page === 'hub' || Boolean(catalogPage);
  const titleKey = catalogPage ? 'catalog.title' : { hub: 'hub.title', score: 'score.title', tracker: 'hub.tracker' }[page];
  const introKey = catalogPage ? 'catalog.intro' : { hub: 'hub.intro', score: 'score.intro', tracker: 'tracker.intro' }[page];

  if (catalogPage) {
    window.JYStudyCopy[titleKey] = languages.map(language => catalogPage.content[language][0]);
    window.JYStudyCopy[introKey] = languages.map(language => catalogPage.content[language][1]);
  }

  function read(key) {
    try { return localStorage.getItem(key); } catch { return null; }
  }
  function write(key, value) {
    try { localStorage.setItem(key, value); } catch {}
  }

  let language = read('jy-language');
  if (!languages.includes(language)) language = 'zh-CN';
  let mode = read('jy-theme');
  if (!modes.includes(mode)) mode = root.dataset.style === 'tech' ? (root.dataset.theme || 'light') : 'auto';
  let accent = read('jy-accent');
  if (!accents.includes(accent)) accent = 'graphite';

  function text(key, values = {}) {
    const copy = key === 'page.title' ? titleKey : key === 'page.intro' ? introKey : key;
    let translated = window.JYStudyCopy[copy]?.[languages.indexOf(language)] || copy;
    for (const [name, value] of Object.entries(values)) {
      translated = translated.replaceAll('{' + name + '}', () => String(value));
    }
    return translated;
  }
  function updateLabels(scope = document) {
    scope.querySelectorAll('[data-i18n]').forEach(el => { el.textContent = text(el.dataset.i18n); });
    scope.querySelectorAll('[data-i18n-label]').forEach(el => { el.setAttribute('aria-label', text(el.dataset.i18nLabel)); });
    scope.querySelectorAll('[data-i18n-placeholder]').forEach(el => { el.placeholder = text(el.dataset.i18nPlaceholder); });
  }
  function select(attribute, value, slider) {
    const controls = [...settings.querySelectorAll('[data-' + attribute + ']')];
    controls.forEach((button, index) => {
      const active = button.getAttribute('data-' + attribute) === value;
      button.classList.toggle('active', active);
      button.setAttribute('aria-pressed', String(active));
      if (active && slider) settings.querySelector(slider).style.setProperty('--active-index', index);
    });
  }
  function applyTheme() {
    root.dataset.theme = mode === 'auto' ? (system.matches ? 'dark' : 'light') : mode;
    document.querySelector('meta[name="theme-color"]').content = getComputedStyle(root).getPropertyValue('--bg').trim();
    select('mode', mode, '.mode-switch');
    write('jy-theme', mode);
  }
  function applyAccent() {
    root.dataset.accent = accent;
    select('accent-choice', accent);
    write('jy-accent', accent);
  }
  function applyLanguage() {
    root.lang = language;
    updateLabels();
    document.title = text(titleKey) + ' · Jiyouyang';
    document.querySelector('meta[name="description"]').content = text(introKey);
    select('language', language, '.language-switch');
    write('jy-language', language);
  }

  document.querySelector('.crumbs [aria-current]').dataset.i18n = titleKey;
  document.querySelector('.back').removeAttribute('data-i18n-label');
  const backLabel = isHub ? ['返回资源库','返回資源庫','Back to resources','リソースへ戻る'] : ['返回日语学习','返回日語學習','Back to Japanese Study','日本語学習へ戻る'];
  const catalogParent = catalogPage && window.JYCatalog.find(item => item.id === catalogPage.parent);
  window.JYStudyCopy['nav.back'] = catalogParent ? languages.map((lang, index) => {
    const title = catalogParent.content[lang][0];
    return ['返回' + title, '返回' + title, 'Back to ' + title, title + 'へ戻る'][index];
  }) : backLabel;
  window.JYStudyCopy['nav.label'] = window.JYStudyCopy[titleKey];
  document.querySelector('.back').dataset.i18nLabel = 'nav.back';

  document.getElementById('settings-trigger').addEventListener('click', () => {
    settings.showModal();
    document.body.style.overflow = 'hidden';
  });
  document.getElementById('close-settings').addEventListener('click', () => settings.close());
  settings.addEventListener('click', event => {
    if (event.target === settings) settings.close();
  });
  settings.addEventListener('close', () => { document.body.style.overflow = ''; });
  settings.querySelectorAll('[data-mode]').forEach(button => {
    button.addEventListener('click', () => { mode = button.dataset.mode; applyTheme(); });
  });
  settings.querySelectorAll('[data-accent-choice]').forEach(button => {
    button.addEventListener('click', () => { accent = button.dataset.accentChoice; applyAccent(); });
  });
  settings.querySelectorAll('[data-language]').forEach(button => {
    button.addEventListener('click', () => { language = button.dataset.language; applyLanguage(); });
  });
  system.addEventListener('change', () => { if (mode === 'auto') applyTheme(); });
  applyAccent();
  applyTheme();
  applyLanguage();
  window.JYStudy = { text, updateLabels };
})();
