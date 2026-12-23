// Service worker del panel: permite instalarlo como aplicación y abrirlo rápido.
// Los datos (Supabase) siempre se piden a internet; solo se guardan los archivos del panel.
const CACHE = 'panel-rosalinda-v1';

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(['/admin', '/manifest.webmanifest', '/icon-192.png'])).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== self.location.origin) return;
  // Páginas: primero internet, y si no hay conexión, la copia guardada.
  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put('/admin', copy));
          return res;
        })
        .catch(() => caches.match('/admin')),
    );
    return;
  }
  // Archivos con huella (assets/): se guardan la primera vez.
  if (url.pathname.startsWith('/assets/') || url.pathname.startsWith('/logo/') || url.pathname.startsWith('/icon')) {
    e.respondWith(
      caches.match(req).then(
        (hit) =>
          hit ||
          fetch(req).then((res) => {
            const copy = res.clone();
            caches.open(CACHE).then((c) => c.put(req, copy));
            return res;
          }),
      ),
    );
  }
});
