// Run with a local server URL. Each edition starts with a clean browser profile.
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const { openSettings, closeSettings, selectStyle, selectSetting } = require('./select-style.cjs');
const origin = process.argv[2] || 'http://127.0.0.1:8765';
const style = (page, name) => selectStyle(page, '[data-style-choice="' + name + '"]');

async function check(browser, route, width) {
  const page = await browser.newPage({
    viewport: { width, height: 850 }, hasTouch: width <= 700,
    serviceWorkers: 'block', reducedMotion: 'reduce', ignoreHTTPSErrors: true
  });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.route('**/*', request => request.request().url().startsWith(origin) ? request.continue() : request.abort());
  const html = page.locator('html');
  const cover = page.locator('.folio-cover');
  const chapter = name => page.locator('body[data-folio-page="' + name + '"]').waitFor({ state: 'attached' });
  await page.goto(origin + route);
  assert.equal(await html.getAttribute('data-style'), 'tech');
  await openSettings(page);
  await style(page, 'folio');
  assert.equal(await html.getAttribute('data-accent'), 'orange');
  assert.equal(await html.getAttribute('data-theme'), 'light');
  assert.equal(await html.getAttribute('data-glass'), 'off');
  assert.equal(await page.locator('.glass-setting').count(), Number(route !== '/no-glass/'));
  await closeSettings(page);
  await chapter('top');
  assert.equal(await cover.count(), 1);
  assert.equal(await page.locator('.jt-item:visible').count(), 16);
  await cover.locator('button').last().click();
  assert.match(await cover.textContent(), /02 \/ 03/);
  await cover.locator('button').last().press('ArrowLeft');
  assert.match(await cover.textContent(), /01 \/ 03/);
  const print = page.locator('.folio-print');
  const rect = await print.boundingBox();
  const y = rect.y + rect.height / 2;
  const x = rect.x + rect.width * .8;
  if (width <= 700) {
    const session = await page.context().newCDPSession(page);
    for (const [type, dx] of [['touchStart',0], ['touchMove',60], ['touchMove',110], ['touchEnd',null]]) {
      await session.send('Input.dispatchTouchEvent', { type, touchPoints: dx === null ? [] : [{ x: x - dx, y }] });
    }
  } else {
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x - 100, y);
    await page.mouse.up();
  }
  await cover.getByText(/02 \/ 03/).waitFor();
  for (const [lang, name] of [['en','Tidal letters'], ['ja','潮の便り'], ['zh-TW','潮水來信'], ['zh-CN','潮水来信']]) {
    await page.evaluate(lang => document.querySelector('[data-language="' + lang + '"]').click(), lang);
    assert.ok((await cover.textContent()).includes(name));
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, lang);
  }
  await page.locator('.hero-action').click();
  await chapter('resources');
  assert.equal(await cover.isVisible(), false);
  await page.locator('#resource-grid [data-library-action="favorite"]').first().click();
  await page.locator('.folio-index a[href="#favorites-section"]').click();
  await chapter('favorites-section');
  await page.locator('.favorite-link').first().waitFor();
  await page.goBack();
  await chapter('resources');
  await page.reload();
  await chapter('resources');
  await page.locator('.folio-index a[href="#featured-title"]').click();
  await chapter('featured-title');
  assert.ok(await page.locator('#featured-title').isVisible());
  if (width <= 700) {
    await page.locator('[data-dock="search"]').click();
    await page.locator('.js-search input').fill('投屏');
    await page.locator('.jy-row .jp-title').filter({ hasText: 'scrcpy' }).first().waitFor();
    await page.locator('[data-screen=search] .folio-close').click();
    await page.locator('.jy-screen[data-pos=center]').waitFor({state:'hidden'});
    await chapter('featured-title');
  } else {
    await page.keyboard.press('/');
    await page.locator('#jy-palette-input').fill('投屏');
    await page.locator('#jy-palette-list .jp-title').filter({hasText:'scrcpy'}).first().waitFor();
    await page.keyboard.press('Escape');
  }
  await openSettings(page);
  await selectSetting(page, '[data-mode=dark]');
  await style(page, 'tech');
  assert.equal(await page.locator('.folio-cover,.folio-index,.folio-close,.folio-pager,.folio-contents,body[data-folio-page]').count(), 0);
  assert.equal(await html.getAttribute('data-accent'), 'graphite');
  await style(page, 'folio');
  assert.equal(await html.getAttribute('data-theme'), 'dark');
  await closeSettings(page);
  await page.goto(origin + route + '?c=learning');
  await chapter('resources');
  assert.ok(await page.locator('.filters [data-category=learning].active').isVisible());
  assert.equal(await html.getAttribute('data-theme'), 'dark');
  assert.deepEqual(errors, []);
  console.log('PASS Folio', route, width);
  await page.close();
}

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium', args: ['--no-sandbox'] });
  try {
    await check(browser, '/', 390);
    await check(browser, '/no-glass/', 320);
    await check(browser, '/liquid-glass/', 1280);
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
