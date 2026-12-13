/* Optional rim-only refraction for Chromium. Other engines use the CSS glass. */
(() => {
  'use strict';
  const root = document.documentElement;
  const selector = '.announcement:not([open]), .hud, .site-status, .jy-dock';
  const chromium = navigator.userAgentData?.brands?.some(item => item.brand === 'Chromium');
  if (!chromium || !window.ResizeObserver || !CSS.supports('backdrop-filter', 'blur(1px)')) return;

  const quiet = matchMedia('(prefers-reduced-transparency: reduce), (prefers-contrast: more), (forced-colors: active), (prefers-reduced-motion: reduce)');
  const active = () => root.dataset.glass === 'on' && !quiet.matches;
  const NS = 'http://www.w3.org/2000/svg';
  // Optical reference: Amir Mushich, https://amirmushich.com/lab/liquid-glass/
  // The live backdrop replaces the photo. A static map bends only its outer band.
  const STRENGTH = 8;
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
    const band = Math.min(24, short * .3);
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
        const bend = 127 * (1 - depth / band) ** 4 / Math.hypot(nx, ny);
        const i = (y * w + x) * 4;
        data[i] += Math.round((left ? nx : -nx) * bend);
        data[i + 1] += Math.round((top ? ny : -ny) * bend);
      }
    }
    ctx.putImageData(image, 0, 0);
    return canvas.toDataURL('image/png');
  }

  function clear(panel) {
    panel.style.removeProperty('--lg-refract');
    const state = seen.get(panel);
    if (state) { state.filter.remove(); seen.delete(panel); }
  }

  function refresh(panel) {
    if (!active()) { clear(panel); return; }
    const w = Math.round(panel.offsetWidth);
    const h = Math.round(panel.offsetHeight);
    if (w < 40 || h < 40 || w * h > MAX_AREA) { clear(panel); return; }
    const css = getComputedStyle(panel);
    const radii = [css.borderTopLeftRadius, css.borderTopRightRadius,
      css.borderBottomLeftRadius, css.borderBottomRightRadius]
      .map(value => Math.min(parseFloat(value) || 0, w / 2, h / 2));
    const key = w + 'x' + h + 'r' + radii.join(',');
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
    panel.style.setProperty('--lg-refract', 'url(#' + state.id + ')');
  }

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
  // The HUD is inserted by theme-effects and replaced when the theme changes.
  const hero = document.getElementById('hero-top');
  if (hero) new MutationObserver(schedule).observe(hero, { childList: true });
  const news = document.querySelector('.announcement');
  if (news) news.addEventListener('toggle', schedule);
  quiet.addEventListener('change', schedule);
  schedule();
})();
