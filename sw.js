// Guarda la app en el teléfono para que abra sin internet.
// Siempre abre al instante desde la copia guardada y, si hay internet,
// baja la versión nueva por detrás (se ve la próxima vez que se abre).
// Los datos de Google no pasan por aquí: la app los guarda aparte.
const CACHE = 'viaje-app-v3';
const FILES = ['./', 'index.html', 'xlsx.mini.min.js', 'manifest.webmanifest', 'icon.png', 'icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin) return;

  // Abrir la app (cualquier página) = siempre la misma index.html
  const key = req.mode === 'navigate' ? './' : req;

  e.respondWith(caches.open(CACHE).then(async cache => {
    const cached = await cache.match(key, { ignoreSearch: true });
    const update = fetch(req)
      .then(res => { if (res.ok) cache.put(key, res.clone()); return res; })
      .catch(() => null);
    if (cached) { e.waitUntil(update); return cached; }
    return (await update) || cache.match('./') || Response.error();
  }));
});
