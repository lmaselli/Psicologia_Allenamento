/* Psicologia generale – Allenamento: service worker
   Prima la cache per i file dell'app: dopo la prima apertura funziona senza rete.
   Per pubblicare un aggiornamento: sostituire index.html e cambiare VERSIONE qui sotto. */
const VERSIONE = 'psicogen-v1';
const GUSCIO = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './icon-maskable-512.png', './apple-touch-icon.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(VERSIONE).then(c => c.addAll(GUSCIO)).catch(() => {})); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n !== VERSIONE).map(n => caches.delete(n)))).then(() => self.clients.claim()));
});
self.addEventListener('message', e => { if (e.data === 'aggiorna') self.skipWaiting(); });
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  if (req.mode === 'navigate') {
    e.respondWith(caches.match('./index.html').then(r => r || fetch(req)).catch(() => caches.match('./index.html')));
    return;
  }
  e.respondWith(caches.match(req).then(r => r || fetch(req).then(res => {
    if (res && res.ok && (new URL(req.url).origin === location.origin || req.url.includes('fonts.g'))) {
      const copia = res.clone(); caches.open(VERSIONE).then(c => c.put(req, copia));
    }
    return res;
  })).catch(() => caches.match(req)));
});
