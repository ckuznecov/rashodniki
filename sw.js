const CACHE_NAME = 'recon-shell-v2.0.0';
const NET_TIMEOUT_MS = 2500;
const SHELL_URLS = [
  './',
  './index.html',
  './style.css?v=2.0.0',
  './sync.js?v=2.0.0',
  './ui-state.js?v=2.0.0',
  './lightbox.js?v=2.0.0',
  './profile.js?v=2.0.0',
  './admin.js?v=2.0.0',
  './route.js?v=2.0.0',
  './tasks.js?v=2.0.0',
  './stores.js?v=2.0.0',
  './store-detail.js?v=2.0.0',
  './events.js?v=2.0.0',
  './main.js?v=2.0.0'
];

self.addEventListener('install', event => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(SHELL_URLS))
      .catch(() => {})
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

  event.respondWith((async () => {
    const cachedPromise = matchCachedFallback(req);
    const networkPromise = fetch(req, { cache: 'no-cache' })
      .then(res => {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(req, copy)).catch(() => {});
        }
        return res;
      })
      .catch(() => null);

    const timeoutPromise = new Promise(resolve => {
      setTimeout(() => resolve('__timeout__'), NET_TIMEOUT_MS);
    });

    const race = await Promise.race([networkPromise, timeoutPromise]);
    if (race && race !== '__timeout__') {
      return race;
    }

    const cached = await cachedPromise;
    if (cached) {
      // Отдаём кэш мгновенно, но даём сетевому запросу дозаписать кэш в фоне
      event.waitUntil(networkPromise.catch(() => {}));
      return cached;
    }

    // Если кэша ещё нет (самый первый запуск) — дожидаемся сети
    const netRes = await networkPromise;
    if (netRes) return netRes;
    return new Response('', { status: 503, statusText: 'Offline' });
  })());
});
