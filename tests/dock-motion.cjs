const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const base = process.argv[2] || 'http://127.0.0.1:8000';
const themes = ['tech', 'classic', 'mecha', 'blackgold', 'columbina', 'furina', 'mtf'];

async function check(browser, edition, theme, glass, reduce) {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true,
    isMobile: true, serviceWorkers: 'block', reducedMotion: reduce ? 'reduce' : 'no-preference' });
  page.setDefaultTimeout(8000);
  await page.route(/^https:\/\//, route => route.abort());
  await page.addInitScript(({ edition, theme, glass }) => {
    localStorage.setItem('jy-style', theme);
    const key = edition === '/liquid-glass' ? 'jy-glass-edition' : 'jy-glass';
    localStorage.setItem(key + (theme === 'tech' ? '' : '-' + theme), glass ? 'on' : 'off');
  }, { edition, theme, glass });
  await page.goto(base + edition + '/');
  const dock = page.locator('.jy-dock');
  const tab = key => dock.locator('[data-dock="' + key + '"]');
  await dock.waitFor();
  assert.equal(await page.locator('html').getAttribute('data-style'), theme);
  if (glass && !reduce) await page.waitForFunction(() => document.documentElement.style.getPropertyValue('--uiui-slide'));
  await page.evaluate(() => {
    window.motion = [];
    for (const name of ['transitionrun', 'animationstart']) document.addEventListener(name, e => {
      if (e.target.closest('.jy-dock') || e.target.matches('#jy-screens,.jy-screen,.jy-row'))
        motion.push(e.propertyName || e.animationName);
    });
    const dock = document.querySelector('.jy-dock');
    new MutationObserver(records => {
      if (records.some(r => r.oldValue !== null || dock.hasAttribute('data-glass-moving'))) motion.push('lens');
    }).observe(dock, { attributes: true, attributeOldValue: true, attributeFilter: ['data-glass-moving'] });
  });
  for (const [dest, key] of [['set', 'Enter'], ['search', 'Space'], ['home', 'Escape']]) {
    if (key === 'Escape') await page.keyboard.press(key);
    else await tab(dest).press(key);
    await dock.locator('[data-dock="' + dest + '"][aria-current=page]').waitFor();
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))));
    assert.deepEqual(await page.evaluate(() => window.motion), [], theme + ' ' + key);
  }
  // First pointer action after keyboard use must restore normal press feedback.
  const rect = await tab('fav').boundingBox();
  const client = await page.context().newCDPSession(page);
  await client.send('Input.dispatchTouchEvent', { type: 'touchStart',
    touchPoints: [{ x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 }] });
  assert.equal(await dock.getAttribute('data-instant'), null);
  if (!glass) {
    const [duration, curve, scale] = await dock.evaluate(el => {
      const marker = getComputedStyle(el, '::before');
      const svg = el.querySelector('[data-dock=fav] svg');
      for (const anim of svg.getAnimations()) anim.finish();
      return [marker.transitionDuration, marker.transitionTimingFunction, getComputedStyle(svg).scale];
    });
    if (!reduce) {
      assert.equal(duration.split(',')[0], '0.2s');
      assert.equal(curve.split(')')[0], 'cubic-bezier(0.23, 1, 0.32, 1');
      assert.equal(scale, '0.97');
    } else assert.ok(['none', '1'].includes(scale));
  }
  await client.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  assert.equal(await dock.locator('[data-pressed]').count(), 0);
  await dock.locator('[data-dock=fav][aria-current=page]').waitFor();
  await tab('set').tap();
  await tab('home').tap();
  await dock.locator('[data-dock=home][aria-current=page]').waitFor();
  await page.waitForTimeout(300);
  if (!glass) {
    const moved = await page.evaluate(() => motion.includes('transform') || motion.includes('scale'));
    assert.equal(moved, !reduce);
    assert.equal(await dock.evaluate(el => new DOMMatrix(getComputedStyle(el, '::before').transform).m41), 0);
  }
  await page.close();
  console.log('PASS', edition || '/', theme, glass ? 'glass' : reduce ? 'reduced' : 'normal');
}

(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/chromium', args: ['--enable-unsafe-swiftshader'] });
  try {
    for (const theme of themes) await check(browser, '', theme, false, false);
    for (const theme of ['tech', 'classic']) {
      await check(browser, '/no-glass', theme, false, true);
      await check(browser, '/liquid-glass', theme, true, false);
    }
  } finally { await browser.close(); }
})();
