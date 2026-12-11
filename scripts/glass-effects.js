/* Optional rim-only refraction for Chromium. Other engines use the CSS glass. */
(() => {
  'use strict';
  const root = document.documentElement;
  const selector = '.announcement, .hud';
  const chromium = navigator.userAgentData?.brands?.some(item => item.brand === 'Chromium');
  if (!chromium || !window.ResizeObserver || !CSS.supports('backdrop-filter', 'blur(1px)')) return;

  const quiet = matchMedia('(prefers-reduced-transparency: reduce), (prefers-contrast: more), (forced-colors: active), (prefers-reduced-motion: reduce)');
  const active = () => root.dataset.glass === 'on' && root.dataset.style === 'tech' && !quiet.matches;
  const NS = 'http://www.w3.org/2000/svg';
  const BEZEL = 7;      // Width of the refracting rim in CSS pixels.
  const STRENGTH = 2;   // Maximum displacement in CSS pixels.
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

  function buildMap(w, h, radius) {
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    const image = ctx.createImageData(w, h);
    const data = image.data;
    const r = Math.max(0, Math.min(radius, w / 2, h / 2));
    const bezel = Math.min(BEZEL, Math.min(w, h) / 4);
    const hw = w / 2;
    const hh = h / 2;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        // signed distance to the rounded-rectangle edge (positive inside) and its inward normal
        const px = x + .5 - hw;
        const py = y + .5 - hh;
        const qx = Math.abs(px) - (hw - r);
        const qy = Math.abs(py) - (hh - r);
        let dist;
        let nx = 0;
        let ny = 0;
        if (qx > 0 && qy > 0) {
          const len = Math.hypot(qx, qy) || 1;
          dist = r - len;
          nx = -Math.sign(px) * qx / len;
          ny = -Math.sign(py) * qy / len;
        } else if (qx > qy) {
          dist = hw - Math.abs(px);
          nx = -Math.sign(px);
        } else {
          dist = hh - Math.abs(py);
          ny = -Math.sign(py);
        }
        const i = (y * w + x) * 4;
        let mag = 0;
        if (dist < bezel) {
          const t = 1 - Math.max(0, dist) / bezel;
          mag = t * t * (3 - 2 * t);           // eased: strongest at the very edge
        }
        data[i] = 128 + Math.round(nx * mag * 127);
        data[i + 1] = 128 + Math.round(ny * mag * 127);
        data[i + 2] = 128;
        data[i + 3] = 255;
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
    const radius = parseFloat(getComputedStyle(panel).borderTopLeftRadius) || 0;
    const key = w + 'x' + h + 'r' + radius;
    let state = seen.get(panel);
    if (state && state.key === key) return;
    // Some privacy settings allow CSS glass but block canvas readback.
    let url;
    try { url = buildMap(w, h, radius); } catch { url = null; }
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
  quiet.addEventListener('change', schedule);
  schedule();
})();
