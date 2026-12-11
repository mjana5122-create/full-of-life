const CACHE_NAME = 'full-of-life-v33';
const APP_SHELL = ['./', './index.html', './styles.css', './app.js', './stickers.js', './ios-install.js?v=1', './manifest.webmanifest', './icons/favicon-32.png', './icons/icon-192.png', './pixel-avatar.png', './vendor/supabase.js?v=2.120.0', './supabase-config.js?v=2'];
self.addEventListener('install', event => {
  // cache: 'reload' skips the browser's HTTP cache, so a new version never stores old files.
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(APP_SHELL.map(url => new Request(url, { cache: 'reload' })))));
  self.skipWaiting();
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key)))));
  self.clients.claim();
});
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;
  const isPage = event.request.mode === 'navigate';
  const fromNetwork = () => fetch(isPage ? new Request(event.request, { cache: 'no-cache' }) : event.request).then(response => {
    if (response.ok) { const copy = response.clone(); caches.open(CACHE_NAME).then(cache => cache.put(event.request, copy)); }
    return response;
  });
  // Pages: always try the newest version first, use the saved copy only when offline.
  if (isPage) { event.respondWith(fromNetwork().catch(() => caches.match(event.request).then(c => c || caches.match('./index.html')))); return; }
  // Files with a version in their name (styles.css?v=21) never change, so the saved copy is fine.
  event.respondWith(caches.match(event.request).then(cached => cached || fromNetwork()));
});
