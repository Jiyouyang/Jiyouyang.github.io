// Run against a local server. Verify new groups without disabling real gestures.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const base = process.argv[2] || 'http://127.0.0.1:3000';
const styles = ['tech', 'classic', 'mecha', 'blackgold', 'columbina', 'furina', 'mtf', 'folio'];
(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/chromium', args: ['--no-sandbox'] });
  try {
    const page = await browser.newPage({ viewport: {width: 390, height: 844}, serviceWorkers: 'block' });
    await page.route(/^https:\/\//, r => r.abort());
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.addInitScript(styles => {
      for (const style of styles) {
        const suffix = style === 'tech' ? '' : '-' + style;
        for (const key of ['jy-glass', 'jy-glass-edition']) localStorage.setItem(key + suffix, 'on');
      }
    }, styles);
    for (const route of ['/', '/liquid-glass/', '/no-glass/']) {
      await page.goto(base + route + '#resources');
      for (const style of styles) {
        await page.evaluate(value => localStorage.setItem('jy-style', value), style);
        await page.reload();
        await page.locator('.filters.jy-inked').waitFor();
        const enabled = route !== '/no-glass/';
        const result = await page.evaluate(() => {
          const controls = ['.filters [data-category=learning]', '[data-library-view=list]'];
          return controls.map(selector => {
            const button = document.querySelector(selector);
            button.click();
            return [!!button.parentElement.querySelector('.jy-choice-lens'),
              !!button.querySelector('.jy-sweep'), button.getAttribute('aria-pressed')];
          });
        });
        for (const item of result) assert.deepEqual(item, [enabled, false, 'true'], route + style);
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
      }
      console.log('PASS eight styles', route);
    }
    await page.goto(base + '/#resources');
    await page.locator('.filters.jy-inked').waitFor();
    const filters = page.locator('.filters button');
    await filters.first().evaluate(el => el.scrollIntoView({block: 'center', behavior: 'instant'}));
    await page.waitForTimeout(450);
    const [a, b] = await filters.evaluateAll(items => [items[0], items[4]].map(el => {
      const box = el.getBoundingClientRect();
      return [box.x + box.width / 2, box.y + box.height / 2];
    }));
    await page.mouse.move(...a);
    await page.mouse.down();
    await page.mouse.move(...b, { steps: 5 });
    assert.equal(await page.locator('.jy-choice-lens').count(), 1);
    await page.mouse.up();
    assert.equal(await filters.nth(4).getAttribute('aria-pressed'), 'true');
    await page.waitForTimeout(500);
    assert.equal(await page.locator('.jy-choice-lens').count(), 0);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await filters.first().click();
    assert.equal(await page.locator('.jy-choice-lens').count(), 0);
    assert.deepEqual(errors, []);
    console.log('PASS wrapped drag, cleanup, reduced motion');
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
