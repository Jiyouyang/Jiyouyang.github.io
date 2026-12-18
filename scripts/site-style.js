/* Shared, optional visual styles. Existing page scripts retain ownership of content and controls. */
(() => {
  'use strict';
  const root = document.documentElement;
  const read = key => { try { return localStorage.getItem(key); } catch { return null; } };
  const write = (key, value) => {
    try { localStorage.setItem(key, value); return true; } catch { return false; }
  };
  const styles = ['tech', 'classic', 'mecha', 'blackgold', 'columbina', 'furina', 'mtf', 'folio'];
  const storedStyle = read('jy-style');
  let style = storedStyle === null ? 'tech' : styles.includes(storedStyle) ? storedStyle : 'classic';
  const phone = matchMedia('(max-width: 700px)').matches ||
    navigator.userAgentData?.mobile || /iPhone|iPod|Android.*Mobile/i.test(navigator.userAgent);
  const defaultTechMode = phone ? 'light' : 'dark';
  const storedMode = read('jy-theme');
  const firstTechMode = style === 'tech' && !storedMode ? defaultTechMode : null;
  if (style === 'tech') {
    const mode = storedMode || defaultTechMode;
    root.dataset.theme = mode === 'auto' ? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light') : mode;
    root.dataset.accent = read('jy-accent') || 'graphite';
    if (firstTechMode) write('jy-theme', firstTechMode);
    if (!storedStyle) write('jy-style', style);
  }
  root.dataset.style = style;
  const glassEdition = root.dataset.edition === 'liquid-glass';
  const hasGlass = root.dataset.edition !== 'no-glass';
  const glassKey = glassEdition ? 'jy-glass-edition' : 'jy-glass';
  // Keep the existing JY//OS keys. Other themes opt in independently within each edition.
  const glassKeyForStyle = () => style === 'tech' ? glassKey : glassKey + '-' + style;
  const localGlass = new Map();
  const glassOn = () => hasGlass && (localGlass.get(style) ?? read(glassKeyForStyle())) === 'on';
  function applyGlass() {
    const on = glassOn();
    root.dataset.glass = on ? 'on' : 'off';
    document.querySelectorAll('[data-jy-glass]').forEach(sheet => { sheet.media = on ? 'all' : 'not all'; });
  }
  applyGlass();
  window.addEventListener('pageshow', event => {
    if (!event.persisted) return;
    applyGlass();
  });
  const illustrated = ['columbina', 'furina', 'mtf'];
  const strengths = { soft: .5, standard: 1, vivid: 1.35 };
  const levels = {};
  function paintStrength() {
    root.classList.toggle('mtf-vivid', style === 'mtf' && levels.mtf === 'vivid');
    if (illustrated.includes(style)) root.style.setProperty('--backdrop-strength', strengths[levels[style]]);
    else root.style.removeProperty('--backdrop-strength');
  }
  function applyStrength() {
    if (illustrated.includes(style)) {
      const stored = read('jy-backdrop-' + style) || levels[style];
      levels[style] = Object.hasOwn(strengths, stored) ? stored : 'standard';
    }
    paintStrength();
  }
  applyStrength();

  const copy = {
    'zh-CN': {
      title: '风格调整', classic: '经典', mecha: '科技',
      mechaDescription: '陶瓷装甲 · 精密切角',
      blackgold: '黑金典藏', blackgoldDescription: '墨黑鎏金 · 典藏质感',
      columbina: '哥伦比娅', columbinaDescription: '月光蓝白 · 羽翼与星海',
      furina: '芙宁娜', furinaDescription: '枫丹蓝金 · 水光歌剧舞台',
      furinaCredit: '角色美术 © miHoYo · 国内图片源：B站 BWIKI · 非官方主题',
      mtf: 'MTF 跨性别', mtfDescription: '蓝粉白 · 自在流光',
      tech: 'JY//OS', techDescription: 'HUD · 霓虹网格',
      folio: '纸间 Folio', folioDescription: '纸本排版 · 可翻阅的版画',
      mtfCredit: '配色参考跨性别骄傲旗 · 公有领域图形 · 来源：Wikimedia Commons',
      artCredit: '角色美术 © miHoYo · 来源：米游社 · 非官方网站',
      classicDescription: '柔和留白 · 简洁圆角',
      hint: '即时切换，全站生效。每种风格分别记住配色与深浅模式。'
    },
    'zh-TW': {
      title: '風格調整', classic: '經典', mecha: '科技',
      mechaDescription: '陶瓷裝甲 · 精密切角',
      blackgold: '黑金典藏', blackgoldDescription: '墨黑鎏金 · 典藏質感',
      columbina: '哥倫比婭', columbinaDescription: '月光藍白 · 羽翼與星海',
      furina: '芙寧娜', furinaDescription: '楓丹藍金 · 水光歌劇舞臺',
      furinaCredit: '角色美術 © miHoYo · 中國大陸圖片來源：B站 BWIKI · 非官方主題',
      mtf: 'MTF 跨性別', mtfDescription: '藍粉白 · 自在流光',
      tech: 'JY//OS', techDescription: 'HUD · 霓虹網格',
      folio: '紙間 Folio', folioDescription: '紙本排版 · 可翻閱的版畫',
      mtfCredit: '配色參考跨性別驕傲旗 · 公有領域圖形 · 來源：Wikimedia Commons',
      artCredit: '角色美術 © miHoYo · 來源：米遊社 · 非官方網站',
      classicDescription: '柔和留白 · 簡潔圓角',
      hint: '即時切換，全站套用。每種風格分別記住配色與深淺模式。'
    },
    en: {
      title: 'Visual style', classic: 'Classic', mecha: 'Technology',
      mechaDescription: 'Ceramic armor · Precision edges',
      blackgold: 'Black & Gold', blackgoldDescription: 'Gilded details · Timeless elegance',
      columbina: 'Columbina', columbinaDescription: 'Moonlit blue · Feathers & stars',
      furina: 'Furina', furinaDescription: 'Fontaine blue & gold · An aquatic opera',
      furinaCredit: 'Character art © miHoYo · China image CDN: Bilibili BWIKI · Unofficial fan theme',
      mtf: 'MTF Trans Pride', mtfDescription: 'Blue, pink & white · Soft light',
      tech: 'JY//OS', techDescription: 'HUD · Neon grid',
      folio: 'Folio', folioDescription: 'Paper & ink · Interactive prints',
      mtfCredit: 'Trans Pride flag colors · Public-domain flag artwork · Source: Wikimedia Commons',
      artCredit: 'Character art © miHoYo · Source: Miyoushe · Unofficial fan theme',
      classicDescription: 'Soft spacing · Rounded corners',
      hint: 'Switch instantly across the site. Each style remembers its own color and appearance mode.'
    },
    ja: {
      title: 'スタイル', classic: 'クラシック', mecha: 'テクノロジー',
      mechaDescription: 'セラミック装甲・精密なエッジ',
      blackgold: 'ブラック＆ゴールド', blackgoldDescription: '漆黒と金彩・上質な佇まい',
      columbina: 'コロンビーナ', columbinaDescription: '月光の青と白・羽と星の海',
      furina: 'フリーナ', furinaDescription: '青と金のフォンテーヌ・水の歌劇',
      furinaCredit: 'キャラクターアート © miHoYo · 中国向け画像CDN：bilibili BWIKI · 非公式テーマ',
      mtf: 'MTF トランス', mtfDescription: '青・ピンク・白・やわらかな光',
      tech: 'JY//OS', techDescription: 'HUD · ネオングリッド',
      folio: '紙間 Folio', folioDescription: '紙と墨・めくれる版画',
      mtfCredit: 'トランスジェンダー・プライドの配色 · 旗の図はパブリックドメイン · 出典：Wikimedia Commons',
      artCredit: 'キャラクターアート © miHoYo · 出典：米遊社 · 非公式ファンテーマ',
      classicDescription: 'ゆとりの余白・丸みのある形',
      hint: 'すぐに切り替わり、サイト全体に適用されます。配色と表示モードはスタイルごとに保存されます。'
    }
  };
  // Memory keeps switching usable even when the browser blocks localStorage.
  const preferences = {};
  function currentPreferences() {
    return {
      accent: root.dataset.accent || 'graphite',
      theme: document.querySelector('[data-mode].active')?.dataset.mode || 'auto'
    };
  }
  function savePreferences() {
    preferences[style] = currentPreferences();
    write('jy-style-' + style, JSON.stringify(preferences[style]));
  }
  function savedPreferences(name, fresh = false) {
    let saved = fresh ? null : preferences[name];
    if (!saved) { try { saved = JSON.parse(read('jy-style-' + name)); } catch {} }
    const defaults = {
      classic: { accent: 'graphite', theme: 'auto' },
      mecha: { accent: 'orange', theme: 'light' },
      blackgold: { accent: 'orange', theme: 'dark' },
      columbina: { accent: 'blue', theme: 'light' },
      furina: { accent: 'blue', theme: 'dark' },
      mtf: { accent: 'blue', theme: 'light' },
      folio: { accent: 'orange', theme: 'light' },
      tech: { accent: 'graphite', theme: defaultTechMode }
    }[name];
    return {
      accent: ['graphite', 'blue', 'violet', 'green', 'orange'].includes(saved?.accent) ? saved.accent : defaults.accent,
      theme: ['auto', 'light', 'dark'].includes(saved?.theme) ? saved.theme : defaults.theme
    };
  }

  function clearUnsupportedStylePreferences() {
    try {
      for (const key of Object.keys(localStorage)) {
        if (key.startsWith('jy-style-') && !styles.includes(key.slice('jy-style-'.length))) localStorage.removeItem(key);
      }
    } catch {}
  }
  clearUnsupportedStylePreferences();
  // An unavailable style returns to Classic, preserving Classic's own saved
  // palette instead of carrying the removed style's appearance into it.
  if (storedStyle !== null && !styles.includes(storedStyle)) {
    const next = savedPreferences('classic', true);
    write('jy-style', 'classic');
    write('jy-accent', next.accent);
    write('jy-theme', next.theme);
    root.dataset.accent = next.accent;
    root.dataset.theme = next.theme === 'auto' ? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light') : next.theme;
  }

  function mountGlass(strengthBlock) {
    const glassBlock = document.createElement('section');
    glassBlock.className = 'setting-block glass-setting';
    glassBlock.innerHTML = '<h3 class="setting-label" id="glass-label"></h3>' +
      '<p class="glass-description" id="glass-description"></p>' +
      '<div class="glass-switch" role="group" aria-labelledby="glass-label" aria-describedby="glass-description">' +
      '<button type="button" data-glass="off"><span class="material-sample" aria-hidden="true"></span><span></span></button>' +
      '<button type="button" data-glass="on"><span class="material-sample" aria-hidden="true"></span><span></span></button></div>';
    strengthBlock.after(glassBlock);
    const glassCopy = {
      'zh-CN': ['玻璃材质（Beta）', '只改变部分面板的材质，不改变主题布局', '关闭', '开启'],
      'zh-TW': ['玻璃材質（Beta）', '只改變部分面板的材質，不改變主題版面配置', '關閉', '開啟'],
      en: ['Glass material (Beta)', 'Changes the finish of selected panels only. The theme layout stays the same.', 'Off', 'On'],
      ja: ['ガラス素材（ベータ版）', '一部のパネルの質感だけを変更します。テーマのレイアウトはそのままです。', 'オフ', 'オン']
    };
    const [offButton, onButton] = glassBlock.querySelectorAll('[data-glass]');
    function syncGlass() {
      const [heading, description, off, on] = glassCopy[root.lang] || glassCopy['zh-CN'];
      glassBlock.querySelector('h3').textContent = heading;
      glassBlock.querySelector('p').textContent = description;
      offButton.lastElementChild.textContent = off;
      onButton.lastElementChild.textContent = on;
      offButton.setAttribute('aria-pressed', String(!glassOn()));
      onButton.setAttribute('aria-pressed', String(glassOn()));
    }
    glassBlock.addEventListener('click', event => {
      const button = event.target.closest('[data-glass]');
      if (!button) return;
      const value = button.dataset.glass;
      if (write(glassKeyForStyle(), value)) localGlass.delete(style);
      else localGlass.set(style, value);
      applyGlass();
      syncGlass();
    });
    return syncGlass;
  }

  function init() {
    const body = document.querySelector('#settings .settings-body');
    if (!body) return;
    const section = document.createElement('section');
    section.className = 'setting-block style-setting';
    section.innerHTML = '<h3 class="setting-label" id="style-label" data-style-text="title"></h3>' +
      '<button type="button" class="style-picker-toggle" aria-expanded="false" aria-controls="theme-options"><span class="style-preview" aria-hidden="true"><i></i><i></i><i></i></span><strong></strong><span class="picker-action"></span></button>' +
      '<div class="style-choices" id="theme-options" role="group" aria-labelledby="style-label">' +
      styles.map(name => '<button type="button" class="style-choice" data-style-choice="' + name + '" aria-pressed="false">' +
        '<span class="style-preview style-preview-' + name + '" aria-hidden="true"><i></i><i></i><i></i></span>' +
        '<span class="style-choice-title"><span data-style-text="' + name + '"></span><span class="style-check" aria-hidden="true">✓</span></span>' +
        '<span class="style-choice-description" data-style-text="' + name + 'Description"></span></button>').join('') +
      '</div><p class="style-hint" data-style-text="hint"></p>';
    body.prepend(section);
    const picker = section.querySelector('.style-picker-toggle');
    const mobile = matchMedia('(max-width: 650px)');
    const strengthBlock = document.createElement('section');
    strengthBlock.className = 'setting-block backdrop-setting';
    strengthBlock.innerHTML = '<h3 class="setting-label" id="strength-label"></h3><div class="strength-options" role="group" aria-labelledby="strength-label">' +
      Object.keys(strengths).map(level => '<button type="button" data-strength="' + level + '"></button>').join('') + '</div>';
    section.after(strengthBlock);
    const syncGlass = hasGlass ? mountGlass(strengthBlock) : null;
    const controlsCopy = {
      'zh-CN': ['更换风格', '收起', '背景浓度', '淡雅', '标准', '鲜明'],
      'zh-TW': ['更換風格', '收合', '背景濃度', '淡雅', '標準', '鮮明'],
      en: ['Change style', 'Collapse', 'Background intensity', 'Soft', 'Standard', 'Vivid'],
      ja: ['スタイル変更', '閉じる', '背景の濃さ', '淡め', '標準', '鮮やか']
    };
    function syncPicker() {
      const labels = controlsCopy[root.lang] || controlsCopy['zh-CN'];
      const expanded = picker.getAttribute('aria-expanded') === 'true';
      picker.querySelector('.picker-action').textContent = labels[expanded ? 1 : 0];
      picker.querySelector('.style-preview').className = 'style-preview style-preview-' + style;
      picker.querySelector('strong').textContent = (copy[root.lang] || copy['zh-CN'])[style];
      strengthBlock.hidden = !illustrated.includes(style);
      strengthBlock.firstElementChild.textContent = labels[2];
      strengthBlock.querySelectorAll('[data-strength]').forEach((button, index) => {
        button.textContent = labels[3 + index];
        button.setAttribute('aria-pressed', String(button.dataset.strength === levels[style]));
      });
    }
    function foldPicker() {
      picker.setAttribute('aria-expanded', 'false');
      syncPicker();
    }
    picker.addEventListener('click', () => {
      picker.setAttribute('aria-expanded', String(picker.getAttribute('aria-expanded') !== 'true'));
      syncPicker();
    });
    document.querySelector('#settings').addEventListener('close', foldPicker);
    mobile.addEventListener('change', foldPicker);
    strengthBlock.addEventListener('click', event => {
      const button = event.target.closest('[data-strength]');
      if (!button || !illustrated.includes(style)) return;
      levels[style] = button.dataset.strength;
      write('jy-backdrop-' + style, levels[style]);
      paintStrength();
      syncPicker();
    });

    // Native button activation stays in each page script; add standard horizontal
    // tab navigation and a single Tab stop to all download platform/channel lists.
    document.querySelectorAll('.platform-tabs[role="tablist"]').forEach(group => {
      const tabs = [...group.querySelectorAll('button[role="tab"]:not(:disabled)')];
      function syncTabStops() {
        const selected = tabs.find(tab => tab.getAttribute('aria-selected') === 'true') || tabs[0];
        tabs.forEach(tab => { tab.tabIndex = tab === selected ? 0 : -1; });
      }
      group.addEventListener('keydown', event => {
        if (event.altKey || event.ctrlKey || event.metaKey) return;
        const index = tabs.indexOf(event.target);
        if (index < 0) return;
        let next;
        if (event.key === 'ArrowRight') next = (index + 1) % tabs.length;
        else if (event.key === 'ArrowLeft') next = (index + tabs.length - 1) % tabs.length;
        else if (event.key === 'Home') next = 0;
        else if (event.key === 'End') next = tabs.length - 1;
        else return;
        event.preventDefault();
        tabs[next].focus(); tabs[next].click(); syncTabStops();
      });
      new MutationObserver(syncTabStops).observe(group, {
        subtree: true, attributes: true, attributeFilter: ['aria-selected']
      });
      syncTabStops();
    });

    // Decorative art is created only when this style is selected: other styles
    // never request the character image. Existing page content stays untouched.
    let scene, credit;
    function syncColumbina(text) {
      if (style === 'columbina' && !scene) {
        const hero = document.querySelector('.hero');
        if (hero) {
          scene = document.createElement('div');
          scene.className = 'columbina-scene';
          scene.setAttribute('aria-hidden', 'true');
          const artwork = document.createElement('img');
          artwork.alt = ''; artwork.width = 1024; artwork.height = 1024;
          artwork.decoding = 'async';
          artwork.addEventListener('error', () => scene.classList.add('is-unavailable'));
          artwork.src = '/assets/themes/columbina/character.png';
          scene.append(artwork); hero.append(scene);
        }
        const footer = document.querySelector('footer');
        if (footer) {
          credit = document.createElement('p'); credit.className = 'columbina-credit';
          const source = document.createElement('a');
          source.href = 'https://www.miyoushe.com/ys/article/71350081';
          source.target = '_blank'; source.rel = 'noopener noreferrer';
          credit.append(source); footer.append(credit);
        }
      }
      if (scene) scene.hidden = style !== 'columbina';
      if (credit) { credit.hidden = style !== 'columbina'; credit.firstChild.textContent = text.artCredit; }
    }

    // Domestic CDN URLs are the actual image requests, not just credit links.
    // Each image falls back once to the identical local copy, then to CSS decoration.
    function createThemeArt(className, remote, local, width, height) {
      const frame = document.createElement('div');
      frame.className = className; frame.setAttribute('aria-hidden', 'true');
      const artwork = document.createElement('img');
      artwork.alt = ''; artwork.width = width; artwork.height = height;
      artwork.decoding = 'async'; artwork.referrerPolicy = 'no-referrer';
      let fallback = false;
      let timeout;
      const useFallback = () => {
        clearTimeout(timeout);
        if (!fallback) { fallback = true; artwork.src = local; }
        else frame.classList.add('is-unavailable');
      };
      artwork.addEventListener('error', useFallback);
      artwork.addEventListener('load', () => clearTimeout(timeout));
      artwork.src = remote;
      // A stalled CDN must not leave the portrait blank indefinitely.
      timeout = setTimeout(useFallback, 8000);
      frame.append(artwork);
      return frame;
    }
    let furinaScene, furinaBackdrop, furinaCredit;
    function syncFurina(text) {
      if (style === 'furina' && !furinaScene) {
        const remote = 'https://patchwiki.biligame.com/images/ys/thumb/8/89/s8dltubvboh981ynwjo6jszgwqf1zwr.png/1000px-%E7%94%9F%E8%B4%BA%C2%B7%E8%8A%99%E5%AE%81%E5%A8%9C%C2%B72024.png';
        const hero = document.querySelector('.hero');
        if (hero) {
          furinaScene = createThemeArt('furina-scene', remote, '/assets/themes/furina/artwork.png', 1000, 1000);
          const motif = document.createElement('span'); motif.className = 'furina-hat';
          furinaScene.append(motif); hero.prepend(furinaScene);
          furinaBackdrop = createThemeArt('furina-backdrop', remote, '/assets/themes/furina/artwork.png', 1000, 1000);
          document.body.prepend(furinaBackdrop);
        }
        const footer = document.querySelector('footer');
        if (footer) {
          furinaCredit = document.createElement('p'); furinaCredit.className = 'furina-credit';
          const source = document.createElement('a');
          source.href = 'https://wiki.biligame.com/ys/芙宁娜';
          source.target = '_blank'; source.rel = 'noopener noreferrer';
          furinaCredit.append(source); footer.append(furinaCredit);
        }
      }
      if (furinaScene) furinaScene.hidden = style !== 'furina';
      if (furinaBackdrop) furinaBackdrop.hidden = style !== 'furina';
      if (furinaCredit) { furinaCredit.hidden = style !== 'furina'; furinaCredit.firstChild.textContent = text.furinaCredit; }
    }

    let mtfBackdrop, mtfCredit;
    function createMtfArt(className) {
      const frame = document.createElement('div');
      frame.className = className; frame.setAttribute('aria-hidden', 'true');
      const flag = document.createElement('img');
      flag.alt = ''; flag.width = 800; flag.height = 480; flag.decoding = 'async';
      const timeout = setTimeout(() => frame.classList.add('is-unavailable'), 8000);
      flag.addEventListener('error', () => { clearTimeout(timeout); frame.classList.add('is-unavailable'); });
      flag.addEventListener('load', () => { clearTimeout(timeout); frame.classList.remove('is-unavailable'); });
      flag.src = '/assets/themes/mtf/pride-flag-viewport.svg';
      frame.append(flag);
      return frame;
    }
    function syncMtf(text) {
      if (style === 'mtf' && !mtfBackdrop) {
        mtfBackdrop = createMtfArt('mtf-backdrop'); document.body.prepend(mtfBackdrop);
        const footer = document.querySelector('footer');
        if (footer) {
          mtfCredit = document.createElement('p'); mtfCredit.className = 'mtf-credit';
          const source = document.createElement('a');
          source.href = 'https://commons.wikimedia.org/wiki/File:Transgender_Pride_flag.svg';
          source.target = '_blank'; source.rel = 'noopener noreferrer';
          mtfCredit.append(source); footer.append(mtfCredit);
        }
      }
      if (mtfBackdrop) mtfBackdrop.hidden = style !== 'mtf';
      if (mtfCredit) { mtfCredit.hidden = style !== 'mtf'; mtfCredit.firstChild.textContent = text.mtfCredit; }
    }

    function sync() {
      const text = copy[root.lang] || copy['zh-CN'];
      syncColumbina(text);
      syncFurina(text);
      syncMtf(text);
      syncPicker();
      syncGlass?.();
      section.querySelectorAll('[data-style-text]').forEach(element => { element.textContent = text[element.dataset.styleText]; });
      section.querySelectorAll('[data-style-choice]').forEach(button => {
        button.setAttribute('aria-pressed', String(button.dataset.styleChoice === style));
      });
      // Run after page-specific applyTheme(), so Safari matches the active style's palette.
      const meta = document.querySelector('meta[name="theme-color"]');
      if (meta) meta.content = getComputedStyle(root).getPropertyValue('--bg').trim();
    }

    section.addEventListener('click', event => {
      const button = event.target.closest('[data-style-choice]');
      if (!button) return;
      if (mobile.matches && picker.getAttribute('aria-expanded') === 'true') {
        foldPicker();
        picker.focus();
      }
      if (button.dataset.styleChoice === style) return;
      savePreferences();
      style = button.dataset.styleChoice;
      const next = savedPreferences(style);
      root.dataset.style = style;
      applyGlass();
      applyStrength();
      write('jy-style', style);
      // Reuse existing handlers to keep their in-memory state, ARIA and storage in sync.
      document.querySelector('[data-accent-choice="' + next.accent + '"]')?.click();
      document.querySelector('[data-mode="' + next.theme + '"]')?.click();
      savePreferences();
      sync();
    });

    new MutationObserver(() => { savePreferences(); sync(); }).observe(root, {
      attributes: true, attributeFilter: ['lang', 'data-theme', 'data-accent']
    });
    // A System/Light change may leave data-theme unchanged, but is still a new preference.
    body.addEventListener('click', event => {
      // Internal clicks (including programmatic preference changes) are never backdrop clicks.
      event.stopPropagation();
      if (event.target.closest('[data-mode], [data-accent-choice]')) savePreferences();
    });
    // Safari can restore an old DOM from its back/forward cache after another page changes style.
    window.addEventListener('pageshow', event => {
      if (!event.persisted) return;
      clearUnsupportedStylePreferences();
      const storedStyle = read('jy-style');
      if (storedStyle === null) return;
      style = styles.includes(storedStyle) ? storedStyle : 'classic';
      if (storedStyle !== style) write('jy-style', style);
      root.dataset.style = style;
      applyGlass();
      applyStrength();
      const next = savedPreferences(style, true);
      document.querySelector('[data-accent-choice="' + next.accent + '"]')?.click();
      document.querySelector('[data-mode="' + next.theme + '"]')?.click();
      const language = read('jy-language');
      if (Object.hasOwn(copy, language)) document.querySelector('[data-language="' + language + '"]')?.click();
      sync();
    });
    if (firstTechMode) document.querySelector('[data-mode="' + firstTechMode + '"]')?.click();
    savePreferences();
    sync();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})();
