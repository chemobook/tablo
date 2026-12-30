// Offline cache. The version is set by _src/build.js from the built files (npm run build).
const V = 'tablichka-66c012364e';
const FILES = ['./', './index.html', './manifest.webmanifest',
  './icon-192.png', './icon-512.png', './icon-maskable-512.png', './apple-touch-icon.png', './favicon.ico', './favicon.svg'];
// Language pages (es/, pt/, de/, zh/, fil/, ru/) are cached when used, not all up front, to keep the download small.
const LANG = /^((?:es|pt|de|zh|fil|ru)\/)?(?:index\.html)?$/;
const rel = url => new URL(url).pathname.slice(new URL(self.registration.scope).pathname.length);
const pageKey = url => { const m = rel(url).match(LANG); return m ? './' + (m[1] || '') + 'index.html' : null; };

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const pages = new Set();
    // The language page that is open now (it registered this worker) ...
    for (const w of await self.clients.matchAll({ type: 'window', includeUncontrolled: true })) {
      const k = pageKey(w.url); if (k && k !== './index.html') pages.add(k);
    }
    // ... and language pages kept by the previous version, so they stay available offline.
    for (const name of await caches.keys()) {
      if (!name.startsWith('tablichka-') || name === V) continue;
      for (const r of await (await caches.open(name)).keys()) {
        const k = pageKey(r.url); if (k && k !== './index.html') pages.add(k);
      }
    }
    const c = await caches.open(V);
    await c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })));
    for (const p of pages) await c.add(new Request(p, { cache: 'reload' })).catch(() => {});
    await self.skipWaiting();
  })());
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
  const page = req.mode === 'navigate' ? pageKey(req.url) : null;
  const key = page || req;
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
