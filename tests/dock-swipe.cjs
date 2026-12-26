const {chromium} = require('playwright');
const assert = require('node:assert/strict');
const base = process.argv[2] || 'http://127.0.0.1:8224';
(async () => {
  const browser = await chromium.launch({executablePath:'/usr/bin/chromium', args:['--no-sandbox','--enable-unsafe-swiftshader']});
  try {
    for (const [path, glass, style, reduce] of [
      ['/',false,'tech',false], ['/',true,'tech',false],
      ['/liquid-glass/',true,'classic',true], ['/no-glass/',false,'classic',false]
    ]) {
      const page = await browser.newPage({viewport:{width:390,height:844}, hasTouch:true,
        isMobile:true, serviceWorkers:'block', reducedMotion:reduce?'reduce':'no-preference'});
      await page.route(/^https:/, r => r.abort());
      await page.addInitScript(({style,glass,path}) => {
        localStorage.setItem('jy-style',style);
        if (glass) localStorage.setItem('jy-glass'+(path==='/'?'':'-edition')+(style==='tech'?'':'-'+style),'on');
      },{style,glass,path});
      await page.goto(base+path);
      const dock = page.locator('.jy-dock');
      await dock.waitFor();
      assert.equal(await page.locator('html').getAttribute('data-glass')==='on',glass);
      if (glass && !reduce) await page.locator('.jy-dock[data-uiui-bar]').waitFor({timeout:90000});
      const client = await page.context().newCDPSession(page);
      const touch = (type,point) => client.send('Input.dispatchTouchEvent',{type:'touch'+type,touchPoints:point?[point]:[]});
      const points = await dock.evaluate(el => {
        window.hits = [];
        el.addEventListener('click', e => hits.push(e.target.closest('button')?.dataset.dock));
        return [...el.querySelectorAll('button')].map((b,i) => {
          const r=b.querySelector(i===2?'span':'svg').getBoundingClientRect();
          return {x:r.x+r.width/2,y:r.y+r.height/2};
        });
      });
      const current = () => dock.locator('[aria-current]').getAttribute('data-dock');
      for (const [start,end,cancel] of [[points[0],2,false],[points[2],3,true],
        [{x:points[2].x,y:(await dock.boundingBox()).y+2},0,false]]) {
        await touch('Start',start);
        await touch('Move',{x:(start.x+points[end].x)/2,y:start.y});
        await touch('Move',points[end]);
        await page.waitForFunction(i => Math.abs(parseFloat(document.querySelector(".jy-dock").style.getPropertyValue("--lg-at")) - i) < .05, end, {timeout:3000});
        assert.equal(await dock.getAttribute('data-lg-drag'),'',path+' drag');
        if (glass && !reduce) {
          await page.waitForFunction(require('./native-dock.cjs'), end);
        } else {
          const marker = await dock.evaluate(el => {
            const lens = el.querySelector('.jy-choice-lens');
            if (lens) {
              const r = lens.getBoundingClientRect();
              return r.left + r.width / 2;
            }
            const css = getComputedStyle(el,'::before');
            return el.getBoundingClientRect().left + parseFloat(css.left) + parseFloat(css.width)/2 + new DOMMatrix(css.transform).m41;
          });
          const target = await dock.locator('button').nth(end).boundingBox();
          assert.ok(Math.abs(marker-target.x-target.width/2) < 6, path+' visible marker at '+marker+' expected '+target.x);
        }
        assert.equal(await current(),start===points[0]?'home':'fav');
        await touch(cancel?'Cancel':'End');
        await page.waitForTimeout(400);
        assert.equal(await current(),end===0?'home':'fav');
      }
      if (glass) {
        const start = {x:points[0].x + 22, y:points[0].y};
        const target = {x:points[1].x + 22, y:points[1].y};
        await touch('Start', start);
        await touch('Move', target);
        await page.waitForFunction(() =>
          Math.abs(parseFloat(document.querySelector('.jy-dock').style.getPropertyValue('--lg-at')) - 1) < .03,
          null, {timeout:3000});
        await touch('Cancel');
        assert.equal(await current(), 'home');
      }
      assert.deepEqual(await page.evaluate(()=>hits),['fav','home']);
      await dock.locator('[data-dock=set]').tap();
      await dock.locator('[data-dock=set][aria-current=page]').waitFor();
      if (glass) {
        // Delay history traversal. Home and a subsequent tap must both take
        // effect immediately, even if popstate has not been delivered yet.
        const sequence = await page.evaluate(() => {
          const current = () => document.querySelector('.jy-dock [aria-current]').dataset.dock;
          const back = history.back.bind(history);
          let calls = 0;
          history.back = () => { calls++; };
          document.querySelector('[data-dock=home]').click();
          const home = current();
          document.querySelector('[data-dock=search]').click();
          const search = current();
          delete history.back;
          back();
          return [calls,home,search];
        });
        assert.deepEqual(sequence,[1,'home','search']);
        await page.waitForFunction(() => history.state?.jyScreen === 1);
        assert.equal(await current(),'search');
        await page.evaluate(() => history.back());
        await dock.locator('[data-dock=home][aria-current=page]').waitFor();
      }
      console.log('PASS',path,glass,style,reduce);
      await page.close();
    }
  } finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exitCode=1;});
