/* Offline support: after the first visit every page, style and script is available without a network.
   HTML is network-first (so updates show up immediately), assets are stale-while-revalidate. */
const VERSION = 'jyedition-no-glass-20261212-dock-navigation';
const PAGES = ['/no-glass/', '/no-glass/index.html', '/no-glass/computer-tools.html', '/no-glass/computer-tools-windows.html', '/no-glass/computer-tools-mac.html', '/no-glass/computer-tools-common.html',
  '/no-glass/phone-tools.html', '/no-glass/phone-tools-ios.html', '/no-glass/phone-tools-android.html', '/no-glass/dev-resources.html', '/no-glass/endfield-download.html', '/no-glass/endfield.html', '/no-glass/genshin-download.html', '/no-glass/genshin.html', '/no-glass/game-resources.html',
  '/no-glass/hsr-download.html', '/no-glass/hsr.html', '/no-glass/japanese.html', '/no-glass/jlpt-score.html', '/no-glass/japanese-mock-exams.html', '/no-glass/minecraft-china.html', '/no-glass/minecraft-download.html', '/no-glass/minecraft-launchers.html', '/no-glass/minecraft-mobile.html',
  '/no-glass/minecraft-mods.html', '/no-glass/minecraft-seed.html', '/no-glass/minecraft.html', '/no-glass/zzz-download.html', '/no-glass/zzz.html'];
const LOCAL_ASSET = /(?:href|src)="(\/(?:no-glass\/)?(?:styles|scripts|assets)\/[^"]+)"/g;

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(VERSION);
    const assets = new Set(['/no-glass/site.webmanifest?v=20261128-dock1', '/assets/fonts/jy-apple-fallback.woff2']);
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
    for (const key of await caches.keys()) if (key !== VERSION && key.startsWith('jyedition-no-glass-')) await caches.delete(key);
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== location.origin || url.pathname === '/no-glass/sw.js') return;
  const navigation = request.mode === 'navigate';
  if (navigation) {
    if (!PAGES.includes(url.pathname)) return;
  } else if (!/^\/(?:no-glass\/)?(?:assets|styles|scripts)\//.test(url.pathname) && url.pathname !== '/no-glass/site.webmanifest') return;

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
