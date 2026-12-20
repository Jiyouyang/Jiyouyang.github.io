const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const base = process.argv[2] || 'http://127.0.0.1:8000';
const outer = {width: 466, height: 678};
const inner = {width: 890, height: 626};
const rotate = ({width, height}) => ({width: height, height: width});
// CSS viewport simulations based on 3x scaling, not physical-device measurements.
async function resize(page, size) {
  await page.setViewportSize(size);
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
  const state = await page.evaluate(() => {
    const dock = document.querySelector('.jy-dock');
    const box = dock.getBoundingClientRect();
    const list = document.querySelector('[data-pos=center] .js-list');
    return {
      overflow: document.documentElement.scrollWidth - innerWidth,
      buttons: [...dock.querySelectorAll('button')].filter(b => b.offsetHeight >= 44).length,
      centered: Math.abs(box.left + box.right - innerWidth) < 2,
      inside: box.left >= 0 && box.bottom <= innerHeight && box.top > 0,
      settings: document.querySelector('#settings-trigger').offsetWidth,
      columns: list ? getComputedStyle(list).gridTemplateColumns.split(' ').length : 0
    };
  });
  assert.equal(state.overflow, 0, JSON.stringify({size,state}));
  assert.equal(state.buttons, 4);
  assert.ok(state.centered && state.inside, JSON.stringify({size,state}));
  assert.equal(state.settings, 0);
  return state.columns;
}
(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/chromium' });
  try {
    const page = await browser.newPage({ viewport: outer, isMobile: true, hasTouch: true, reducedMotion: 'reduce', serviceWorkers: 'block' });
    page.setDefaultTimeout(45000);
    await page.route(/^https:/, route => route.abort());
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    for (const path of ['/', '/no-glass/', '/liquid-glass/']) {
      await page.goto(base + path);
      for (const theme of path === '/' ? ['tech','classic','mecha','blackgold','columbina','furina','mtf'] : ['tech']) {
        await page.evaluate(theme => document.querySelector('[data-style-choice=' + theme + ']').click(), theme);
        await resize(page, outer);
        const tap = key => page.locator('[data-dock=' + key + ']').tap();
        await tap('search');
        const field = page.locator('.js-search input');
        await field.fill('git');
        await field.blur();
        await page.locator('.jy-dock.away').waitFor({state: 'hidden'});
        for (const size of [inner, rotate(inner), rotate(outer), outer]) {
          const columns = await resize(page, size);
          assert.equal(await field.inputValue(), 'git');
          assert.equal(await page.evaluate(() => window.JYScreens.current()), 1);
          assert.equal(columns, size.width === outer.width ? 1 : 2);
          assert.equal(await page.locator('[data-pos=center] .jy-row').evaluateAll(rows => rows.some(r => r.scrollWidth > r.clientWidth + 1)), false);
        }
        await field.fill('');
        await field.blur();
        await tap('fav');
        await resize(page, inner);
        assert.equal(await page.evaluate(() => window.JYScreens.current()), 2);
        await tap('set');
        await resize(page, outer);
        assert.ok(await page.locator('[data-screen=set] .js-opt').first().isVisible());
        await tap('home');
        await page.waitForFunction(() => window.JYScreens.current() === 0 && !document.querySelector('main').inert);
        console.log('PASS', path, theme);
      }
    }
    assert.deepEqual(errors, []);
  } finally { await browser.close(); }
})();
