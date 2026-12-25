const CACHE_NAME = 'recon-shell-v2.4.4';
const NAV_NET_TIMEOUT_MS = 1200;
const SHELL_URLS = [
  './',
  './index.html',
  './style.css?v=2.4.4',
  './sync.js?v=2.4.4',
  './domain.js?v=2.4.4',
  './ui-state.js?v=2.4.4',
  './lightbox.js?v=2.4.4',
  './router.js?v=2.4.4',
  './profile.js?v=2.4.4',
  './schedule.js?v=2.4.4',
  './admin.js?v=2.4.4',
  './route.js?v=2.4.4',
  './tasks.js?v=2.4.4',
  './stores.js?v=2.4.4',
  './store-detail.js?v=2.4.4',
  './events.js?v=2.4.4',
  './main.js?v=2.4.4'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(SHELL_URLS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(
        keys
          .filter(k => k.startsWith('recon-shell-') && k !== CACHE_NAME)
          .map(k => caches.delete(k))
      ))
      .then(() => self.clients.claim())
  );
});

function matchCachedFallback(req) {
  return caches.match(req).then(cached => {
    if (cached) return cached;
    if (req.mode === 'navigate') {
      return caches.match('./index.html').then(idx => idx || caches.match('./'));
    }
    return null;
  });
}

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // Версионированные ассеты (?v=2.4.4) неизменяемы — отдаём Cache-First мгновенно
  const isVersionedAsset = url.searchParams.has('v') && req.mode !== 'navigate';
  if (isVersionedAsset) {
    event.respondWith((async () => {
      const cached = await caches.match(req);
      if (cached) return cached;
      try {
        const netRes = await fetch(req);
        if (netRes && netRes.ok) {
          const copy = netRes.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(req, copy)).catch(() => {});
        }
        return netRes;
      } catch (_) {
        return new Response('', { status: 503, statusText: 'Offline' });
      }
    })());
    return;
  }

  // Навигация и index.html — Network-First с коротким таймаутом 1200 мс и фоновым обновлением
  event.respondWith((async () => {
    const cachedPromise = matchCachedFallback(req);
    const networkPromise = fetch(req, { cache: 'no-cache' })
      .then(res => {
        if (!res || !res.ok) return null;
        const copy = res.clone();
        caches.open(CACHE_NAME).then(cache => cache.put(req, copy)).catch(() => {});
        return res;
      })
      .catch(() => null);

    const timeoutPromise = new Promise(resolve => {
      setTimeout(() => resolve('__timeout__'), NAV_NET_TIMEOUT_MS);
    });

    const race = await Promise.race([networkPromise, timeoutPromise]);
    if (race && race !== '__timeout__') {
      return race;
    }

    const cached = await cachedPromise;
    if (cached) {
      event.waitUntil(networkPromise.catch(() => {}));
      return cached;
    }

    const netRes = await networkPromise;
    if (netRes) return netRes;
    return new Response('', { status: 503, statusText: 'Offline' });
  })());
});
