/* AI Prompt Book 2.0 — Lightweight Offline-Friendly Service Worker (PWA) */
const CACHE = 'pb-v4-static-1';
const SHELL = ['/', '/assets/styles.css', '/assets/store.js', '/assets/app.js', '/assets/favicon.svg', '/explore/', '/tools/', '/builder/', '/grader/', '/library/'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;

  // Cache-first for immutable assets
  if (req.url.includes('/assets/')) {
    e.respondWith(
      caches.match(req).then(hit => hit || fetch(req).then(res => {
        const clone = res.clone();
        caches.open(CACHE).then(c => c.put(req, clone));
        return res;
      }))
    );
    return;
  }

  // Network-first for HTML & JSON indexes (never stale!)
  e.respondWith(
    fetch(req).then(res => {
      if (res.ok && req.headers.get('accept')?.includes('text/html')) {
        const clone = res.clone();
        caches.open(CACHE).then(c => c.put(req, clone));
      }
      return res;
    }).catch(() => caches.match(req).then(hit => hit || caches.match('/')))
  );
});
