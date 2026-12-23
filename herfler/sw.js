// Keeps the page and the model on the device after the first visit, so it works offline.
const CACHE = 'herfler-1';
const FILES = ['./', './restorer.js', './worker.js', './model/restorer.json', './model/restorer.bin', './manifest.webmanifest', '/shared/core.css', '/shared/hub.css', '/fonts/fonts.css'];
self.addEventListener('install', (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('herfler-') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  // The page itself: network first (it may have changed), cache when offline; the rest: cache first
  if (u.pathname.endsWith('/herfler/')) {
    e.respondWith(fetch(e.request).then((r) => { const c = r.clone(); caches.open(CACHE).then((k) => k.put('./', c)); return r; }).catch(() => caches.match('./')));
  } else {
    e.respondWith(caches.match(e.request, { ignoreSearch: true }).then((r) => r ?? fetch(e.request)));
  }
});
