// Check the hit targets while the optional lens is in the DOM, not just at rest.
const assert = require('node:assert/strict');
const {webkit, chromium} = require('playwright');
const base = process.argv[2] || 'http://127.0.0.1:8225';
(async () => {
  const engine = process.argv[3] === 'webkit' ? webkit : chromium;
  const browser = await engine.launch({executablePath: engine === webkit ? process.env.WEBKIT_PATH : '/usr/bin/chromium'});
  try {
    for (const [path, missing] of [['/',false],['/liquid-glass/',true],['/no-glass/',false]]) {
      const page = await browser.newPage({viewport:{width: 430,height: 932}, isMobile:true, hasTouch:true, serviceWorkers:'block'});
      const errors = [];
      page.on('pageerror', e => errors.push(e.message));
      await page.route(/^https:/,r=>r.abort());
      if (missing) await page.route('**/liquid-glass.css*', r=>r.abort());
      await page.addInitScript(() => {
        for (const key of ['jy-glass','jy-glass-edition']) localStorage.setItem(key,'on');
      });
      await page.goto(base+path);
      const dock = page.locator('.jy-dock');
      await dock.waitFor();
      await dock.evaluate(el => {
        window.samples = [];
        window.taps = [];
        el.addEventListener('click', e=>taps.push(e.target.closest('button')?.dataset.dock));
        const sample = () => {
          const lens = el.querySelector('.jy-choice-lens, .jy-uiui-bar');
          samples.push([el.offsetHeight, lens ? getComputedStyle(lens).position : null,
            lens ? getComputedStyle(lens).pointerEvents : null]);
        };
        sample();
        new MutationObserver(sample).observe(el,{childList:true});
      });
      for (const key of ['search','fav','set','home','search','home']) {
        await dock.locator('[data-dock='+key+']').tap();
        await page.waitForTimeout(550);
        const state = await page.evaluate(() => [samples, taps, document.querySelector('.jy-screen[data-pos=center]')?.dataset.screen || 'home']);
        const [samples, taps, current] = state;
        if (path !== '/no-glass/') {
          assert.ok(samples.some(([,pos])=>pos), 'expected a live lens');
          if (!missing) assert.equal(samples[0][0],62,'glass styling applied');
        }
        assert.ok(samples.every(([h,pos,hit])=>h===samples[0][0] && (!pos || (pos==='absolute' && hit==='none'))),JSON.stringify(state));
        assert.equal(current,key,JSON.stringify(state));
      }
      assert.deepEqual(await page.evaluate(()=>taps),['search','fav','set','home','search','home']);
      assert.deepEqual(errors,[]);
      console.log('PASS',engine.name(),path,missing?'stylesheet blocked':'normal');
      await page.close();
    }
  } finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exitCode=1;});
