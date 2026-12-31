// Pause the catalogue request after the server-rendered markup is parsed.
// Compare the same anchors before and after the page scripts take over.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const base = process.argv[2] || 'http://127.0.0.1:8235';
const cases = [
  ['index.html', '#favorites-title'],
  ['computer-tools-mac.html', 'footer'],
  ['genshin-download.html', '#download-link'],
  ['japanese-mock-exams.html', '#exam-history-scroll']
];

(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/chromium', args: ['--disable-gpu'] });
  try {
    for (const width of [390, 1440]) {
      const phone = width === 390;
      const page = await browser.newPage({
        viewport: { width, height: phone ? 844 : 900 }, hasTouch: phone, isMobile: phone,
        serviceWorkers: 'block', reducedMotion: 'reduce'
      });
      await page.route(/^https:/, r => r.abort());
      for (const [file, anchor] of cases) {
        let release;
        const gate = new Promise(resolve => { release = resolve; });
        await page.route('**/resource-catalog.js*', async route => {
          await gate;
          await route.continue();
        }, { times: 1 });
        await page.goto(base + '/' + file, { waitUntil: 'commit' });
        const measure = () => page.locator(anchor).evaluate(el => {
          const r = el.getBoundingClientRect();
          return Math.min(innerHeight, el.id === 'exam-history-scroll' ? r.bottom : r.top);
        });
        let before;
        try {
          await page.locator('footer').waitFor({ state: 'attached' });
          await page.evaluate(() => document.fonts.ready.then(() => true));
          before = await measure();
        } finally { release(); }
        await page.waitForLoadState('load');
        await page.locator('.jy-ctl, .jy-cmd').first().waitFor({ state: 'attached' });
        const after = await measure();
        console.log(file, width, anchor, before, after);
        assert.ok(Math.abs(after - before) <= 4, 'Anchor moved more than 4 CSS pixels');
      }
      await page.close();
    }
  } finally { await browser.close(); }
})();
