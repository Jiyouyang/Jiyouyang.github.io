// Verify the live page and the projected controls together on a narrow screen.
const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
const base=process.argv[2] || 'http://127.0.0.1:8235';
const wk=process.argv[3]==='webkit';
(async()=>{
  const browser=await (wk?webkit:chromium).launch(wk ? {executablePath:process.env.WEBKIT_PATH} :
    {executablePath:'/usr/bin/chromium',args:['--enable-unsafe-swiftshader']});
  try {
    const p=await browser.newPage({viewport:{width:320,height:690},hasTouch:true,isMobile:true,serviceWorkers:'block'});
    const errors=[];
    p.setDefaultTimeout(90000);
    p.on('pageerror',e=>errors.push(e.message));
    p.on('console',m=>{ if (/WebGL: INVALID|UiUi controls fallback|Aborted/.test(m.text())) errors.push(m.text()); });
    await p.context().route(/^https:/,r=>r.abort());
    await p.addInitScript(()=>localStorage.setItem('jy-glass','on'));
    async function open(path) {
      await p.goto(base+'/'+path);
      await p.waitForFunction(()=>document.documentElement.hasAttribute('data-uiui-controls'));
    }
    const first=s=>p.locator(s).first();
    async function center(el) {
      await el.evaluate(e=>e.scrollIntoView({behavior:'instant',block:'center'}));
      // The scroll handler cancels a live press. Even on a busy compositor,
      // let the requested scroll reach the screen before testing the next hit.
      await el.evaluate(() => new Promise(done => requestAnimationFrame(() => requestAnimationFrame(() => done()))));
      await p.waitForTimeout(450);
      const r=await el.boundingBox();
      return [r.x+r.width/2,r.y+r.height/2];
    }
    async function lift(selector,drag=false) {
      const card=first(selector);
      const xy=await center(card);
      await p.mouse.move(...xy);
      // Count actual link clicks without following them to third-party sites.
      await card.evaluate(el=>{
        window.cardClicks=0;
        if (!el.dataset.testClick) {
          el.dataset.testClick='1';
          el.addEventListener('click',event=>{
            event.preventDefault();
            window.cardClicks++;
          },true);
        }
      });
      await p.mouse.down();
      await card.locator('[data-uiui-emblem]').waitFor({state:'attached'});
      await p.waitForTimeout(300);
      assert.ok(await card.evaluate(el=>{
        const f=document.querySelector('.jy-control-host[data-uiui-view=lens]');
        if (!f || getComputedStyle(f).pointerEvents!=='none') return false;
        const heading=el.matches('.featured-card') && el.querySelector('h3');
        if (!heading) return true;
        const box=f.getBoundingClientRect();
        const inset=f.style.clipPath.slice(6).split(' round')[0].split(' ').map(parseFloat);
        return box.bottom-(inset[2]??inset[0])*box.height/f.offsetHeight <= heading.getBoundingClientRect().top+1;
      }),'lens should leave the title visible');
      if (drag) await p.mouse.move(1,1);
      await p.mouse.up();
      await p.waitForSelector('[data-uiui-emblem]',{state:'detached'});
      assert.equal(await p.evaluate(()=>window.cardClicks),drag?0:1,selector);
      console.log('PASS lift',selector);
    }
    await open('');
    const dock=first('.jy-dock');
    assert.deepEqual(await dock.evaluate(el=>{
      const f=el.querySelector('.jy-uiui-bar');
      f.contentDocument.querySelector('canvas').dispatchEvent(new f.contentWindow.Event('webglcontextlost'));
      return [el.hasAttribute('data-uiui-bar'),getComputedStyle(el.querySelector('[data-dword]')).opacity];
    }),[false,'1']);
    await p.waitForFunction(()=>document.querySelectorAll('.jy-dock[data-uiui-bar] iframe').length===1);
    console.log('PASS dock recovery before touch');
    await lift('.announcement summary');
    for (const lang of ['zh-CN','en','ja','zh-TW']) {
      await p.evaluate(lang=>document.querySelector('[data-language="'+lang+'"]').click(),lang);
      await lift('.featured-card');
    }
    await lift('.resource-card');
    await p.evaluate(()=>scrollTo({top:0,behavior:'instant'}));
    await first('.jy-dock:not(.away) [data-dock=search]').tap();
    const search='.jy-screen[data-pos=center]';
    await first(search+' .js-search input').fill('Minecraft');
    await first(search+' .js-search input').blur();
    await lift(search+' .jp-item');
    const star=first(search+' .jy-star');
    await star.tap();
    assert.equal(await star.getAttribute('aria-pressed'),'true');
    await first('[data-dock=fav]').tap();
    await first('[data-screen=fav][data-pos=center] .jp-item').waitFor();
    await lift('[data-screen=fav] .jp-item');
    await open('japanese.html');
    await lift('.hub-card',true);
    await lift('.hub-card'); // WebKit may send mousedown without pointerdown here.
    await open('japanese-mock-exams.html');
    await first('#exam-add').click();
    const input=first('.exam-check input');
    const [x,y]=await center(input);
    await input.evaluate(el=>{ window.changes=0; el.addEventListener('change',()=>window.changes++); });
    for (const [delta,checked,count] of [[-25,false,0],[25,true,1],[25,true,1],[-25,false,2]]) {
      await p.mouse.move(x,y);
      await p.mouse.down();
      await p.mouse.move(x+delta,y,{steps:4});
      await p.mouse.up();
      assert.equal(await input.isChecked(),checked);
      assert.equal(await p.evaluate(()=>window.changes),count);
    }
    if (!wk) {
      const c=await p.context().newCDPSession(p);
      const touch=(type,dx)=>c.send('Input.dispatchTouchEvent',{type:'touch'+type,
        touchPoints:dx==null?[]:[{x:x+dx,y}]});
      for (const cancel of [true,false]) {
        await touch('Start',-22);
        await touch('Move',23);
        await first('.exam-check[data-lg-drag]').waitFor();
        await touch(cancel?'Cancel':'End');
        assert.equal(await input.isChecked(),!cancel);
        assert.equal(await p.evaluate(()=>window.changes),cancel?2:3);
      }
    }
    const before=await input.isChecked();
    await input.press('Space');
    assert.equal(await input.isChecked(),!before);
    assert.equal(await p.locator('[data-lg-drag],[data-uiui-emblem]').count(),0);
    assert.deepEqual(errors,[]);
    console.log('PASS',wk?'webkit':'chromium','switch direction and single commit');
  } finally {await browser.close();}
})().catch(e=>{console.error(e); process.exitCode=1;});
