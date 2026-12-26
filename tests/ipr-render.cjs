// Render the native component against contrasting patches, then inspect what
// actually reached the screen. A gray placeholder or hidden canvas must fail.
const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
const base=process.argv[2] || 'http://127.0.0.1:8235';
const wk=process.argv[3]==='webkit';

async function capture(page,box) {
  const png=await page.screenshot({clip:box,timeout:120000});
  return page.evaluate(async data=>{
    const image=new Image();
    image.src='data:image/png;base64,'+data;
    await image.decode();
    const canvas=document.createElement('canvas');
    canvas.width=image.width;
    canvas.height=image.height;
    const ctx=canvas.getContext('2d');
    ctx.drawImage(image,0,0);
    const pixels=ctx.getImageData(0,0,image.width,image.height).data;
    let orange=0,teal=0,ink=0,blue=0,total=0;
    for(let i=0;i<pixels.length;i+=4) {
      const x=(i/4)%image.width,r=pixels[i],g=pixels[i+1],b=pixels[i+2];
      if (x<image.width/4 && r-b>35) orange++;
      if (x>image.width*.75 && g-r>30) teal++;
      if (Math.max(r,g,b)<100) ink++;
      if (b-r>65 && b-g>40) {blue++;total+=x;}
    }
    return {orange,teal,ink,blue,center:total/blue};
  },png.toString('base64'));
}

(async()=>{
  const browser=await (wk?webkit:chromium).launch(wk ? {executablePath:process.env.WEBKIT_PATH} :
    {executablePath:'/usr/bin/chromium',args:['--enable-unsafe-swiftshader']});
  try {
    for(const mode of wk ? ['native'] : ['native','blocked','wasm','css']) {
      const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,serviceWorkers:'block'});
      page.setDefaultTimeout(120000);
      const errors=[];
      page.on('pageerror',e=>errors.push(e.message));
      await page.route(/^https:/,route=>route.abort());
      if(mode==='css') await page.route('**/glass.wasm*',route=>route.abort());
      if(mode==='blocked') await page.route('**/tabbar.js*',route=>route.abort());
      await page.addInitScript(mode=>{
        localStorage.setItem('jy-glass','on');
        if(mode==='wasm') {
          const context=HTMLCanvasElement.prototype.getContext;
          HTMLCanvasElement.prototype.getContext=function(name,...rest) {
            return name==='webgl2'?null:context.call(this,name,...rest);
          };
        }
      },mode);
      const requested=[];
      page.on('request',r=>requested.push(r.url()));
      page.on('console',m=>{if(m.type()==='error'||m.type()==='warning') console.log(m.text().slice(0,165))});
      await page.goto(base+'/');
      const dock=page.locator('.jy-dock');
      const box=await dock.boundingBox();
      const native=mode==='native';
      await page.waitForFunction(m=>document.documentElement.dataset.uiuiEngine===m,
        native||mode==='blocked'?'ipr-webgl2':mode);
      if(native) {
        await page.evaluate(()=>{
          // Painted last underneath the dock. The center stays white so the
          // blue selected mask can be measured separately from the backdrop.
          for(const [left,width,color] of [[0,100,'white'],[0,22,'#fb7e1b'],[78,22,'#1ad7c1']]) {
            const patch=document.createElement('div');
            patch.style.cssText='position:fixed;bottom:0;height:140px;pointer-events:none;z-index:50;'+
              'left:'+left+'%;width:'+width+'%;background-color:'+color;
            document.body.append(patch);
          }
          window.dispatchEvent(new Event('scroll'));
        });
        await page.locator('.jy-dock[data-uiui-bar]').waitFor();
        assert.ok(requested.some(url=>url.includes('/tabbar.wasm?')));
        assert.ok(await dock.evaluate(el=>{
          const frame=el.querySelector('iframe');
          const canvas=frame.contentDocument.querySelector('canvas');
          const style=getComputedStyle(frame);
          return style.pointerEvents==='none' &&
            frame.contentWindow.getComputedStyle(canvas).pointerEvents==='none' &&
            [...el.querySelectorAll('button')].every(b=>+getComputedStyle(b).zIndex>+style.zIndex);
        }), 'WebKit touches must reach the buttons even over an embedded canvas');
        const rest=await capture(page,box);
        console.log({rest});
        assert.ok(rest.orange>100 && rest.teal>100 && rest.blue>50 &&
          rest.ink>60 && rest.ink<box.width*box.height/4, 'check the first visible frame before touch');
      }
      const [homeX,favX]=await dock.evaluate(el=>[0,2].map(i=>{
        const r=el.querySelectorAll('button')[i].getBoundingClientRect();
        return r.left+r.width/2;
      }));
      await page.mouse.move(homeX,box.y+box.height/2);
      await page.mouse.down();
      await page.waitForTimeout(650);
      let held;
      if(native) {
        await page.waitForFunction(require("./native-dock.cjs"),0);
        held=await capture(page,box);
      }
      await page.mouse.move(favX,box.y+box.height/2,{steps:2});
      if(native) {
        await page.waitForTimeout(800);
        await page.waitForFunction(require('./native-dock.cjs'),2);
        // WebKit may present the canvas one compositor frame after the clip.
        // Wait for the selected pixels too, with a bounded deadline.
        const deadline=Date.now()+10000;
        let moved=await capture(page,box);
        while (!(moved.center-held.center>box.width*.32) && Date.now()<deadline) {
          await page.waitForTimeout(120);
          moved=await capture(page,box);
        }
        console.log({held,moved});
        assert.ok(moved.orange>100 && moved.teal>100 && moved.ink>60 && moved.blue>50);
        assert.ok(moved.center-held.center>box.width*.32);
        assert.equal(await dock.locator('.jy-choice-lens').count(),0);
      }
      await page.mouse.up();
      await dock.locator('[data-dock=fav][aria-current=page]').waitFor();
      await dock.locator('[data-dock=home]').tap();
      await dock.locator('[data-dock=home][aria-current=page]').waitFor();
      if(mode==='blocked') assert.ok(requested.some(url=>url.includes('/tabbar.js?')));
      if(!native) assert.equal(await dock.getAttribute('data-uiui-bar'),null);
      await page.emulateMedia({reducedMotion:'reduce'});
      await page.waitForFunction(()=>!document.querySelector('.jy-uiui-bar,.jy-ipr,.jy-choice-lens,[data-uiui-bar]'));
      assert.deepEqual(errors,[]);
      console.log('PASS',browser.browserType().name(),mode);
      await page.close();
    }
  } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
