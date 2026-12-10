const CACHE_NAME = 'savemikropet-shell-v3';
const APP_SHELL = [
  '/', '/index.html', '/manifest.webmanifest', '/visual-polish.css',
  '/icons/icon.svg',
  '/js/data.js', '/js/sim.js', '/js/bot.js',
  '/js/netproto.js', '/js/save.js', '/js/audio.js', '/js/sprites.js',
  '/js/render2d.js', '/js/twitch.js', '/js/google.js', '/js/net.js',
  '/js/game.js', '/js/ui.js', '/js/main.js', '/js/update.js'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(APP_SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(
        keys.filter(key => key.startsWith('savemikropet-') && key !== CACHE_NAME)
          .map(key => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;
  const pathname = new URL(request.url).pathname;

  // Конфигурация, версия и сам проверяющий скрипт всегда запрашиваются с сервера.
  if (pathname === '/js/config.js' || pathname === '/version.json' || pathname === '/js/update.js') {
    event.respondWith(fetch(request, { cache: 'no-store' }));
    return;
  }

  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request, { cache: 'no-store' }).then(response => {
        if (response.ok) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then(cache => cache.put('/index.html', copy));
        }
        return response;
      }).catch(() => caches.match('/index.html'))
    );
    return;
  }

  event.respondWith(
    caches.match(request).then(cached => cached || fetch(request).then(response => {
      if (response.ok) {
        const copy = response.clone();
        caches.open(CACHE_NAME).then(cache => cache.put(request, copy));
      }
      return response;
    }))
  );
});