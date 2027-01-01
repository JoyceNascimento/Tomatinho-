// Funciona sem internet no site. Dentro do app Android (localhost) o service worker se desliga
// e apaga o cache antigo, porque lá os arquivos já vêm no próprio app.
const CACHE = 'tomatinho-v8-2-1';
const NATIVE = self.location.hostname === 'localhost';
const FILES = ['./', 'index.html', 'style.css', 'app.js', 'i18n.js', 'config.js', 'cloud.js', 'manifest.json', 'img/favicon.png', 'img/icon-192.png'];
self.addEventListener('install', e => {
  self.skipWaiting();
  if (!NATIVE) e.waitUntil(caches.open(CACHE).then(c => Promise.all(FILES.map(f => c.add(f).catch(() => { })))));
});
self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    const ks = await caches.keys(); await Promise.all(ks.filter(k => NATIVE || k !== CACHE).map(k => caches.delete(k)));
    await self.clients.claim();
    if (NATIVE) { await self.registration.unregister(); const cs = await self.clients.matchAll({ type: 'window' }); cs.forEach(c => c.navigate(c.url).catch(() => { })) }
  })());
});
self.addEventListener('fetch', e => {
  if (NATIVE || e.request.method !== 'GET') return;
  const same = new URL(e.request.url).origin === location.origin;
  e.respondWith(fetch(same ? new Request(e.request, { cache: 'no-cache' }) : e.request).then(r => { if (r.ok && same) { const c = r.clone(); caches.open(CACHE).then(x => x.put(e.request, c)) } return r }).catch(() => caches.match(e.request)));
});
