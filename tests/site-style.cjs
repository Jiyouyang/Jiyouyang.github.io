/* Run against a local static server: node tests/site-style.cjs [base URL] [mecha|blackgold|columbina|furina|mtf]. */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');
const { selectStyle, openSettings, closeSettings, selectSetting } = require('./select-style.cjs');
const base = process.argv[2] || 'http://127.0.0.1:8765';
const testedStyle = process.argv[3] || 'mecha';
assert.ok(['mecha', 'blackgold', 'columbina', 'furina', 'mtf'].includes(testedStyle));
const initial = { style: testedStyle, ...{
  mecha: { theme: 'light', accent: 'orange' },
  blackgold: { theme: 'dark', accent: 'orange' },
  columbina: { theme: 'light', accent: 'blue' },
  furina: { theme: 'dark', accent: 'blue' },
  mtf: { theme: 'light', accent: 'blue' }
}[testedStyle] };
const pages = fs.readdirSync(path.join(__dirname, '..')).filter(file => file.endsWith('.html'));
const problems = [];

async function snapshot(page) {
  return page.evaluate(() => {
    const selectors = ['.nav', '.hero', '.hero h1', '.featured-card', '.hub-card', '.resource-card', '.download-card', '.platform-art', '.platform-tabs', '.filters', '.search', 'footer'];
    const properties = ['backgroundColor', 'color', 'fontFamily', 'fontSize', 'borderRadius', 'padding', 'gap', 'boxShadow'];
    return Object.fromEntries(selectors.map(selector => {
      const element = document.querySelector(selector);
      if (!element) return [selector, null];
      const css = getComputedStyle(element);
      return [selector, Object.fromEntries(properties.map(property => [property, css[property]]))];
    }));
  });
}

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium', headless: true, args: ['--no-sandbox'] });
  try {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce', colorScheme: 'light', serviceWorkers: 'block' });
    // Geometry/palette tests use the exact archived CDN files; artwork networking is tested separately.
    await context.route('https://patchwiki.biligame.com/**', route => route.fulfill({ path: 'assets/themes/furina/artwork.png', contentType: 'image/png' }));
    const page = await context.newPage();
    page.on('pageerror', error => problems.push(error.message));
    page.on('response', response => { if (response.status() >= 400) problems.push(response.url() + ': ' + response.status()); });
    const baseline = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce', colorScheme: 'light', serviceWorkers: 'block' });
    // Keep shared layout rules (including room for card actions) on the reference page.
    await baseline.route('**/site-style.js*', route => route.fulfill({
      contentType: 'text/javascript', body: "document.documentElement.dataset.style = 'classic';"
    }));
    await baseline.route('**/site-style.css*', route => route.fulfill({ body: '', contentType: 'text/css' }));

    // Classic visual parity, all page families, persistence, tabs and small screens.
    for (const file of pages) {
      await page.goto(base + '/' + file);
      await page.evaluate(() => { localStorage.clear(); localStorage.setItem('jy-style', 'classic'); });
      await page.reload();
      await baseline.goto(base + '/' + file);
      assert.deepEqual(await snapshot(page), await snapshot(baseline), file + ': classic visuals changed');
      const links = await page.locator('main a').evaluateAll(elements => elements.map(element => element.href));
      await openSettings(page);
      await selectStyle(page, '[data-style-choice=' + testedStyle + ']');
      assert.equal(await page.locator('#settings[open], [data-screen="set"][data-pos="center"]').isVisible(), true, file + ': dialog closed during switch');
      assert.deepEqual(await page.evaluate(() => ({ ...document.documentElement.dataset })), { ...initial, glass: 'off' });
      await closeSettings(page);
      assert.deepEqual(await page.locator('main a').evaluateAll(elements => elements.map(element => element.href)), links, file + ': changed destinations');
      const url = new URL(page.url());
      for (const tab of await page.locator('[data-platform]').all()) {
        await tab.click();
        url.hash = await tab.getAttribute('data-platform');
        assert.equal(page.url(), url.href, file + ': unexpected platform URL');
        assert.equal(await tab.getAttribute('aria-selected'), 'true');
        for (const href of await page.locator('.download-button:visible').evaluateAll(elements => elements.map(element => element.href))) assert.match(href, /^https:\/\//);
        if (['genshin-download.html', 'zzz-download.html', 'hsr-download.html', 'endfield-download.html'].includes(file)
            && url.hash === '#android') {
          for (const width of [650, 651, 390]) {
            await page.setViewportSize({ width, height: 844 });
            const buttons = await page.locator('.download-button:visible').evaluateAll(links => links.map(link => {
              const { backgroundColor, color } = getComputedStyle(link);
              const { width, height, left, top, right, bottom } = link.getBoundingClientRect();
              return { appearance: { backgroundColor, color, width, height }, left, top, right, bottom };
            }));
            assert.equal(buttons.length, 2, file + ': expected both Android downloads');
            const [first, second] = buttons;
            assert.deepEqual(first.appearance, second.appearance, file + ': unequal download buttons at ' + width);
            if (width <= 650) {
              assert.equal(first.left, second.left);
              assert.ok(first.bottom <= second.top, file + ': stacked buttons overlap');
            } else {
              assert.equal(first.top, second.top);
              assert.ok(first.right <= second.left, file + ': adjacent buttons overlap');
            }
          }
        }
      }
      for (const width of [320, 390, 768, 1440]) {
        await page.setViewportSize({ width, height: 844 });
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false, file + ': overflow at ' + width);
      }
      await page.setViewportSize({ width: 390, height: 844 });
      await page.reload();
      assert.equal(await page.locator('html').getAttribute('data-style'), testedStyle, file + ': style not restored');
      console.log('PAGE PASS', file);
    }
    await baseline.close();

    const savedPreferences = {
      classic: ['blue', 'light'], tech: ['violet', 'dark'],
      mecha: ['green', 'light'], blackgold: ['blue', 'dark']
    };
    async function verifySavedPreferences() {
      for (const [style, [accent, theme]] of Object.entries(savedPreferences)) {
        await selectStyle(page, '[data-style-choice=' + style + ']');
        assert.deepEqual(await page.evaluate(() => ({ ...document.documentElement.dataset })), { glass: 'off', style, accent, theme });
      }
    }

    // Per-style preference isolation across page navigation, plus global language.
    await page.goto(base + '/index.html');
    await openSettings(page);
    await selectStyle(page, '[data-style-choice=classic]');
    await selectSetting(page, '[data-accent-choice=blue]');
    await selectSetting(page, '[data-mode=light]');
    await selectStyle(page, '[data-style-choice=tech]');
    await selectSetting(page, '[data-accent-choice=violet]');
    await selectSetting(page, '[data-mode=dark]');
    await selectSetting(page, '[data-language=en]');
    await page.goto(base + '/minecraft-mobile.html');
    assert.deepEqual(await page.evaluate(() => ({ ...document.documentElement.dataset })), { glass: 'off', theme: 'dark', accent: 'violet', style: 'tech' });
    await openSettings(page);
    assert.equal(await page.locator('#style-label').textContent(), 'Visual style');
    await selectStyle(page, '[data-style-choice=classic]');
    assert.deepEqual(await page.evaluate(() => ({ ...document.documentElement.dataset })), { glass: 'off', theme: 'light', accent: 'blue', style: 'classic' });
    assert.equal(await page.locator('html').getAttribute('lang'), 'en');
    await selectStyle(page, '[data-style-choice=tech]');
    assert.equal(await page.locator('html').getAttribute('data-accent'), 'violet');
    console.log('PASS preference isolation and cross-page language');

    await selectStyle(page, '[data-style-choice=mecha]');
    assert.deepEqual(await page.evaluate(() => ({ ...document.documentElement.dataset })), { glass: 'off', theme: 'light', accent: 'orange', style: 'mecha' });
    await selectSetting(page, '[data-accent-choice=green]');
    await page.goto(base + '/genshin-download.html');
    assert.deepEqual(await page.evaluate(() => ({ ...document.documentElement.dataset })), { glass: 'off', theme: 'light', accent: 'green', style: 'mecha' });
    await openSettings(page);
    await selectStyle(page, '[data-style-choice=tech]');
    assert.deepEqual(await page.evaluate(() => ({ ...document.documentElement.dataset })), { glass: 'off', theme: 'dark', accent: 'violet', style: 'tech' });
    await selectStyle(page, '[data-style-choice=classic]');
    assert.deepEqual(await page.evaluate(() => ({ ...document.documentElement.dataset })), { glass: 'off', theme: 'light', accent: 'blue', style: 'classic' });
    await selectStyle(page, '[data-style-choice=mecha]');
    assert.equal(await page.locator('html').getAttribute('data-accent'), 'green');
    await selectStyle(page, '[data-style-choice=blackgold]');
    assert.deepEqual(await page.evaluate(() => ({ ...document.documentElement.dataset })), { glass: 'off', theme: 'dark', accent: 'orange', style: 'blackgold' });
    await selectSetting(page, '[data-accent-choice=blue]');
    await page.goto(base + '/minecraft-download.html');
    assert.deepEqual(await page.evaluate(() => ({ ...document.documentElement.dataset })), { glass: 'off', theme: 'dark', accent: 'blue', style: 'blackgold' });
    await openSettings(page);
    await verifySavedPreferences();
    await selectStyle(page, '[data-style-choice=columbina]');
    assert.deepEqual(await page.evaluate(() => ({ ...document.documentElement.dataset })), { glass: 'off', theme: 'light', accent: 'blue', style: 'columbina' });
    await selectSetting(page, '[data-accent-choice=violet]');
    await selectSetting(page, '[data-mode=dark]');
    await page.goto(base + '/minecraft-mods.html');
    await openSettings(page);
    savedPreferences.columbina = ['violet', 'dark'];
    await verifySavedPreferences();
    await selectStyle(page, '[data-style-choice=furina]');
    assert.deepEqual(await page.evaluate(() => ({ ...document.documentElement.dataset })), { glass: 'off', theme: 'dark', accent: 'blue', style: 'furina' });
    await selectSetting(page, '[data-accent-choice=green]');
    await selectSetting(page, '[data-mode=light]');
    await page.goto(base + '/minecraft-download.html');
    await openSettings(page);
    savedPreferences.furina = ['green', 'light'];
    await verifySavedPreferences();
    await selectStyle(page, '[data-style-choice=mtf]');
    assert.deepEqual(await page.evaluate(() => ({ ...document.documentElement.dataset })), { glass: 'off', style: 'mtf', theme: 'light', accent: 'blue' });
    await selectSetting(page, '[data-accent-choice=orange]');
    await selectSetting(page, '[data-mode=dark]');
    await page.goto(base + '/minecraft-china.html');
    await openSettings(page);
    savedPreferences.mtf = ['orange', 'dark'];
    await verifySavedPreferences();
    console.log('PASS all seven styles keep independent preferences');

    await page.evaluate(() => {
      localStorage.setItem('jy-style', 'classic');
      localStorage.setItem('jy-style-classic', JSON.stringify({ accent: 'orange', theme: 'light' }));
      window.dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true }));
    });
    assert.deepEqual(await page.evaluate(() => ({ ...document.documentElement.dataset })), { glass: 'off', theme: 'light', accent: 'orange', style: 'classic' });
    await selectStyle(page, '[data-style-choice=tech]');
    console.log('PASS back/forward cache preference restoration');

    let combinations = 0;
    // Palette contrast and translated settings for every accent/language/mode combination.
    for (const file of ['index.html', 'minecraft.html', 'minecraft-launchers.html', 'genshin-download.html', 'minecraft-seed.html']) {
      await page.goto(base + '/' + file);
      await openSettings(page);
      await selectStyle(page, '[data-style-choice=' + testedStyle + ']');
      for (const language of ['zh-CN', 'zh-TW', 'en', 'ja']) {
        await selectSetting(page, '[data-language="' + language + '"]');
        assert.equal(await page.locator('[data-style-text=mecha]').textContent(), { 'zh-CN': '科技', 'zh-TW': '科技', en: 'Technology', ja: 'テクノロジー' }[language]);
        assert.equal(await page.locator('[data-style-text=blackgold]').textContent(), { 'zh-CN': '黑金典藏', 'zh-TW': '黑金典藏', en: 'Black & Gold', ja: 'ブラック＆ゴールド' }[language]);
        assert.equal(await page.locator('[data-style-text=columbina]').textContent(), { 'zh-CN': '哥伦比娅', 'zh-TW': '哥倫比婭', en: 'Columbina', ja: 'コロンビーナ' }[language]);
        assert.equal(await page.locator('[data-style-text=furina]').textContent(), { 'zh-CN': '芙宁娜', 'zh-TW': '芙寧娜', en: 'Furina', ja: 'フリーナ' }[language]);
        assert.equal(await page.locator('[data-style-text=mtf]').textContent(), { 'zh-CN': 'MTF 跨性别', 'zh-TW': 'MTF 跨性別', en: 'MTF Trans Pride', ja: 'MTF トランス' }[language]);
        for (const mode of ['light', 'dark', 'auto']) for (const accent of ['graphite', 'blue', 'violet', 'green', 'orange']) {
          await page.evaluate(({ mode, accent }) => {
            document.querySelector('[data-mode="' + mode + '"]').click();
            document.querySelector('[data-accent-choice="' + accent + '"]').click();
          }, { mode, accent });
          const result = await page.evaluate(() => {
            const css = getComputedStyle(document.documentElement);
            const color = key => css.getPropertyValue(key).trim();
            const canvas = document.createElement('canvas');
            canvas.width = canvas.height = 1;
            const ctx = canvas.getContext('2d', { willReadFrequently: true });
            function luminance(value) {
              ctx.fillStyle = value; ctx.fillRect(0, 0, 1, 1);
              const linear = Array.from(ctx.getImageData(0, 0, 1, 1).data).slice(0, 3).map(c => { c /= 255; return c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4; });
              return linear[0] * .2126 + linear[1] * .7152 + linear[2] * .0722;
            }
            function contrast(a, b) { const x = luminance(color(a)), y = luminance(color(b)); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); }
            const probe = document.createElement('span');
            probe.style.color = 'var(--accent)'; document.body.append(probe);
            const resolvedAccent = getComputedStyle(probe).color; probe.remove();
            const indicatorsMatch = [...document.querySelectorAll('.platform-tabs,.segmented')].every(e => getComputedStyle(e, '::before').backgroundColor === resolvedAccent);
            return { text: contrast('--ink', '--surface'), muted: contrast('--muted', '--surface'), accent: contrast('--accent', '--surface'), button: contrast('--on-accent', '--accent'), gold: color('--gold') ? contrast('--gold', '--surface') : null, furinaGold: color('--furina-gold') ? contrast('--furina-gold', '--surface') : null, pink: color('--moon-pink') ? contrast('--moon-pink', '--surface') : null, indicatorsMatch, meta: document.querySelector('meta[name="theme-color"]').content, bg: color('--bg'), label: document.querySelector('#style-label').textContent, overflowing: document.querySelector('.settings-body').scrollWidth > document.querySelector('.settings-body').clientWidth };
          });
          for (const key of ['text', 'muted', 'accent', 'button']) assert.ok(result[key] >= 4.5, [file, language, mode, accent, key, result[key]].join(' '));
          if (testedStyle === 'blackgold') {
            assert.ok(result.gold >= 4.5, 'gold label contrast');
            assert.ok(result.indicatorsMatch, file + ': shared styles overrode blackgold indicator color');
          }
          if (testedStyle === 'columbina') {
            assert.ok(result.pink >= 4.5, 'berry label contrast');
            assert.ok(result.indicatorsMatch, file + ': shared styles overrode columbina indicator color');
          }
          if (testedStyle === 'furina') {
            assert.ok(result.furinaGold >= 4.5, 'Furina gold text contrast');
            assert.ok(result.indicatorsMatch, file + ': shared styles overrode Furina indicators');
          }
          if (testedStyle === 'mtf') assert.ok(result.indicatorsMatch, file + ': shared styles overrode MTF indicators');
          assert.equal(result.meta, result.bg);
          assert.equal(result.overflowing, false, file + ': settings overflow');
          assert.equal(result.label, { 'zh-CN': '风格调整', 'zh-TW': '風格調整', en: 'Visual style', ja: 'スタイル' }[language]);
          combinations++;
        }
      }
      await selectSetting(page, '[data-mode=auto]');
      await page.emulateMedia({ colorScheme: 'dark' });
      await page.waitForFunction(() => document.documentElement.dataset.theme === 'dark');
      await page.emulateMedia({ colorScheme: 'light' });
      await page.waitForFunction(() => document.documentElement.dataset.theme === 'light');
      await closeSettings(page);
      console.log('MATRIX PASS', file);
    }

    // Existing home search/filter/announcement interaction in the new style.
    await page.goto(base + '/index.html');
    await page.locator('[data-dock=search]').click();
    await page.locator('.js-search input').click();
    assert.equal(await page.locator('.js-search input').evaluate(element => element === document.activeElement), true);
    await page.keyboard.press('Escape');
    await page.locator('#search').fill('Minecraft');
    assert.equal(await page.locator('.resource-card').count(), 1);
    await page.locator('#search').fill('');
    await page.locator('[data-category=tools]').click();
    assert.equal(await page.locator('.resource-card').count(), 3);
    assert.ok((await page.locator('.resource-card').evaluateAll(es => es.map(e => e.getAttribute('href')))).includes('/computer-tools.html'));
    await page.locator('[data-category=all]').click();
    await page.locator('.announcement > summary').click();
    assert.equal(await page.locator('.announcement').getAttribute('open'), '');
    assert.ok((await page.locator('#announcement-list').textContent()).includes('スマートフォンの初回表示をライト版 JY//OS に'));

    // Storage denied must not break either style or navigation controls.
    const denied = await browser.newContext({ viewport: { width: 390, height: 844 } });
    await denied.addInitScript(() => { Object.defineProperty(window, 'localStorage', { get() { throw new DOMException('Blocked', 'SecurityError'); } }); });
    const deniedPage = await denied.newPage();
    deniedPage.on('pageerror', error => problems.push('storage denied: ' + error.message));
    await deniedPage.goto(base + '/index.html');
    await openSettings(deniedPage);
    await selectStyle(deniedPage, '[data-style-choice=' + testedStyle + ']');
    await selectStyle(deniedPage, '[data-style-choice=classic]');
    assert.equal(await deniedPage.locator('html').getAttribute('data-style'), 'classic');
    await denied.close();
    assert.deepEqual(problems, []);
    console.log('PASS all ' + pages.length + ' pages; classic parity; ' + combinations + ' ' + testedStyle + ' palette/language/mode combinations; search, tabs, storage and system theme');
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
