const assert = require('node:assert/strict');
const fs = require('node:fs');
const { chromium } = require('playwright');
const { openSettings, closeSettings, selectSetting, selectStyle } = require('./select-style.cjs');

const base = process.argv[2] || 'http://127.0.0.1:3000';
const editions = ['/', '/no-glass/', '/liquid-glass/'];
const choices = '.glass-switch [data-glass=';
const mobileSettings = '.jy-screen[data-screen="set"]';
const darkText = [
  ['.resource-card p'], ['.resource-tag'], ['.filters button:not(.active)'],
  ['.filters button.active', null, '.filters .jy-ink'], ['#search', '::placeholder'],
  ['#jy-palette-input', '::placeholder'], ['.hud-rows dt']
];

async function checkContrast(page, samples) {
  const results = await page.evaluate(samples => {
    const ctx = document.createElement('canvas').getContext('2d');
    const channel = n => n <= .04045 ? n / 12.92 : ((n + .055) / 1.055) ** 2.4;
    function luminance(color) {
      ctx.clearRect(0, 0, 1, 1);
      ctx.fillStyle = color;
      ctx.fillRect(0, 0, 1, 1);
      const [red, green, blue] = ctx.getImageData(0, 0, 1, 1).data;
      return .2126 * channel(red / 255) + .7152 * channel(green / 255) + .0722 * channel(blue / 255);
    }
    const backdrop = getComputedStyle(document.documentElement).getPropertyValue('--surface');
    return samples.map(([selector, pseudo, background, backgroundPseudo]) => {
      const fg = luminance(getComputedStyle(document.querySelector(selector), pseudo).color);
      const bg = luminance(background ? getComputedStyle(document.querySelector(background), backgroundPseudo).backgroundColor : backdrop);
      return [selector, (Math.max(fg, bg) + .05) / (Math.min(fg, bg) + .05)];
    });
  }, samples);
  for (const [selector, ratio] of results) assert.ok(ratio >= 4.5, selector + ' contrast ' + ratio.toFixed(2));
}

async function material(page, selector) {
  return page.locator(selector).evaluate(el => {
    const css = getComputedStyle(el);
    return [css.backgroundColor, css.boxShadow, css.backdropFilter];
  });
}

async function layout(page) {
  return page.evaluate(() => ['#hero-top', '.hero h1', '#hero-top .hero-action', '.resource-card', '.resource-card p'].map(selector => {
    const el = document.querySelector(selector);
    const { width, height } = el.getBoundingClientRect();
    return [width, height];
  }));
}

(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/chromium', args: ['--no-sandbox'] });
  try {
    for (const width of [320, 390, 1366]) {
      const page = await browser.newPage({ viewport: { width, height: 780 }, reducedMotion: 'reduce', serviceWorkers: 'block' });
      const errors = [];
      page.on('pageerror', error => errors.push(error.message));
      for (const edition of editions) {
        await page.goto(base + edition);
        assert.equal(await page.locator('html').getAttribute('data-glass'), 'off');
        const browse = page.locator('#hero-top .hero-action[href="#resources"]');
        const tracker = page.locator('#hero-top .hero-action').first();
        assert.equal(await page.locator('#hero-top .hero-action').count(), 2);
        assert.equal(await tracker.innerText(), 'Oyama HRT Tracker');
        assert.equal(await tracker.getAttribute('href'), 'https://hrt-tracker.jiyouyang36.workers.dev/');
        assert.equal(await tracker.getAttribute('href'), await page.evaluate(() => window.JYCatalog.find(r => r.id === 'oyama-hrt-tracker').url));
        assert.equal(await tracker.getAttribute('rel'), 'noopener noreferrer');
        assert.equal(await tracker.getAttribute('target'), '_blank');
        if (width === 320) await page.setViewportSize({ width, height: 568 });
        assert.ok(await tracker.evaluate(el => {
          const box = el.getBoundingClientRect();
          return box.left >= 0 && box.right <= innerWidth && box.top >= 0 && box.bottom <= innerHeight &&
            el.contains(document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2));
        }));
        if (width === 320) await page.setViewportSize({ width, height: 780 });
        await tracker.focus();
        assert.equal(await tracker.evaluate(el => getComputedStyle(el).outlineStyle), 'solid');
        assert.equal(await browse.getAttribute('href'), '#resources');
        assert.equal(await page.locator('#hero-top .hud').count(), 1);
        assert.ok(await browse.evaluate(el => {
          const box = el.getBoundingClientRect();
          return box.left >= 0 && box.right <= innerWidth && box.bottom <= innerHeight;
        }));
        assert.equal(await page.locator('.jt-track').evaluate(el => getComputedStyle(el).animationName), 'none');
        assert.equal(await page.locator('.jt-set[aria-hidden="true"]').isVisible(), false);
        assert.equal(await page.locator('.hero h1 span + span').evaluate(el => getComputedStyle(el, '::after').animationName), 'none');
        await browse.focus();
        assert.equal(await browse.evaluate(el => getComputedStyle(el).outlineStyle), 'solid');
        await page.keyboard.press('Control+k');
        assert.ok(await page.locator('#jy-palette').isVisible());
        await page.locator('#jy-palette-input').fill('Minecraft');
        assert.ok(await page.locator('#jy-palette .jp-item').count());
        await page.keyboard.press('Escape');
        await page.waitForFunction(() => document.activeElement.matches('#hero-top .hero-action'));
        await browse.click();
        await page.waitForFunction(() => location.hash === '#resources');
        assert.equal(await page.locator('.resource-card[href="' + edition + 'avatar.html"]').count(), 0);
        await page.locator('.resource-card[href="' + edition + 'japanese.html"]').click();
        await page.waitForURL(base + edition + 'japanese.html');
        await page.goBack();

        for (const mode of ['light', 'dark']) {
          await openSettings(page);
          await selectSetting(page, '[data-mode=' + mode + ']');
          assert.equal(await page.locator('html').getAttribute('data-theme'), mode);
          if (edition === '/no-glass/') {
            assert.equal(await page.locator('.glass-setting').count(), 0);
            assert.equal(await page.locator('[data-jy-glass]').count(), 0);
            await closeSettings(page);
            continue;
          }
          assert.equal(await page.locator('#glass-label').textContent(), '玻璃材质（Beta）');
          assert.equal(await page.locator('#glass-description').textContent(), '为面板、卡片和控件添加玻璃效果，保留主题布局');
          assert.equal(await page.locator('.material-sample').count(), 2);
          const modal = width <= 700 ? mobileSettings : '#settings';
          const offMaterial = await Promise.all(['.announcement', '.hud', modal].map(selector => material(page, selector)));
          const offLayout = await layout(page);
          const outline = () => tracker.evaluate(el => {
            const style = getComputedStyle(el);
            return [style.clipPath, style.borderRadius];
          });
          const cut = await outline();
          assert.match(cut[0], /^polygon\(/);
          await page.locator(choices + 'on]').click();
          await page.waitForFunction(() => document.querySelector('[data-jy-glass]').sheet !== null &&
            document.documentElement.hasAttribute('data-uiui-material'));
          for (const [i, selector] of ['.announcement', '.hud', modal].entries()) {
            assert.notDeepEqual(await material(page, selector), offMaterial[i], selector + ' glass material');
          }
          assert.deepEqual(await layout(page), offLayout);
          assert.deepEqual(await outline(), ['none', '999px']);
          assert.match((await material(page, modal))[2], /blur\(24px\)/);
          await page.reload();
          assert.equal(await page.locator('html').getAttribute('data-glass'), 'on');
          await openSettings(page);
          await page.locator(choices + 'off]').click();
          assert.deepEqual(await outline(), cut);
          await closeSettings(page);
        }
        await page.keyboard.press('Control+k');
        await checkContrast(page, darkText);
        await page.keyboard.press('Escape');
        await page.goto(base + edition + 'genshin-download.html');
        await checkContrast(page, [
          ['.platform-tabs button:not(.active)'],
          ['.platform-tabs button.active', null, '.platform-tabs', '::before']
        ]);
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
      }
      assert.deepEqual(errors, []);
      await page.close();
    }

    const page = await browser.newPage({ viewport: { width: 1366, height: 850 }, serviceWorkers: 'block' });
    await page.route('https://**/*', route => route.abort());
    await page.goto(base + '/liquid-glass/');
    for (const style of ['classic', 'mecha', 'blackgold', 'columbina', 'furina', 'mtf']) {
      await openSettings(page);
      await selectStyle(page, '[data-style-choice=' + style + ']');
      assert.equal(await page.locator('.glass-setting').isVisible(), true);
      assert.ok(await page.locator('#hero-top .hero-action[href="#resources"]').isVisible());
      await closeSettings(page);
      await page.keyboard.press('Control+k');
      assert.ok(await page.locator('#jy-palette').isVisible());
      await page.keyboard.press('Escape');
    }
    const originalCSS = fs.readFileSync('styles/themes/liquid-glass.css', 'utf8');
    await page.route('**/styles/themes/liquid-glass.css?*', route => route.fulfill({
      body: originalCSS.replaceAll(
        '@supports (backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))',
        '@supports (unknown-property: unsupported)'
      ),
      contentType: 'text/css'
    }));
    await openSettings(page);
    await selectStyle(page, '[data-style-choice=tech]');
    await closeSettings(page);
    await page.reload();
    const off = await material(page, '.hud');
    await openSettings(page);
    await page.locator(choices + 'on]').click();
    await closeSettings(page);
    const on = await material(page, '.hud');
    assert.equal(on[2], 'none');
    assert.notEqual(on[0], off[0]);
    console.log('PASS JY//OS home, keyboard, dark contrast, reduced motion, light/dark modes, material scope and fallback, saved choices and six other themes');
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
