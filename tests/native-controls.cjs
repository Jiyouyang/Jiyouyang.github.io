// Check the visible lens and the real web action independently.
const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
const base=process.argv[2] || 'http://127.0.0.1:8235';
const wk=process.argv[3]==='webkit';

(async()=>{
  const browser=await (wk?webkit:chromium).launch(wk ? {executablePath:process.env.WEBKIT_PATH} :
    {executablePath:'/usr/bin/chromium',args:['--enable-unsafe-swiftshader']});
  try {
    const mobile=process.argv[4]==='mobile';
    const viewport=mobile?{width:390,height:844}:{width:1120,height:870};
    const page=await browser.newPage({viewport,isMobile:mobile,hasTouch:true,serviceWorkers:'block'});
    const errors=[];
    page.setDefaultTimeout(90000);
    page.on('pageerror',e=>errors.push(e.message));
    page.on('console',m=>{if (/WebGL: INVALID|UiUi controls fallback|Aborted/.test(m.text())) errors.push(m.text());});
    await page.route(/^https:/,r=>r.abort());
    await page.addInitScript(()=>localStorage.setItem('jy-glass','on'));
    async function open(path) {
      await page.goto(base+'/'+path);
      await page.waitForFunction(()=>document.documentElement.hasAttribute('data-uiui-controls'));
      assert.equal(await page.locator('.jy-control-host').count(),1);
    }
    const first=selector=>page.locator(selector).first();
    async function point(selector) {
      const box=await first(selector).boundingBox();
      await page.mouse.move(box.x+box.width/2,box.y+box.height/2);
      return box;
    }
    async function press(selector,kind) {
      await first(selector).evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
      await page.waitForTimeout(450);
      const box=await point(selector);
      await page.mouse.down();
      const host=first('.jy-control-host[data-uiui-view="'+kind+'"]');
      await host.waitFor();
      assert.ok(await host.evaluate(el=>el.inert && getComputedStyle(el).pointerEvents==='none'));
      console.log('PASS pressed',selector,kind);
      return box;
    }
    async function aligned(box) {
      await page.waitForFunction(box=>{
        const el=document.querySelector('.jy-control-host[data-uiui-view=segments]');
        if (!el) return false;
        const r=el.getBoundingClientRect();
        const [top,right=top,bottom=top,left=right]=el.style.clipPath.slice(6).split(' round')[0].split(' ').map(parseFloat);
        return Math.abs(r.left+(r.width+left-right)/2-box.x-box.width/2)<16 &&
          Math.abs(r.top+(r.height+top-bottom)/2-box.y-box.height/2)<5;
      },box);
    }
    if (mobile) {
      await open('');
      await first('.jy-dock[data-uiui-bar] [data-dock=set]').tap();
      const accent='[data-proxy="accent:1"]';
      await first(accent).waitFor();
      await first(accent).evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
      await page.waitForTimeout(600);
      // A midpoint must actually be reachable. Jumping to either item's
      // centre or restarting an individual lens cannot satisfy this check.
      const left=await press('[data-proxy="accent:0"]','lens');
      const right=await first(accent).boundingBox();
      const middle=(left.x+left.width/2+right.x+right.width/2)/2;
      await page.mouse.move(middle,left.y+left.height/2,{steps:4});
      await page.waitForFunction(x=>{
        const el=document.querySelector('.jy-control-host[data-uiui-view=lens]');
        if (!el) return false;
        const r=el.getBoundingClientRect();
        const [top,right=top,bottom=top,left=right]=el.style.clipPath.slice(6).split(' round')[0].split(' ').map(parseFloat);
        return Math.abs(r.left+(r.width+left-right)/2-x)<5 && r.height-top-bottom>52;
      },middle);
      assert.equal(await first(accent).getAttribute('aria-pressed'),'false');
      await page.mouse.move(left.x+left.width/2,left.y+left.height/2);
      await page.mouse.up();
      console.log('PASS large lens between two live labels before commit');
      if (wk) {
        await press(accent,'lens');
        await page.mouse.up();
      } else {
        const client=await page.context().newCDPSession(page);
        async function touch(type,selector) {
          const r=selector && await first(selector).boundingBox();
          await client.send('Input.dispatchTouchEvent',{type:'touch'+type,
            touchPoints:r?[{x:r.x+r.width/2,y:r.y+r.height/2}]:[]});
        }
        for (const cancel of [true,false]) {
          await touch('Start','[data-proxy="accent:0"]');
          await first('.jy-control-host[data-uiui-view=lens]').waitFor();
          await touch('Move',accent);
          await touch(cancel?'Cancel':'End');
          if (cancel) {
            await first('[data-uiui-control]').waitFor({state:'detached'});
            assert.equal(await first(accent).getAttribute('aria-pressed'),'false');
          }
        }
      }
      await first(accent+'[aria-pressed=true]').waitFor();
      await first('[data-dock=home]').tap();
      await first('.jy-dock[data-uiui-bar] [data-dock=home][aria-current=page]').waitFor();
      await first('[data-uiui-control]').waitFor({state:'detached'});
      assert.deepEqual(errors,[]);
      console.log('PASS mobile settings and return to dock',wk?'webkit':'chromium');
      return;
    }
    await open('genshin-download.html');
    await aligned(await press('[data-platform=android]','segments'));
    await aligned(await point('[data-platform=ios]'));
    await page.mouse.up();
    assert.equal(await first('[data-platform=ios]').getAttribute('aria-selected'),'true');
    await page.waitForSelector('[data-uiui-control]',{state:'detached'});
    const box=await press('.download-button:visible','lens');
    const png=await page.screenshot({clip:box});
    // Exclude edges. Both empty white and WebKit's black framebuffer fail.
    const contrast=await page.evaluate(async data=>{
      const image=new Image();
      image.src='data:image/png;base64,'+data;
      await image.decode();
      const c=document.createElement('canvas');
      c.width=image.width;
      c.height=image.height;
      const ctx=c.getContext('2d');
      ctx.drawImage(image,0,0);
      const pixels=ctx.getImageData(20,8,c.width-40,c.height-16).data;
      let dark=0,light=0;
      for(let i=0;i<pixels.length;i+=4) {
        if (pixels[i]<100) dark++;
        if (pixels[i]>165) light++;
      }
      return {dark,light};
    },png.toString('base64'));
    console.log('download pixels',contrast);
    assert.ok(contrast.dark>40 && contrast.light>40);
    await page.mouse.move(1,1);
    await page.mouse.up();
    await open('japanese-mock-exams.html');
    await first('#exam-add').click();
    const check=first('.exam-check input');
    const before=await check.isChecked();
    await press('.exam-check input','switch');
    await page.mouse.up();
    assert.equal(await check.isChecked(),!before);
    await check.press('Space');
    assert.equal(await check.isChecked(),before);
    await open('');
    await press('.filters button','lens');
    // Losing the decorative surface mid-press must never swallow the click.
    await first('.jy-control-host').evaluate(el=>{
      const win=el.contentWindow;
      win.document.querySelector('canvas').dispatchEvent(new win.Event('webglcontextlost'));
    });
    await page.mouse.up();
    assert.equal(await page.locator('[data-uiui-controls],.jy-control-host,[data-uiui-control]').count(),0);
    await first('[data-category=learning]').click();
    assert.equal(await first('[data-category=learning]').getAttribute('aria-pressed'),'true');
    assert.deepEqual(errors.splice(0),['UiUi controls fallback WebGL context lost']);
    await page.emulateMedia({reducedMotion:'reduce'});
    await page.waitForFunction(()=>!document.querySelector('.jy-choice-lens'));
    await page.emulateMedia({reducedMotion:'no-preference'});
    await page.waitForFunction(()=>document.documentElement.hasAttribute('data-uiui-controls'));
    await press('.library-icon:visible','button');
    await page.mouse.move(0,0);
    await page.mouse.up();
    await first('#settings-trigger').click();
    await press('#settings .language-switch button','segments');
    await page.mouse.up();
    await page.emulateMedia({reducedMotion:'reduce'});
    await page.waitForSelector('.jy-control-host,[data-uiui-control]',{state:'detached'});
    assert.deepEqual(errors,[]);
    console.log('PASS',wk?'webkit':'chromium','controls, drag, dialog, keyboard and cleanup');
  } finally { await browser.close(); }
})().catch(error=>{console.error(error);process.exitCode=1;});
