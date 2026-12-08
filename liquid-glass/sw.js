/* Offline support: after the first visit every page, style and script is available without a network.
   HTML is network-first (so updates show up immediately), assets are stale-while-revalidate. */
const VERSION = 'jyedition-liquid-glass-20261208-tool-categories';
const PAGES = ['/liquid-glass/', '/liquid-glass/index.html', '/liquid-glass/computer-tools.html', '/liquid-glass/computer-tools-windows.html', '/liquid-glass/computer-tools-mac.html', '/liquid-glass/computer-tools-common.html',
  '/liquid-glass/phone-tools.html', '/liquid-glass/phone-tools-ios.html', '/liquid-glass/phone-tools-android.html', '/liquid-glass/dev-resources.html', '/liquid-glass/endfield-download.html', '/liquid-glass/endfield.html', '/liquid-glass/genshin-download.html', '/liquid-glass/genshin.html', '/liquid-glass/game-resources.html',
  '/liquid-glass/hsr-download.html', '/liquid-glass/hsr.html', '/liquid-glass/japanese.html', '/liquid-glass/jlpt-score.html', '/liquid-glass/japanese-mock-exams.html', '/liquid-glass/minecraft-china.html', '/liquid-glass/minecraft-download.html', '/liquid-glass/minecraft-launchers.html', '/liquid-glass/minecraft-mobile.html',
  '/liquid-glass/minecraft-mods.html', '/liquid-glass/minecraft-seed.html', '/liquid-glass/minecraft.html', '/liquid-glass/zzz-download.html', '/liquid-glass/zzz.html'];
const LOCAL_ASSET = /(?:href|src)="(\/(?:liquid-glass\/)?(?:styles|scripts|assets)\/[^"]+)"/g;

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(VERSION);
    const assets = new Set(['/liquid-glass/site.webmanifest?v=20261128-dock1', '/assets/fonts/jy-apple-fallback.woff2']);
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
  if (request.mode === 'navigate') {
    if (!PAGES.includes(url.pathname)) return;
    event.respondWith((async () => {
      const cache = await caches.open(VERSION);
      try {
        const fresh = await fetch(request);
        if (fresh.status >= 500) return (await cache.match(url.pathname)) || fresh;
        if (fresh.ok) await cache.put(url.pathname, fresh.clone()).catch(() => {});
        return fresh;
      } catch {
        return (await cache.match(url.pathname)) || Response.error();
      }
    })());
    return;
  }
  if (!/^\/(?:liquid-glass\/)?(?:assets|styles|scripts)\//.test(url.pathname) && url.pathname !== '/liquid-glass/site.webmanifest') return;
  const cache = caches.open(VERSION);
  const refresh = fetch(request).then(async response => {
    if (response.ok) await (await cache).put(request, response.clone());
    return response;
  });
  event.waitUntil(refresh.then(() => {}, () => {}));
  event.respondWith(cache.then(async store => (await store.match(request)) || refresh));
});
