/* Money Manager service worker
   - Scope is ONLY /money.html (registered that way), so it never clashes with
     the site's existing /service-worker.js.
   - App shell: network-first, falls back to the cached copy when offline.
   - Supabase JS library (CDN): cache-first, so the page can open offline.
   - Supabase API calls are NOT intercepted (they always go to the network). */
const CACHE = 'money-v2';
const CDN   = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.39.0';
const PDFLIB = 'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js';
const LIBS = [CDN, PDFLIB];
const SHELL = ['/money.html', '/money-manifest.json', '/money-icon-192.png', '/money-icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE)
      .then(c => c.addAll(SHELL).then(() => Promise.all(LIBS.map(u => c.add(u).catch(() => {})))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      // only touch our own caches (never the main site's)
      .then(keys => Promise.all(keys.filter(k => k.startsWith('money-') && k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  // CDN libraries (Supabase, jsPDF) → cache-first
  if (LIBS.includes(req.url)) {
    e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(res => {
      const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); return res;
    })));
    return;
  }

  // Our own files → network-first, offline fallback
  if (url.origin === self.location.origin && (SHELL.includes(url.pathname) || req.mode === 'navigate')) {
    e.respondWith(
      fetch(req).then(res => {
        const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)).catch(() => {});
        return res;
      }).catch(() => caches.match(req, { ignoreSearch: true }))
    );
  }
  // everything else (Supabase API etc.) → default browser behaviour
});
