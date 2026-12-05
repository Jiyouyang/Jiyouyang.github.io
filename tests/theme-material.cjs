const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const { openSettings, closeSettings, selectSetting, selectStyle } = require('./select-style.cjs');

const base = process.argv[2] || 'http://127.0.0.1:3000';
const otherThemes = ['classic', 'mecha', 'blackgold', 'columbina', 'furina', 'mtf'];
const button = (page, value) => page.locator('.glass-switch [data-glass="' + value + '"]');
const state = page => page.locator('html').getAttribute('data-glass');
const surface = (page, target) => page.locator(target).first().evaluate(el => {
  const css = getComputedStyle(el);
  const { width, height } = el.getBoundingClientRect();
  return [width, height, css.borderRadius, css.backgroundColor, css.backdropFilter, css.boxShadow];
});

(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/chromium', args: ['--no-sandbox'] });
  try {
    for (const width of [390, 1366]) {
      const page = await browser.newPage({ viewport: { width, height: 844 }, reducedMotion: 'reduce', serviceWorkers: 'block' });
      await page.route(/^https:\/\//, route => route.abort());
      await page.addInitScript(themes => {
        for (const theme of themes) {
          localStorage.setItem('jy-glass-' + theme, 'on');
          localStorage.setItem('jy-glass-edition-' + theme, 'on');
        }
      }, otherThemes);
      const errors = [];
      page.on('pageerror', error => errors.push(error.message));
      await page.goto(base + '/liquid-glass/');
      const modal = width <= 700 ? '.jy-screen[data-screen="set"]' : '#settings';
      await openSettings(page);
      assert.equal(await state(page), 'off');
      for (const mode of ['light','dark']) {
        await selectSetting(page, '[data-mode=' + mode + ']');
        const before = await surface(page, modal);
        const card = await surface(page, '.resource-card');
        await button(page, 'on').click();
        assert.equal(await state(page), 'on');
        await page.waitForFunction(target => getComputedStyle(document.querySelector(target)).backdropFilter.includes('blur(16px)'), modal);
        const after = await surface(page, modal);
        assert.deepEqual(after.slice(0, 3), before.slice(0, 3), mode);
        assert.notEqual(after[5], before[5]);
        assert.deepEqual(await surface(page, '.resource-card'), card, mode);
        const colors = await page.locator('.material-sample').evaluateAll(items => items.map(el => getComputedStyle(el, '::after').backgroundColor));
        assert.notEqual(colors[0], colors[1]);
        await page.reload();
        assert.equal(await state(page), 'on');
        await openSettings(page);
        if (mode === 'light') await button(page, 'off').click();
      }
      for (const theme of otherThemes) {
        await selectStyle(page, '[data-style-choice=' + theme + ']');
        assert.equal(await state(page), 'on', theme);
        assert.equal(await page.locator('.glass-setting').count(), 0, theme);
        assert.equal(await page.locator('[data-jy-glass]').getAttribute('media'), 'all');
        await page.waitForFunction(target => getComputedStyle(document.querySelector(target)).backdropFilter.includes('blur(16px)'), modal);
      }
      await page.reload();
      assert.equal(await state(page), 'on');
      await openSettings(page);
      assert.equal(await page.locator('.glass-setting').count(), 0);
      await selectStyle(page, '[data-style-choice=tech]');
      assert.equal(await state(page), 'on');
      assert.equal(await button(page, 'on').getAttribute('aria-pressed'), 'true');
      await closeSettings(page);

      await page.goto(base + '/');
      assert.equal(await state(page), 'off');
      await openSettings(page);
      await selectStyle(page, '[data-style-choice=classic]');
      assert.equal(await state(page), 'on');
      assert.equal(await page.locator('.glass-setting').count(), 0);
      await selectStyle(page, '[data-style-choice=tech]');
      assert.equal(await state(page), 'off');
      await button(page, 'on').click();
      assert.equal(await state(page), 'on');
      await page.goto(base + '/liquid-glass/');
      assert.equal(await state(page), 'on');
      await page.goto(base + '/no-glass/');
      await openSettings(page);
      assert.equal(await page.locator('.glass-setting, [data-jy-glass]').count(), 0);
      assert.deepEqual(errors, []);
      await page.close();
    }
    console.log('PASS JY//OS-only switch, six preserved theme preferences and glass surfaces, independent editions, light/dark, and both viewports');
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
