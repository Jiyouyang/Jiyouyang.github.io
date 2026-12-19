const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const base = process.argv[2] || 'http://127.0.0.1:8000';

async function search(page, route, theme) {
  await page.goto(base + route);
  assert.equal(await page.locator('html').getAttribute('data-style'), theme);
  assert.equal(await page.locator('#search').evaluate(el => getComputedStyle(el).fontSize), '16px');
  for (const key of ['Control+k', '/']) {
    await page.keyboard.press(key);
    const palette = page.locator('#jy-palette[open]');
    await palette.waitFor();
    assert.deepEqual(await palette.evaluate(el => [getComputedStyle(el).animationName,
      getComputedStyle(el, '::backdrop').animationName]), ['none', 'none']);
    await page.keyboard.press('Escape');
    await palette.waitFor({ state: "hidden" });
    await page.waitForFunction(() => document.body.style.overflow === "");
  }
  const tap = name => page.locator('[data-dock="' + name + '"]').tap();
  await tap('search');
  await page.locator('.js-search input').waitFor();
  const counts = await page.evaluate(() => {
    const input = document.querySelector('.js-search input');
    return ['a', 'ap', 'apple', '', '投屏'].map(value => {
      input.value = value;
      input.dispatchEvent(new Event('input', { bubbles: true }));
      const rows = [...document.querySelectorAll('[data-screen=search] .jy-row')];
      return rows.length && rows.every(row => {
        const css = getComputedStyle(row);
        return css.opacity === '1' && css.animationName === 'none';
      });
    });
  });
  assert.ok(counts.every(Boolean), theme + ' invisible search result');
  for (const selector of ['.js-chip', '.js-opt']) {
    if (selector === '.js-opt') await tap('set');
    await page.locator(selector).first().waitFor();
    assert.ok(await page.locator(selector).evaluateAll(items => items.every(el => el.offsetHeight >= 44)));
  }
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
}

async function platforms(page, route) {
  await page.goto(base + route + 'genshin-download.html#android');
  const group = page.locator('.platform-tabs');
  await page.evaluate(() => {
    window.motionLog = [];
    for (const type of ['animationstart', 'animationend', 'animationcancel']) {
      document.addEventListener(type, event => {
        if (event.animationName === 'jy-swap') motionLog.push([event.target.id, type]);
      });
    }
  });
  await group.locator('[aria-selected=true]').press('ArrowRight');
  await page.waitForURL('**#ios');
  await page.keyboard.press('3');
  await page.waitForURL('**#windows');
  await page.waitForTimeout(150);
  assert.deepEqual(await page.evaluate(() => motionLog), []);
  assert.equal(await group.evaluate(el => getComputedStyle(el, '::before').transitionProperty), 'none');
  // Trigger the third run shortly before the first run used to clear every class.
  await group.locator('[data-platform=ios]').tap();
  await page.waitForTimeout(360);
  await group.locator('[data-platform=windows]').tap();
  await page.waitForTimeout(280);
  await group.locator('[data-platform=android]').tap();
  await page.waitForTimeout(1000);
  const events = await page.evaluate(() => motionLog.filter(([id]) => id === 'platform-art').map(([, type]) => type));
  assert.equal(events.filter(type => type === 'animationstart').length, 3);
  assert.equal(events.at(-1), 'animationend');
  assert.equal(await page.locator('.jy-swap').count(), 0);
  assert.equal(await group.locator('[aria-selected=true]').getAttribute('data-platform'), 'android');
  assert.ok(page.url().endsWith('#android'));
}

(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/chromium', args: ['--enable-unsafe-swiftshader'] });
  try {
    for (const theme of ['tech', 'classic', 'mecha', 'blackgold', 'columbina', 'furina', 'mtf']) {
      const page = await browser.newPage({ viewport: { width: 320, height: 760 }, isMobile: true, hasTouch: true, serviceWorkers: 'block' });
      page.setDefaultTimeout(12000);
      await page.route(/^https:\/\//, route => route.abort());
      await page.addInitScript(style => {
        localStorage.setItem('jy-style', style);
        localStorage.setItem('jy-glass-edition', 'on');
      }, theme);
      await search(page, '/', theme);
      if (theme === 'tech') {
        await platforms(page, '/');
        for (const route of ['/liquid-glass/', '/no-glass/']) {
          await search(page, route, theme);
          await platforms(page, route);
        }
      }
      await page.close();
      console.log('PASS', theme);
    }
  } finally { await browser.close(); }
})();
