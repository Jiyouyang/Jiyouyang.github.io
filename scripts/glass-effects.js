// Adapted from Liquid Glass UI's GlassLens, controls/glass/physics.ts and
// refractionMap.ts (bilalgursen/liquid-glass@ce60ac1). See MIT notice below.
// Keep gestures independent of SVG support, including on touch WebKit.
(() => {
  'use strict';
  const root = document.documentElement;
  const choices = '.jy-inked, .js-chips, .js-opts, .swatches, .strength-options, .style-choices, .glass-switch';
  const tracks = '.jy-dock, .segmented, .platform-tabs, ' + choices;
  const quiet = matchMedia('(prefers-reduced-motion: reduce), (prefers-reduced-transparency: reduce), (prefers-contrast: more), (forced-colors: active)');
  const enabled = () => root.dataset.glass === 'on';
  let drag = null;
  let suppressClick = null;
  const clamp = (n, max) => Math.max(0, Math.min(n, max));

  // A release is a damped spring starting at rest (PRESS, ω=16, ζ=.6).
  // Sample once for the browser's compositor instead of a permanent frame loop.
  if (CSS.supports('transition-timing-function', 'linear(0, 1)')) {
    const spring = Array.from({ length: 31 }, (_, i) => {
      const t = i / 50;
      const phase = 12.8 * t;
      return i === 30 ? 1 : +(1 - Math.exp(-9.6 * t) * (Math.cos(phase) + .75 * Math.sin(phase))).toFixed(4);
    });
    root.style.setProperty('--lg-release', 'linear(' + spring.join(',') + ')');
  }

  // Variable-width and wrapping controls use a live backdrop lens. Keep the
  // overlay outside mobile groups which are rebuilt when their value changes.
  let lens, release, hold;
  function removeLens() {
    clearTimeout(hold);
    clearTimeout(release);
    if (!lens) return;
    lens.dispatchEvent(new Event('jy-lens-remove'));
    lens.remove();
    lens = null;
  }
  function showLens(track, from, to, held = false) {
    if (quiet.matches || !enabled() || !to.width) return;
    const host = track.closest('.js-body') || track;
    const box = host.getBoundingClientRect();
    const pose = rect => {
      const x = rect.left + rect.width / 2 - box.left + host.scrollLeft - host.clientLeft;
      const y = rect.top + rect.height / 2 - box.top + host.scrollTop - host.clientTop;
      return 'translate(' + x + 'px,' + y + 'px) translate(-50%,-50%)';
    };
    if (!lens || lens.parentNode !== host) {
      removeLens();
      lens = document.createElement('i');
      lens.className = 'jy-choice-lens';
      lens.setAttribute('aria-hidden', 'true');
      lens.style.width = to.width + 'px';
      lens.style.height = to.height + 'px';
      lens.style.borderRadius = getComputedStyle(track.querySelector('button')).borderRadius;
      host.append(lens);
      lens.dispatchEvent(new Event('jy-lens-add', { bubbles: true }));
    }
    clearTimeout(release);
    const scale = rect => ' scale(' + rect.width / lens.offsetWidth + ',' + rect.height / lens.offsetHeight + ')';
    const end = pose(to) + scale(to);
    lens.style.transform = end;
    if (held) {
      lens.style.transform = end + ' scale(1.035,1.10)';
      return;
    }
    const start = from?.width ? from : to;
    const node = lens;
    node.animate([
      { transform: pose(start) + scale(start) },
      { transform: end + ' scale(1.035,1.12)', offset: .68 },
      { transform: end }
    ], { duration: 360, easing: 'cubic-bezier(.22,.74,.24,1)' });
    node.animate([{opacity: 1}, {opacity: 0}], {delay: 280, duration: 100, fill: 'forwards'});
    release = setTimeout(removeLens, 390);
  }
  function followChoice(state, x, y) {
    const { rects, track } = state;
    let best = 0, distance = Infinity;
    for (const [i, rect] of rects.entries()) {
      const d = Math.hypot(x - rect.left - rect.width / 2, 2 * (y - rect.top - rect.height / 2));
      if (d < distance) { best = i; distance = d; }
    }
    const rect = rects[best];
    const bounds = track.getBoundingClientRect();
    const left = Math.max(bounds.left, Math.min(bounds.right - rect.width, x - rect.width / 2));
    const top = Math.max(bounds.top, Math.min(bounds.bottom - rect.height, y - rect.height / 2));
    state.pose = {left, top, width: rect.width, height: rect.height};
    showLens(track, null, state.pose, true);
    return best;
  }

  function follow(state, clientX) {
    const { track, buttons, first, step } = state;
    const index = clamp((clientX - first) / step, buttons.length - 1);
    track.style.setProperty('--lg-at', index.toFixed(4));
    // Magnify only the foreground icon under the moving lens.
    if (state.dock && !quiet.matches && !track.hasAttribute('data-lens-ready')) buttons.forEach((button, i) => {
      button.toggleAttribute('data-lg-over', i === Math.round(index));
      button.style.setProperty('--lg-zoom', (1 + .13 * Math.max(0, 1 - Math.abs(index - i))).toFixed(3));
    });
    return Math.round(index);
  }

  document.addEventListener('pointerdown', event => {
    suppressClick = null;
    if (!enabled() || drag || !event.isPrimary || event.button !== 0) return;
    const button = event.target.closest('button');
    const track = button?.closest(tracks);
    if (!track || button.disabled) return;
    const buttons = Array.from(track.querySelectorAll('button'));
    if (buttons.length < 2) return;
    if (track.matches(choices)) {
      // Leave horizontal scrolling to the browser for overflowing search chips.
      if (track.matches('.js-chips') && track.scrollWidth > track.clientWidth) return;
      removeLens();
      hold = setTimeout(() => {
        if (drag && !drag.moving && button.isConnected) showLens(track, null, button.getBoundingClientRect(), true);
      }, 55);
      drag = { track, buttons, button, rects: buttons.map(el => el.getBoundingClientRect()),
        pointer: event.pointerId, x: event.clientX, y: event.clientY, moving: false };
      return;
    }
    const a = buttons[0].getBoundingClientRect();
    const b = buttons[1].getBoundingClientRect();
    const step = b.left - a.left;
    if (step <= 0) return;
    drag = { track, buttons, button, step, first: a.left + a.width / 2, dock: track.matches('.jy-dock'),
      pointer: event.pointerId, x: event.clientX, y: event.clientY, moving: false };
  }, { passive: true });

  document.addEventListener('pointermove', event => {
    if (!drag || event.pointerId !== drag.pointer) return;
    if (!drag.moving) {
      const distance = Math.abs(event.clientX - drag.x);
      if (distance < 6 || distance < Math.abs(event.clientY - drag.y)) return;
      if (!drag.button.isConnected || !enabled()) { drag = null; return; }
      drag.button.setPointerCapture(event.pointerId);
      drag.moving = true;
      drag.track.setAttribute('data-lg-drag', '');
    }
    if (drag.rects) followChoice(drag, event.clientX, event.clientY);
    else follow(drag, event.clientX);
  }, { passive: true });

  function finish(event) {
    if (event?.type === 'lostpointercapture' && event.target !== drag?.button) return;
    if (!drag || (event?.pointerId != null && drag.pointer !== event.pointerId)) return;
    const state = drag;
    drag = null;
    if (state.rects) clearTimeout(hold);
    if (!state.moving) {
      if (state.rects) removeLens();
      return;
    }
    const { track, buttons, dock } = state;
    const rect = track.getBoundingClientRect();
    const accept = event?.type === 'pointerup' && enabled() && track.isConnected &&
      event.clientY >= rect.top - 16 && event.clientY <= rect.bottom + 16;
    const target = accept ? buttons[state.rects ? followChoice(state, event.clientX, event.clientY) : follow(state, event.clientX)] : null;
    if (state.rects) {
      if (target) showLens(track, state.pose, state.rects[buttons.indexOf(target)]);
      else removeLens();
    }
    // A captured pointer may still generate a native click on the starting
    // button. Only the destination should invoke the site's existing handler.
    suppressClick = track;
    track.removeAttribute('data-lg-drag');
    track.style.removeProperty('--lg-at');
    if (dock) {
      buttons.forEach(button => {
        button.style.removeProperty('--lg-zoom');
        button.removeAttribute('data-lg-over');
      });
      track.classList.remove('pressing');
      const selected = buttons.findIndex(button => button.classList.contains('on'));
      track.classList.toggle('lens-off', selected < 0);
      track.style.setProperty('--i', Math.max(0, selected));
    }
    if (target && !target.disabled && !target.matches('.on, .active, [aria-pressed=true]')) target.click();
  }
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    document.addEventListener(type, finish);
  }
  window.addEventListener('blur', finish);
  window.addEventListener('resize', finish);
  quiet.addEventListener('change', finish);
  new MutationObserver(() => finish()).observe(root, { attributes: true, attributeFilter: ['data-style', 'data-glass'] });
  document.addEventListener('click', event => {
    if (suppressClick?.contains(event.target) && event.detail > 0) {
      event.preventDefault();
      event.stopImmediatePropagation();
      suppressClick = null;
      return;
    }
    if (!enabled() || quiet.matches) return;
    const button = event.target.closest('button');
    const track = button?.closest(choices);
    if (!track || button.disabled || !button.offsetWidth || track.closest('[inert]')) return;
    // Mobile settings forward clicks to the underlying desktop controls.
    if (!event.isTrusted && lens?.closest('.js-body') && !track.closest('.js-body')) return;
    if (track === suppressClick && !event.detail && !event.isTrusted) return;
    const selected = track.querySelector('button.active,button[aria-pressed=true]');
    removeLens();
    showLens(track, selected?.getBoundingClientRect(), button.getBoundingClientRect());
  }, true);
  quiet.addEventListener('change', removeLens);
  window.addEventListener('resize', removeLens);
  new MutationObserver(removeLens).observe(root, { attributes: true, attributeFilter: ['data-glass', 'data-style'] });

  function travel(event) {
    if (event.propertyName !== 'translate' || event.pseudoElement !== '::before' || !event.target.matches(tracks)) return;
    event.target.toggleAttribute('data-lg-travel', enabled() && event.type === 'transitionrun');
  }
  for (const type of ['transitionrun', 'transitioncancel', 'transitionend']) document.addEventListener(type, travel);
})();

// One upstream WebGL engine for all visible sliding controls. Keep routing
// independent of drawing so a blocked module or lost context can't trap a tap.
(() => {
  const root = document.documentElement;
  const quiet = matchMedia('(prefers-reduced-motion: reduce), (prefers-reduced-transparency: reduce), (prefers-contrast: more), (forced-colors: active)');
  const tracked = new Map();
  let module, frame;
  function release(el) {
    el.removeEventListener('jy-lens-lost', lost);
    tracked.get(el)?.();
    tracked.set(el, null);
  }
  function lost(event) { release(event.target); }
  const visible = new IntersectionObserver(entries => {
    for (const { target: el, isIntersecting } of entries) {
      if (!tracked.has(el) || !isIntersecting || tracked.get(el)) continue;
      module ??= import('./dock-lens.js?v=20261214-clear-dock');
      module.then(({ mountLens }) => {
        if (!el.isConnected || tracked.get(el) !== null || !el.offsetWidth) return;
        const unmount = mountLens(el);
        if (unmount) {
          tracked.set(el, unmount);
          el.addEventListener('jy-lens-lost', lost);
        }
      }).catch(() => { module = null; });
    }
  });
  function sync() {
    frame = 0;
    const next = new Set(root.dataset.glass === 'on' && !quiet.matches
      ? document.querySelectorAll('.jy-dock, .segmented, .platform-tabs') : []);
    for (const el of tracked.keys()) {
      if (next.has(el)) continue;
      visible.unobserve(el);
      release(el);
      tracked.delete(el);
    }
    for (const el of next) {
      if (tracked.has(el)) continue;
      tracked.set(el, null);
      visible.observe(el);
    }
  }
  function schedule() {
    if (!frame) frame = requestAnimationFrame(sync);
  }
  new MutationObserver(schedule).observe(root, { attributes: true, attributeFilter: ['data-style','data-glass'] });
  quiet.addEventListener('change', schedule);
  schedule();
})();

/* Optional rim-only refraction for Chromium. Other engines use the CSS glass. */
(() => {
  'use strict';
  const root = document.documentElement;
  const selector = '.announcement:not([open]), .hud, .site-status, .jy-dock, .nav, .search';
  const chromium = navigator.userAgentData?.brands?.some(item => item.brand === 'Chromium');
  if (!chromium || !window.ResizeObserver || !CSS.supports('backdrop-filter', 'blur(1px)')) return;

  const quiet = matchMedia('(prefers-reduced-transparency: reduce), (prefers-contrast: more), (forced-colors: active), (prefers-reduced-motion: reduce)');
  const active = () => root.dataset.glass === 'on' && !quiet.matches;
  const NS = 'http://www.w3.org/2000/svg';
  // Optical reference: Amir Mushich, https://amirmushich.com/lab/liquid-glass/
  // The live backdrop replaces the photo. A static map bends only its outer band.
  const STRENGTH = 12;
  const MAX_AREA = 360000;
  let svg = null;
  let serial = 0;
  const seen = new Map();   // panel -> { id, filter, key }

  function mount() {
    if (svg) return svg;
    svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('width', '0');
    svg.setAttribute('height', '0');
    svg.setAttribute('aria-hidden', 'true');
    svg.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden;pointer-events:none';
    document.body.append(svg);
    return svg;
  }

  function buildMap(w, h, radii) {
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    const image = ctx.createImageData(w, h);
    const data = image.data;
    // Fill the neutral center once, then visit only the rim and curved ends.
    const pixels = new Uint32Array(data.buffer);
    data.set([128, 128, 128, 255]);
    pixels.fill(pixels[0]);
    const short = Math.min(w, h);
    const band = Math.min(54, short / 2);
    const margin = Math.ceil(Math.max(band, ...radii));
    for (let y = 0; y < h; y++) {
      const top = y < h / 2;
      const dy = top ? y + .5 : h - y - .5;
      for (let x = 0; x < w; x++) {
        if (dy > margin && x === margin && w > 2 * margin) x = w - margin;
        const left = x < w / 2;
        const dx = left ? x + .5 : w - x - .5;
        const radius = radii[(top ? 0 : 2) + (left ? 0 : 1)];
        let depth = Math.min(dx, dy);
        // Blend adjacent faces at sharp corners. For round caps follow the arc
        // so a grid line behind the dock bends smoothly around either end.
        if (dx < radius && dy < radius) {
          depth = radius - Math.hypot(radius - dx, radius - dy);
        }
        if (depth < 0 || depth >= band) continue;
        const reach = Math.max(radius, band);
        const nx = Math.max(0, reach - dx);
        const ny = Math.max(0, reach - dy);
        // Glass UI's radial ratio^8 profile. Blend the inward ray with the
        // local edge direction so long strips don't pull sideways at the ends.
        const ratio = 1 - depth / band;
        const fade = Math.min(1, (depth + 1.5) / 2);
        const pull = 127 * ratio ** 8 * fade * fade * (3 - 2 * fade);
        const edge = .58 / Math.hypot(nx, ny);
        const rx = w / 2 - dx;
        const ry = h / 2 - dy;
        const radial = .42 / Math.max(.001, Math.hypot(rx, ry));
        const i = (y * w + x) * 4;
        data[i] += Math.round((left ? 1 : -1) * pull * (nx * edge + rx * radial));
        data[i + 1] += Math.round((top ? 1 : -1) * pull * (ny * edge + ry * radial));
      }
    }
    ctx.putImageData(image, 0, 0);
    return canvas.toDataURL('image/png');
  }

  function clear(panel) {
    panel.style.removeProperty('--lg-refract');
    if (panel.matches('.lg-plate')) panel.parentNode?.style.removeProperty('--lg-thumb');
    if (panel.matches('.jy-dock')) {
      const plate = panel.querySelector('.lg-plate');
      if (plate) { clear(plate); plate.remove(); }
    }
    const state = seen.get(panel);
    if (state) { state.filter.remove(); seen.delete(panel); }
  }

  function refresh(panel) {
    if (!active()) { clear(panel); return; }
    const thumb = panel.matches('.lg-plate');
    const css = thumb ? getComputedStyle(panel.parentNode, '::before') : getComputedStyle(panel);
    const w = thumb ? Math.round(parseFloat(css.width)) : panel.offsetWidth;
    const h = thumb ? Math.round(parseFloat(css.height)) : panel.offsetHeight;
    if (!(w >= 40 && h >= (panel.matches('.jy-choice-lens') ? 28 : 40) && w * h <= MAX_AREA)) { clear(panel); return; }
    const radii = [css.borderTopLeftRadius, css.borderTopRightRadius,
      css.borderBottomLeftRadius, css.borderBottomRightRadius]
      .map(value => Math.min(parseFloat(value) || 0, w / 2, h / 2));
    const nativeLens = panel.hasAttribute('data-lens-ready');
    const key = w + 'x' + h + 'r' + radii.join(',') + nativeLens;
    let state = seen.get(panel);
    if (state && state.key === key) return;
    // Some privacy settings allow CSS glass but block canvas readback.
    let url;
    try { url = buildMap(w, h, radii); } catch { url = null; }
    if (!url || url === 'data:,') { clear(panel); return; }
    if (!state) {
      const id = 'jy-lg-refract-' + (++serial);
      const filter = document.createElementNS(NS, 'filter');
      filter.setAttribute('id', id);
      filter.setAttribute('color-interpolation-filters', 'sRGB');
      filter.setAttribute('x', '0');
      filter.setAttribute('y', '0');
      filter.setAttribute('width', '1');
      filter.setAttribute('height', '1');
      const image = document.createElementNS(NS, 'feImage');
      image.setAttribute('result', 'map');
      image.setAttribute('x', '0');
      image.setAttribute('y', '0');
      image.setAttribute('preserveAspectRatio', 'none');
      const displacement = document.createElementNS(NS, 'feDisplacementMap');
      displacement.setAttribute('in', 'SourceGraphic');
      displacement.setAttribute('in2', 'map');
      displacement.setAttribute('scale', String(STRENGTH * 2));
      displacement.setAttribute('xChannelSelector', 'R');
      displacement.setAttribute('yChannelSelector', 'G');
      filter.append(image, displacement);
      mount().append(filter);
      state = { id, filter, image, key: '' };
      seen.set(panel, state);
    }
    state.key = key;
    state.image.setAttribute('width', String(w));
    state.image.setAttribute('height', String(h));
    state.image.setAttribute('href', url);
    state.image.setAttributeNS('http://www.w3.org/1999/xlink', 'xlink:href', url);
    const ref = 'url(#' + state.id + ')';
    if (thumb) {
      panel.parentNode.style.setProperty('--lg-thumb', ref);
    } else {
      panel.style.setProperty('--lg-refract', ref);
    }
    // A nested backdrop filter cannot sample through its parent. While the
    // lens is moving, put the outer glass in a sibling behind the selector.
    if (panel.matches('.jy-dock')) {
      let plate = panel.querySelector('.lg-plate');
      if (nativeLens) {
        if (plate) { clear(plate); plate.remove(); }
        return;
      }
      if (!plate) {
        plate = document.createElement('span');
        plate.className = 'lg-plate';
        plate.setAttribute('aria-hidden', 'true');
        panel.append(plate);
      }
      refresh(plate);
    }
  }

  document.addEventListener('jy-lens-add', event => {
    const panel = event.target;
    if (!panel.matches('.jy-choice-lens')) return;
    refresh(panel);
    panel.addEventListener('jy-lens-remove', () => clear(panel), { once: true });
  });

  const resizer = new ResizeObserver(entries => {
    for (const entry of entries) refresh(entry.target);
  });
  const watched = new Set();

  function scan() {
    const panels = active() ? new Set(document.querySelectorAll(selector)) : new Set();
    for (const panel of watched) {
      if (panels.has(panel)) continue;
      resizer.unobserve(panel);
      clear(panel);
      watched.delete(panel);
    }
    for (const panel of panels) {
      if (!watched.has(panel)) {
        watched.add(panel);
        resizer.observe(panel);
      }
      refresh(panel);
    }
  }

  let scanFrame = 0;
  const schedule = () => {
    if (scanFrame) return;
    scanFrame = requestAnimationFrame(() => { scanFrame = 0; scan(); });
  };

  new MutationObserver(schedule).observe(root, { attributes: true, attributeFilter: ['data-glass', 'data-style'] });
  new MutationObserver(schedule).observe(document.body, { subtree: true, attributes: true, attributeFilter: ['data-lens-ready'] });
  // The HUD is inserted by theme-effects and replaced when the theme changes.
  const hero = document.getElementById('hero-top');
  if (hero) new MutationObserver(schedule).observe(hero, { childList: true });
  const news = document.querySelector('.announcement');
  if (news) news.addEventListener('toggle', schedule);
  quiet.addEventListener('change', schedule);
  schedule();
})();

/*
MIT License

Copyright (c) 2026 Bilal Abdullah Gürşen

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
