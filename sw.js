// Keeps the app opening without internet. Uses the newest version when online.
const CACHE = 'simulearn-free-v6';
const FILES = ['./', 'index.html', 'manifest.json', 'logo.png', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'no-cache' })))));
});
self.addEventListener('activate', e => {
  // Remove only this app's old caches: other simulators share the same address.
  e.waitUntil(caches.keys().then(ks => Promise.all(
    ks.filter(k => k.startsWith('simulearn-free-') && k !== CACHE).map(k => caches.delete(k))
  )).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  // Always ask the server for the newest file, so an update shows at once.
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(r => {
    if (r.status === 200) { const copy = r.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put(e.request, copy))); }
    return r;
  }).catch(() => caches.open(CACHE).then(c => c.match(e.request))));
});
