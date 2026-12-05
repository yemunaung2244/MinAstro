const CACHE_NAME = 'minastro-app-shell-v24';
const CORE_ASSETS = [
  './',
  './index.html',
  './style.css?v=20261203-v3',
  './star-information.css?v=janma-ordinal',
  './mac-dialog.css?v=20261204-v3',
  './mac-dialog.js?v=20261204-v3',
  './app.js?v=saved-chart-picker',
  './all-chakras/index.html',
  './all-chakras/style.css?v=20261202-v10',
  './all-chakras/app.mjs?v=saved-chart-picker',
  './akha.js',
  './astronomy-engine.js',
  './dasha-yoga.js',
  './jamitra.js',
  './janma.js',
  './saved-chart-input.js',
  './janma-position.js',
  './rahu-kalanala/cities.mjs',
  './sayar-min-naing/towns.js',
  './latta.js',
  './meinmamyat.js',
  './myanmar-calendar.js',
  './nadika.js',
  './panchang.js',
  './star-book-extra.js',
  './star-information.js',
  './tripataki.js',
  './wish-direction.js',
  './yatra-food.js',
  './yatra6.js',
  './manifest.webmanifest',
  './assets/nakshatra-180.png',
  './assets/nakshatra-192.png',
  './assets/nakshatra-512.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(CORE_ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys
          .filter((key) => key.startsWith('minastro-app-shell-') && key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (!url.href.startsWith(self.registration.scope)) return;

  // Large PDF books use their own dedicated cache in app.js.
  if (url.pathname.endsWith('.pdf')) return;

  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    try {
      const response = await fetch(request);
      if (response.ok) await cache.put(request, response.clone()).catch(() => {});
      return response;
    } catch {
      const cached = await cache.match(request);
      if (cached) return cached;
      if (request.mode !== 'navigate') return Response.error();
      const home = new URL('./index.html', self.registration.scope);
      if (url.pathname === home.pathname || url.pathname === new URL('./', home).pathname) {
        const shell = await cache.match(home);
        if (shell) return shell;
      }
      return new Response('အင်တာနက် ချိတ်ဆက်ပြီး ပြန်ဖွင့်ပါ။', {
        status: 503,
        headers: { 'Content-Type': 'text/plain; charset=utf-8' },
      });
    }
  })());
});
