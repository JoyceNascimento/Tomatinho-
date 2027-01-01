// Funciona sem internet: guarda os arquivos do app no aparelho.
const CACHE = 'tomatinho-v8-0-3';
const FILES = ['./', 'index.html', 'style.css', 'app.js', 'i18n.js', 'config.js', 'cloud.js', 'manifest.json',
  'img/tomatinho.png', 'img/curioso.png', 'img/pensativo.png', 'img/animado.png', 'img/sacola.png', 'img/sonolento.png', 'img/oi-braco.png', 'img/oi-corpo.png',
  'img/icon-192.png', 'img/icon-512.png', 'img/favicon.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))); self.skipWaiting() });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))); self.clients.claim() });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const same = new URL(e.request.url).origin === location.origin;
  e.respondWith(fetch(same ? new Request(e.request, { cache: 'no-cache' }) : e.request).then(r => { if (r.ok && new URL(e.request.url).origin === location.origin) { const c = r.clone(); caches.open(CACHE).then(x => x.put(e.request, c)) } return r }).catch(() => caches.match(e.request)));
});
