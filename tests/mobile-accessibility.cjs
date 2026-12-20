const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const base = process.argv[2] || 'http://127.0.0.1:8000';

async function checkTheme(browser, style) {
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, serviceWorkers: 'block'
  });
  await page.route(/^https:/, route => route.abort());
  await page.addInitScript(value => localStorage.setItem('jy-style', value), style);
  await page.goto(base + '/');
  const tap = key => page.locator('[data-dock="' + key + '"]').tap();
  assert.equal(await page.locator('html').getAttribute('data-style'), style);
  const small = await page.evaluate(() => {
    const ids = window.JYCatalog.filter(item => item.home).map(item => item.id);
    localStorage.setItem('jy-recent', JSON.stringify(ids.slice(0, 1)));
    localStorage.setItem('jy-favorites', JSON.stringify(ids));
    window.dispatchEvent(new StorageEvent('storage', { key: 'jy-favorites' }));
    return [...document.querySelectorAll('.brand,.filters button,.library-view-controls button,.jt-item,footer a')]
      .filter(el => el.offsetHeight && (el.offsetHeight < 44 || el.offsetWidth < 44)).map(el => el.outerHTML.slice(0, 90));
  });
  assert.deepEqual(small, []);
  await tap('search');
  const chip = page.locator('.js-chip').nth(1);
  await chip.press('Enter');
  assert.ok(await chip.evaluate(el => el.matches(':focus[aria-pressed=true]')));
  const status = page.locator('.js-result-count[role=status][aria-live=polite]');
  assert.equal(parseInt(await status.innerText()), await page.locator('[data-screen=search] .jy-row').count());
  await page.locator('.js-search input').fill('zzzz-nonexistent-9999');
  assert.equal(await status.innerText(), await page.locator('.js-empty').innerText());
  // The dock moves offscreen while a text field owns focus.
  await page.locator('.js-search input').blur();
  await tap('fav');
  await page.waitForFunction(() => !document.getAnimations().some(a => a.animationName === 'jy-row-in'));
  const saved = page.locator('.js-saved .jy-star');
  const count = await saved.count();
  assert.ok(count > 8);
  const second = await saved.nth(1).elementHandle();
  await saved.first().press('Enter');
  assert.equal(await saved.count(), count - 1);
  assert.ok(await second.evaluate(el => el === document.activeElement));
  assert.ok(await page.locator('.js-saved .jy-row').evaluateAll(rows => rows.every(row =>
    getComputedStyle(row).opacity === '1' && getComputedStyle(row).animationName === 'none')));
  const recent = page.locator('[data-screen=fav] .js-list:not(.js-saved) .jy-star').first();
  assert.equal(await recent.getAttribute('aria-pressed'), 'false');
  await recent.press('Enter');
  assert.equal(await saved.count(), count);
  assert.ok(await recent.evaluate(el => el.matches(':focus[aria-pressed=true]')));
  await page.evaluate(() => {
    while (document.querySelector('.js-saved .jy-star')) {
      const el = document.querySelector('.js-saved .jy-star');
      el.focus();
      el.click();
      if (el.isConnected) throw Error('Favorite was not removed');
    }
  });
  assert.ok(await page.locator('.jy-clear').evaluate(el => el.matches(':focus')));
  await tap('set');
  const option = page.locator('[data-proxy="mode:1"]');
  await option.press('Enter');
  await page.waitForTimeout(300);
  assert.ok(await option.evaluate(el => el.matches(':focus[aria-pressed=true]')));
  await page.close();
  console.log('PASS', style, 'targets, search status, focus, saved and recent items');
}

async function checkContrast(page) {
  await page.goto(base + '/');
  for (const style of ['classic', 'tech']) {
    const failures = await page.evaluate(style => {
      const click = selector => document.querySelector(selector).click();
      click('[data-style-choice=' + style + ']');
      const ctx = document.createElement('canvas').getContext('2d');
      function luminance(color) {
        ctx.fillStyle = color;
        ctx.fillRect(0, 0, 1, 1);
        const [r,g,b] = ctx.getImageData(0, 0, 1, 1).data;
        const linear = v => v <= 10 ? v / 3294.6 : ((v / 255 + .055) / 1.055) ** 2.4;
        return .2126 * linear(r) + .7152 * linear(g) + .0722 * linear(b);
      }
      const failures = [];
      for (const mode of ['light', 'dark']) {
        click('[data-mode=' + mode + ']');
        for (const accent of ['blue', 'violet', 'green', 'orange']) {
          click('[data-accent-choice=' + accent + ']');
          const selectors = style === 'classic' ? ['.resource-tag', '.hero-action', '.filters button.active'] : ['.hero-action'];
          for (const selector of selectors) {
            const el = document.querySelector(selector);
            const fg = luminance(getComputedStyle(el).color);
            const surface = el.matches('.resource-tag') ? el.closest('.resource-card') : el;
            const bg = luminance(getComputedStyle(surface).backgroundColor);
            const ratio = (Math.max(fg, bg) + .05) / (Math.min(fg, bg) + .05);
            if (ratio < 4.5) failures.push({style, mode, accent, selector, ratio});
          }
        }
      }
      return failures;
    }, style);
    assert.deepEqual(failures, []);
  }
  console.log('PASS button and label contrast');
}

(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/chromium' });
  try {
    for (const theme of ['tech','classic','mecha','blackgold','columbina','furina','mtf']) await checkTheme(browser, theme);
    const page = await browser.newPage({ viewport: { width: 320, height: 710 }, isMobile: true, hasTouch: true, reducedMotion: 'reduce', serviceWorkers: 'block' });
    for (const file of ['computer-tools-windows','endfield','minecraft']) {
      await page.goto(base + '/' + file + '.html');
      assert.ok(await page.locator('.hub-card').evaluateAll(cards => cards.length && cards.every(card => card.scrollWidth <= card.clientWidth + 1)), file);
    }
    console.log('PASS narrow cards');
    for (const [file, selector] of [['dev-resources', '.catalog-nav a'], ['minecraft-china', '.platform-tabs button']]) {
      await page.goto(base + '/' + file + '.html');
      assert.ok(await page.locator(selector).evaluateAll(controls => controls.length &&
        controls.every(el => el.offsetHeight >= 44 && el.offsetWidth >= 44)), file);
    }
    console.log('PASS narrow navigation and platform targets');
    await checkContrast(page);
  } finally { await browser.close(); }
})();
