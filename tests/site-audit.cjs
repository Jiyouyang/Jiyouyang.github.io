// Check the frame in which a control changes, as well as its settled state.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const base = process.argv[2] || 'http://127.0.0.1:8235';
const styles = ['tech', 'classic', 'mecha', 'blackgold', 'columbina', 'furina', 'mtf'];

(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/chromium', args: ['--disable-webgl'] });
  try {
    for (const style of styles) {
      const page = await browser.newPage({
        viewport: { width: 320, height: 740 }, serviceWorkers: 'block', isMobile: true, hasTouch: true
      });
      const errors = [];
      page.on('pageerror', error => errors.push(error.message));
      await page.route(/^https:/, route => route.abort());
      await page.addInitScript(name => localStorage.setItem('jy-style', name), style);
      await page.goto(base + '/');
      assert.equal(await page.locator('html').getAttribute('data-style'), style);
      const search = page.locator('#search');
      assert.ok(await search.evaluate(el => el.offsetHeight >= 44 && parseFloat(getComputedStyle(el).fontSize) >= 16));
      await search.fill('Minecraft'.repeat(40));
      assert.equal(await page.locator('#resource-grid .resource-card').count(), 0);
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 320);
      assert.ok(await search.evaluate(el => {
        for (const query of ['mine', '', 'mine']) {
          el.value = query;
          el.dispatchEvent(new Event('input', { bubbles: true }));
          const cards = [...document.querySelectorAll('#resource-grid .resource-card')];
          if (!cards.length || cards.some(card => {
            const css = getComputedStyle(card);
            return css.opacity !== '1' || css.animationName !== 'none' || !card.href;
          })) return false;
        }
        el.blur();
        return true;
      }), style);
      await page.keyboard.press('?');
      assert.ok(await page.locator('#jy-help').evaluate(el => el.open && getComputedStyle(el).animationName === 'none'));
      await page.keyboard.press('Escape');
      const star = page.locator('#resource-grid [data-library-action=favorite]').first();
      await star.press('Enter');
      await page.waitForTimeout(150);
      assert.equal(await page.locator('#library-toast.visible[role=status]').count(), 1);
      assert.equal(await page.locator('#jy-toast.show, .jy-sweep').count(), 0);
      // The dock hides while reading downward. Keyboard focus must reveal it.
      const settings = page.locator('[data-dock=set]');
      await settings.focus();
      assert.ok(await settings.evaluate(el => !el.closest('.jy-dock').classList.contains('away')));
      await settings.tap();
      const opt = page.locator('[data-proxy="accent:1"]');
      await opt.focus();
      assert.ok(await opt.evaluate(async el => {
        el.click();
        if (el.getAttribute('aria-pressed') !== 'true') return false;
        await new Promise(resolve => setTimeout(resolve, 250));
        return document.activeElement === el && el.parentElement.querySelectorAll('[aria-pressed=true]').length === 1;
      }), style);
      assert.deepEqual(errors, []);
      await page.close();
      console.log('PASS', style);
    }
    const page = await browser.newPage({ viewport: { width: 320, height: 740 }, serviceWorkers: 'block' });
    await page.route(/^https:/, route => route.abort());
    await page.goto(base + '/genshin-download.html');
    const link = page.locator('#download-link');
    await link.evaluate(el => el.addEventListener('click', event => event.preventDefault()));
    await link.press('Enter');
    assert.equal(await page.locator('.jy-fire').count(), 0);
    await page.goto(base + '/japanese-mock-exams.html');
    await page.locator('#exam-rows .exam-link').first().click();
    await page.locator('#exam-edit').click();
    await page.locator('#exam-form [name=title]').fill('W'.repeat(160));
    await page.locator('#exam-form [name=source]').fill('W'.repeat(400));
    assert.ok(await page.locator('#exam-editor').evaluate(el => el.scrollWidth <= el.clientWidth));
    await page.locator('#exam-cancel').click();
    console.log('PASS keyboard download, long exam inputs');
  } finally {
    await browser.close();
  }
})();
