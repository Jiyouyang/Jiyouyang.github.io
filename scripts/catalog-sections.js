/* Render grouped hub cards from the same records used by site search. */
(() => {
  'use strict';
  const labels = {
    "android-diagnostics": {"zh-CN": "Android · 连接与排查", "zh-TW": "Android · 連線與疑難排解", "en": "Android · Connection and diagnostics", "ja": "Android · 接続と診断"},
    "android-root-solutions": {"zh-CN": "Android · Root 方案", "zh-TW": "Android · Root 方案", "en": "Android · Root solutions", "ja": "Android · Root方式"},
    "ui-design": {"zh-CN": "网页设计与界面", "zh-TW": "網頁設計與介面", "en": "Web and interface design", "ja": "Web・UIデザイン"},
    "web-testing": {"zh-CN": "测试与验收", "zh-TW": "測試與驗收", "en": "Testing and QA", "ja": "テストと動作確認"},
    "ai-dev": {"zh-CN": "开发入口", "zh-TW": "開發入口", "en": "Development resources", "ja": "開発者向けリソース"},
    "ai-local": {"zh-CN": "本地运行", "zh-TW": "本機執行", "en": "Local models", "ja": "ローカル実行"},
    "ai-research": {"zh-CN": "研究与评测", "zh-TW": "研究與評測", "en": "Research and evaluation", "ja": "研究と評価"},
    "mc-world-server": {"zh-CN": "存档与联机", "zh-TW": "存檔與連線", "en": "Worlds and multiplayer", "ja": "ワールドとマルチプレイ"},
    "mc-mod-loaders": {"zh-CN": "Java 版模组加载器", "zh-TW": "Java 版模組載入器", "en": "Java Edition mod loaders", "ja": "Java版MODローダー"},
    "mc-troubleshooting": {"zh-CN": "排错与服主工具", "zh-TW": "疑難排解與伺服器工具", "en": "Troubleshooting and server tools", "ja": "トラブル対応とサーバーツール"},
    "endfield-tooling": {"zh-CN": "终末地游戏工具", "zh-TW": "終末地遊戲工具", "en": "Endfield game tools", "ja": "エンドフィールドのゲームツール"},
    "ios-device": {"zh-CN": "iPhone 设备与服务", "zh-TW": "iPhone 裝置與服務", "en": "iPhone devices and services", "ja": "iPhoneの端末とサービス"},
    "android-backup-permissions": {"zh-CN": "Android Root · 备份与权限", "zh-TW": "Android Root · 備份與權限", "en": "Android Root · Backups and permissions", "ja": "Android Root · バックアップと権限"},
    "android-app-tools": {"zh-CN": "Android Root · 装包与应用管理", "zh-TW": "Android Root · 安裝與應用管理", "en": "Android Root · App installation and management", "ja": "Android Root · インストールとアプリ管理"},
    "android-system-tools": {"zh-CN": "Android Root · 系统设置与进阶工具", "zh-TW": "Android Root · 系統設定與進階工具", "en": "Android Root · System settings and advanced tools", "ja": "Android Root · システム設定と上級者向けツール"},
    "android-root": {"zh-CN": "Android Root 工具", "zh-TW": "Android Root 工具", "en": "Android Root Tools", "ja": "Android Rootツール"},
    "ios-sideload": {"zh-CN": "iOS 玩机 · 侧载与应用市场", "zh-TW": "iOS 玩家 · 側載與應用市集", "en": "iOS · Sideloading and marketplaces", "ja": "iOS · サイドロードとアプリマーケット"},
    "ios-backup": {"zh-CN": "iOS 玩机 · 备份与排查", "zh-TW": "iOS 玩家 · 備份與疑難排解", "en": "iOS · Backups and troubleshooting", "ja": "iOS · バックアップとトラブル対応"},
    "ios-direct": {"zh-CN": "iPhone 应用", "zh-TW": "iPhone 應用程式", "en": "iPhone apps", "ja": "iPhoneアプリ"},
    "ios-emulators": {"zh-CN": "iOS 模拟器", "zh-TW": "iOS 模擬器", "en": "iOS emulators", "ja": "iOSエミュレーター"},
    "game-guides": {"zh-CN": "社区攻略", "zh-TW": "社群攻略", "en": "Community guides", "ja": "コミュニティ攻略"},
    "retro": {"zh-CN": "复古游戏", "zh-TW": "復古遊戲", "en": "Retro games", "ja": "レトロゲーム"},
    "accessibility": {"zh-CN": "设计与可访问性", "zh-TW": "設計與無障礙", "en": "Design and accessibility", "ja": "デザインとアクセシビリティ"},
    "reading": {"zh-CN": "阅读、词汇与听力", "zh-TW": "閱讀、詞彙與聽力", "en": "Reading, vocabulary and listening", "ja": "読解・語彙・聞き取り"},
    "study-abroad": {"zh-CN": "日本留学", "zh-TW": "日本留學", "en": "Study in Japan", "ja": "日本留学"},
    "mac": {"zh-CN": "Mac 工具与进阶指南", "zh-TW": "Mac 工具與進階指南", "en": "Mac tools and advanced guides", "ja": "Macツールと上級者向けガイド"},
    "windows": {"zh-CN": "Windows 工具", "zh-TW": "Windows 工具", "en": "Windows tools", "ja": "Windowsツール"},
    "mc-reference": {"zh-CN": "游戏资料", "zh-TW": "遊戲資料", "en": "Game reference", "ja": "ゲーム資料"},
    "mc-creation": {"zh-CN": "创作与开发", "zh-TW": "創作與開發", "en": "Creation and development", "ja": "制作・開発"},
    "mc-server": {"zh-CN": "专用服务端", "zh-TW": "專用伺服器", "en": "Dedicated server", "ja": "専用サーバー"},
    "gaming-reference": {"zh-CN": "攻略与系列资料", "zh-TW": "攻略與系列資料", "en": "Guides and series information", "ja": "攻略・シリーズ情報"},
    "gaming-utilities": {"zh-CN": "比价与兼容性", "zh-TW": "比價與相容性", "en": "Prices and compatibility", "ja": "価格比較・互換性"},
    "webdev": {"zh-CN": "网页开发", "zh-TW": "網頁開發", "en": "Web development", "ja": "Web開発"},
    "media": {"zh-CN": "图片与 SVG", "zh-TW": "圖片與 SVG", "en": "Images and SVG", "ja": "画像とSVG"},
    "ai": {"zh-CN": "AI", "zh-TW": "AI", "en": "AI", "ja": "AI"},
  };
  const root = document.documentElement;
  const mount = document.querySelector('[data-catalog-groups]');
  const catalog = window.JYCatalog;
  const parent = catalog.find(item => item.internal && new URL(item.url, location.href).pathname === location.pathname);
  if (!parent) return;

  if (parent.id === 'computer' || parent.id === 'phone-tools') {
    const followLegacyGroup = () => {
      const group = location.hash.slice(1);
      const pcGroups = new Map([
        ['windows', 'windows'], ['mac', 'mac'], ['common', 'common'],
        ['apple', 'mac'], ['display', 'common'], ['hub-title', 'common']
      ]);
      const pcGroup = parent.id === 'computer' ? pcGroups.get(group) : undefined;
      const phoneGroup = catalog.find(item => item.group === group && item.parent?.startsWith('phone-'));
      const id = pcGroup ? 'computer-' + pcGroup : phoneGroup?.parent ??
        (parent.id === 'phone-tools' && ['ios', 'android'].includes(group) ? 'phone-' + group : undefined);
      const category = catalog.find(item => item.id === id);
      if (category) location.replace(category.url + location.search + '#' + (pcGroup || group));
    };
    followLegacyGroup();
    window.addEventListener('hashchange', followLegacyGroup);
  }
  const entries = catalog.filter(item => item.group && item.parent === parent.id);
  const sections = new Map([...mount.querySelectorAll(':scope > [data-catalog-group]')].map(section =>
    [section.dataset.catalogGroup, section.querySelector('.hub-grid')]));
  const translate = [];

  function element(tag, className, text = '') {
    const node = document.createElement(tag);
    node.className = className;
    node.textContent = text;
    return node;
  }

  mount.querySelectorAll('[data-category-card]').forEach(card => {
    const category = catalog.find(item => item.id === card.dataset.categoryCard);
    const title = card.querySelector('h3');
    const description = card.querySelector('p');
    translate.push(language => {
      [title.textContent, description.textContent] = category.content[language];
    });
  });

  let navigation;
  if (document.body.dataset.catalogPage && entries.length) {
    navigation = element('nav', 'catalog-nav');
    const names = { 'zh-CN': '专区分组', 'zh-TW': '專區分組', en: 'Resource groups', ja: 'リソースの分類' };
    translate.push(language => navigation.setAttribute('aria-label', names[language]));
    mount.append(navigation);
  }

  function section(group) {
    if (sections.has(group)) return sections.get(group);
    const aiSubgroup = group.startsWith('ai-');
    const container = element('section', 'hub-section catalog-section');
    if (aiSubgroup) container.classList.add('catalog-subgroup');
    const head = element('div', 'hub-head');
    const title = element(aiSubgroup ? 'h3' : 'h2', '');
    const grid = element('div', 'hub-grid');
    title.id = group;
    container.setAttribute('aria-labelledby', group);
    head.append(title);
    container.append(head, grid);
    const groupParent = aiSubgroup ? section('ai').parentElement : mount;
    groupParent.append(container);
    sections.set(group, grid);
    if (navigation && !aiSubgroup) {
      const link = element('a', '');
      link.href = '#' + group;
      navigation.append(link);
      translate.push(language => { link.textContent = labels[group][language]; });
    }
    translate.push(language => { title.textContent = labels[group][language]; });
    return grid;
  }

  for (const item of entries) {
    const card = element('a', 'hub-card');
    card.href = item.url;
    card.target = '_blank';
    card.rel = 'noopener noreferrer';

    const visual = element('div', 'hub-visual');
    visual.setAttribute('aria-hidden', 'true');
    visual.append(element('span', 'hub-mark', item.glyph));
    const body = element('div', 'hub-body');
    const title = element('h3', '');
    // AI cards are nested under a subgroup heading.
    if (item.group.startsWith('ai-')) title.setAttribute('aria-level', '4');
    const description = element('p', '');
    const domain = element('div', 'hub-domain', item.domain + ' ↗');
    body.append(title, description, domain);
    card.append(visual, body);
    section(item.group).append(card);

    translate.push(language => {
      const [name, summary] = item.content[language];
      title.textContent = name;
      description.textContent = summary;
    });
  }

  function update() {
    const language = ['zh-CN', 'zh-TW', 'en', 'ja'].includes(root.lang) ? root.lang : 'zh-CN';
    translate.forEach(localize => localize(language));
  }
  update();
  new MutationObserver(update).observe(root, { attributes: true, attributeFilter: ['lang'] });
})();
