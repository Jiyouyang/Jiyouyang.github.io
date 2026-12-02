const assert = require('node:assert/strict');
const fs = require('node:fs');
const { chromium } = require('playwright');
const { openSettings, closeSettings, selectStyle } = require('./select-style.cjs');

const styles = ['classic', 'mecha', 'blackgold', 'columbina', 'furina', 'mtf', 'tech'];
const downloadPages = fs.readdirSync('.').filter(file =>
  file.endsWith('.html') && fs.readFileSync(file, 'utf8').includes('class="download-card"'));
const base = process.argv[2] || 'http://127.0.0.1:8767';

(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/chromium', args: ['--no-sandbox'] });
  try {
    const page = await browser.newPage({ serviceWorkers: 'block' });
    await page.route(/^https:\/\//, route => route.abort());
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.goto(base);
    for (const style of styles) {
      await page.setViewportSize({ width: 1200, height: 880 });
      await page.emulateMedia({ reducedMotion: 'no-preference' });
      await openSettings(page);
      await selectStyle(page, '[data-style-choice="' + style + '"]');
      await closeSettings(page);
      assert.equal(await page.locator('html').getAttribute('data-style'), style);
      assert.equal(await page.locator('.hud').count(), Number(style === 'tech'));
      assert.equal(await page.locator('.jy-ticker').count(), 1);
      const links = page.locator('.jt-set:first-child a');
      assert.deepEqual(await links.evaluateAll(items => items.map(el => el.getAttribute('href'))),
        await page.evaluate(() => window.JYCatalog.filter(item => item.home).map(item => item.url)));
      await links.first().focus();
      assert.equal(await page.locator('.jt-track').evaluate(el => getComputedStyle(el).animationPlayState), 'paused');
      const card = page.locator('#resource-grid .resource-card').first();
      await card.hover();
      if (style !== 'tech') {
        await card.locator('.jy-pointer-light').waitFor({ state: 'attached' });
        assert.equal(await card.locator('.jy-hover-scan').evaluate(el => getComputedStyle(el).animationName), 'jy-scan');
      }
      const sweep = await page.locator('.filters [data-category="learning"]').evaluate(el => {
        el.click();
        return getComputedStyle(el.querySelector('.jy-sweep')).animationName;
      });
      assert.equal(sweep, 'jy-sweep');
      await page.keyboard.press('Control+k');
      assert.ok(await page.locator('#jy-palette').isVisible());
      await page.keyboard.press('Escape');

      await page.setViewportSize({ width: 320, height: 790 });
      await page.emulateMedia({ reducedMotion: 'reduce' });
      assert.equal(await page.locator('.jt-track').evaluate(el => getComputedStyle(el).animationName), 'none');
      await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
      await page.locator('[data-dock="search"]').click();
      await page.locator('.jy-screen[data-screen="search"][data-pos="center"]').waitFor();
      await page.locator('[data-dock="home"]').click();

      for (const file of downloadPages) {
        await page.goto(base + '/' + file);
        const bar = page.locator('.jy-dlbar');
        await bar.waitFor();
        const tabs = await page.locator('.platform-tabs [data-platform]').all();
        for (const tab of tabs.length ? tabs : [null]) {
          if (tab) await tab.click();
          const visible = page.locator('.download-button[href]:visible');
          assert.equal(Number((await bar.locator('[data-k="n"]').innerText()).match(/\d+/)[0]), await visible.count(), style + '/' + file);
          if (tab) assert.equal(await bar.locator('[data-k="p"]').innerText(), (await tab.getAttribute('data-platform')).toUpperCase());
          assert.ok(await visible.evaluateAll(links => links.every(a => {
            const host = new URL(a.href).hostname.replace(/^www\./, '');
            const box = a.getBoundingClientRect();
            return a.dataset.host === host && getComputedStyle(a, '::after').content.includes(host) &&
              box.left >= -1 && box.right <= innerWidth + 1 && a.scrollWidth <= a.clientWidth + 1;
          })), style + '/' + file + ' download bounds or domain');
        }
      }
      await page.goto(base);
      console.log('PASS ' + style + ': homepage, phone navigation, all download pages and platforms');
    }
    assert.deepEqual(errors, []);
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
