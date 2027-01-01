// Browser inputs for the upstream TabBar. All glass, compositing, lens motion,
// cutout and icon magnification are rendered by UiUi + IPR inside the frame.
const root = document.documentElement;
const version = '20261230-lenses';
const base = new URL('./vendor/uiui/', import.meta.url);
const excluded = 'script,style,link,iframe,dialog,.jy-dock,input,textarea,select,[contenteditable],video,canvas,[hidden]';

// Stretch only the native selection spring, in the isolated UiUi frame.
// Never rescale page time, input events or active drag coordinates. Start
// each gesture on the real timeline so idle frames cannot accumulate drift.
export function selectionClock() {
  let start;
  return {
    begin() { start=null; },
    direct() { start=undefined; },
    settle() { if (start===undefined) start=null; },
    frame(time) {
      if (start===undefined) return time;
      if (start===null) start=time;
      const elapsed=time-start;
      if (elapsed>=750) {
        start=undefined;
        return time;
      }
      return start+elapsed/1.25;
    }
  };
}

export const hostDocument='<!doctype html><style>*{margin:0;border:0;pointer-events:none!important}body{overflow:hidden}canvas{display:block;width:100vw;height:100vh}</style><canvas id="canvas"></canvas>';
export function boot(win) {
  const script=win.document.createElement('script');
  script.type='module';
  const url=name=>JSON.stringify(new URL(name+'?v='+version,base).href);
  script.textContent='import('+url('tabbar.js')+').then(m=>m.default({locateFile:()=>'+
    url('tabbar.wasm')+',onAbort:jyFailed})).then(jyModule).catch(jyFailed)';
  win.document.body.append(script);
}

// DOM nodes aren't GPU textures. Give GalleryCanvas only the visible page strip
// behind the bar. Never read form values, remote images or other frames.
export function paintPage(ctx, region, omit) {
  const body = getComputedStyle(document.body);
  ctx.fillStyle = root.dataset.theme === 'dark' ? '#101216' : '#f5f5f7';
  ctx.fillRect(0,0,region.width,region.height);
  ctx.fillStyle = body.backgroundColor;
  ctx.fillRect(0,0,region.width,region.height);
  ctx.translate(-region.left,-region.top);
  const range = new Range();
  const intersects = r => r.right>region.left && r.left<region.right &&
    r.bottom>region.top && r.top<region.bottom && r.width && r.height;
  function paint(el) {
    if (omit?.has(el) || el.matches(excluded)) return;
    const r=el.getBoundingClientRect();
    if (!intersects(r)) return;
    const css=getComputedStyle(el);
    if (css.visibility!=='visible' || css.opacity==='0') return;
    ctx.save();
    ctx.globalAlpha*=Number(css.opacity);
    const radius=Math.min(r.width/2,r.height/2,parseFloat(css.borderTopLeftRadius)||0);
    ctx.beginPath();
    ctx.roundRect(r.left,r.top,r.width,r.height,radius);
    ctx.fillStyle=css.backgroundColor;
    ctx.fill();
    if (parseFloat(css.borderTopWidth)) {
      ctx.lineWidth=parseFloat(css.borderTopWidth);
      ctx.strokeStyle=css.borderTopColor;
      ctx.stroke();
    }
    if (css.overflow==='hidden' || el instanceof HTMLImageElement) ctx.clip();
    if (el instanceof HTMLImageElement && el.complete && el.naturalWidth &&
        new URL(el.currentSrc,location.href).origin===location.origin) {
      ctx.drawImage(el,r.left,r.top,r.width,r.height);
    }
    for (const child of el.childNodes) {
      if (child.nodeType===Node.ELEMENT_NODE) paint(child);
      else if (child.nodeType===Node.TEXT_NODE && child.textContent.trim()) {
        range.selectNodeContents(child);
        const box=range.getBoundingClientRect();
        if (!intersects(box)) continue;
        ctx.fillStyle=css.color;
        ctx.font=css.fontWeight+' '+css.fontSize+' '+css.fontFamily;
        ctx.textBaseline='middle';
        ctx.fillText(child.textContent.trim(),box.left,box.top+box.height/2,box.width);
      }
    }
    ctx.restore();
  }
  for (const el of document.body.children) if (el.id!=='jy-screens') paint(el);
  const sheet=document.querySelector('.jy-screen[data-pos=center]');
  if (sheet) paint(sheet);
}

// Same 94 x 54 template and title baselines as KitGallery's TabBarDemo.
// The site supplies its own SVG paths, translated titles and font.
function paintItem(ctx, button, selected) {
  const path=button.querySelector('svg path').getAttribute('d');
  const label=button.querySelector('[data-dword]');
  ctx.save();
  ctx.translate(35,8);
  ctx.strokeStyle='white';
  ctx.lineWidth=selected ? 2.3 : 2;
  ctx.lineCap=ctx.lineJoin='round';
  ctx.stroke(new Path2D(path));
  ctx.restore();
  ctx.fillStyle='white';
  ctx.font=(selected?'600':'500')+' 10px '+getComputedStyle(label).fontFamily;
  ctx.textAlign='center';
  ctx.textBaseline='middle';
  ctx.fillText(label.textContent,47,41,88);
}

// CanvasHost is a page host. Isolate its keyboard, pointer and pinch listeners
// from the document. The original four buttons retain focus and hit testing.
export function mount(dock,onSettled,onLost) {
  const buttons=[...dock.querySelectorAll('button')];
  const frame=document.createElement('iframe');
  frame.setAttribute('aria-hidden','true');
  frame.tabIndex=-1;
  frame.inert=true;
  frame.className='jy-uiui-bar';
  frame.style.cssText='position:absolute;pointer-events:none;border:0;max-width:none;left:-21px;top:calc(50% - 47px);width:calc(100% + 42px);height:94px;opacity:0.01;clip-path:inset(16px 21px round 31px);z-index:0';
  const abort=new AbortController();
  const clock=selectionClock();
  let api, lost=false, ready=false, disposed=false, pressed=false, repaint, restore, warmup;
  const current=()=>buttons.findIndex(button=>button.hasAttribute('aria-current'));
  const hide=()=>{
    frame.style.opacity='0';
    dock.removeAttribute('data-uiui-bar');
  };
  function destroy() {
    disposed=true;
    hide();
    clearTimeout(repaint);
    clearTimeout(restore);
    cancelAnimationFrame(warmup);
    abort.abort();
    changes.disconnect();
    size.disconnect();
    frame.remove();
    api=null;
  }
  function fail(error) {
    if (disposed) return;
    console.warn('UiUi TabBar unavailable',error);
    destroy();
    onSettled?.();
  }
  function capsule([x,y,w,h]) {
    if (w<=0 || h<=0) return '';
    const r=Math.min(w,h)/2;
    return 'M'+(x+r)+' '+y+'H'+(x+w-r)+'a'+r+' '+r+' 0 0 1 0 '+h+
      'H'+(x+r)+'a'+r+' '+r+' 0 0 1 0 -'+h+'Z';
  }
  function clip() {
    if (!ready || disposed || !api) return;
    try {
      // The host presents an opaque rectangular frame. Show only the two
      // native shapes, including the part of the lifted lens above the bar.
      const ptr=api._jy_frames();
      const bounds=new Float64Array(api.HEAPU8.buffer,ptr,8);
      if (bounds[2]>0 && bounds[3]>0) {
        const path=capsule(bounds)+capsule(bounds.subarray(4));
        frame.style.clipPath='path("'+path+'")';
        if (!dock.hasAttribute('data-glass-moving') && (pressed || current()>=0)) {
          frame.style.opacity='1';
          dock.toggleAttribute('data-uiui-bar',true);
        } else hide();
      }
    } catch(error) { fail(error); }
  }
  function refresh() {
    if (!api || disposed || pressed || document.hidden || !dock.offsetWidth || dock.classList.contains('away')) return;
    try {
      const win=frame.contentWindow;
      win.uiuiAppearance=root.dataset.theme;
      api._uiui_canvas_size_invalidated(0);
      const accent=getComputedStyle(dock).getPropertyValue(root.dataset.style==='tech'?'--sig':'--accent').trim();
      api._jy_accent(root.dataset.accent!=='graphite' && /^#[0-9a-f]{6}$/i.test(accent) ? parseInt(accent.slice(1),16) : -1);
      api._jy_select(current());
      api._jy_background(frame.clientWidth,frame.clientHeight);
      api._uiui_canvas_wake(0);
      // An idle CanvasHost may not draw again for an unchanged selection.
      // Reapply valid geometry without waiting for a pointer to wake it.
      clip();
    } catch(error) { fail(error); }
  }
  function schedule() {
    // Only debounce the background capture. Scrolling (including Safari
    // restoring the scroll position) must never switch renderers.
    if (pressed || disposed) return;
    clearTimeout(repaint);
    repaint=setTimeout(refresh,150);
  }
  function contactX(box) {
    const first=buttons[0].getBoundingClientRect();
    const last=buttons.at(-1).getBoundingClientRect();
    const step=(last.left-first.left)/(buttons.length-1);
    const at=step>0 ? Math.max(0,Math.min(buttons.length-1,(box.left-first.left)/step)) : 0;
    const i=Math.floor(at);
    const ptr=api._jy_frames();
    const centers=new Float64Array(api.HEAPU8.buffer,ptr+8*Float64Array.BYTES_PER_ELEMENT,buttons.length);
    const next=centers[Math.min(i+1,buttons.length-1)];
    return centers[i]+(next-centers[i])*(at-i);
  }
  function pointer(phase,box) {
    if (!ready || disposed || !api) return false;
    if (phase==='start') {
      if (dock.hasAttribute('data-glass-moving')) return false;
      clearTimeout(restore);
      clearTimeout(repaint);
      if (!dock.hasAttribute('data-uiui-bar')) refresh();
      if (disposed) return false;
      clock.begin();
      pressed=true;
    }
    if (!pressed) return false;
    try {
      if (phase==='move' || phase==='cancel') clock.direct();
      if (phase==='end') clock.settle();
      const x=box ? contactX(box) : 0;
      const code={start:0,move:1,end:2,cancel:3}[phase];
      api._uiui_canvas_pointer(0,code,1,1,x,47,code < 2 ? .5 : 0,0,0,frame.contentWindow.performance.now());
      if (code>=2) {
        pressed=false;
        restore=setTimeout(refresh,590);
      }
      return true;
    } catch(error) { fail(error); return false; }
  }
  const changes=new MutationObserver(records=>{
    if (!ready || disposed || pressed) return;
    // Hidden docks retain their native frame. Refresh also when a focus
    // change brings one back without a scroll or a transitionend event.
    records=records.filter(r=>r.attributeName!=='class' ||
      (r.target===dock && r.oldValue.split(/\s+/).includes('away') && !dock.classList.contains('away')));
    // A scroll can reassert the same aria-current without changing pages.
    if (records.every(r=>r.attributeName==='aria-current' &&
        r.oldValue===r.target.getAttribute('aria-current'))) return;
    try {
      if (records.some(r=>r.attributeName==='data-glass-moving')) {
        // Finish any press that started on the fallback before mounting.
        if (dock.hasAttribute('data-glass-moving')) hide();
        else refresh();
        return;
      }
      if (records.some(r=>r.attributeName==='lang')) api._jy_templates();
      if (records.some(r=>r.attributeName==='aria-current')) {
        api._jy_select(current());
        api._uiui_canvas_wake(0);
        clearTimeout(restore);
        restore=setTimeout(refresh,590);
      } else schedule();
    } catch(error) { fail(error); }
  });
  const size=new ResizeObserver(schedule);
  frame.srcdoc=hostDocument;
  frame.addEventListener('load',()=>{
    if (disposed) return;
    const win=frame.contentWindow;
    win.document.querySelector('canvas').addEventListener('webglcontextlost',()=>{
      if (disposed) return;
      lost=true;
      destroy();
      onLost?.();
    },{once:true});
    win.uiuiAppearance=root.dataset.theme;
    win.jyPaint=(ctx,i,selected)=>{
      ctx.save();
      try {
        if (i<0) paintPage(ctx,frame.getBoundingClientRect());
        else paintItem(ctx,buttons[i],selected);
      } finally { ctx.restore(); }
    };
    // Only this isolated frame runs UiUi. Clip immediately after its frame
    // callback, even when the GPU takes longer than a display frame to draw.
    const request=win.requestAnimationFrame.bind(win);
    win.requestAnimationFrame=draw=>request(time=>{
      if (disposed) return;
      try { draw.call(win,clock.frame(time)); clip(); }
      catch (error) { fail(error); }
    });
    let presented=false;
    function reveal() {
      if (!presented || !api || disposed || warmup) return;
      warmup=requestAnimationFrame(()=>{
        refresh();
        if (disposed) return;
        warmup=requestAnimationFrame(()=>{
          ready=true;
          clip();
          if (!disposed) onSettled?.();
        });
      });
    }
    win.uiuiHostStatus=(message,failed)=>{
      if (failed) return fail(message);
      // Keep the child composited at low opacity until it has presented the
      // texture. Drive this handoff from the page, even if the child idles.
      presented=true;
      reveal();
    };
    // Supply the page texture before CanvasHost presents its first frame.
    win.jyModule=module=>{ api=module; refresh(); reveal(); };
    win.jyFailed=fail;
    boot(win);
  },{once:true});
  dock.append(frame);
  changes.observe(root,{attributes:true,attributeFilter:['lang','data-theme','data-accent']});
  changes.observe(dock,{attributes:true,attributeOldValue:true,subtree:true,attributeFilter:['aria-current','data-glass-moving','class']});
  dock.addEventListener('transitionend',event=>{
    if (event.target===dock && event.propertyName==='transform' && !dock.classList.contains('away')) refresh();
  },{signal:abort.signal});
  size.observe(dock);
  window.addEventListener('scroll',schedule,{capture:true,passive:true,signal:abort.signal});
  window.addEventListener('pageshow',refresh,{signal:abort.signal});
  document.addEventListener('visibilitychange',refresh,{signal:abort.signal});
  document.addEventListener('jy:resources-rendered',schedule,{signal:abort.signal});
  return {dock,pointer,destroy,get lost(){ return lost; },get settled(){ return ready || disposed; }};
}
