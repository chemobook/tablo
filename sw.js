// Offline cache. Bump the version after any file change.
const V = 'tablichka-v21';
const FILES = ['./', './index.html', './manifest.webmanifest',
  './icon-192.png', './icon-512.png', './icon-maskable-512.png', './apple-touch-icon.png', './favicon.ico', './favicon.svg'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(V).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
});

// Only our own old caches: other chemobook.github.io pages share this storage.
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith('tablichka-') && k !== V).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

// Cache first (instant, works offline), quietly refreshed in the background.
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  const nav = req.mode === 'navigate' && /\/(index\.html)?$/.test(new URL(req.url).pathname);
  const key = nav ? './index.html' : req;
  e.respondWith(caches.open(V).then(async c => {
    const hit = await c.match(key, { ignoreSearch: true });
    // cache: 'no-cache' skips a stale copy in the browser's HTTP cache.
    const net = fetch(req.url, { cache: 'no-cache' }).then(r => {
      if (r.ok && r.type === 'basic') c.put(key, r.clone());
      return r;
    }).catch(() => hit);
    if (hit) { e.waitUntil(net); return hit; }
    return net;
  }));
});
