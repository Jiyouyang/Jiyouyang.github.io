/* Offline support: after the first visit every page, style and script is available without a network.
   HTML is network-first (so updates show up immediately), assets are stale-while-revalidate. */
const VERSION = 'jyedition-liquid-glass-20261229-oyama-hero';
const PAGES = ['/liquid-glass/', '/liquid-glass/index.html', '/liquid-glass/computer-tools.html', '/liquid-glass/computer-tools-windows.html', '/liquid-glass/computer-tools-mac.html', '/liquid-glass/computer-tools-common.html',
  '/liquid-glass/phone-tools.html', '/liquid-glass/phone-tools-ios.html', '/liquid-glass/phone-tools-android.html', '/liquid-glass/dev-resources.html', '/liquid-glass/endfield-download.html', '/liquid-glass/endfield.html', '/liquid-glass/genshin-download.html', '/liquid-glass/genshin.html', '/liquid-glass/game-resources.html',
  '/liquid-glass/hsr-download.html', '/liquid-glass/hsr.html', '/liquid-glass/japanese.html', '/liquid-glass/jlpt-score.html', '/liquid-glass/japanese-mock-exams.html', '/liquid-glass/minecraft-china.html', '/liquid-glass/minecraft-download.html', '/liquid-glass/minecraft-launchers.html', '/liquid-glass/minecraft-mobile.html',
  '/liquid-glass/minecraft-mods.html', '/liquid-glass/minecraft-seed.html', '/liquid-glass/minecraft.html', '/liquid-glass/zzz-download.html', '/liquid-glass/zzz.html'];
const LOCAL_ASSET = /(?:href|src)="(\/(?:liquid-glass\/)?(?:styles|scripts|assets)\/[^"]+)"/g;

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(VERSION);
    const assets = new Set(['/liquid-glass/site.webmanifest?v=20261128-dock1', '/assets/fonts/jy-apple-fallback.woff2']);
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
    for (const key of await caches.keys()) if (key !== VERSION && key.startsWith('jyedition-liquid-glass-')) await caches.delete(key);
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== location.origin || url.pathname === '/liquid-glass/sw.js') return;
  const navigation = request.mode === 'navigate';
  if (navigation) {
    if (!PAGES.includes(url.pathname)) return;
  } else if (!/^\/(?:liquid-glass\/)?(?:assets|styles|scripts)\//.test(url.pathname) && url.pathname !== '/liquid-glass/site.webmanifest') return;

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
