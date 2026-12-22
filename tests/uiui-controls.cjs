const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const { openSettings } = require('./select-style.cjs');
const base = process.argv[2] || 'http://127.0.0.1:8224';

(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/chromium', args: ['--no-sandbox'] });
  try {
    const page = await browser.newPage({ serviceWorkers: 'block', viewport: {width: 390, height: 844} });
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.route(/^https:\/\//, r => r.abort());
    await page.addInitScript(() => localStorage.setItem('jy-glass', 'on'));
    for (const [path, selector, width] of [
      ['genshin-download', '.download-card', 390],
      ['jlpt-score', '.study-panel', 834],
      ['japanese-mock-exams', '.study-panel', 1032]
    ]) {
      await page.setViewportSize({width, height: 900});
      await page.goto(base + '/' + path + '.html');
      await page.waitForFunction(s => {
        const el = document.querySelector(s);
        return el && getComputedStyle(el).backdropFilter.includes('blur(8px)');
      }, selector);
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), path);
      if (path === 'genshin-download') {
        const tab = page.locator('[data-platform=ios]');
        await tab.press('Enter');
        assert.equal(await tab.getAttribute('aria-selected'), 'true');
        await page.locator('.platform-tabs .jy-choice-lens').waitFor({state:'detached'});
      }
      console.log('PASS', path, width);
    }
    await page.setViewportSize({width: 1366, height: 900});
    await page.goto(base + '/');
    await openSettings(page);
    for (const group of ['.mode-switch', '.language-switch', '.swatches', '.glass-switch']) {
      const item = page.locator(group + ' button').last();
      await item.waitFor();
      assert.ok(await item.evaluate(el => {
        el.click();
        return !!el.parentElement.querySelector('.jy-choice-lens');
      }), group);
    }
    await page.locator('.glass-switch [data-glass=off]').click();
    await page.waitForFunction(() => !document.querySelector('.jy-choice-lens,feDisplacementMap'));
    assert.equal(await page.locator('html').getAttribute('data-glass'), 'off');
    assert.deepEqual(errors, []);
    console.log('PASS settings and cleanup');
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });
