/* Offline support: after the first visit every page, style and script is available without a network.
   HTML is network-first (so updates show up immediately), assets are stale-while-revalidate. */
const VERSION = 'jy-20261229-oyama-home';
const PAGES = ['/', '/index.html', '/computer-tools.html', '/computer-tools-windows.html', '/computer-tools-mac.html', '/computer-tools-common.html',
  '/phone-tools.html', '/phone-tools-ios.html', '/phone-tools-android.html', '/dev-resources.html', '/endfield-download.html', '/endfield.html', '/genshin-download.html', '/genshin.html', '/game-resources.html',
  '/hsr-download.html', '/hsr.html', '/japanese.html', '/jlpt-score.html', '/japanese-mock-exams.html', '/minecraft-china.html', '/minecraft-download.html', '/minecraft-launchers.html', '/minecraft-mobile.html',
  '/minecraft-mods.html', '/minecraft-seed.html', '/minecraft.html', '/zzz-download.html', '/zzz.html'];
const LOCAL_ASSET = /(?:href|src)="(\/(?:styles|scripts|assets)\/[^"]+)"/g;

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(VERSION);
    const assets = new Set(['/site.webmanifest?v=20261128-dock1', '/assets/fonts/jy-apple-fallback.woff2']);
    assets.add('/scripts/ipr-webgl.js?v=20261226-tabbar'); // glass-only
    assets.add('/scripts/uiui-controls.js?v=20261228-controls'); // glass-only
    assets.add('/scripts/uiui-tabbar.js?v=20261228-controls'); // glass-only
    assets.add('/scripts/vendor/uiui/tabbar.js?v=20261228-controls'); // glass-only
    assets.add('/scripts/vendor/uiui/tabbar.wasm?v=20261228-controls'); // glass-only
    assets.add('/scripts/vendor/uiui/glass.wasm?v=20261226-ipr'); // glass-only
    assets.add('/scripts/vendor/uiui/glass.glsl?v=20261226-ipr'); // glass-only
    await Promise.all(PAGES.map(async page => {
      const response = await fetch(page, { cache: 'reload' });
      if (!response.ok) throw new Error('Cannot cache ' + page);
      const copy = response.clone();
      const html = await response.text();
      for (const match of html.matchAll(LOCAL_ASSET)) assets.add(match[1]);
      await cache.put(page, copy);
    }));
    await cache.addAll([...assets]);
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) if (key !== VERSION && key.startsWith('jy-')) await caches.delete(key);
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== location.origin || url.pathname === '/sw.js') return;
  const navigation = request.mode === 'navigate';
  if (navigation) {
    if (!PAGES.includes(url.pathname)) return;
  } else if (!/^\/(assets|styles|scripts)\//.test(url.pathname) && url.pathname !== '/site.webmanifest') return;

  // Storage can be unavailable even while a network response is perfectly usable.
  const cache = caches.open(VERSION).catch(() => null);
  const cached = key => cache.then(store => store?.match(key)).catch(() => undefined);
  const save = (key, copy) => cache.then(store => store?.put(key, copy)).catch(() => {});

  if (navigation) {
    event.respondWith((async () => {
      try {
        const fresh = await fetch(request);
        if (fresh.status >= 500) return (await cached(url.pathname)) || fresh;
        if (fresh.ok) await save(url.pathname, fresh.clone());
        return fresh;
      } catch {
        return (await cached(url.pathname)) || Response.error();
      }
    })());
    return;
  }
  const fresh = fetch(request);
  event.waitUntil(fresh.then(response => {
    if (response.ok) return save(request, response.clone());
  }).catch(() => {}));
  event.respondWith(cached(request).then(hit => hit || fresh));
});
