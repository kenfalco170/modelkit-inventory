// Service Worker per mymodelkit — PWA 100% Offline-First (PC & Android)
const CACHE_NAME = 'mymodelkit-offline-v31';

const CORE_ASSETS = [
  './',
  './index.html',
  './privacy.html',
  './manifest.json',
  './styles.css',
  './storage.js',
  './zip.js',
  './changelog.js',
  './app.js',
  './tamiya120.js',
  './tamiya124.js',
  './tamiya148.js',
  './tamiya112.js',
  './extra120.js',
  './extra148.js',
  './extra124.js',
  './extra172.js',
  './extra132.js',
  './extra135.js',
  './heller.js',
  './mymodelkit-logo.jpg',
  './mymodelkit-vintage-icon.svg',
  './fonts/fonts.css',
  './fonts/ArchivoBlack-400.woff2',
  './fonts/Inter-400.woff2',
  './fonts/Inter-600.woff2',
  './fonts/Inter-700.woff2',
  './fonts/Inter-800.woff2',
  './fonts/SpaceMono-400.woff2',
  './fonts/SpaceMono-700.woff2',
  './icons/favicon-16x16.png',
  './icons/favicon-32x32.png',
  './icons/apple-touch-icon.png',
  './icons/icon-48x48.png',
  './icons/icon-72x72.png',
  './icons/icon-96x96.png',
  './icons/icon-144x144.png',
  './icons/icon-192x192.png',
  './icons/icon-512x512.png',
  './icons/icon-maskable-192x192.png',
  './icons/icon-maskable-512x512.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return Promise.all(
        CORE_ASSETS.map((url) =>
          cache.add(new Request(url, { cache: 'reload' })).catch(() => null)
        )
      );
    }).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))
      );
    }).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // Network-first per HTML, CSS e JS dell'app (aggiornamenti immediati online, fallback cache offline)
  const isAppShell =
    req.mode === 'navigate' ||
    url.pathname.endsWith('/') ||
    url.pathname.endsWith('.html') ||
    url.pathname.endsWith('.css') ||
    url.pathname.endsWith('.js');

  if (isAppShell) {
    event.respondWith(
      fetch(req)
        .then((response) => {
          if (response && response.status === 200 && response.type === 'basic') {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(req, copy)).catch(() => {});
          }
          return response;
        })
        .catch(() =>
          caches.match(req, { ignoreSearch: true }).then((cached) => {
            if (cached) return cached;
            if (req.mode === 'navigate') {
              return caches.match('./index.html', { ignoreSearch: true });
            }
            return new Response('Offline', { status: 503, statusText: 'Offline' });
          })
        )
    );
    return;
  }

  // Cache-first per font, icone e immagini statiche
  event.respondWith(
    caches.match(req, { ignoreSearch: true }).then((cached) => {
      if (cached) return cached;
      return fetch(req)
        .then((response) => {
          if (response && response.status === 200 && response.type === 'basic') {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(req, copy)).catch(() => {});
          }
          return response;
        })
        .catch(() => new Response('Offline', { status: 503, statusText: 'Offline' }));
    })
  );
});
