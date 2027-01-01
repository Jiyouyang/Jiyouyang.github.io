// Release in the same task as pointerdown, before the first native frame.
// Real button state must change now, and the visual lens must still travel.
const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
const base=process.argv[2] || 'http://127.0.0.1:8235';
const wk=process.argv[3]==='webkit';
const fallback=process.argv[3]==='fallback';

(async()=>{
  const browser=await (wk?webkit:chromium).launch(wk?{executablePath:process.env.WEBKIT_PATH}:
    {executablePath:'/usr/bin/chromium',args:[fallback?'--disable-webgl':'--enable-unsafe-swiftshader']});
  try {
    const page=await browser.newPage({viewport:{width:720,height:440},serviceWorkers:'block'});
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    page.setDefaultTimeout(90000);
    await page.route(/^https:/,r=>r.abort());
    await page.addInitScript(()=>localStorage.setItem('jy-glass','on'));
    await page.goto(base+'/genshin-download.html#android');
    await page.waitForFunction(fallback=>document.documentElement.hasAttribute(
      fallback?'data-uiui-engine':'data-uiui-controls'),fallback);
    await page.locator('.platform-tabs').evaluate(el=>el.scrollIntoView({behavior:'instant',block:'center'}));
    await page.waitForTimeout(400);
    const result=await page.evaluate(async fallback=>{
      const group=document.querySelector('.platform-tabs');
      const center=el=>{const r=el.getBoundingClientRect();return r.left+r.width/2;};
      const target=group.querySelector('[data-platform=windows]');
      const from=center(group.querySelector('[data-platform=android]')), to=center(target);
      const frame=document.querySelector('.jy-control-host');
      const sample=[];
      const observer=new MutationObserver(()=>{
        if (!frame?.dataset.uiuiView) return;
        const [top,right=top,bottom=top,left=right]=frame.style.clipPath.slice(6).split(' round')[0].split(' ').map(parseFloat);
        const x=center(frame)+(left-right)/2;
        const progress=Math.round(100*(x-from)/(to-from));
        if (progress!==sample.at(-1)) sample.push(progress);
      });
      if (frame) observer.observe(frame,{attributes:true});
      const options={bubbles:true,isPrimary:true,pointerId:8,clientX:to,
        clientY:target.getBoundingClientRect().top+10,pointerType:'touch'};
      for (const type of ['pointerdown','pointerup']) target.dispatchEvent(new PointerEvent(type,options));
      target.dispatchEvent(new MouseEvent('click',{bubbles:true,detail:1}));
      const immediate=target.getAttribute('aria-selected');
      const lens=group.querySelector('.jy-choice-lens');
      // Sample the actual web path synchronously, including slow-GPU handoff.
      const glide=lens.getAnimations().find(a=>a.effect.getKeyframes()[0].transform);
      const duration=glide.effect.getTiming().duration;
      const path=[0,60,duration].map(t=>{
        glide.currentTime=t;
        return Math.round(100*(center(lens)-from)/(to-from));
      });
      glide.currentTime=0;
      const css=getComputedStyle(group,'::before').transitionDuration;
      await new Promise(resolve=>setTimeout(resolve,fallback?500:1450));
      observer.disconnect();
      return {immediate,path,sample,duration,css,clean:!document.querySelector('[data-uiui-control],.jy-choice-lens')};
    },fallback);
    console.log(result);
    assert.equal(result.immediate,'true');
    assert.equal(result.duration,300);
    assert.equal(result.css.split(',')[0],'0.35s');
    assert.ok(result.clean);
    assert.ok(Math.abs(result.path[0])<3,'Starts on the previous selection');
    assert.ok(result.path[1]>10 && result.path[1]<90,'Travels between items');
    assert.ok(result.path[2]>97,'Reaches the requested item');
    // GPU handoff is optional. An unready canvas must never cover the
    // animated web path with a stationary copy of the old selected button.
    if (result.sample.length) {
      assert.ok(result.sample[0]>0);
      assert.ok(result.sample.at(-1)>90);
    }
    if (!fallback) {
      // Keep a real pointer down until the native lens has covered the
      // requested label, even on a software renderer too slow for quick taps.
      const button=page.locator('[data-platform=ios]');
      const box=await button.boundingBox();
      const x=box.x+box.width/2;
      await page.mouse.move(x,box.y+box.height/2);
      await page.mouse.down();
      await page.waitForFunction(x=>{
        const frame=document.querySelector('.jy-control-host[data-uiui-view=segments]');
        if (!frame) return false;
        const [top,right=top,bottom=top,left=right]=frame.style.clipPath.slice(6).split(' round')[0].split(' ').map(parseFloat);
        const box=frame.getBoundingClientRect();
        return Math.abs(box.left+(box.width+left-right)/2-x)<8;
      },x);
      await page.mouse.up();
      await page.waitForSelector('[data-uiui-control]',{state:'detached'});
      assert.equal(await button.getAttribute('aria-selected'),'true');
      console.log('PASS held native lens and commit');
      await button.press('ArrowRight');
    }
    await page.locator('[data-platform=windows]').press('ArrowLeft');
    assert.equal(await page.locator('[data-platform=ios]').getAttribute('aria-selected'),'true');
    assert.equal(await page.locator('.jy-choice-lens,[data-uiui-control]').count(),0);
    await page.emulateMedia({reducedMotion:'reduce'});
    await page.locator('[data-platform=android]').click();
    assert.equal(await page.locator('.jy-choice-lens,[data-uiui-control]').count(),0);
    assert.deepEqual(errors,[]);
  } finally { await browser.close(); }
})();
