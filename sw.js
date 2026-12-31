// Bei Änderungen an der App die Versionsnummer erhöhen
const CACHE = 'llk-v15';
const FILES = ['./', './index.html', './manifest.json', './archivo.woff2', './icon-180.png', './icon-192.png', './icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('llk-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
// Aus dem Gerätespeicher antworten, nie auf das Netz warten. Neue Versionen kommen über einen neuen CACHE-Namen;
// no-store (Versionsprüfung der App) geht immer direkt ans Netz
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || e.request.cache === 'no-store' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(CACHE).then(c => c.match(e.request, { ignoreSearch: true })).then(r => r || fetch(e.request)));
});
