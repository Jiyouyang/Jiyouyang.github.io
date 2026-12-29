const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const base = process.argv[2] || 'http://127.0.0.1:8000';
const hint = '搜名称或用途，例如：投屏';
const cases = [
  ['用药记录', 'https://hrt-tracker.jiyouyang36.workers.dev/', '外部项目'],
  ['投屏', 'https://github.com/Genymobile/scrcpy', '外部官网'],
  ['估分', 'jlpt-score.html', '站内工具'],
  ['错题', 'japanese-mock-exams.html', '站内工具'],
  ['日语学习', 'japanese.html', '资源专区'],
  ['SteamDB', 'https://steamdb.info/', '第三方网站'],
  ['Homebrew', 'https://brew.sh/', '外部项目']
];

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium', args: ['--no-sandbox'] });
  try {
    for (const route of ['/', '/liquid-glass/', '/no-glass/']) {
      const page = await browser.newPage({ viewport: {width: 1280, height: 840}, reducedMotion: 'reduce', serviceWorkers: 'block' });
      page.setDefaultTimeout(5000);
      const errors = [];
      page.on('pageerror', e => errors.push(e.message));
      await page.route('**/*', r => r.request().url().startsWith(base + '/') ? r.continue() : r.abort());
      await page.goto(base + route);
      assert.deepEqual(errors, []);
      const home = page.locator('#search');
      assert.equal(await home.getAttribute('placeholder'), '搜索资源名称或用途');
      await home.fill('投屏');
      assert.equal(await page.locator('#resource-grid .source-badge').first().innerText(), '资源专区');
      await home.fill('');
      await page.keyboard.press('Control+k');
      const palette = page.locator('#jy-palette-input');
      await palette.waitFor();
      for (const [term, path, label] of cases) {
        await palette.fill(term);
        const href = path.startsWith('https:') ? path : route + path;
        const row = page.locator('#jy-palette a[href="' + href + '"]');
        assert.equal(await row.locator('.jp-sub b').innerText(), label);
        assert.equal(await row.getAttribute('target'), path.startsWith('https:') ? '_blank' : null);
      }
      await page.keyboard.press('Escape');
      await page.setViewportSize({width: 320, height: 600});
      await page.evaluate(() => window.scrollTo({top: 0, behavior: "instant"}));
      await page.locator('[data-dock="search"]').click();
      const mobile = page.locator('.js-search input');
      assert.equal(await mobile.getAttribute('placeholder'), hint);
      assert.equal(await home.getAttribute('placeholder'), hint);
      for (const [term, path, label] of cases) {
        await mobile.fill(term);
        const row = page.locator('[data-screen="search"] a[href="' + (path.startsWith('https:') ? path : route + path) + '"]');
        assert.equal(await row.locator('.jp-sub b').innerText(), label);
        assert.ok(await row.locator('.jp-sub b').evaluate(el => el.offsetWidth <= el.parentElement.clientWidth));
      }
      // The active mobile panel already owns search. Don't stack the legacy dialog.
      await mobile.fill('投屏');
      await page.keyboard.press('Control+k');
      assert.equal(await page.locator('dialog[open]').count(), 0);
      await page.keyboard.press('/');
      assert.equal(await mobile.inputValue(), '投屏/');
      await mobile.fill('投屏');
      await page.locator('[data-screen=search] [data-star=scrcpy]').click();
      const before = page.url();
      await page.setViewportSize({ width: 701, height: 390 });
      await page.waitForFunction(() => !history.state?.jyScreen && !document.querySelector('main').inert);
      assert.equal(page.url(), before);
      await page.setViewportSize({ width: 700, height: 844 });
      await page.locator('[data-dock=fav]').click();
      await page.locator('[data-screen=fav] [data-star=scrcpy][aria-pressed=true]').waitFor();
      await page.locator('[data-dock=set]').click();
      for (const key of ['Control+k', 'Meta+k', '/']) {
        await page.keyboard.press(key);
        assert.equal(await page.locator('dialog[open]').count(), 0, key);
      }
      await page.locator('[data-dock=home]').click();
      await page.locator('[data-dock=home][aria-current=page]').waitFor();
      assert.equal(await page.locator('main[inert]').count(), 0);
      assert.equal(page.url(), before);
      await page.locator('[data-dock=search]').click();
      assert.equal(await mobile.inputValue(), '投屏');
      await page.goBack();
      await page.locator('[data-dock=home][aria-current=page]').waitFor();
      await page.keyboard.press('Control+k');
      await palette.waitFor();
      await page.keyboard.press('Escape');
      assert.deepEqual(errors, []);
      await page.close();
      console.log('PASS', route, 'desktop and mobile destinations');
    }
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
