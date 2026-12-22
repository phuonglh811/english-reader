// English Reader service worker (build 7b1ce0738d)
const CACHE = 'er-7b1ce0738d';
const PRECACHE = ['./', 'index.html', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/maskable-512.png', 'icons/apple-touch-icon-180.png'];
const abs = p => new URL(p, self.registration.scope).href;
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(PRECACHE.map(abs)))); });
self.addEventListener('message', e => { if (e.data === 'SKIP_WAITING') self.skipWaiting(); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('er-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
const put = (req, res) => { if (res && res.ok) { const c = res.clone(); caches.open(CACHE).then(ch => ch.put(req, c)); } return res; };
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (/(^|\.)supabase\.co$/.test(url.hostname) || url.hostname === 'api.anthropic.com' || ['generativelanguage.googleapis.com', 'openrouter.ai', 'api.groq.com'].includes(url.hostname)) return;   // never cache API traffic
  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') {
    e.respondWith(caches.match(req).then(hit => {
      const net = fetch(req).then(r => put(req, r)).catch(() => hit);
      return hit || net;
    }));
    return;
  }
  if (url.origin !== location.origin) return;
  if (url.pathname.includes('/vendor/')) {
    e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(r => put(req, r))));
    return;
  }
  if (req.mode === 'navigate' || url.pathname.endsWith('/index.html')) {
    e.respondWith(fetch(req).then(r => { put(abs('index.html'), r.clone()); return r; })
      .catch(() => caches.match(abs('index.html')).then(h => h || caches.match(abs('./')))));
    return;
  }
  e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(r => put(req, r))));
});
