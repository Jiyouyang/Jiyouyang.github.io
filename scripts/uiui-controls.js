// Isolate KitGallery's full-page input host, as for the TabBar. One scene is
// reused for all controls, including controls in dialogs and scrolling sheets.
import {boot,hostDocument,paintPage,selectionClock} from './uiui-tabbar.js?v=20270101-glide';
const root=document.documentElement;
const action='button,.back,.hero-action,.download-button,.library-copy-download,.study-button,.library-text-button,.exam-link,.catalog-nav a,.favorites-empty a,#study-notes summary,[role=button]';
const plain='.back,button.icon,.library-icon,.icon-button,.jy-cmd,.jp-esc,.jy-star,.jy-clear,.score-remove,.exam-link';
const track='.segmented,.platform-tabs,.strength-options,.glass-switch';
// Keep large or multi-line links live. Lift their emblem using the same
// upstream Large lens as the dock, without rasterising the full card or row.
const rows='.resource-card,.hub-card,.featured-card,.favorite-link,.jp-item,.quick-result,.brand,.announcement > summary,.update-day > summary,.jt-item';
const emblem='.resource-glyph,.hub-mark,.featured-glyph,.shortcut-glyph,.jp-ico,.brand-mark,.announcement-label,.update-day > summary time,.jt-item > b';
const gutter=16;

// Supply local templates to GalleryCanvas, not form values, images or HTML.
// Use layout ranges to keep the glyphs in the same places as the real buttons.
function template(ctx,button,x,y) {
  const range=new Range();
  function draw(el) {
    if (el.matches('input,select,textarea,canvas,img,iframe,script,[contenteditable],[hidden]')) return;
    const css=getComputedStyle(el), r=el.getBoundingClientRect();
    if (!r.width || !r.height || css.visibility!=='visible') return;
    ctx.save();
    ctx.translate(r.left-x,r.top-y);
    if (el instanceof SVGSVGElement) {
      const box=el.viewBox.baseVal;
      if (box.width && box.height) {
        ctx.scale(r.width/box.width,r.height/box.height);
        ctx.translate(-box.x,-box.y);
        for (const shape of el.querySelectorAll('path,circle,rect,line')) {
          const style=getComputedStyle(shape);
          const path=new Path2D(shape.getAttribute('d') || '');
          const n=k=>Number(shape.getAttribute(k));
          if (shape.localName==='circle') path.arc(n('cx'),n('cy'),n('r'),0,Math.PI*2);
          if (shape.localName==='rect') path.roundRect(n('x'),n('y'),n('width'),n('height'),n('rx'));
          if (shape.localName==='line') { path.moveTo(n('x1'),n('y1')); path.lineTo(n('x2'),n('y2')); }
          if (style.fill!=='none') { ctx.fillStyle=style.fill; ctx.fill(path); }
          if (style.stroke!=='none') {
            ctx.strokeStyle=style.stroke;
            ctx.lineWidth=parseFloat(style.strokeWidth);
            ctx.lineJoin=style.strokeLinejoin;
            ctx.lineCap=style.strokeLinecap;
            ctx.stroke(path);
          }
        }
      }
    } else {
      if (el!==button) {
        ctx.fillStyle=css.backgroundColor;
        ctx.beginPath();
        ctx.roundRect(0,0,r.width,r.height,parseFloat(css.borderRadius)||0);
        ctx.fill();
      }
      for (const child of el.childNodes) {
        if (child.nodeType!==Node.TEXT_NODE || !child.textContent.trim()) continue;
        range.selectNodeContents(child);
        const t=range.getBoundingClientRect();
        ctx.font=css.fontWeight+' '+css.fontSize+' '+css.fontFamily;
        ctx.textBaseline='middle';
        ctx.fillStyle=css.color;
        const label=child.textContent.trim();
        const left=t.left-r.left,mid=t.top-r.top+t.height/2;
        if ('letterSpacing' in ctx) ctx.letterSpacing=css.letterSpacing==='normal'?'0px':css.letterSpacing;
        if (parseFloat(css.webkitTextStrokeWidth)>0) {
          ctx.strokeStyle=css.webkitTextStrokeColor;
          ctx.lineWidth=parseFloat(css.webkitTextStrokeWidth);
          ctx.strokeText(label,left,mid,t.width);
        }
        ctx.fillText(label,left,mid,t.width);
      }
    }
    ctx.restore();
    if (!(el instanceof SVGSVGElement)) for (const child of el.children) draw(child);
  }
  draw(button);
  const host=button.dataset.host;
  if (host) {
    const css=getComputedStyle(button,'::after');
    const box=button.getBoundingClientRect();
    if (css.display!=='none' && css.content!=='none') {
      ctx.save();
      ctx.textAlign='right';
      ctx.textBaseline='middle';
      ctx.font=css.fontWeight+' '+css.fontSize+' '+css.fontFamily;
      ctx.fillStyle=css.color;
      ctx.fillText(host,box.right-x-22,box.top-y+box.height/2,box.width*.36);
      ctx.restore();
    }
  }
}

function paint(ctx,s,i) {
  const {buttons,box,kind,target}=s;
  ctx.save();
  try {
    if (i>=0) {
      const r=buttons[i].getBoundingClientRect();
      template(ctx,buttons[i],r.left,r.top);
      return;
    }
    const w=box.width,h=box.height;
    if (i===-2) {
      for (const el of buttons) template(ctx,el,box.left-gutter,box.top-gutter);
      return;
    }
    // Use the dock's page sampler, excluding the separately projected labels.
    // Dialogs live above the page, so composite their own surfaces as well.
    // The dock has its own diffusing platter. For a standalone lens,
    // diffuse just the background before IPR receives the sharp templates.
    const region=new DOMRect(box.left-gutter,box.top-gutter,w+32,h+32);
    const plate=new OffscreenCanvas(Math.ceil(region.width/4),Math.ceil(region.height/4));
    const background=plate.getContext('2d');
    background.scale(plate.width/region.width,plate.height/region.height);
    paintPage(background,region,new Set(buttons));
    ctx.drawImage(plate,0,0,region.width,region.height);
    ctx.translate(gutter,gutter);
    const dialog=target.closest('dialog');
    if (dialog) {
      const layers=[];
      for (let el=target.parentElement;el;el=el.parentElement) {
        layers.unshift(el);
        if (el===dialog) break;
      }
      for (const el of layers) {
        ctx.fillStyle=getComputedStyle(el).backgroundColor;
        ctx.fillRect(-gutter,-gutter,w+32,h+32);
      }
    }
    if (kind===1 || kind===3) return;
    for (const el of kind===2 ? buttons : [target]) {
      const r=el.getBoundingClientRect();
      const x=r.left-box.left,y=r.top-box.top;
      if (x>w+16 || y>h+16 || x+r.width< -16 || y+r.height< -16) continue;
      const css=getComputedStyle(el);
      ctx.beginPath();
      ctx.roundRect(x,y,r.width,r.height,parseFloat(css.borderRadius)||0);
      ctx.fillStyle=css.backgroundColor;
      ctx.fill();
    }
  } finally { ctx.restore(); }
}

export function mountControls(onLost,step) {
  const clock=selectionClock();
  const frame=document.createElement('iframe');
  frame.tabIndex=-1;
  frame.inert=true;
  frame.setAttribute('aria-hidden','true');
  frame.className='jy-control-host';
  frame.style.cssText='position:fixed;pointer-events:none;z-index:0;opacity:.005;border:0;left:0;top:0;width:96px;height:64px;max-width:none';
  frame.style.cssText+=';margin:0;padding:0;right:auto;bottom:auto;background:transparent;clip-path:inset(50%)';
  const abort=new AbortController();
  let api,lost=false,ready=false,disposed=false,state,timer;
  function send(code,x) {
    api._uiui_canvas_pointer(0,code,1,1,x,gutter+state.box.height/2,code<2 ? .5 : 0,0,0,frame.contentWindow.performance.now());
  }
  function reset() {
    clearTimeout(timer);
    clock.direct();
    frame.getAnimations().forEach(animation=>animation.cancel());
    frame.style.clipPath='inset(50%)';
    frame.style.transform='none';
    frame.style.opacity='.005';
    frame.style.zIndex='0';
    frame.style.left=frame.style.top='0';
    delete frame.dataset.uiuiView;
    if (frame.hasAttribute('popover')) {
      if (frame.matches(':popover-open')) frame.hidePopover();
      frame.removeAttribute('popover');
    }
    if (!state) return;
    const last=state;
    last.host.removeAttribute('data-uiui-control');
    if (last.owner) last.target.removeAttribute('data-uiui-emblem');
    try {
      if (last.tracking) send(3,last.x);
      api?._jy_clear_control();
    } finally { state=null; }
  }
  function destroy() {
    disposed=true;
    abort.abort();
    try { reset(); } finally {
      frame.remove();
      api=null;
      root.removeAttribute('data-uiui-controls');
    }
  }
  function fail(error) {
    if (disposed) return;
    console.warn('UiUi controls fallback',error);
    api=null;
    if (state) state.tracking=false;
    destroy();
  }
  function guard(fn) {
    return (...args)=>{
      if (disposed) return;
      try { fn(...args); } catch(error) { fail(error); }
    };
  }
  // Keep the WebGL drawing buffer in its own compositor layer. Never read
  // it back after presentation or reparent the iframe to enter a dialog.
  function show() {
    const s=state;
    if (!s || !api) return;
    if (!s.target.isConnected || !s.target.offsetWidth) return reset();
    if (s.pending) {
      // The first tick after resize updates the native scene hit-test bounds.
      s.pending=false;
      s.tracking=true;
      // UiUi only lifts an indicator that starts on the selected segment.
      // Anchor there and move to the pressed label without committing it.
      const anchor=s.anchor??s.start;
      send(0,anchor);
      if (s.x!==anchor) send(1,s.x);
    }
    const ptr=api._jy_control_bounds();
    if (!ptr) return;
    const [x,y,w,h,tx,ty,tw,th]=new Float64Array(api.HEAPU8.buffer,ptr,8);
    if (!(w>0 && h>0)) return;
    if (s.owner) {
      // Follow a contracting card. Fit the lifted emblem above the live
      // heading, whose position depends on the theme, language and width.
      const r=s.target.getBoundingClientRect();
      const dx=r.left-s.box.left+(r.width-s.box.width)/2;
      let dy=r.top-s.box.top+(r.height-s.box.height)/2,scale=1;
      if (s.heading) {
        const top=s.owner.getBoundingClientRect().top+3;
        const bottom=s.heading.getBoundingClientRect().top-3;
        if (bottom-top<24) return reset();
        scale=Math.min(1,(bottom-top)/h);
        dy+=Math.min(0,bottom-r.top-r.height/2-h*scale/2);
      }
      frame.style.transform='translate('+dx+'px,'+dy+'px) scale('+scale+')';
    }
    const radius=Math.min(w,h)/2;
    if (s.kind===3) {
      const pill=(x,y,w,h)=>'M'+(x+h/2)+' '+y+'H'+(x+w-h/2)+'a'+h/2+' '+h/2+' 0 0 1 0 '+h+
        'H'+(x+h/2)+'a'+h/2+' '+h/2+' 0 0 1 0 -'+h+'Z';
      frame.style.clipPath='path("'+pill(tx,ty,tw,th)+pill(x,y,w,h)+'")';
    } else frame.style.clipPath='inset('+y+'px '+(s.width-x-w)+'px '+(s.height-y-h)+'px '+x+'px round '+radius+'px)';
    if (!frame.dataset.uiuiView) {
      // A resized canvas first paints the OLD selection. Keep the web lens
      // moving until UiUi has moved too. Never replay a late frame after a tap.
      if (s.releaseButton && performance.now()-s.releasedAt>150) return reset();
      if (s.fromX!=null && Math.abs(x+w/2-s.fromX)<2) return;
      frame.style.zIndex='1000';
      if (s.owner) s.target.setAttribute('data-uiui-emblem','');
      frame.style.opacity='1';
      s.host.dataset.uiuiControl=frame.dataset.uiuiView=['button','segments','lens','switch'][s.kind];
      if (s.releaseButton) release(s.releaseButton);
    }
  }
  function start(target,group,buttons,kind,owner,contact,selected=-1) {
    reset();
    const rect=target.getBoundingClientRect();
    const index=buttons.indexOf(target);
    let box=rect;
    if (kind===1) {
      const first=buttons[0].getBoundingClientRect(),last=buttons.at(-1).getBoundingClientRect();
      if (Math.abs(last.top-first.top)>2 || Math.abs((last.right-first.left)/buttons.length-first.width)>3)
        kind=2;
      else box=new DOMRect(first.left,first.top,last.right-first.left,first.height);
    }
    // One lifted layer per row. Keep all neighbouring labels at their true
    // positions so they can enter the lens even between unequal buttons.
    let strip;
    if (kind===2 && group) {
      const row=buttons.map(el=>({el,r:el.getBoundingClientRect()}))
        .filter(({r})=>Math.abs(r.top+r.height/2-rect.top-rect.height/2)<4)
        .sort((a,b)=>a.r.left-b.r.left);
      const left=row[0].r.left,right=row.at(-1).r.right;
      if (row.length>1 && right-left<=980) {
        box=new DOMRect(left,rect.top,right-left,rect.height);
        strip=row.map(({el,r})=>({el,x:r.left+r.width/2,width:r.width}));
      }
    }
    if (!box.width || !box.height || box.width>980 || box.height>160) return;
    const origin=strip?.find(item=>item.el===buttons[selected]);
    const dest=strip?.find(item=>item.el===target);
    const travel=origin && origin!==dest ? {origin,dest} : null;
    const width=Math.ceil(box.width)+32,height=Math.ceil(box.height)+32;
    if (target.closest('dialog[open]')) {
      if (!frame.showPopover) return;
      frame.popover='manual';
      frame.showPopover();
    }
    const x=kind===3 && contact!=null ? gutter+Math.min(box.width-1,Math.max(1,contact-box.left)) :
      gutter+rect.left-box.left+rect.width/2;
    state={kind,target,owner,group,buttons,box,width,height,x,start:x,pending:kind===1 || kind===3,
      travel,strip,host:group?.closest('.js-body')||group||owner||target};
    if (owner?.matches('.featured-card')) state.heading=owner.querySelector('h3');
    frame.style.left=(box.left-gutter)+'px';
    frame.style.top=(box.top-gutter)+'px';
    const win=frame.contentWindow;
    win.uiuiAppearance=root.dataset.theme;
    frame.style.width=width+'px';
    frame.style.height=height+'px';
    api._uiui_canvas_size_invalidated(0);
    // Use the previous selection for the resting lens. The pointer still
    // lands on the requested item, so UiUi animates between the two labels.
    const initial=kind===1 && selected>=0 ? selected : index;
    if (kind===1) clock.begin();
    if (initial!==index || travel) {
      state.fromX=gutter+(travel ? origin.x-box.left : (initial+.5)*box.width/buttons.length);
      if (kind===1) state.anchor=state.fromX;
    }
    api._jy_control(kind,box.width,box.height,buttons.length,kind===3?Number(target.checked):initial,
      travel ? gutter+origin.x-box.left : x,gutter+rect.height/2,travel ? origin.width : rect.width,rect.height);
    api._uiui_canvas_wake(0);
  }
  const press=guard((event,g)=>{
    reset();
    if (!ready || !api || event.target.closest('.jy-dock')) return;
    const check=event.target.closest('.exam-check')?.querySelector('input[type=checkbox]');
    const hit=check || g?.button || event.target.closest(action+','+rows);
    if (!hit || hit.matches(':disabled,[aria-disabled=true]') || hit.closest('[inert]')) return;
    const owner=hit.matches(rows)?hit:null;
    const target=owner?owner.querySelector(emblem):hit;
    if (!target || (owner && !target.textContent.trim())) return;
    const kind=check?3:g?.group.matches(track)?1:g?2:target.matches(plain)?0:2;
    start(target,g?.group,g?.items||[target],kind,owner,event.target===check?event.clientX:null,g?.selected);
  });
  const move=guard((e,g,index)=>{
    if (!state || state.released || state.group!==g?.group) return;
    if (!g) {
      if (state.kind===3) {
        state.x=gutter+Math.min(state.box.width,Math.max(0,e.clientX-state.box.left));
        if (state.tracking) send(1,state.x);
      }
      return;
    }
    clock.direct();
    state.fromX=null;
    state.travel=null;
    if (state.kind===1) {
      state.x=gutter+Math.min(state.box.width-1,Math.max(1,e.clientX-state.box.left));
      if (state.tracking) send(1,state.x);
    } else {
      const {strip,box}=state;
      const target=g.items[index];
      if (!strip?.some(item=>item.el===target)) {
        if (state.target!==target) start(target,g.group,g.items,2);
        return;
      }
      const x=Math.max(strip[0].x,Math.min(e.clientX,strip.at(-1).x));
      const i=Math.max(1,strip.findIndex(item=>item.x>=x));
      const a=strip[i-1],b=strip[i];
      const width=a.width+(b.width-a.width)*(x-a.x)/(b.x-a.x || 1);
      state.target=target;
      api._jy_move_lens(gutter+x-box.left,gutter+box.height/2,width,box.height);
      api._uiui_canvas_wake(0);
    }
  });
  const release=guard((button,event,checked)=>{
    if (!state || state.released) return;
    const s=state;
    // A quick tap may end before the first WebGL frame. Queue only the
    // visual release. The real button is activated immediately by the page.
    if (button && s.group && !frame.dataset.uiuiView) {
      s.releaseButton=button;
      s.releasedAt=performance.now();
      timer=setTimeout(cancel,150);
      return;
    }
    if (s.pending || !frame.dataset.uiuiView) return reset();
    clearTimeout(timer);
    if (event && !(s.owner || s.target.closest('.exam-check') || s.target).contains(event.target)) return reset();
    s.released=true;
    if (s.kind===1) clock.settle();
    if (s.tracking) { send(2,s.x); s.tracking=false; }
    const index=s.buttons.indexOf(button);
    if (!s.travel) api._jy_release_control(s.kind===3?Number(checked ?? !s.target.checked):Math.max(0,index));
    api._uiui_canvas_wake(0);
    // A standalone lens has no resting label. Reveal the real CTA
    // immediately. Switches and segments first animate to their new position.
    const delay=s.kind===1 || s.strip ? 360 : s.kind===3 ? 290 : 0;
    if (s.owner) s.target.removeAttribute('data-uiui-emblem');
    frame.animate([{opacity:frame.style.opacity},{opacity:0}],{duration:160,delay,fill:'forwards'});
    timer=setTimeout(cancel,delay+180);
  });
  const cancel=guard(reset);
  for (const event of ['scroll','pagehide','resize']) window.addEventListener(event,cancel,
    {passive:true,capture:true,signal:abort.signal});
  // Native link drags may take over before pointerup reaches the document.
  document.addEventListener('dragstart',cancel,{capture:true,signal:abort.signal});
  // WebKit can omit the next mouse pointerdown after a native link drag.
  // Restore only the visual press, never synthesize an activation.
  let afterDrag=false;
  document.addEventListener('dragend',()=>{ afterDrag=true; },{capture:true,signal:abort.signal});
  document.addEventListener('pointerdown',()=>{ afterDrag=false; },{capture:true,signal:abort.signal});
  document.addEventListener('mousedown',e=>{
    if (!afterDrag) return;
    afterDrag=false;
    if (!e.button && e.target.closest('a[href]')) press(e);
  },{capture:true,signal:abort.signal});
  document.addEventListener('pointerout',e=>{
    if (!e.isPrimary || !state || state.released || state.group || state.kind===3) return;
    const hit=state.owner || state.target;
    if (hit.contains(e.target) && !hit.contains(e.relatedTarget)) cancel();
  },{capture:true,signal:abort.signal});
  document.addEventListener('visibilitychange',cancel,{signal:abort.signal});
  frame.srcdoc=hostDocument;
  frame.addEventListener('load',guard(()=>{
    const win=frame.contentWindow;
    // WebKit clears the default framebuffer between isolated updates. Keep
    // the last frame for controls whose UiUi scene idles while held.
    const canvas=win.document.querySelector('canvas');
    canvas.addEventListener('webglcontextlost',()=>{
      if (disposed) return;
      lost=true;
      fail('WebGL context lost');
      onLost?.();
    },{once:true});
    const context=canvas.getContext.bind(canvas);
    canvas.getContext=(type,options)=>{
      if (type!=='webgl2') return context(type,options);
      const gl=context(type,{...options,preserveDrawingBuffer:true});
      if (!gl) return null;
      // WebKit can lose the read binding at presentation after compositing
      // a glass layer. Rebind only for IPR's final vertically flipped copy.
      const blit=gl.blitFramebuffer.bind(gl);
      gl.blitFramebuffer=(...args)=>{
        if (args[5]<=args[7]) return blit(...args);
        const read=gl.getParameter(gl.READ_FRAMEBUFFER_BINDING);
        if (read && !gl.getParameter(gl.DRAW_FRAMEBUFFER_BINDING)) {
          gl.bindFramebuffer(gl.READ_FRAMEBUFFER,null);
          gl.bindFramebuffer(gl.READ_FRAMEBUFFER,read);
        }
        blit(...args);
      };
      return gl;
    };
    win.jyControls=true;
    win.uiuiAppearance=root.dataset.theme;
    win.jyPaint=(ctx,i)=>paint(ctx,state,i);
    const request=win.requestAnimationFrame.bind(win);
    win.requestAnimationFrame=draw=>request(guard(time=>{
      // Unequal-width choices use the same UiUi spring over their actual
      // label centres. Direct manipulation cancels this path on first move.
      const s=state, travel=s?.travel;
      if (travel) {
        travel.start??=time;
        const {origin,dest}=travel;
        const elapsed=time-travel.start;
        const t=elapsed>=350 ? 1 : step(0,0,1,.5,.85,elapsed/1000)[0];
        api._jy_move_lens(gutter+origin.x+(dest.x-origin.x)*t-s.box.left,gutter+s.box.height/2,
          origin.width+(dest.width-origin.width)*t,s.box.height);
        if (elapsed>=350) {
          s.travel=null;
          if (s.released) api._jy_release_control(0);
        }
      }
      draw.call(win,clock.frame(time));
      show();
      if (state?.travel) api._uiui_canvas_wake(0);
    }));
    function announce() {
      if (!disposed && ready && api) root.setAttribute('data-uiui-controls','');
    }
    win.uiuiHostStatus=(message,failed)=>{
      if (failed) return fail(message);
      ready=true;
      announce();
    };
    win.jyModule=guard(module=>{ api=module; announce(); });
    win.jyFailed=fail;
    boot(win);
  }),{once:true});
  document.body.append(frame);
  return {press,move,release,cancel,destroy,get lost(){ return lost; }};
}
