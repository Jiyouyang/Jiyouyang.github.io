/* DOM port of ktiays/UiUi cc7b613f82dde62bb85c1a22a30fcf6f7c1825db
 * Source/Animation/Spring.cpp and Source/Views/LiquidLens/{LiquidLensView.cpp,
 * Internal/MaterialUtilities.cpp}. IPR host in ipr-webgl.js, DOM fallback below.
MIT License

Copyright (c) 2026 ktiays

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
*/
(() => {
  'use strict';
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce), (prefers-reduced-transparency: reduce), (prefers-contrast: more), (forced-colors: active)');
  const enabled = () => root.dataset.glass === 'on';
  // Older WebKit treats even a negated unknown media feature as non-matching.
  // Test the positive preference only, and keep it independent of reduced motion.
  const transparency = matchMedia('(prefers-reduced-transparency: reduce)');
  const syncMaterial = () => root.toggleAttribute('data-uiui-material', enabled() && !transparency.matches);
  syncMaterial();
  transparency.addEventListener('change', syncMaterial);
  const animated = () => enabled() && !reduce.matches;
  const rails = '.jy-dock,.platform-tabs,.segmented';
  const groups = '.platform-tabs,.segmented,.jy-inked,.js-chips,.js-opts,.style-choices,.swatches,.strength-options,.glass-switch';
  const active = '.on,.active,[aria-pressed=true],[aria-selected=true],[aria-current=page]';

  // Native code is loaded once on the first opt-in. Gestures stay synchronous.
  let engine, loading, nativeBar, barModule;
  let controls, controlModule;
  // Never reuse native objects backed by a lost WebGL context. Leave the
  // real controls interactive while rebuilding once, without a tap or reload.
  const retried = new Set();
  function recover(host) {
    if (retried.has(host)) return;
    retried.add(host);
    setTimeout(()=>{ if (!document.hidden) restoreLost(); },1200);
  }
  function restoreLost() {
    if (nativeBar?.lost) nativeBar=null;
    if (controls?.lost) controls=null;
    syncBar();
  }
  function syncControls(waitForDock) {
    if (!animated()) {
      controls?.destroy();
      controls=null;
      return;
    }
    if (waitForDock || !engine?.start || controls || typeof OffscreenCanvas==='undefined' ||
        !root.hasAttribute('data-uiui-material') ||
        !getComputedStyle(root).getPropertyValue('--uiui-control')) return;
    controlModule ??= import('./uiui-controls.js?v=20270101-glide');
    controlModule.then(({mountControls})=>{
      if (animated() && !controls) controls=mountControls(()=>recover('controls'),engine.step);
    }).catch(error=>console.warn('UiUi controls unavailable',error));
  }
  // Styles can finish after the engine or pageshow. Observe the actual
  // layout so late CSS and a dock returning from display:none both work.
  let observedDock;
  const dockSize=new ResizeObserver(syncBar);
  function syncBar() {
    const dock=document.querySelector('.jy-dock');
    if (dock!==observedDock) {
      dockSize.disconnect();
      observedDock=dock;
      if (dock) dockSize.observe(dock);
    }
    // Mount the full native component only on a visible, styled phone dock.
    // The DOM buttons work while the module loads and if the GPU is unavailable.
    const use=animated() && dock?.offsetHeight===62 &&
      CSS.supports('clip-path','path("M0 0H1V1Z")') && typeof OffscreenCanvas!=='undefined';
    if (nativeBar && (!use || nativeBar.dock!==dock)) {
      nativeBar.destroy();
      nativeBar=null;
    }
    // Prioritise the dock on first load. Both hosts import the same binary.
    syncControls(use && !nativeBar?.settled);
    if (!use || nativeBar) return;
    barModule ??= import('./uiui-tabbar.js?v=20270101-glide')
      .catch(error=>console.warn('TabBar fallback',error));
    if (!engine?.start) return;
    barModule.then(module=>{
      if (module && !nativeBar && animated() && dock.isConnected && dock.offsetHeight===62)
        nativeBar=module.mount(dock,()=>syncControls(false),()=>recover('dock'));
    });
  }
  window.addEventListener('resize',syncBar);
  function resume() {
    if (document.hidden) return;
    retried.clear();
    restoreLost();
  }
  window.addEventListener('pageshow',resume);
  document.addEventListener('visibilitychange',resume);
  document.querySelector('[data-jy-glass]')?.addEventListener('load',syncBar);
  function prepare() {
    if (loading || !animated()) return;
    loading = import('./ipr-webgl.js?v=20261226-tabbar').then(m=>m.createEngine()).then(value=>{
      engine = value;
      configureCurves();
      root.dataset.uiuiEngine = engine.start ? 'ipr-webgl2' : 'wasm';
      syncBar();
      if (animated() && !overlay && !gesture) schedule();
    }).catch(()=>{ root.dataset.uiuiEngine = 'css'; });
  }

  // UiUi ScalarSpring.retarget, solved for a unit step. Sample once for WAAPI.
  function response(period, damping, impulse, seconds) {
    const w = 2 * Math.PI / period;
    if (engine) return engine.step(0,w*w*impulse,1,period,damping,seconds)[0];
    const decay = w * damping;
    const frequency = w * Math.sqrt(1 - damping * damping);
    const velocity = w * w * impulse;
    const wave = frequency ? Math.sin(frequency * seconds) / frequency : seconds;
    return 1 + Math.exp(-decay * seconds) *
      ((velocity - decay) * wave - Math.cos(frequency * seconds));
  }
  function curve(period, damping, impulse, duration) {
    const samples = Array.from({length: 41}, (_, i) =>
      i === 40 ? 1 : +response(period, damping, impulse, i * duration / 40).toFixed(5));
    return CSS.supports('transition-timing-function', 'linear(0,1)')
      ? 'linear(' + samples.join(',') + ')' : 'cubic-bezier(.2,.8,.2,1)';
  }
  // LiquidLensStyle::Small uses separate geometry and material springs on release.
  let lift, lower, fade, slide, tabTravel, tabReturn;
  function configureCurves() {
    lift = curve(.27,.625,.032,.32);
    lower = curve(.5,.7,.016,.46);
    fade = curve(.4,1,0,.46);
    slide = curve(.25,1,0,.28);
    tabTravel = curve(.2,.85,0,.28);
    tabReturn = curve(.4,.85,0,.46);
  }
  configureCurves();

  // KitGallery TabBar::updateMaterial and SegmentedControl::updateSelectionIndicator.
  const segments = '.platform-tabs,.segmented,.strength-options,.glass-switch,.jy-inked';
  function expansion(group, box) {
    const tab = group.matches('.jy-dock');
    if (!tab && !group.matches(segments)) return 'scale(1.04,1.10)';
    const width = box.width + (tab ? 16 : 20);
    const height = tab ? group.clientHeight + 8 : box.height + 12;
    return 'scale(' + width / box.width + ',' + height / box.height + ')';
  }

  // One finite lens per active gesture. Keep the original control in the DOM.
  let gesture, overlay, blocked, releaseTimer;
  function clearLens() {
    clearTimeout(releaseTimer);
    if (!overlay) return;
    overlay.parentElement?.removeAttribute('data-glass-moving');
    engine?.stop?.();
    resize.unobserve(overlay);
    detach(overlay);
    overlay.remove();
    overlay = null;
  }
  function present(group, start, end, held) {
    if (!animated() || !group.isConnected) return;
    const host = group.closest('.js-body') || group;
    const frame = host.getBoundingClientRect();
    if (!frame.width || !end.width) return;
    if (overlay?.parentElement === host) start = overlay.getBoundingClientRect();
    clearLens();
    const node = document.createElement('i');
    node.className = 'jy-choice-lens';
    node.setAttribute('aria-hidden', 'true');
    const x = end.left - frame.left - host.clientLeft + host.scrollLeft;
    const y = end.top - frame.top - host.clientTop + host.scrollTop;
    const radius = Math.min(end.width, end.height) / 2;
    // A decorative lens must never become a grid cell or a hit target,
    // even while the optional stylesheet is loading or unavailable.
    Object.assign(node.style, {position:'absolute', pointerEvents:'none', left:x+'px', top:y+'px', width:end.width+'px', height:end.height+'px',
      borderRadius: group.matches(rails + ',' + segments) ? radius+'px' : getComputedStyle(group.querySelector('button')).borderRadius});
    host.append(node);
    overlay = node;
    const native=host.hasAttribute('data-uiui-control');
    if (svg.isConnected && !native) resize.observe(node);
    host.setAttribute('data-glass-moving', '');
    const dx = start.left - end.left + (start.width - end.width) / 2;
    const dy = start.top - end.top + (start.height - end.height) / 2;
    const initial = 'translate('+dx+'px,'+dy+'px) scale('+start.width/end.width+','+start.height/end.height+')';
    const expanded = expansion(group, end);
    const tab = group.matches('.jy-dock');
    const large = tab || group.matches(segments);
    const easing = tab ? (held ? tabTravel : tabReturn) : large ? slide : held ? lift : lower;
    // Use the same spring shape over a longer interval. A quick tap can
    // release before lift has painted, so keep the glass clear during travel.
    const duration = tab ? (held ? 350 : 575) : large ? 300 : 200;
    const animation = node.animate([{transform:initial},{transform:held ? expanded : 'none'}],
      {duration, easing, fill:'forwards'});
    try { if (!native) engine?.start?.(node,group,held); } catch { engine?.stop?.(); }
    if (!held) {
      const delay = Math.round(duration * .45);
      node.animate([{opacity:1},{opacity:0}], {delay,duration:duration-delay,easing:fade,fill:'forwards'});
      // Under GPU load WAAPI can still be waiting for its first frame.
      // Bound the lifetime independently and never remove a newer press.
      const done=()=>{ if (overlay === node) clearLens(); };
      animation.onfinish=done;
      releaseTimer=setTimeout(done,duration);
    }
  }

  // The shared dock handles pointer capture, cancellation and navigation.
  document.addEventListener('jy-dock-lens', ({target, detail:{phase, box, from}}) => {
    if (!animated()) return;
    if (nativeBar?.dock===target && nativeBar.pointer(phase,box)) return;
    if (phase === 'start') return present(target, from, box, true);
    if (overlay?.parentElement !== target) return;
    if (phase === 'cancel') return clearLens();
    if (phase === 'end') return present(target, box, box, false);
    overlay.getAnimations().forEach(animation => animation.cancel());
    overlay.style.transform = expansion(target, {width:overlay.offsetWidth, height:overlay.offsetHeight});
    overlay.style.left = box.left - target.getBoundingClientRect().left - target.clientLeft + 'px';
  });

  // Commit only once, through the existing button click handler.
  function locate(e) {
    const button = e.target.closest('button');
    const group = button?.closest(groups);
    if (!enabled() || !group || button.disabled) return;
    const items = [...group.querySelectorAll('button')].filter(b => !b.disabled && b.offsetWidth);
    if (items.length < 2 || !items.includes(button)) return;
    const selected=items.findIndex(b=>b.matches(active));
    return {group, button, items, selected, boxes:items.map(b => b.getBoundingClientRect())};
  }
  function position(g, e) {
    const {boxes,group} = g;
    const x = e.clientX, y = e.clientY;
    let index = 0, distance = Infinity;
    boxes.forEach((r,i) => {
      const d = Math.hypot(Math.max(r.left-x, x-r.right, 0), Math.max(r.top-y, y-r.bottom, 0));
      if (d < distance) { distance = d; index = i; }
    });
    if (group.matches(rails)) {
      const step = boxes[1].left - boxes[0].left;
      const at = Math.min(boxes.length-1, Math.max(0,(x-boxes[0].left-boxes[0].width/2)/step));
      if (Number.isFinite(at)) group.style.setProperty('--lg-at', at);
    }
    return index;
  }
  document.addEventListener('pointerdown', e => {
    if (!e.isPrimary || e.button || gesture) return;
    blocked = null;
    const g = locate(e);
    if (animated()) controls?.press(e,g);
    // A checkbox click always inverts the value. A horizontal drag instead
    // chooses a side, even during startup or with reduced motion enabled.
    if (!g && root.hasAttribute('data-uiui-material') &&
        e.target.matches('.exam-check input[type=checkbox]:enabled') &&
        getComputedStyle(e.target).appearance==='none') {
      gesture={toggle:true,button:e.target,group:e.target.closest('.exam-check'),
        id:e.pointerId,x:e.clientX,y:e.clientY};
    }
    if (!g) return;
    gesture = Object.assign(g,{id:e.pointerId,x:e.clientX,y:e.clientY});
    const dest = g.boxes[g.items.indexOf(g.button)];
    const from = g.boxes[g.selected] || dest;
    present(g.group, from, dest, true);
  }, true);
  document.addEventListener('pointermove', e => {
    const g = gesture;
    if (!g) return;
    if (e.pointerId !== g.id) return;
    if (!g.dragging) {
      if (Math.abs(e.clientX-g.x) < Math.max(6, Math.abs(e.clientY-g.y))) return;
      if (!g.button.isConnected) return cancel();
      try { g.button.setPointerCapture(g.id); } catch { /* Track via document. */ }
      g.dragging = true;
      if (overlay && !g.toggle) {
        overlay.getAnimations().forEach(animation => animation.cancel());
      }
      g.group.setAttribute('data-lg-drag','');
    }
    if (g.toggle) {
      // Also follow the pointer with the CSS thumb when WebGL isn't present.
      const offset=(g.button.checked?22:0)+e.clientX-g.x;
      g.button.style.setProperty('--uiui-thumb',Math.max(0,Math.min(22,offset))+'px');
      return controls?.move(e);
    }
    const index = position(g,e);
    controls?.move(e,g,index);
    if (!overlay || overlay.parentElement.hasAttribute('data-uiui-control')) return;
    const box = g.boxes[index];
    const host = overlay.parentElement;
    const bounds = host.getBoundingClientRect();
    const bar = g.group.matches(rails);
    const left = bar ? Math.max(g.boxes[0].left, Math.min(g.boxes.at(-1).left,e.clientX-box.width/2)) : box.left;
    Object.assign(overlay.style,{transform:expansion(g.group,box),left:left-bounds.left-host.clientLeft+host.scrollLeft+'px',
      top:box.top-bounds.top-host.clientTop+host.scrollTop+'px',width:box.width+'px',height:box.height+'px'});
  }, {passive:true});
  function finish(e) {
    const g = gesture;
    if (!g || (e && e.pointerId !== g.id)) return;
    gesture = null;
    const {group,button,boxes,items,dragging} = g;
    const bounds = group.getBoundingClientRect();
    const accepted = e?.type === 'pointerup' && e.clientY >= bounds.top-16 && e.clientY <= bounds.bottom+16;
    group.removeAttribute('data-lg-drag');
    if (dragging) blocked = group;
    if (g.toggle) {
      button.style.removeProperty('--uiui-thumb');
      if (!accepted || !button.isConnected || button.disabled) return controls?.cancel();
      const rect=button.getBoundingClientRect();
      const checked=dragging ? e.clientX>=rect.left+rect.width/2 : !button.checked;
      controls?.release(button,e,checked);
      // Let a simple click (including the label or Space) keep its default.
      if (dragging && checked!==button.checked) button.click();
      return;
    }
    const i = accepted ? (dragging ? position(g,e) : items.indexOf(button)) : -1;
    group.style.removeProperty('--lg-at');
    if (i < 0 || !items[i].isConnected) {
      controls?.cancel();
      return clearLens();
    }
    controls?.release(items[i]);
    present(group,boxes[i],boxes[i],false);
    if (dragging && !items[i].matches(active)) items[i].click();
  }
  function cancel() { finish(); controls?.cancel(); clearLens(); }
  document.addEventListener('pointerup',e=>{
    if (!gesture && e.isPrimary) controls?.release(null,e);
  },true);
  document.addEventListener('pointercancel',e=>{
    if (e.isPrimary) controls?.cancel();
  },true);
  document.addEventListener('pointerup',finish);
  document.addEventListener('pointercancel',finish);
  document.addEventListener('lostpointercapture',e => {
    if (gesture?.dragging && e.target === gesture.button) finish(e);
  });
  document.addEventListener('click',e => {
    if (e.detail && blocked?.contains(e.target)) {
      e.preventDefault(); e.stopImmediatePropagation(); blocked = null;
    } else if (!e.detail && !e.isTrusted && !gesture && !e.target.closest('.jy-dock')) {
      const g = locate(e);
      if (g && !g.group.hasAttribute('data-instant') && !g.button.matches(':focus-visible') &&
          !g.group.contains(overlay)) {
        const end = g.boxes[g.items.indexOf(g.button)];
        present(g.group,g.boxes[g.selected] || end,end,false);
      }
    }
  },true);
  window.addEventListener('blur',cancel);
  window.addEventListener('pagehide',cancel);
  document.addEventListener('visibilitychange',()=>{ if (document.hidden) cancel(); });
  window.addEventListener('resize',cancel);

  // Rounded-rectangle signed distance field. Encode the inward edge normal
  // as an SVG displacement texture; the interior has no displacement.
  function field(width,height,radius,control) {
    const bitmap = document.createElement('canvas');
    const ratio = Math.min(1, 512 / Math.max(width,height));
    const w = bitmap.width = Math.max(1,Math.round(width*ratio));
    const h = bitmap.height = Math.max(1,Math.round(height*ratio));
    const r = Math.min(radius,width/2,height/2);
    // GlassMaterialProvider::resolveRegular / resolveLens (CSS px per point).
    const recipe = engine?.material(control ? 2 : 0,width,height,w,h,ratio);
    if (!control && engine?.map) {
      try {
        const url = engine.map(width,height,w,h,r,recipe);
        if (url && url !== 'data:,') return url;
      } catch { /* Use the CPU path if canvas export is blocked. */ }
    }
    const ctx = bitmap.getContext('2d');
    if (!ctx) return;
    const pixels = ctx.createImageData(w,h);
    const bevel = recipe?.[5] ?? Math.min(20, Math.min(width,height) * (control ? .1 : .25));
    for (let j=0; j<h; j++) {
      const y = (j+.5)*height/h-height/2;
      const b = Math.abs(y)-height/2+r;
      for (let i=0; i<w; i++) {
        const x = (i+.5)*width/w-width/2;
        const a = Math.abs(x)-width/2+r;
        const length = Math.hypot(Math.max(0,a),Math.max(0,b));
        const depth = r-length-Math.min(Math.max(a,b),0);
        const t = Math.max(0,Math.min(1,1-depth/bevel));
        // IPR Glass.glsl bevelDisplacement, encoded as a browser displacement map.
        const bend = 127*(1-Math.sqrt(Math.max(0,1-t*t)));
        const nx = length ? Math.max(0,a)/length : Number(a>b);
        const ny = length ? Math.max(0,b)/length : Number(a<=b);
        const k = (j*w+i)*4;
        pixels.data[k] = 128-Math.sign(x)*nx*bend;
        pixels.data[k+1] = 128-Math.sign(y)*ny*bend;
        pixels.data[k+3] = 255;
      }
    }
    ctx.putImageData(pixels,0,0);
    return bitmap.toDataURL();
  }
  const panels = '.nav,.jy-dock,.announcement:not([open]),.hud,.site-status,.search';
  const maps = new Map();
  const svgNS = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(svgNS,'svg');
  svg.setAttribute('aria-hidden','true');
  svg.style.cssText = 'position:absolute;width:0;height:0;pointer-events:none';
  let serial = 0;
  function detach(panel) {
    maps.get(panel)?.filter.remove();
    maps.delete(panel);
    panel.style.removeProperty('--lg-refract');
  }
  function render(panel) {
    const w = panel.offsetWidth, h = panel.offsetHeight;
    const control = panel === overlay;
    if (!animated() || !w || !h || !(control || panel.matches(panels))) return detach(panel);
    const radius = parseFloat(getComputedStyle(panel).borderTopLeftRadius) || 0;
    const key = [w,h,radius].join('/');
    if (maps.get(panel)?.key === key) return;
    detach(panel);
    let url;
    try { url = field(w,h,radius,control); } catch { return; }
    if (!url || url === 'data:,') return;
    const filter = displacement('jy-lg-refract-' + ++serial,url,w,h,
      control ? Math.min(60, .15 * Math.min(w,h)) * 2 : Math.min(32,Math.min(w,h)));
    maps.set(panel,{filter,key});
    panel.style.setProperty('--lg-refract','url(#'+filter.id+')');
  }
  function displacement(id,url,w,h,scale,relative=false) {
    const filter = document.createElementNS(svgNS,'filter');
    filter.id = id;
    if (relative) {
      filter.setAttribute('primitiveUnits','objectBoundingBox');
      for (const [k,v] of Object.entries({x:0,y:0,width:1,height:1})) filter.setAttribute(k,v);
    }
    filter.setAttribute('color-interpolation-filters','sRGB');
    const add = (tag, attrs) => {
      const el = document.createElementNS(svgNS,tag);
      for (const [name,value] of Object.entries(attrs)) el.setAttribute(name,value);
      filter.append(el);
    };
    add('feImage',{href:url,x:0,y:0,width:w,height:h,preserveAspectRatio:'none',result:'sdf'});
    add('feDisplacementMap',{in:'SourceGraphic',in2:'sdf',xChannelSelector:'R',yChannelSelector:'G',scale});
    svg.append(filter);
    return filter;
  }

  // Share normalised IPR edge fields between repeated surfaces, including
  // late search results. No per-card observers, canvases or frame loop.
  const shapes = [
    ['card',288,140,18,.055], ['rail',300,48,24,.06],
    ['key',112,44,18,.12], ['icon',44,44,22,.24]
  ];
  const shared = new Map();
  function syncFields() {
    for (const [name,w,h,r,scale] of shapes) {
      const prop='--lg-field-'+name;
      if (!svg.isConnected) {
        root.style.removeProperty(prop);
        continue;
      }
      if (!shared.has(name)) {
        let url;
        try { url=field(w,h,r,false); } catch { continue; }
        if (!url || url==='data:,') continue;
        shared.set(name,displacement('jy-glass-'+name,url,1,1,scale,true));
      }
      root.style.setProperty(prop,'url(#'+shared.get(name).id+')');
    }
  }
  const resize = new ResizeObserver(entries => entries.forEach(entry => render(entry.target)));
  function refresh() {
    syncBar();
    cancel();
    resize.disconnect();
    for (const panel of maps.keys()) detach(panel);
    svg.remove();
    if (!animated()) syncFields();
    for (const prop of ['--uiui-slide','--lg-release']) root.style.removeProperty(prop);
    if (!animated()) return;
    prepare();
    root.style.setProperty('--uiui-slide',slide);
    root.style.setProperty('--lg-release',lower);
    // WebKit uses the native blur and specular gradients without SVG backdrops.
    if (!window.chrome || !CSS.supports('backdrop-filter','blur(1px)')) return;
    document.body.append(svg);
    // Wait for the material provider before caching maps. A failed import
    // still leaves the normal blur and the original controls available.
    if (engine) syncFields();
    for (const panel of document.querySelectorAll(panels)) resize.observe(panel);
  }
  let pending;
  function schedule() {
    syncMaterial();
    cancelAnimationFrame(pending);
    pending = requestAnimationFrame(refresh);
  }
  new MutationObserver(schedule).observe(root,{attributes:true,attributeFilter:['data-style','data-glass']});
  new MutationObserver(records => {
    if (records.some(record => [...record.addedNodes,...record.removedNodes].some(node => node.matches?.(panels)))) schedule();
  }).observe(document.body,{childList:true,subtree:true});
  document.addEventListener('toggle',e => { if (e.target.matches('.announcement')) schedule(); },true);
  reduce.addEventListener('change',schedule);
  schedule();
})();
