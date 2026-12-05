const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const { openSettings, closeSettings, selectSetting, selectStyle } = require('./select-style.cjs');

const base = process.argv[2] || 'http://127.0.0.1:3000';
const themes = ['tech', 'classic', 'mecha', 'blackgold', 'columbina', 'furina', 'mtf'];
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
      const errors = [];
      page.on('pageerror', error => errors.push(error.message));
      await page.goto(base + '/liquid-glass/');
      const modal = width <= 700 ? '.jy-screen[data-screen="set"]' : '#settings';
      for (const theme of themes) {
        await openSettings(page);
        await selectStyle(page, '[data-style-choice=' + theme + ']');
        assert.equal(await state(page), 'off', theme);
        for (const mode of ['light','dark']) {
          await selectSetting(page, '[data-mode=' + mode + ']');
          const before = await surface(page, modal);
          const card = await surface(page, '.resource-card');
          await button(page, 'on').click();
          assert.equal(await state(page), 'on');
          await page.waitForFunction(target => getComputedStyle(document.querySelector(target)).backdropFilter.includes('blur(16px)'), modal);
          const after = await surface(page, modal);
          assert.deepEqual(after.slice(0, 3), before.slice(0, 3), theme + ' ' + mode);
          assert.notEqual(after[5], before[5]);
          assert.deepEqual(await surface(page, '.resource-card'), card, theme + ' ' + mode);
          const samples = page.locator('.material-sample');
          const colors = await samples.evaluateAll(items => items.map(el => getComputedStyle(el, '::after').backgroundColor));
          assert.notEqual(colors[0], colors[1]);
          await page.reload();
          assert.equal(await state(page), 'on');
          await openSettings(page);
          if (mode === 'light') await button(page, 'off').click();
        }
        await closeSettings(page);
      }
      await page.goto(base + '/');
      await openSettings(page);
      for (const theme of ['tech','classic','mtf']) {
        await selectStyle(page, '[data-style-choice=' + theme + ']');
        assert.equal(await state(page), 'off');
      }
      await page.goto(base + '/liquid-glass/');
      assert.equal(await state(page), 'on');
      await page.goto(base + '/no-glass/');
      await openSettings(page);
      assert.equal(await page.locator('.glass-setting, [data-jy-glass]').count(), 0);
      assert.deepEqual(errors, []);
      await page.close();
    }
    console.log('PASS seven themes, light/dark, both viewports, material-only scope, and independent settings');
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
