// Exercise the real shaders, including a drag after the lift animation has ended.
const {chromium} = require('playwright');
const assert = require('node:assert/strict');
const base = process.argv[2] || 'http://127.0.0.1:8235';
(async () => {
  const browser = await chromium.launch({executablePath:'/usr/bin/chromium',args:['--enable-unsafe-swiftshader']});
  try {
    for (const mode of ['ipr-webgl2','wasm','css']) {
      const page = await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true,serviceWorkers:'block'});
      page.setDefaultTimeout(60000);
      const errors=[];
      page.on('pageerror', e=>errors.push(e.message));
      await page.route(/^https:/,route=>route.abort());
      if (mode==='css') await page.route('**/glass.wasm*',route=>route.abort());
      await page.addInitScript(mode=>{
        localStorage.setItem('jy-glass','on');
        if (mode==='wasm') {
          const context=HTMLCanvasElement.prototype.getContext;
          HTMLCanvasElement.prototype.getContext=function(name,...rest) {
            return name==='webgl2' ? null : context.call(this,name,...rest);
          };
        }
        if (mode!=='ipr-webgl2') return;
        const prototype=WebGL2RenderingContext.prototype;
        const draw=prototype.drawArrays;
        window.probes={};
        prototype.drawArrays=function(...args) {
          draw.apply(this,args);
          if (!this.canvas.matches('.jy-ipr')) return;
          const program=this.getParameter(this.CURRENT_PROGRAM);
          const ink=this.getUniformBlockIndex(program,'GlassForegroundParams')!==this.INVALID_INDEX;
          const key=!this.canvas.isConnected ? 'map' :
            (this.canvas.parentElement.hasAttribute('data-lg-drag')?'drag':'hold')+(ink?'Ink':'Lens');
          if (key in probes) return;
          const w=this.drawingBufferWidth,h=this.drawingBufferHeight;
          const pixels=new Uint8Array(w*h*4);
          this.readPixels(0,0,w,h,this.RGBA,this.UNSIGNED_BYTE,pixels);
          let weight=0,x=0,opaque=0,clear=0,distorted=0;
          for(let i=0;i<pixels.length;i+=4) {
            const a=pixels[i+3];
            if(a>200) opaque++;
            if(!a) clear++;
            if(Math.abs(pixels[i]-128)>12) distorted++;
            weight+=a;
            x+=a*((i/4)%w);
          }
          probes[key]={center:x/weight,opaque,clear,distorted,error:this.getError()};
        };
      },mode);
      await page.goto(base+'/');
      await page.waitForFunction(mode=>document.documentElement.dataset.uiuiEngine===mode,mode);
      const dock=page.locator('.jy-dock');
      if(mode==='ipr-webgl2') await page.waitForFunction(()=>probes.map);
      const {x,y,width,height}=await dock.boundingBox();
      await page.mouse.move(x+width/8,y+height/2);
      await page.mouse.down();
      await page.waitForTimeout(650);
      await page.mouse.move(x+width*5/8,y+height/2,{steps:1});
      if(mode==='ipr-webgl2') {
        await page.waitForFunction(()=>probes.dragInk);
        const samples=await page.evaluate(()=>probes);
        console.log(samples);
        for(const s of Object.values(samples)) assert.equal(s.error,0);
        assert.ok(samples.map.distorted>20);
        for (const key of ['hold','drag']) {
          const lens=samples[key+'Lens'],ink=samples[key+'Ink'];
          assert.ok(lens.clear>100 && ink.opaque>100 && ink.opaque>lens.opaque+50);
        }
        assert.ok(samples.dragLens.center-samples.holdLens.center>width*.4);
        assert.equal(await dock.locator('canvas').evaluate(el=>getComputedStyle(el).pointerEvents),'none');
      }
      await page.mouse.up();
      await dock.locator('[data-dock=fav][aria-current=page]').waitFor();
      await page.waitForFunction(()=>!document.querySelector('.jy-ipr,.jy-choice-lens,[data-ipr-ink]'));
      await dock.locator('[data-dock=home]').tap();
      await dock.locator('[data-dock=home][aria-current=page]').waitFor();
      assert.deepEqual(errors,[]);
      console.log('PASS',mode);
      await page.close();
    }
  } finally { await browser.close(); }
})().catch(e=>{ console.error(e);process.exitCode=1; });
