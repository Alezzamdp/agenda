// Abre al instante desde lo guardado y actualiza por detrás: los cambios se ven en la apertura siguiente.
const CACHE = 'alezza-crm-v1';
const BASE = ['./', 'manifest.json', 'logo.png', 'icon-180.png', 'icon-192.png', 'icon-512.png', 'pdf/precios.pdf', 'pdf/guia.pdf'];
const FUENTES = ['https://fonts.googleapis.com', 'https://fonts.gstatic.com'];
self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(k => Promise.allSettled(BASE.map(u => k.add(u)))));
});
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const o = new URL(e.request.url).origin;
  if (e.request.method !== 'GET' || (o !== location.origin && !FUENTES.includes(o))) return;
  const caja = caches.open(CACHE);
  const red = fetch(e.request).then(async r => { if (r.ok || r.type === 'opaque') await (await caja).put(e.request, r.clone()); return r; });
  e.waitUntil(red.catch(() => {}));
  e.respondWith(caja.then(k => k.match(e.request)).then(g => g || red));
});
