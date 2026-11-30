// CyberStudio · service worker
// La página se busca primero en internet (así siempre ves la versión nueva) y, si no hay conexión, se usa la copia guardada.
const CACHE = 'cyberstudio-v13';
const FILES = ['./', './index.html', './lame.min.js', './tutorial.html', './manifest.webmanifest', './icon-192.png', './icon-512.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => Promise.all(FILES.map(f => c.add(f).catch(() => null)))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  const html = req.mode === 'navigate' || /\.html?$|\/$/.test(new URL(req.url).pathname);
  if (html) {
    e.respondWith(fetch(req).then(res => { const c = res.clone(); caches.open(CACHE).then(x => x.put(req, c)); return res; })
      .catch(() => caches.match(req).then(h => h || caches.match('./index.html'))));
  } else {
    e.respondWith(caches.match(req).then(h => h || fetch(req).then(res => { const c = res.clone(); caches.open(CACHE).then(x => x.put(req, c)); return res; })));
  }
});
