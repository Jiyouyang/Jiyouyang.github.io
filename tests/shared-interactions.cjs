const assert = require('node:assert/strict');
const fs = require('node:fs');
const { chromium } = require('playwright');
const { openSettings, closeSettings, selectStyle, selectSetting } = require('./select-style.cjs');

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
      if (style !== 'tech') {
        const feedback = await page.locator('[data-style-choice="' + style + '"]').evaluate(button => {
          button.click();
          return getComputedStyle(button.querySelector('.jy-sweep')).animationName;
        });
        assert.equal(feedback, 'jy-sweep');
        await selectSetting(page, '[data-mode=dark]');
      }
      await closeSettings(page);
      assert.equal(await page.locator('html').getAttribute('data-style'), style);
      assert.equal(await page.locator('.hud').count(), Number(style === 'tech'));
      assert.equal(await page.locator('.site-status').count(), Number(style !== 'tech'));
      if (style !== 'tech') {
        assert.ok(await page.locator('.site-status').isVisible());
        assert.equal(Number(await page.locator('.site-status [data-hud=modules]').textContent()),
          await page.evaluate(() => window.JYCatalog.filter(item => item.home).length));
        assert.match(await page.locator('.site-status [data-hud=time]').textContent(), /^\d{2}:\d{2}:\d{2}$/);
      }
      assert.equal(await page.locator('.jy-ticker').count(), 1);
      const links = page.locator('.jt-set:first-child a');
      assert.deepEqual(await links.evaluateAll(items => items.map(el => el.getAttribute('href'))),
        await page.evaluate(() => window.JYCatalog.filter(item => item.home).map(item => item.url)));
      const playState = () => page.locator('.jt-track').evaluate(el => getComputedStyle(el).animationPlayState);
      await page.evaluate(() => {
        Object.defineProperty(document, 'hidden', { value: true, configurable: true });
        document.dispatchEvent(new Event('visibilitychange'));
      });
      assert.equal(await playState(), 'paused');
      await page.evaluate(() => {
        delete document.hidden;
        document.dispatchEvent(new Event('visibilitychange'));
      });
      await page.mouse.move(0, 0);
      assert.equal(await playState(), 'running');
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
        return el.querySelector('.jy-sweep') !== null;
      });
      assert.equal(sweep, false, 'Keep the sliding selection without the click sweep');
      const filtered = page.locator('#resource-grid .resource-card').first();
      await filtered.scrollIntoViewIfNeeded();
      await page.locator('#resource-grid .resource-card[data-rv].jy-in').first().waitFor();
      await page.keyboard.press('Control+k');
      assert.ok(await page.locator('#jy-palette').isVisible());
      if (style !== 'tech') {
        const paletteFocus = await page.locator('#jy-palette .jp-item[aria-selected="true"]').evaluate(el => getComputedStyle(el).outlineStyle);
        assert.equal(paletteFocus, 'solid');
        const placeholder = await page.locator('#jy-palette-input').evaluate(el => getComputedStyle(el, '::placeholder').color);
        assert.match(placeholder, /color\(srgb/);
      }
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
          if (tab && style !== 'tech') {
            const selectedLine = await tab.evaluate(el => getComputedStyle(el).boxShadow);
            assert.match(selectedLine, /inset/);
          }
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
    // The ticking clock should update its text without replacing page elements.
    const clock = page.locator('[data-hud="time"]');
    const clockText = await clock.evaluateHandle(el => el.firstChild);
    const initial = await clock.textContent();
    await page.waitForFunction(value => document.querySelector('[data-hud="time"]').textContent !== value, initial);
    assert.ok(await clock.evaluate((el, original) => el.firstChild === original, clockText));
    await clockText.dispose();
    assert.deepEqual(errors, []);
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
