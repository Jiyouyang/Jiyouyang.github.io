// Never supply a pointer event to wake the compositor during boot or resume.
const assert=require('node:assert/strict');
const {chromium,webkit}=require('playwright');
const base=process.argv[2] || 'http://127.0.0.1:8235';
const wk=process.argv[3]==='webkit';

(async()=>{
  const browser=await (wk?webkit:chromium).launch(wk ? {executablePath:process.env.WEBKIT_PATH} :
    {executablePath:'/usr/bin/chromium',args:['--enable-unsafe-swiftshader']});
  try {
    const page=await browser.newPage({viewport:{width:440,height:956},isMobile:true,hasTouch:true,serviceWorkers:'block'});
    page.setDefaultTimeout(120000);
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.route(/^https:/,route=>route.abort());
    await page.addInitScript(()=>{
      localStorage.setItem('jy-glass','on');
      localStorage.setItem('jy-glass-edition','on');
    });
    // Simulate a slow download. The selected button must already look like
    // the resting tab, with its title and icon available before WebAssembly.
    async function delayEngine() {
      let resume;
      const pending=new Promise(resolve=>{resume=resolve;});
      await page.route('**/tabbar.wasm*',async route=>{
        await pending;
        await route.continue();
      },{times:1});
      return resume;
    }
    const dock=page.locator('.jy-dock');
    for (const action of ['open','reload']) {
      if (action==='open') {
        const resume=await delayEngine();
        await page.goto(base+'/',{waitUntil:'domcontentloaded'});
        await dock.locator('iframe').waitFor({state:'attached'});
        try {
          const initial=await dock.evaluate(el=>{
            const button=el.querySelector('[aria-current=page]');
            const mark=getComputedStyle(el,'::before');
            return [el.offsetHeight, mark.opacity, getComputedStyle(button,'::after').display,
              getComputedStyle(button).color,getComputedStyle(button.querySelector('svg')).opacity];
          });
          assert.deepEqual(initial,[62,'1','none','rgb(0, 122, 255)','1']);
        } finally { resume(); }
      } else await page.reload();
      await page.waitForFunction(()=>{
        const dock=document.querySelector('.jy-dock[data-uiui-bar]:not(.away)');
        return dock && getComputedStyle(dock).opacity==='1' && dock.getBoundingClientRect().bottom<=innerHeight;
      });
      const lost=await dock.evaluate(async el=>{
        const frame=el.querySelector('iframe');
        const lost=[];
        function check(step) {
          if (!el.hasAttribute('data-uiui-bar') || frame!==el.querySelector('iframe') ||
              getComputedStyle(frame).opacity!=='1') lost.push(step);
        }
        const delay=ms=>new Promise(resolve=>setTimeout(resolve,ms));
        check('boot');
        for(let i=0;i<5;i++) {
          window.dispatchEvent(new Event('scroll'));
          check('scroll '+i);
          await delay(40);
        }
        window.dispatchEvent(new Event('pageshow'));
        check('pageshow');
        document.dispatchEvent(new Event('visibilitychange'));
        check('visibility');
        document.dispatchEvent(new Event('jy:resources-rendered'));
        check('list');
        await delay(600);
        check('idle');
        return lost;
      });
      assert.deepEqual(lost,[],action+' should keep the original frame visible');
      await page.evaluate(()=>window.scrollTo({top:400,behavior:'instant'}));
      await page.locator('.jy-dock.away').waitFor({state:'attached'});
      await page.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));
      await page.waitForFunction(()=>{
        const dock=document.querySelector('.jy-dock:not(.away)[data-uiui-bar]');
        return !scrollY && dock && getComputedStyle(dock).opacity==='1';
      });
      console.log('PASS',browser.browserType().name(),action);
    }
    // A tap made during the download still belongs to the page. The first
    // native frame must pick up that selection without another tap.
    const resume=await delayEngine();
    await page.goto(base+'/liquid-glass/',{waitUntil:'domcontentloaded'});
    await dock.locator('iframe').waitFor({state:'attached'});
    try {
      await dock.locator('[data-dock=fav]').tap();
      await dock.locator('[data-dock=fav][aria-current=page]').waitFor();
      assert.equal(await dock.getAttribute('data-uiui-bar'),null);
    } finally { resume(); }
    await page.waitForFunction(require('./native-dock.cjs'),2);
    console.log('PASS',browser.browserType().name(),'tap during load');
    assert.deepEqual(errors,[]);
  } finally { await browser.close(); }
})().catch(error=>{console.error(error);process.exitCode=1;});
