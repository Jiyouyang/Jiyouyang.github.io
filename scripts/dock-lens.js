/* GlassLens from glass-lens.tsx · native DOM mount, SVG stroke and selection adapter.
 * The site handles the single navigation action. The original lens drives drawing and motion.
 * https://github.com/bilalgursen/liquid-glass/tree/ce60ac1563d41a28db965233eeb793e6608b7774
 *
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
import { drawAround, SPRINGS, clamp, getGlassEngine, lerp, stepSpring, surfaceColorOf } from "./vendor/liquid-glass.js?v=20261214-clear-dock";
const OPTION_UNITS = 80;
const OPTICS = OPTION_UNITS * 1.35 / 120;
const TRAVEL_W = 0.12;
const TRAVEL_H = 0.35;
const HOLD = 100;
const DOCK_DRAG = { omega: 64, zeta: 0.999 };
const GRACE = 80;
function cornerOf(el, w, h) {
  const v = getComputedStyle(el).borderTopLeftRadius;
  return v.endsWith("%") ? Math.min(w, h) * parseFloat(v) / 100 : parseFloat(v) || 0;
}
const svgCache = /* @__PURE__ */ new WeakMap();
function drawSvg(ctx, el, color, x, y, w, h, redraw) {
  // Draw the four local outline paths synchronously. No first-frame gap
  // while a serialized SVG loads, and no extra image decoding on a drag.
  if (el.closest(".jy-dock") && el.childElementCount === 1 && el.firstElementChild.matches("path")) {
    const style = getComputedStyle(el);
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(w / 24, h / 24);
    ctx.strokeStyle = color;
    ctx.lineWidth = parseFloat(style.strokeWidth);
    ctx.lineCap = style.strokeLinecap;
    ctx.lineJoin = style.strokeLinejoin;
    ctx.stroke(new Path2D(el.firstElementChild.getAttribute("d")));
    ctx.restore();
    return;
  }
  let byColor = svgCache.get(el);
  if (!byColor) svgCache.set(el, byColor = /* @__PURE__ */ new Map());
  let img = byColor.get(color);
  if (!img) {
    const clone = el.cloneNode(true);
    clone.removeAttribute("class");
    const iconStyle = getComputedStyle(el);
    clone.setAttribute("fill", iconStyle.fill === "none" ? "none" : "currentColor");
    clone.setAttribute("stroke", iconStyle.stroke === "none" ? "none" : "currentColor");
    for (const prop of ["stroke-linecap", "stroke-linejoin", "stroke-width"]) clone.setAttribute(prop, iconStyle.getPropertyValue(prop));
    clone.setAttribute("xmlns", "http://www.w3.org/2000/svg");
    clone.setAttribute("width", String(w));
    clone.setAttribute("height", String(h));
    clone.style.color = color;
    img = new Image();
    img.onload = redraw;
    img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(clone))}`;
    byColor.set(color, img);
  }
  if (img.complete && img.naturalWidth) ctx.drawImage(img, x, y, w, h);
}
const visible = (c) => !!c && c !== "transparent" && !/rgba\(.*,\s*0\)$/.test(c) && !/\/\s*0\)$/.test(c);
function paintOptions(back, front, root, selectedColor, through, redraw) {
  const o = root.getBoundingClientRect();
  let lang;
  try {
    lang = Intl.getCanonicalLocales(document.documentElement.lang)[0];
  } catch {
  }
  const walk = (el) => {
    if (el instanceof HTMLCanvasElement || el.hasAttribute("data-glass-highlight")) return;
    const st = getComputedStyle(el);
    if (st.display === "none" || st.visibility === "hidden") return;
    const r = el.getBoundingClientRect();
    const x = r.left - o.left;
    const y = r.top - o.top;
    if (el instanceof SVGSVGElement) {
      if (r.width < 1 || r.height < 1) return;
      drawSvg(back, el, through(st.color), x, y, r.width, r.height, redraw);
      drawSvg(front, el, selectedColor, x, y, r.width, r.height, redraw);
      return;
    }
    if ((el !== root || !root.matches(".jy-dock")) && st.display !== "contents" && r.width > 1 && r.height > 1) {
      const radius = Math.min(parseFloat(st.borderTopLeftRadius) || 0, r.width / 2, r.height / 2);
      if (visible(st.backgroundColor)) {
        back.beginPath();
        back.roundRect(x, y, r.width, r.height, radius);
        back.fillStyle = st.backgroundColor;
        back.fill();
      }
      const bw = parseFloat(st.borderTopWidth) || 0;
      if (bw > 0 && st.borderTopStyle !== "none" && visible(st.borderTopColor)) {
        back.beginPath();
        back.roundRect(x + bw / 2, y + bw / 2, r.width - bw, r.height - bw, Math.max(0, radius - bw / 2));
        back.lineWidth = bw;
        back.strokeStyle = st.borderTopColor;
        back.stroke();
      }
    }
    for (const n of el.childNodes) {
      if (n instanceof Element) walk(n);
      else if (n.nodeType === Node.TEXT_NODE && n.textContent?.trim()) {
        const range = document.createRange();
        range.selectNodeContents(n);
        const m = range.getBoundingClientRect();
        if (m.width < 1) continue;
        const raw = n.textContent.trim();
        const text = st.textTransform === "uppercase" ? raw.toLocaleUpperCase(lang) : st.textTransform === "lowercase" ? raw.toLocaleLowerCase(lang) : raw;
        for (const [ctx, color] of [
          [back, through(st.color)],
          [front, selectedColor]
        ]) {
          ctx.font = `${st.fontStyle} ${st.fontWeight} ${st.fontSize} ${st.fontFamily}`;
          ctx.letterSpacing = st.letterSpacing === "normal" ? "0px" : st.letterSpacing;
          ctx.textAlign = "left";
          ctx.textBaseline = "alphabetic";
          const mt = ctx.measureText(text);
          ctx.fillStyle = color;
          ctx.fillText(text, m.left - o.left, m.top - o.top + (m.height - mt.fontBoundingBoxAscent - mt.fontBoundingBoxDescent) / 2 + mt.fontBoundingBoxAscent);
        }
      }
    }
  };
  walk(root);
}
function mountLens(root) {
  const dock = root.matches(".jy-dock");
  const orientation = "horizontal";
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const engine = getGlassEngine();
  if (!engine) return;
  const hl = document.createElement("i");
  hl.setAttribute("aria-hidden", "true");
  hl.dataset.glassHighlight = "";
  canvas.setAttribute("aria-hidden", "true");
  canvas.className = "jy-lens-canvas";
  root.append(canvas);
  root.dataset.lensReady = "";
  root.querySelector("button.on, button.active")?.append(hl);
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  let target = null;
  let active = false;
  let vertical = false;
  let pressed = false;
  let finger = -1;
  let byKey = false;
  let dragX = null;
  let dragY = null;
  let apart = false;
  let leaving = false;
  let holdTimer = 0;
  let graceTimer = 0;
  let fade = null;
  let color = [0, 0, 0];
  let surface = [1, 1, 1];
  let selectedColor = "white";
  let track = [1, 1, 1];
  const luminance = (c) => {
    const [r, g, b] = c.map((v) => v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const reads = (css) => {
    const c = engine.resolveColor(css);
    const a = luminance([0, 1, 2].map((i) => lerp(track[i], c[i], c[3])));
    const b = luminance(track);
    return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
  };
  const through = (own) => reads(selectedColor) >= reads(own) ? selectedColor : own;
  const mx = { x: 0, v: 0 };
  const my = { x: 0, v: 0 };
  const mw = { x: 0, v: 0 };
  const mh = { x: 0, v: 0 };
  const mr = { x: 0, v: 0 };
  const press = { x: 0, v: 0 };
  const bud = { x: 1, v: 0 };
  const place = (b) => {
    mx.x = b.x;
    my.x = b.y;
    mw.x = b.w;
    mh.x = b.h;
    mr.x = b.r ?? Math.min(b.w, b.h) / 2;
    mx.v = my.v = mw.v = mh.v = mr.v = 0;
  };
  // Button positions are fixed for a dock drag. Avoid layout reads every frame.
  let dockOptions;
  const options = () => {
    if (dock && dockOptions) return dockOptions;
    const a = root.getBoundingClientRect();
    const list = [...root.querySelectorAll("button")].map(el => {
      const b = el.getBoundingClientRect();
      return { el, x: b.left - a.left + b.width / 2, y: b.top - a.top + b.height / 2, w: b.width, h: b.height };
    });
    if (dock) dockOptions = list;
    return list;
  };
  const isColumn = (list) => list.length >= 2 && Math.min(...list.map((o) => o.x + o.w / 2)) > Math.max(...list.map((o) => o.x - o.w / 2)) && Math.max(...list.map((o) => o.y)) - Math.min(...list.map((o) => o.y)) > 0.5;
  const syncOrientation = () => {
    if (orientation === "vertical" || orientation === "horizontal") vertical = orientation === "vertical";
    else {
      const attr = root.getAttribute("aria-orientation") ?? root.getAttribute("data-orientation");
      vertical = attr === "vertical" || attr === "horizontal" ? attr === "vertical" : isColumn(options());
    }
    root.style.touchAction = "pan-y pinch-zoom";
  };
  const clampGoal = (x, y, all, near, r) => {
    if (vertical) {
      const ys = all.map((o) => o.y);
      return { x: near.x, y: clamp(y, Math.min(...ys), Math.max(...ys)), w: near.w, h: near.h, r };
    }
    const xs = all.map((o) => o.x);
    return { x: clamp(x, Math.min(...xs), Math.max(...xs)), y: near.y, w: near.w, h: near.h, r };
  };
  const nearest = (x, y, list = options()) => {
    const col = vertical && isColumn(list);
    let best = null;
    let d = Infinity;
    for (const o of list) {
      const dd = vertical ? Math.abs(o.y - y) + (col ? 0 : Math.max(0, Math.abs(o.x - x) - o.w / 2) * 4) : Math.abs(o.x - x) + Math.abs(o.y - y) * 4;
      if (dd < d) {
        d = dd;
        best = o;
      }
    }
    return best;
  };
  const stop = () => {
    active = false;
    press.x = press.v = 0;
    apart = leaving = false;
    bud.x = 1;
    bud.v = 0;
    fade?.cancel();
    fade = null;
    if (target) place(target);
    delete root.dataset.glassMoving;
    delete root.dataset.glassTraveling;
    view.dirty = true;
    setTimeout(() => {
      const el = root.querySelector("[data-glass-highlight]")?.parentElement;
      if (!active && el) selectedColor = getComputedStyle(el).color;
    }, 400);
  };
  let wasTraveling = false;
  const start = () => {
    if (active || !target) return;
    place(target);
    if (dock) view.dirty = true;
    active = true;
  };
  const view = {
    canvas,
    ctx,
    dirty: false,
    visible: false,
    step: (dt, still) => {
      if (!active || !target) return false;
      if (still) {
        stop();
        return false;
      }
      let goal = target;
      const dragging = dragX !== null || dragY !== null;
      if (dragging) {
        const all = options();
        const px = dragX ?? mx.x;
        const py = dragY ?? my.x;
        const near = nearest(px, py, all);
        if (near && all.length) goal = clampGoal(px, py, all, near, target.r);
      } else if (apart) goal = { x: mx.x, y: my.x, w: mw.x, h: mh.x, r: target.r };
      const spring = dragging ? (dock ? DOCK_DRAG : SPRINGS.drag) : SPRINGS.slide;
      const a = stepSpring(mx, goal.x, spring, dt);
      const b = stepSpring(my, goal.y, spring, dt);
      const c = stepSpring(mw, goal.w, spring, dt);
      const d = stepSpring(mh, goal.h, spring, dt);
      const f = goal.r !== null && stepSpring(mr, goal.r, spring, dt);
      const traveling = !dragging && Math.hypot(mx.x - goal.x, my.x - goal.y) > (vertical ? target.h : target.w) * 0.06;
      if (wasTraveling && !traveling && !pressed && !apart && !leaving) engine.light(view, { brief: true });
      wasTraveling = traveling;
      const open = pressed || traveling || apart;
      if (!open || leaving) delete root.dataset.glassTraveling;
      else if ("glassMoving" in root.dataset) root.dataset.glassTraveling = "";
      const e = stepSpring(press, open ? 1 : 0, SPRINGS.press, dt);
      const g = stepSpring(bud, leaving ? 0 : 1, SPRINGS.press, dt);
      if (leaving && bud.x < 0.02) {
        stop();
        return false;
      }
      const moving = a || b || c || d || e || f || g;
      if (!moving && !pressed && !apart && !engine.lit(view)) stop();
      return moving;
    },
    lens: () => {
      if (!active || !target) return null;
      const s = clamp(bud.x, 0, 1.15);
      if (s < 0.02) return null;
      const p = clamp(press.x, -0.12, 1.15);
      const pc = clamp(press.x);
      const frost = 1 - pc;
      const padX = 16;
      const tall = Math.max(target.h, mh.x);
      const padTop = Math.round(tall * 0.3 + 6);
      const padBottom = Math.round(tall * (dock ? 0.75 : 1.1) + 8);
      const box = root.getBoundingClientRect();
      const unit = mh.x / OPTION_UNITS * s;
      const swell = 1 + TRAVEL_H * p;
      const hx = mw.x / 2 * (1 + TRAVEL_W * p) * s;
      const hy = mh.x / 2 * swell * s;
      const bevel = lerp(OPTION_UNITS * 0.42, 62 * OPTICS, pc);
      const pill = target.r === null;
      const radius = pill ? 999 : Math.min(mr.x * swell * s, hx, hy);
      return {
        left: -padX,
        top: -padTop,
        width: root.offsetWidth + 2 * padX,
        height: root.offsetHeight + padTop + padBottom,
        unit,
        cx: padX + mx.x,
        cy: padTop + my.x,
        hx,
        hy,
        radius,
        bodyX: 0,
        // Shading deeper than a square corner would meet in diagonal seams: the bevel stays
        // within the corner, and the bend keeps the depth it has on a pill.
        bevel: pill ? bevel : Math.min(bevel, radius / unit * 1.2),
        band: pill ? void 0 : bevel * 0.35,
        shadow: 0.12 * lerp(0.55, 1, pc),
        shadowSoftness: 34 * OPTICS * lerp(0.6, 1, pc),
        shadowOffset: 22 * OPTICS * lerp(0.5, 1, pc),
        strength: pc,
        color,
        surface,
        edgeClear: 0,
        refraction: {
          clearDock: dock,
          paint: (back, front) => {
            back.translate(padX, padTop);
            front.translate(padX, padTop);
            if (dock) {
              const neutral = getComputedStyle(root).getPropertyValue("--lg-neutral");
              for (const layer of [back, front]) {
                layer.shadowColor = neutral;
                layer.shadowBlur = 1.5 * layer.getTransform().a;
              }
            }
            paintOptions(back, front, root, selectedColor, dock ? color => color : through, () => {
              view.dirty = true;
              engine.wake();
            });
          },
          refract: lerp(6, 37, pc) * OPTICS * lerp(0.06, 1, pc),
          magnify: 0.12 * pc,
          dispersion: 0.12 * pc,
          blurCenter: lerp(0.35, 4, frost),
          blurEdge: lerp(2.2, 4, frost),
          frost
        },
        cursorLight: true,
        pointerLight: true,
        // What the lens's rim mirrors while it travels (clear): the page around the options.
        reflection: {
          height: tall,
          paint: (around, reach) => {
            drawAround(around, document.body, { left: box.left - padX, top: box.top - padTop, width: root.offsetWidth + 2 * padX, height: root.offsetHeight + padTop + padBottom }, reach, {
              skip: (el) => el === canvas || el.matches("input, textarea, [contenteditable], .lg-plate, [data-glass-skip]"),
              onStale: () => {
                view.dirty = true;
                engine.wake();
              }
            });
          }
        },
        screenX: box.left + mx.x,
        screenY: box.top + my.x
      };
    },
    // The flat highlight hides only once the lens has drawn its first frame.
    drawn: () => {
      if (!active || "glassMoving" in root.dataset) return;
      root.dataset.glassMoving = "";
      root.dataset.glassTraveling = "";
    },
    lost: () => {
      root.dispatchEvent(new Event("jy-lens-lost"));
      clearTimeout(holdTimer);
      clearTimeout(graceTimer);
      pressed = false;
      finger = -1;
      dragX = dragY = null;
      stop();
    }
  };
  const measure = () => {
    const hl2 = root.querySelector("[data-glass-highlight]");
    const el = hl2?.parentElement;
    if (!hl2 || !el) return null;
    const a = root.getBoundingClientRect();
    const b = el.getBoundingClientRect();
    if (b.width < 2 || b.height < 2) return null;
    const marker = root.matches(".jy-dock") ? getComputedStyle(hl2) : getComputedStyle(root, "::before");
    const c = engine.resolveColor(marker.backgroundColor);
    color = [c[0], c[1], c[2]];
    const s = engine.resolveColor(surfaceColorOf(root.parentElement));
    surface = [s[0], s[1], s[2]];
    const t = engine.resolveColor(getComputedStyle(root).backgroundColor);
    track = [lerp(s[0], t[0], t[3]), lerp(s[1], t[1], t[3]), lerp(s[2], t[2], t[3])];
    const st = getComputedStyle(el);
    if (!active) selectedColor = st.color;
    let r = cornerOf(hl2, b.width, b.height);
    if (st.overflowX !== "visible" || st.overflowY !== "visible") r = Math.max(r, cornerOf(el, b.width, b.height));
    const w = b.width;
    const h = b.height;
    return { x: b.left - a.left + w / 2, y: b.top - a.top + h / 2, w, h, r: r >= Math.min(w, h) / 2 - 0.5 ? null : r };
  };
  const sync = (slide) => {
    const keepColor = selectedColor;
    const old = target;
    const next = measure();
    const same = !!next && !!old && Math.abs(next.x - old.x) < 0.5 && Math.abs(next.y - old.y) < 0.5 && Math.abs(next.w - old.w) < 0.5 && Math.abs(next.h - old.h) < 0.5 && next.r === old.r;
    if (same) return;
    if (apart) {
      apart = leaving = false;
      clearTimeout(graceTimer);
      fade?.cancel();
      fade = null;
    }
    if (!slide || byKey || (dock && root.hasAttribute("data-instant")) || !next || !old || !view.visible || reduced.matches) {
      target = next;
      if (active && !pressed) stop();
      return;
    }
    selectedColor = keepColor;
    start();
    target = next;
    engine.wake();
  };
  const selection = new MutationObserver((records) => {
    if (records.every(record => record.target === root || record.addedNodes[0] === hl)) return;
    if (dock && active) view.dirty = true;
    const current = root.querySelector("button.on, button.active");
    if (current && hl.parentElement !== current) current.append(hl);
    if (!current) hl.remove();
    sync(true);
  });
  selection.observe(root, { subtree: true, attributes: true, attributeFilter: ["aria-current", "class"], childList: true });
  sync(false);
  let downX = 0;
  let downY = 0;
  let moved = false;
  const localX = (e) => e.clientX - root.getBoundingClientRect().left;
  const localY = (e) => e.clientY - root.getBoundingClientRect().top;
  const appear = () => {
    holdTimer = 0;
    if (!pressed || active || !target || !view.visible) return;
    const all = options();
    if (!all.length) return;
    const x = dragX ?? downX;
    const y = dragY ?? downY;
    const near = nearest(x, y, all);
    if (!near) return;
    place(clampGoal(x, y, all, near, target.r));
    bud.x = bud.v = 0;
    press.x = 1;
    press.v = 0;
    if (dock) view.dirty = true;
    apart = active = true;
    dragX = x;
    dragY = y;
    const hl2 = root.querySelector("[data-glass-highlight]");
    fade = hl2?.animate([{ opacity: getComputedStyle(hl2).opacity }, { opacity: 0 }], { duration: 140, easing: "ease-out", fill: "both" }) ?? null;
    engine.wake();
  };
  const leave = () => {
    graceTimer = 0;
    if (!apart || pressed) return;
    leaving = true;
    fade?.reverse();
    engine.wake();
  };
  const onMove = (e) => {
    if (e.pointerId !== finger) return;
    const x = localX(e);
    const y = localY(e);
    if (!moved && Math.abs(vertical ? y - downY : x - downX) < 4) return;
    moved = true;
    if (vertical) dragY = y;
    else dragX = x;
    if (holdTimer) {
      clearTimeout(holdTimer);
      appear();
    }
    engine.wake();
  };
  const onUp = (e) => {
    if (finger === -1 || (e.type !== "blur" && e.pointerId !== finger)) return;
    finger = -1;
    removeEventListener("pointermove", onMove);
    removeEventListener("pointerup", onUp);
    removeEventListener("pointercancel", onUp);
    clearTimeout(holdTimer);
    holdTimer = 0;
    pressed = false;
    if (moved && (dragX !== null || dragY !== null) && e.type === "pointerup") {
      const near = nearest(dragX ?? mx.x, dragY ?? my.x);
      if (near?.el.querySelector("[data-glass-highlight]")) apart = false;
    }
    if (apart) {
      if (e.type !== "pointerup") leave();
      else graceTimer = window.setTimeout(leave, GRACE);
    }
    dragX = dragY = null;
    engine.wake();
  };
  const onDown = (e) => {
    if (!e.isPrimary) return;
    // Switching palettes can change the sampled colors without resizing the bar.
    if (!active && finger === -1) sync(false);
    if (!target && root.matches(".jy-dock") && e.target.closest("button")) {
      e.target.closest("button").append(hl);
      sync(false);
    }
    byKey = false;
    if (e.button !== 0 || finger !== -1 || reduced.matches || !target || !view.visible) return;
    const option = e.target instanceof Element ? e.target.closest("button") : null;
    if (!option) return;
    clearTimeout(holdTimer);
    clearTimeout(graceTimer);
    if (leaving) stop();
    syncOrientation();
    dockOptions = null;
    pressed = true;
    finger = e.pointerId;
    moved = false;
    downX = localX(e);
    downY = localY(e);
    const other = !active && !option.querySelector("[data-glass-highlight]") && !option.matches(':disabled, [aria-disabled="true"], [data-disabled]');
    if (other) holdTimer = window.setTimeout(appear, dock ? 55 : HOLD);
    else start();
    addEventListener("pointermove", onMove);
    addEventListener("pointerup", onUp);
    addEventListener("pointercancel", onUp);
    engine.wake();
  };
  const onKey = () => {
    byKey = true;
  };
  const onDragStart = (e) => {
    if (finger !== -1) e.preventDefault();
  };
  window.addEventListener("blur", onUp);
  root.addEventListener("pointerdown", onDown);
  root.addEventListener("keydown", onKey, { capture: true });
  root.addEventListener("dragstart", onDragStart);
  const touchAction = root.style.touchAction;
  syncOrientation();
  const mo = new MutationObserver(() => syncOrientation());
  mo.observe(root, { attributes: true, attributeFilter: ["aria-orientation", "data-orientation"] });
  const colors = new MutationObserver(() => {
    if (active && dock) {
      measure();
      view.dirty = true;
      engine.wake();
    }
  });
  if (dock) colors.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme", "data-accent", "lang"] });
  const io = new IntersectionObserver(([entry]) => {
    view.visible = entry.isIntersecting;
  });
  io.observe(root);
  const ro = new ResizeObserver(() => {
    dockOptions = null;
    syncOrientation();
    if (!active) sync(false);
  });
  ro.observe(root);
  engine.add(view);
  return () => {
    engine.remove(view);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    colors.disconnect();
    io.disconnect();
    ro.disconnect();
    mo.disconnect();
    window.removeEventListener("blur", onUp);
    root.removeEventListener("pointerdown", onDown);
    root.removeEventListener("keydown", onKey, { capture: true });
    root.removeEventListener("dragstart", onDragStart);
    removeEventListener("pointermove", onMove);
    removeEventListener("pointerup", onUp);
    removeEventListener("pointercancel", onUp);
    clearTimeout(holdTimer);
    clearTimeout(graceTimer);
    fade?.cancel();
    root.style.touchAction = touchAction;
    selection.disconnect();
    hl.remove();
    canvas.remove();
    delete root.dataset.lensReady;
    delete root.dataset.glassMoving;
    delete root.dataset.glassTraveling;
  };
}
export {
  mountLens
};
