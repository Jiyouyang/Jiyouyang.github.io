/* Folio's cover and chapter index belong only to the active home page. */
(() => {
  'use strict';
  const root = document.documentElement;
  const hero = document.getElementById('hero-top');

  const labels = {
    'zh-CN': ['山间初日', '潮水来信', '星野', '上一幅', '下一幅', '封面版画', '常用', '精选', '全部资源', '目录', '封面'],
    'zh-TW': ['山間初日', '潮水來信', '星野', '上一幅', '下一幅', '封面版畫', '常用', '精選', '全部資源', '目錄', '封面'],
    en: ['First light', 'Tidal letters', 'Star field', 'Previous print', 'Next print', 'Cover prints', 'Saved', 'Picks', 'Browse', 'Index', 'Cover'],
    ja: ['山の朝日', '潮の便り', '星野', '前の版画', '次の版画', '表紙の版画', 'よく使う', '厳選', '一覧', '目次', '表紙']
  };

  // Draw the three plates locally. Every contour is a variation of its ridge.
  function plates() {
    const repeat = (n, draw) => Array.from({ length: n }, (_, i) => draw(i)).join('');
    const { sin, cos, round } = Math;
    const disc = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="var(--folio-sun)"/>`;
    const birds = `<g fill="none" stroke="currentColor" stroke-width="2">
      <path d="M91 96q9 -2 15 5q3 -9 12 -10M132 73q10 0 16 7q4 -8 15 -9M155 108q6 0 10 5q4 -6 10 -7"/></g>`;
    function ridge(fn, shade, spacing, lines) {
      const trace = i => 'M' + repeat(121, j => {
        const x = j * 5;
        return x + ',' + round(fn(x) + i * spacing * (1 + .18 * sin(x / 70 + shade)) + sin(x / 7 + i * .25)) + ' ';
      });
      return `<path d="${trace(0)}V360H0Z" fill="var(--folio-stock)"/>
        <g opacity="${shade}" stroke="currentColor" stroke-width="1.35" fill="none">
        ${repeat(lines, i => `<path d="${trace(i)}"/>`)}</g>`;
    }
    const peak = x => 155 + 49 * sin(x / 95) + 16 * sin(x / 30) + 6 * sin(x / 10) + 3 * sin(x / 3);
    const near = x => 213 - 48 * cos(x / 106) + 13 * sin(x / 29) + 5 * sin(x / 14);
    const front = x => 306 + 51 * sin(x / 123) + 7 * sin(x / 24);
    const grove = repeat(115, i => {
      const x = 607 - i * 1.83;
      const h = round((9 + 33 * (1 + cos(i * 2.7))) * (1 - i / 118));
      const y = round(front(x)) + 3;
      return `<path d="M${round(x)} ${y-h}l${h/9} ${h}h-${h/4}Z" fill="currentColor"/>`;
    });
    const hills = disc(403, 108, 74) + birds + ridge(peak, .47, 4, 52) +
      ridge(near, .85, 3.4, 68) + grove + ridge(front, 1, 2.3, 58);
    const sea = disc(155, 144, 76) + birds +
      '<path fill="currentColor" d="M377 54v150h-66Q358 145 377 54M384 81l52 123h-52ZM299 210h152l-20 17H315Z"/>' +
      ridge(x => 221 + 6 * sin(x / 28), .56, 5, 34) +
      ridge(x => 270 + 19 * cos(x / 64), 1, 5, 31);
    const sky = repeat(86, i => `<circle cx="${(i*197)%600}" cy="${round(125+118*sin(i*27))}" r="${i%5 ? 1 : 2.6}" fill="currentColor"/>`) +
      repeat(7, i => `<ellipse cx="300" cy="158" rx="${145+i*22}" ry="${42+i*10}" transform="rotate(-21 300 158)" fill="none" stroke="currentColor" stroke-opacity=".5"/>`) +
      disc(300, 158, 72) + '<circle cx="327" cy="140" r="66" fill="var(--folio-stock)"/>' +
      ridge(x => 290 + 33 * sin(x / 154) - 14 * cos(x / 38), .9, 4, 40);
    return [hills, sea, sky].map(art =>
      `<svg viewBox="0 0 600 360" aria-hidden="true" focusable="false">${art}</svg>`).join('');
  }

  function mount() {
    const cover = document.createElement('figure');
    cover.className = 'folio-cover';
    const arrow = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M3 12h17m-7-7 7 7-7 7" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>';
    cover.innerHTML = `<div class="folio-print">${plates()}</div>
      <figcaption><span aria-live="polite" aria-atomic="true"></span><button type="button">${arrow}</button><button type="button">${arrow}</button></figcaption>`;
    hero.append(cover);
    const stage = cover.firstElementChild;
    const caption = cover.querySelector('figcaption span');
    const buttons = cover.querySelectorAll('button');
    const index = document.createElement('div');
    index.className = 'folio-index';
    index.setAttribute('role', 'group');
    const chapters = ['top', 'favorites-section', 'featured-title', 'resources'];
    index.innerHTML = chapters.map(id => `<a href="#${id}"></a>`).join('');
    document.querySelector('.nav .controls').before(index);
    const pager = document.createElement('div');
    pager.className = 'folio-pager';
    pager.innerHTML = '<a></a><span></span><a></a>';
    document.querySelector('main.wrap').append(pager);
    const contents = document.createElement('h2');
    contents.className = 'folio-contents';
    document.querySelector('main.wrap').prepend(contents);
    const events = new AbortController();
    const { signal } = events;
    let current = 0;
    let chapter;
    function readChapter() {
      const hash = location.hash.slice(1);
      const params = new URLSearchParams(location.search);
      if (!hash && (params.has('c') || params.has('q'))) return 3;
      const target = document.getElementById(hash);
      if (target?.closest('#resources')) return 3;
      if (target?.closest('#favorites-section')) return 1;
      if (target?.closest('.section:has(#featured-title)')) return 2;
      return 0;
    }
    function showChapter(event) {
      const next = readChapter();
      const changed = next !== chapter;
      chapter = next;
      document.body.dataset.folioPage = chapters[chapter];
      Array.from(index.children).forEach((link, i) => {
        if (i === chapter) link.setAttribute('aria-current', 'page');
        else link.removeAttribute('aria-current');
      });
      translate();
      if (event && changed) {
        window.scrollTo({ top: 0, behavior: 'instant' });
        const heading = chapter ? document.getElementById(chapters[chapter])?.closest('.section')?.querySelector('h2') : hero.querySelector('h1');
        if (heading && !document.querySelector('dialog[open], .jy-screen[data-pos="center"]')) {
          const initial = heading.getAttribute('tabindex');
          heading.tabIndex = -1;
          heading.focus({ preventScroll: true });
          if (initial === null) heading.removeAttribute('tabindex');
          else heading.setAttribute('tabindex', initial);
        }
      }
    }
    window.addEventListener('hashchange', showChapter, { signal });
    window.addEventListener('pageshow', () => showChapter(), { signal });
    document.addEventListener('click', event => {
      if (chapter && event.target.closest('[data-dock="home"]') && !document.querySelector('.jy-screen[data-pos="center"]')) {
        location.hash = 'top';
      }
    }, { signal, capture: true });

    function translate() {
      const words = labels[root.lang] || labels.en;
      caption.textContent = '0' + (current + 1) + ' / 03　' + words[current];
      buttons.forEach((button, i) => button.setAttribute('aria-label', words[i + 3]));
      cover.setAttribute('aria-label', words[5]);
      index.setAttribute('aria-label', words[9]);
      const names = [words[10], ...words.slice(6, 9)];
      contents.textContent = words[9];
      Array.from(index.children).forEach((link, i) => { link.textContent = names[i]; });
      const prev = (chapter + 3) % 4, next = (chapter + 1) % 4;
      pager.firstChild.href = '#' + chapters[prev];
      pager.firstChild.textContent = '←　' + names[prev];
      pager.children[1].textContent = '0' + (chapter + 1) + ' / 04';
      pager.lastChild.href = '#' + chapters[next];
      pager.lastChild.textContent = names[next] + '　→';
    }
    function turn(step, instant) {
      current = (current + step + 3) % 3;
      stage.classList.toggle('instant', instant);
      Array.from(stage.children).forEach((print, i) => {
        print.style.transform = 'translateX(' + ((i - current + 4) % 3 - 1) * 100 + '%)';
        print.style.opacity = i === current ? '1' : '0';
      });
      translate();
    }
    showChapter();
    turn(0, true);
    buttons.forEach((button, i) => {
      button.onclick = event => turn(i ? 1 : -1, !event.detail);
    });
    cover.onkeydown = event => {
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
      event.preventDefault();
      turn(event.key === 'ArrowRight' ? 1 : -1, true);
    };
    let drag;
    stage.onpointerdown = event => {
      if (!event.isPrimary || event.button || drag) return;
      stage.setPointerCapture(event.pointerId);
      drag = event;
    };
    stage.onpointermove = event => {
      if (event.pointerId !== drag?.pointerId || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const dx = event.clientX - drag.clientX;
      stage.classList.add('instant');
      stage.children[current].style.transform = 'translateX(' + Math.sign(dx) * Math.min(68, Math.abs(dx) * .45) + 'px)';
    };
    stage.onpointerup = event => {
      if (event.pointerId !== drag?.pointerId) return;
      const dx = event.clientX - drag.clientX;
      const dy = event.clientY - drag.clientY;
      const distance = Math.abs(dx);
      const flick = distance > 14 && distance > (event.timeStamp - drag.timeStamp) * .3;
      drag = null;
      turn(distance > Math.abs(dy) && (distance > 50 || flick) ? -Math.sign(dx) : 0, false);
    };
    stage.onlostpointercapture = event => {
      if (event.pointerId !== drag?.pointerId) return;
      drag = null;
      turn(0, false);
    };
    return {
      translate,
      remove() {
        events.abort();
        delete document.body.dataset.folioPage;
        cover.remove();
        index.remove();
        pager.remove();
        contents.remove();
      }
    };
  }

  // The phone dock tucks away when typing. Keep a way back above the keyboard.
  function labelSheets() {
    for (const head of document.querySelectorAll('#jy-screens .js-head')) {
      let button = head.querySelector('.folio-close');
      if (!button) {
        button = document.createElement('button');
        button.type = 'button';
        button.className = 'folio-close';
        button.dataset.goto = 'home';
        head.append(button);
      }
      button.textContent = ({ 'zh-CN': '关闭', 'zh-TW': '關閉', ja: '閉じる' })[root.lang] || 'Close';
    }
  }
  let active;
  const sheets = new MutationObserver(records => {
    if (records.some(record => Array.from(record.addedNodes).some(node => node.id === 'jy-screens'))) labelSheets();
  });
  function sync() {
    if (root.dataset.style === 'folio') {
      if (!active) {
        sheets.observe(document.body, { childList: true });
        active = hero ? mount() : {};
      } else active.translate?.();
      labelSheets();
    } else if (active) {
      sheets.disconnect();
      document.querySelectorAll('.folio-close').forEach(button => button.remove());
      active.remove?.();
      active = null;
    }
  }
  new MutationObserver(sync).observe(root, { attributes: true, attributeFilter: ['data-style', 'lang'] });
  sync();
})();
