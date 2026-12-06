/* JY//OS glass extras: pointer glint on the status panels, and edge refraction on Chromium. */
(() => {
  'use strict';
  const root = document.documentElement;
  const PANELS = '.announcement, .hud';
  const LENSES = '.announcement, .hud, .filters, .search, .jy-dock';
  const active = () => root.dataset.glass === 'on' && root.dataset.style === 'tech';

  /* ---------- pointer glint (fine pointers only) ---------- */
  if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
    let glintPanel = null;
    let glintFrame = 0;
    const clearGlint = () => {
      cancelAnimationFrame(glintFrame);
      glintFrame = 0;
      glintPanel?.style.removeProperty('--lg-px');
      glintPanel?.style.removeProperty('--lg-py');
      glintPanel = null;
    };
    document.addEventListener('pointermove', event => {
      const panel = active() && event.pointerType !== 'touch' ? event.target.closest?.(PANELS) : null;
      if (panel !== glintPanel) clearGlint();
      if (!panel || glintFrame) return;
      glintPanel = panel;
      glintFrame = requestAnimationFrame(() => {
        glintFrame = 0;
        const box = panel.getBoundingClientRect();
        panel.style.setProperty('--lg-px', Math.round(event.clientX - box.left) + 'px');
        panel.style.setProperty('--lg-py', Math.round(event.clientY - box.top) + 'px');
      });
    }, { passive: true });
    document.addEventListener('pointerleave', clearGlint);
  }

  /* ---------- edge refraction: Chromium only ----------
     backdrop-filter: url(#svg-filter) is not implemented by Safari or Firefox, so there the
     panels simply stay on the plain CSS glass. A displacement map pulls the backdrop at the
     rim, like a thick lens, and leaves the middle untouched. */
  const chromium = !!navigator.userAgentData?.brands?.some(item => item.brand === 'Chromium');
  const quiet = matchMedia('(prefers-reduced-transparency: reduce), (prefers-contrast: more), (forced-colors: active)');
  if (!chromium || !window.ResizeObserver || !CSS.supports('backdrop-filter', 'blur(1px)')) return;

  const NS = 'http://www.w3.org/2000/svg';
  const BEZEL = 24;      // px of rim that bends light
  const STRENGTH = 13;   // px of the strongest displacement
  const DISPERSION = .1; // red and blue bend slightly differently, like thick glass
  const MAX_AREA = 520000;
  let svg = null;
  let serial = 0;
  const seen = new WeakMap();   // panel -> { id, filter, key }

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

  function buildMap(w, h, radius, bezelMax) {
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    const image = ctx.createImageData(w, h);
    const data = image.data;
    const r = Math.max(0, Math.min(radius, w / 2, h / 2));
    const bezel = Math.min(bezelMax, Math.min(w, h) / 3.2);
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
    if (!active() || quiet.matches) { clear(panel); return; }
    const w = Math.round(panel.offsetWidth);
    const h = Math.round(panel.offsetHeight);
    if (w < 40 || h < 40 || w * h > MAX_AREA) { clear(panel); return; }
    const radius = parseFloat(getComputedStyle(panel).borderTopLeftRadius) || 0;
    const bezelMax = panel.matches('.jy-dock, .filters, .search') ? 16 : BEZEL;
    const key = w + 'x' + h + 'r' + radius + 'b' + bezelMax;
    let state = seen.get(panel);
    if (state && state.key === key) return;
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
      const parts = [image];
      const channels = [['R', 1 + DISPERSION, '1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0'],
                        ['G', 1, '0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0'],
                        ['B', 1 - DISPERSION, '0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0']];
      const displaced = [];
      for (const [name, factor, matrix] of channels) {
        const displace = document.createElementNS(NS, 'feDisplacementMap');
        displace.setAttribute('in', 'SourceGraphic');
        displace.setAttribute('in2', 'map');
        displace.setAttribute('scale', String(STRENGTH * 2 * factor));
        displace.setAttribute('xChannelSelector', 'R');
        displace.setAttribute('yChannelSelector', 'G');
        displace.setAttribute('result', 'd' + name);
        const only = document.createElementNS(NS, 'feColorMatrix');
        only.setAttribute('in', 'd' + name);
        only.setAttribute('type', 'matrix');
        only.setAttribute('values', matrix);
        only.setAttribute('result', 'c' + name);
        parts.push(displace, only);
        displaced.push('c' + name);
      }
      const rg = document.createElementNS(NS, 'feBlend');
      rg.setAttribute('in', displaced[0]); rg.setAttribute('in2', displaced[1]); rg.setAttribute('mode', 'screen'); rg.setAttribute('result', 'rg');
      const rgb = document.createElementNS(NS, 'feBlend');
      rgb.setAttribute('in', 'rg'); rgb.setAttribute('in2', displaced[2]); rgb.setAttribute('mode', 'screen');
      parts.push(rg, rgb);
      filter.append(...parts);
      mount().append(filter);
      state = { id, filter, image, key: '' };
      seen.set(panel, state);
    }
    state.key = key;
    state.image.setAttribute('width', String(w));
    state.image.setAttribute('height', String(h));
    const url = buildMap(w, h, radius, bezelMax);
    state.image.setAttribute('href', url);
    state.image.setAttributeNS('http://www.w3.org/1999/xlink', 'xlink:href', url);
    panel.style.setProperty('--lg-refract', 'url(#' + state.id + ')');
  }

  const resizer = new ResizeObserver(entries => {
    for (const entry of entries) refresh(entry.target);
  });
  const watched = new WeakSet();
  function scan() {
    document.querySelectorAll(LENSES).forEach(panel => {
      if (!watched.has(panel)) { watched.add(panel); resizer.observe(panel); }
      refresh(panel);
    });
  }
  let scanFrame = 0;
  const schedule = () => {
    if (scanFrame) return;
    scanFrame = requestAnimationFrame(() => { scanFrame = 0; scan(); });
  };

  new MutationObserver(schedule).observe(root, { attributes: true, attributeFilter: ['data-glass', 'data-style', 'data-theme'] });
  quiet.addEventListener?.('change', schedule);
  // Panels such as the status card are created by other scripts shortly after load.
  const late = new MutationObserver(schedule);
  const start = () => {
    schedule();
    late.observe(document.body, { childList: true, subtree: true });
    setTimeout(() => late.disconnect(), 8000);
  };
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start, { once: true });
})();
