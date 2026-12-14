const CACHE = 'plus90-v1';

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(['./', './manifest.webmanifest'])).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()),
  );
});

// الشبكة الأول للصفحة عشان التحديثات توصل، والكاش أولاً لباقي الملفات والخطوط
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || !req.url.startsWith('http')) return;
  const page = req.mode === 'navigate';
  e.respondWith(
    (page ? fetch(req).catch(() => caches.match('./')) : caches.match(req).then((hit) => hit || fetch(req))).then((res) => {
      if (res && (res.ok || res.type === 'opaque') && !page) {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(req, copy));
      } else if (res && page && res.ok) {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put('./', copy));
      }
      return res;
    }).catch(() => caches.match(req)),
  );
});
