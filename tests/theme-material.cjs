const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const { openSettings, closeSettings, selectSetting, selectStyle } = require('./select-style.cjs');

const base = process.argv[2] || 'http://127.0.0.1:3000';
const themes = ['tech', 'classic', 'mecha', 'blackgold', 'columbina', 'furina', 'folio', 'mtf'];
const button = (page, value) => page.locator('.glass-switch [data-glass="' + value + '"]');
const state = page => page.locator('html').getAttribute('data-glass');
const surface = (page, target) => page.locator(target).first().evaluate(el => {
  const css = getComputedStyle(el);
  const { width, height } = el.getBoundingClientRect();
  return [width, height, css.borderRadius, css.backgroundColor, css.backdropFilter, css.boxShadow];
});

// Use real Chromium touch dispatch: moving from an SVG child to its button
// transfers pointer capture. That transfer must not cancel the slide.
async function checkDockDrag(page, client, webgl = true) {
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
  if (webgl) {
    // A loaded module alone doesn't prove that the shader drew any pixels.
    await page.waitForFunction(() => {
      const canvas = document.querySelector('.jy-dock[data-glass-moving] .jy-lens-canvas');
      if (!canvas?.width) return false;
      return canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data.some(v => v > 0);
    });
    // Sample the moving selector just beside the icon. Previously it was
    // alpha 255 even over a transparent bar, hiding cards behind the lens.
    await page.waitForFunction(() => {
      const dock = document.querySelector('.jy-dock');
      const canvas = dock.querySelector('canvas');
      const box = canvas.getBoundingClientRect();
      const button = dock.querySelector('[data-dock=fav]').getBoundingClientRect();
      const x = (button.x + button.width * .75 - box.x) * canvas.width / box.width;
      const y = (button.y + button.height * .5 - box.y) * canvas.height / box.height;
      const alpha = canvas.getContext('2d').getImageData(x, y, 1, 1).data[3];
      return alpha > 0 && alpha < 128;
    });
    assert.equal(await dock.locator('.lg-plate').count(), 0);
  } else {
    assert.match(await dock.evaluate(el => getComputedStyle(el, '::before').backdropFilter), /jy-lg-refract/);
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
    if (theme === 'folio') {
      // The search field is in a separate chapter from the cover.
      await page.locator('.folio-index a[href="#resources"]').click();
      await expectLens('.search');
      await page.locator('.folio-index a[href="#top"]').click();
      await expectLens('.site-status');
    } else {
      await expectLens('.search');
    }
    await expectLens('.jy-dock');
    await page.locator('.jy-dock[data-lens-ready]').waitFor();
    await page.waitForFunction(n => document.querySelectorAll('feDisplacementMap').length === n, theme === 'folio' ? 4 : 5);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), theme);
    assert.match((await surface(page, '.jy-dock'))[4], /blur\(1\.6px\)/);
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
  await page.waitForFunction(() => document.querySelectorAll('feDisplacementMap').length === 4);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.waitForFunction(() => !document.querySelector('feDisplacementMap'));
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
  await page.waitForFunction(() => document.querySelectorAll('feDisplacementMap').length === 6);
  await checkDockDrag(page, client, false);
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
          const blur = theme === 'tech' ? 'blur(4px)' : 'blur(16px)';
          await page.waitForFunction(({ target, blur }) =>
            getComputedStyle(document.querySelector(target)).backdropFilter.includes(blur), { target: modal, blur });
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
    console.log('PASS eight themes, light/dark, both viewports, material-only scope, and independent settings');
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
