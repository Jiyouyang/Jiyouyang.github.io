const assert = require('node:assert/strict');
const fs = require('node:fs');
const { chromium } = require('playwright');
const base = process.argv[2] || 'http://127.0.0.1:8000';
const sizes = [[834,1210],[1210,834],[1032,1376],[1376,1032],[744,1024],[507,1024]];

async function checkLayout(page, label, width, height) {
  await page.setViewportSize({width, height});
  const errors = await page.evaluate(() => {
    const errors = [];
    const box = el => el.getBoundingClientRect();
    const visible = el => el.offsetWidth && el.offsetHeight;
    const dock = document.querySelector('.jy-dock');
    const settings = document.querySelector('#settings-trigger');
    if (document.documentElement.scrollWidth > innerWidth) errors.push('page overflow');
    if (!!visible(dock) !== (innerWidth <= 700) || !!visible(settings) !== (innerWidth > 700)) errors.push('navigation mode');
    const targets = [...document.querySelectorAll('.nav button, .nav .back')].filter(visible);
    for (const el of targets) {
      const r = box(el);
      if (r.left < 0 || r.right > innerWidth || r.width < 43.9 || r.height < 43.9) errors.push([el.className,r.width,r.height]);
    }
    const crumbs = document.querySelector('.crumbs');
    if (crumbs && targets.some(el => box(el).left < box(crumbs).right && box(el).right > box(crumbs).left)) errors.push('breadcrumb collision');
    for (const el of document.querySelectorAll('.hub-card,.resource-card,.platform-tabs,.download-card,.nav,.toolbar')) {
      if (visible(el) && el.scrollWidth > el.clientWidth + 3) errors.push([el.className,el.scrollWidth-el.clientWidth]);
    }
    return errors;
  });
  if (errors.length) console.log('FAIL', label, width, errors.slice(0, 4));
  return errors.length;
}
(async () => {
  const browser = await chromium.launch({executablePath:'/usr/bin/chromium'});
  try {
    const page = await browser.newPage({ viewport:{width:834,height:1210}, isMobile:true, hasTouch:true, reducedMotion:'reduce', serviceWorkers:'block' });
    page.setDefaultTimeout(45000);
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    let failures = 0;
    if (!process.argv.includes('--home')) {
      const files = fs.readdirSync('.').filter(f => f.endsWith('.html'));
      for (const file of files) {
        await page.goto(base + '/' + file);
        for (const size of sizes) failures += await checkLayout(page, file, ...size);
      }
      console.log('Checked', files.length, 'pages at', sizes.length, 'sizes');
    }
    await page.route(/^https:/, route => route.abort());
    for (const path of ['/', '/no-glass/', '/liquid-glass/']) {
      await page.goto(base + path);
      for (const theme of path === '/' ? ['tech','classic','mecha','blackgold','columbina','furina','mtf'] : ['tech']) {
        await page.evaluate(value => document.querySelector('[data-style-choice=' + value + ']').click(), theme);
        for (const size of sizes) failures += await checkLayout(page, theme, ...size);
        await page.setViewportSize({width:834,height:1210});
        assert.equal(await page.locator('#search').evaluate(el => getComputedStyle(el).fontSize), '16px');
        assert.equal(await page.locator('#resource-grid').evaluate(el => getComputedStyle(el).gridTemplateColumns.split(' ').length), 2);
        await page.locator('[data-library-view=list]').evaluate(button => button.click());
        assert.equal(await page.locator('#resource-grid').evaluate(el => getComputedStyle(el).gridTemplateColumns.split(' ').length), 1);
        await page.locator('[data-library-view=cards]').evaluate(button => button.click());
        await page.locator('#settings-trigger').tap();
        await page.locator('#settings[open]').waitFor();
        await page.setViewportSize({width:1376,height:1032});
        assert.ok(await page.locator('#settings').evaluate(el => el.scrollWidth <= el.clientWidth && el.getBoundingClientRect().bottom <= innerHeight));
        await page.keyboard.press('Escape');
        await page.locator('#settings').waitFor({state:'hidden'});
        await page.keyboard.press('Meta+k');
        await page.locator('#jy-palette[open]').waitFor();
        await page.keyboard.press('Escape');
        await page.locator('#jy-palette').waitFor({state:'hidden'});
        console.log('Checked', path, theme);
      }
    }
    assert.deepEqual(errors, []);
    assert.equal(failures, 0);
  } finally { await browser.close(); }
})();
