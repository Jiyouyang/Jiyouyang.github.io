/* Regressions for filters, card actions, platform tab keys, and the Apple glyph. */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { chromium } = require('playwright');
const base = process.argv[2] || 'http://127.0.0.1:8765';

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium', args: ['--no-sandbox'] });
  try {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
    await context.route('https://patchwiki.biligame.com/**', route => route.fulfill({ path: 'assets/themes/furina/artwork.png', contentType: 'image/png' }));
    const page = await context.newPage(), errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(base + '/index.html');
    const destinations = await page.locator('.resource-card').evaluateAll(es => es.map(e => e.getAttribute('href')).sort());
    for (const language of ['zh-CN', 'zh-TW', 'en', 'ja']) {
      await page.evaluate(language => document.querySelector('[data-language="' + language + '"]').click(), language);
      const labels = await page.locator('[data-category]').allTextContents();
      assert.equal(new Set(labels).size, 5, 'Every category label must be distinct: ' + language);
      assert.equal(await page.locator('[data-category]').count(), 5);
      await page.locator('[data-category=tools]').click();
      assert.deepEqual(await page.locator('.resource-card').evaluateAll(es => es.map(e => e.getAttribute('href')).sort()),
        ['/computer-tools.html', '/phone-tools.html', 'https://hrt-tracker.jiyouyang36.workers.dev/', 'https://caniuse.com/'].sort());
      await page.locator('[data-category=all]').click();
      assert.deepEqual(await page.locator('.resource-card').evaluateAll(es => es.map(e => e.getAttribute('href')).sort()), destinations);
    }
    assert.equal(destinations.length, 17, 'All remaining home resources stay available');

    async function checkDescriptions(cardSelector, expected) {
      const cards = page.locator(cardSelector);
      assert.ok(await cards.count() >= expected);
      const covered = await cards.evaluateAll(items => items.filter(card => {
        const actions = card.parentElement.querySelector('.entry-actions').getBoundingClientRect();
        const intro = card.querySelector('p');
        const text = document.createRange();
        text.selectNodeContents(intro);
        return Array.from(text.getClientRects()).some(rect =>
          rect.right > actions.left && rect.left < actions.right &&
          rect.bottom > actions.top && rect.top < actions.bottom);
      }).map(card => card.getAttribute('href')));
      assert.deepEqual(covered, [], page.url() + ': actions overlap descriptions');
    }

    for (const edition of ['', 'liquid-glass/', 'no-glass/']) {
      await page.goto(base + '/' + edition + 'computer-tools.html');
      await checkDescriptions('.library-entry > .hub-card', 3);
      await page.goto(base + '/' + edition + 'computer-tools-common.html');
      assert.equal(await page.locator('a.hub-card[href="https://hrt-tracker.jiyouyang36.workers.dev/"]').count(), 0);
      await page.goto(base + '/' + edition + 'index.html');
      await checkDescriptions('.featured-entry > .featured-card', 2);
      const tracker = page.locator('#resource-grid [data-entry-id="oyama-hrt-tracker"] a.resource-card');
      assert.equal(await tracker.count(), 1);
      assert.equal(await tracker.getAttribute('href'), 'https://hrt-tracker.jiyouyang36.workers.dev/');
      assert.equal(await tracker.getAttribute('target'), '_blank');
      await page.locator('[data-library-view=list]').click();
      await checkDescriptions('#resource-grid .resource-card', 17);
      await page.locator('[data-library-view=cards]').click();
    }

    let downloadPages = 0;
    for (const file of fs.readdirSync('.').filter(file => file.endsWith('.html'))) {
      await page.goto(base + '/' + file);
      const tabs = page.locator('.platform-tabs [role=tab]');
      const count = await tabs.count();
      if (!count) continue;
      downloadPages++;
      const url = new URL(page.url());
      await tabs.first().click();
      const platforms = await tabs.evaluateAll(es => es.map(e => e.dataset.platform));
      const expectTab = async index => {
        assert.equal(await page.locator('[data-platform].active').getAttribute('data-platform'), platforms[index], file);
        assert.equal(await page.evaluate(() => document.activeElement.dataset.platform), platforms[index], file + ': focus');
        assert.equal(await page.locator('.platform-tabs [role=tab][tabindex="0"]').count(), 1);
        const current = new URL(page.url());
        assert.equal(current.pathname + current.search, url.pathname + url.search, 'Keyboard selection stays on the same page');
      };
      for (const [key, index] of [['ArrowRight', 1], ['End', count - 1], ['ArrowRight', 0], ['ArrowLeft', count - 1], ['Home', 0]]) {
        await page.keyboard.press(key);
        await expectTab(index);
        assert.ok(await page.locator('.download-button:visible').count());
      }
      await tabs.last().click();
      await page.waitForFunction(() => document.querySelector('[data-platform].active').tabIndex === 0);
      assert.equal(await page.locator('[data-platform].active').getAttribute('data-platform'), platforms.at(-1));
      assert.equal(await page.locator('html').evaluate(el => el.scrollWidth > innerWidth), false);
    }
    assert.equal(downloadPages, 9);

    // Rendering evidence uses the actual browser font, not just a declared CSS family.
    await page.goto(base + '/genshin-download.html');
    await page.locator('[data-platform=ios]').click();
    await page.evaluate(() => document.fonts.ready);
    assert.equal(await page.locator('.tab-apple').textContent(), '\uF8FF');
    assert.equal(await page.locator('.apple-symbol').textContent(), '\uF8FF');
    const session = await context.newCDPSession(page);
    await session.send('DOM.enable'); await session.send('CSS.enable');
    const { root } = await session.send('DOM.getDocument');
    for (const selector of ['.tab-apple', '.apple-symbol']) {
      const { nodeId } = await session.send('DOM.querySelector', { nodeId: root.nodeId, selector });
      const { fonts } = await session.send('CSS.getPlatformFontsForNode', { nodeId });
      assert.ok(fonts.some(font => font.glyphCount && (font.isCustomFont || /Apple|SF/.test(font.familyName))), selector + ': no Apple or fallback glyph rendered');
      assert.ok(await page.locator(selector).evaluate(el => parseFloat(getComputedStyle(el).webkitTextStrokeWidth) > 0));
    }
    for (const style of ['classic', 'mecha', 'blackgold', 'columbina', 'furina', 'mtf', 'tech']) {
      await page.evaluate(style => document.querySelector('[data-style-choice=' + style + ']').click(), style);
      for (const width of [320, 390]) {
        await page.setViewportSize({ width, height: 844 });
        assert.equal(await page.locator('html').evaluate(el => el.scrollWidth > innerWidth), false, style);
      }
    }
    await page.locator('.platform-tabs').screenshot({ path: '/tmp/fixed-ios-tabs.png' });
    await page.locator('#platform-art').screenshot({ path: '/tmp/fixed-ios-art.png' });
    assert.deepEqual(errors, []);
    console.log('PASS four-language unified Tools; 17 home resources; unobstructed descriptions across all editions; 9 keyboard tablists; mouse/keyboard sync; native-character outline with actual fallback glyph; 7 theme layouts');
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
