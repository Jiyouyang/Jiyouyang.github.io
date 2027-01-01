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

// Use real Chromium touch dispatch: moving from an SVG child to its button
// transfers pointer capture. That transfer must not cancel the slide.
async function checkDockDrag(page, client) {
  const dock = page.locator('.jy-dock');
  const points = await dock.locator('button').evaluateAll(buttons => buttons.map(el => {
    const { x, y, width, height } = el.querySelector('svg').getBoundingClientRect();
    return { x: x + width / 2, y: y + height / 2 };
  }));
  const touch = (type, point) => client.send('Input.dispatchTouchEvent', {
    type: 'touch' + type, touchPoints: point ? [point] : []
  });
  const current = () => dock.locator('[aria-current=page]').getAttribute('data-dock');
  await touch('Start', points[0]);
  await touch('Move', points[1]);
  await touch('Move', points[2]);
  await page.waitForFunction(() => parseFloat(document.querySelector('.jy-dock').style.getPropertyValue('--lg-at')) > 1.9);
  assert.equal(await current(), 'home');
  if (await dock.getAttribute('data-uiui-bar') !== null) {
    await page.waitForFunction(require('./native-dock.cjs'), 2);
  } else {
    await page.waitForFunction(points => {
      const lens = document.querySelector('.jy-dock[data-glass-moving] .jy-choice-lens');
      if (!lens) return false;
      const css = getComputedStyle(lens);
      const ctx = document.createElement('canvas').getContext('2d');
      ctx.fillStyle = css.backgroundColor;
      ctx.fillRect(0, 0, 1, 1);
      const alpha = ctx.getImageData(0, 0, 1, 1).data[3];
      const box = lens.getBoundingClientRect();
      // The padded outer icon is slightly off-centre. Like theme-effects,
      // preserve the initial grab offset while travelling between buttons.
      const first = document.querySelector('[data-dock=home]').getBoundingClientRect();
      const expected = first.left + first.width / 2 + points[2].x - points[0].x;
      const target = document.querySelector('[data-dock=fav]').getBoundingClientRect();
      return css.backdropFilter.includes('#jy-lg-refract-') &&
        Math.abs(box.width - target.width - 16) < 2 && css.pointerEvents === 'none' && alpha > 0 && alpha < 128 &&
        Math.abs(box.left + box.width / 2 - expected) < 2;
    }, points);
  }
  await touch('End');
  await page.locator('[data-dock=fav][aria-current=page]').waitFor();
  await touch('Start', points[2]);
  await touch('Move', points[0]);
  await touch('Cancel');
  await page.waitForFunction(() => !document.querySelector('.jy-dock[data-lg-drag]'));
  assert.equal(await current(), 'fav');
  await touch('Start', points[2]);
  await touch('Move', { x: 1, y: points[0].y });
  await touch('End');
  await page.locator('[data-dock=home][aria-current=page]').waitFor();
}

// Exercise the effective filter, not just the inline variable: a more specific
// theme rule can otherwise mask a perfectly valid displacement map.
async function checkLens(browser) {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true, serviceWorkers: 'block' });
  const client = await page.context().newCDPSession(page);
  page.setDefaultTimeout(9000);
  await page.route(/^https:\/\//, route => route.abort());
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.addInitScript(styles => {
    for (const style of styles) localStorage.setItem('jy-glass' + (style === 'tech' ? '' : '-' + style), 'on');
  }, themes);
  const expectLens = selector => page.waitForFunction(selector => {
    const el = document.querySelector(selector);
    return el && getComputedStyle(el).backdropFilter.includes('#jy-lg-refract-');
  }, selector, { timeout: 5000 });
  await page.goto(base + '/');
  for (const theme of themes) {
    await expectLens('.announcement');
    await expectLens(theme === 'tech' ? '.hud' : '.site-status');
    await expectLens('.nav');
    await expectLens('.search');
    await expectLens('.jy-dock');
    await page.waitForFunction(() => document.documentElement.style.getPropertyValue('--uiui-slide'));
    await page.waitForFunction(() => document.querySelectorAll('filter[id^="jy-lg-refract-"] feDisplacementMap').length === 5 &&
      document.querySelectorAll('filter[id^="jy-glass-"] feDisplacementMap').length === 4);
    for (const [selector, field] of [['.hero-tracker','key'],['.resource-card','card'],
        ['.library-icon','icon'],['.update-day > summary','rail']]) {
      const filter = (await surface(page, selector))[4];
      assert.ok(filter.includes('#jy-glass-' + field), [theme, selector, filter].join(' '));
    }
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), theme);
    assert.match((await surface(page, '.jy-dock'))[4], /blur\(5px\)/);
    await checkDockDrag(page, client);
    const next = themes[themes.indexOf(theme) + 1];
    if (next) {
      await openSettings(page);
      await selectStyle(page, '[data-style-choice=' + next + ']');
      await closeSettings(page);
    }
  }
  await page.locator('.announcement > summary').click();
  await page.waitForFunction(() => !document.querySelector('.announcement').style.getPropertyValue('--lg-refract'));
  await page.locator('.announcement > summary').click();
  await expectLens('.announcement');
  await page.setViewportSize({ width: 1366, height: 844 });
  await page.waitForFunction(() => document.querySelectorAll('filter[id^="jy-lg-refract-"] feDisplacementMap').length === 4 &&
    document.querySelectorAll('filter[id^="jy-glass-"] feDisplacementMap').length === 4);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.waitForFunction(() => !document.querySelector('feDisplacementMap'));
  assert.equal(await page.evaluate(() => document.documentElement.style.getPropertyValue('--lg-field-card')), '');
  await page.emulateMedia({ reducedMotion: 'no-preference', contrast: 'more' });
  assert.equal((await surface(page, '.site-status'))[4], 'none');
  await page.emulateMedia({ contrast: 'no-preference' });
  await expectLens('.site-status');
  await page.setViewportSize({ width: 390, height: 844 });
  await page.addInitScript(() => {
    const get = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (type, ...args) {
      return type === 'webgl2' ? null : get.call(this, type, ...args);
    };
  });
  await page.goto(base + '/');
  await page.waitForFunction(() => document.querySelectorAll('filter[id^="jy-lg-refract-"] feDisplacementMap').length === 5 &&
      document.querySelectorAll('filter[id^="jy-glass-"] feDisplacementMap').length === 4);
  await checkDockDrag(page, client);
  await page.goto(base + '/phone-tools.html');
  await expectLens('.jy-dock');
  await openSettings(page);
  await button(page, 'off').click();
  await page.waitForFunction(() => !document.querySelector('feDisplacementMap'));
  assert.deepEqual(errors, []);
  await page.close();
}

(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/chromium', args: ['--no-sandbox','--enable-unsafe-swiftshader'] });
  try {
    await checkLens(browser);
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
          if (theme === 'tech' && width <= 700) {
            const [image, shadow] = await page.locator('.jy-dock').evaluate(dock => {
              const lens = getComputedStyle(dock, '::before');
              return [lens.backgroundImage, lens.boxShadow];
            });
            // Keep the upper highlight without a second gradient or a lower inset shadow.
            assert.equal(image.match(/radial-gradient/g)?.length, 1);
            assert.equal(shadow.match(/inset/g)?.length, 1);
            assert.doesNotMatch(shadow, /-1px/);
            const buttonBackgrounds = await page.locator('.jy-dock button').evaluateAll(buttons =>
              buttons.map(button => getComputedStyle(button).backgroundImage));
            assert.deepEqual(buttonBackgrounds, ['none', 'none', 'none', 'none']);
          }
          const blur = theme === 'tech' ? 'blur(24px)' : 'blur(16px)';
          await page.waitForFunction(({ target, blur }) =>
            getComputedStyle(document.querySelector(target)).backdropFilter.includes(blur), { target: modal, blur });
          const after = await surface(page, modal);
          assert.deepEqual(after.slice(0, 3), before.slice(0, 3), theme + ' ' + mode);
          assert.notEqual(after[5], before[5]);
          const glassCard = await surface(page, '.resource-card');
          assert.deepEqual(glassCard.slice(0, 3), card.slice(0, 3), theme + ' ' + mode);
          assert.match(glassCard[4], /blur\(8px\)/);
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
    const restricted = await browser.newPage({ serviceWorkers: 'block' });
    const errors = [];
    restricted.on('pageerror', error => errors.push(error.message));
    await restricted.addInitScript(() => {
      window.blockedDraws = 0;
      const getContext = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function(type, ...args) {
        if (type === '2d') { window.blockedDraws++; return null; }
        return getContext.call(this, type, ...args);
      };
    });
    await restricted.goto(base + '/liquid-glass/');
    await openSettings(restricted);
    await button(restricted, 'on').click();
    await restricted.waitForFunction(() => window.blockedDraws > 0);
    assert.equal(await restricted.locator('[style*="--lg-refract"]').count(), 0);
    assert.equal((await surface(restricted, '.hud'))[4], 'blur(2px)');
    assert.deepEqual(errors, []);
    await restricted.close();
    console.log('PASS seven themes, light/dark, both viewports, material-only scope, and independent settings');
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
