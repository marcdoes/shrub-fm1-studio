/**
 * SHRUB FM-1 Studio Offline Service Worker
 * Subpath-safe (GitHub Pages compatible) + Network-First with Offline Cache Fallback.
 */

const CACHE_NAME = 'shrub-fm1-studio-v2';

const PRECACHE_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './css/studio.css',
  './js/main.js',
  './js/audio-engine.js',
  './js/drum-engine.js',
  './js/midi-manager.js',
  './js/hardware-ui.js',
  './js/curriculum-data.js',
  './js/curriculum-ui.js',
  './js/mastery-drills.js',
  './icons/icon.svg',
  './icons/icon-180.png',
  './icons/icon-512.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(PRECACHE_ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // Network-first so GitHub Pages updates arrive immediately when online,
  // with full offline fallback from cache when away from Wi-Fi.
  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res && res.status === 200) {
          const clone = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, clone));
        }
        return res;
      })
      .catch(() =>
        caches.match(req).then((cached) => {
          if (cached) return cached;
          if (req.mode === 'navigate') return caches.match('./index.html');
          return new Response('Offline', { status: 503 });
        })
      )
  );
});
