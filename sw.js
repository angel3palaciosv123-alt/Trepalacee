/* Trepalace · service worker.
   Guarda la aplicación para abrirla sin conexión y para que sea instalable.
   Estrategia: red primero (siempre la versión nueva cuando hay internet) y, si no hay
   conexión, la copia guardada. Para forzar la actualización de todos los usuarios,
   sube la versión de CACHE. */
const CACHE = 'trepalace-v7.2';
const ARCHIVOS = [
  'index.html', 'manifest.webmanifest', 'css/estilos.css',
  'img/logo_emblema.png', 'img/logo_nombre.png', 'img/logo_trepalace.png',
  'img/proyectos/STAR.jpg', 'img/proyectos/STAP.jpg', 'img/proyectos/IHS.jpg', 'img/proyectos/RS.jpg',
  'img/icons/icon-192.png', 'img/icons/icon-512.png', 'img/icons/icon-maskable-512.png',
  'img/icons/apple-touch-icon.png', 'img/icons/favicon-64.png'
];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE).then((c) => c.addAll(ARCHIVOS.map((a) => new URL(a, self.registration.scope))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((claves) => Promise.all(claves.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;   // fuentes y servicios externos: sin cache
  e.respondWith(
    fetch(req)
      .then((res) => {
        if (res && res.ok) {
          const copia = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copia));
        }
        return res;
      })
      .catch(() => caches.match(req).then((r) => r || caches.match(new URL('index.html', self.registration.scope))))
  );
});
