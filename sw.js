const PREFIX = 'wmmhr-compass-';   // hanya cache berawalan ini yang dikelola/dihapus
const CACHE = PREFIX + 'v18';
const ASSETS = ['./', './index.html', './manifest.webmanifest', './favicon.svg', './favicon-32.png', './icon-192.png', './icon-512.png', './icon-maskable-512.png', './apple-touch-icon.png'];

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE)
      .then(c => Promise.all(ASSETS.map(u => c.add(new Request(u, { cache: 'reload' })).catch(() => {}))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(n => n.startsWith(PREFIX) && n !== CACHE).map(n => caches.delete(n))))
      .then(() => self.clients.claim())
  );
});

// Stale-while-revalidate untuk GET same-origin: start offline instan, pembaruan diam-diam untuk pembukaan berikutnya.
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  e.respondWith(
    caches.open(CACHE).then(async c => {
      const hit = await c.match(r, { ignoreSearch: true });
      const net = fetch(r)
        .then(res => {
          if (res && res.status === 200) e.waitUntil(c.put(r, res.clone()).catch(() => {}));
          return res;
        })
        .catch(() => hit || Response.error());
      return hit || net;
    })
  );
});
