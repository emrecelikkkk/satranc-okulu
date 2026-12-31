// İnternetsiz çalışma: dosyalar kurulumda saklanır; sayfa internet varsa yenilenir.
const C = 'satranc-okulu-3';
const FILES = ['./', 'manifest.webmanifest', 'bulmacalar.json', 'icon-180.png', 'icon-192.png', 'icon-512.png', ...['young-serif-latin-400', 'young-serif-latin-ext-400', 'figtree-latin-wght', 'figtree-latin-ext-wght'].map(f => `fonts/${f}-normal.woff2`)];
self.addEventListener('install', e => e.waitUntil(caches.open(C).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
// Aynı adresteki başka uygulamaların önbelleğine dokunma
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('satranc-okulu-') && x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET' || !r.url.startsWith(self.registration.scope)) return;
  if (r.mode === 'navigate') e.respondWith(fetch(r).then(x => { if (x.ok) { const y = x.clone(); e.waitUntil(caches.open(C).then(c => c.put('./', y))); } return x; }).catch(() => caches.open(C).then(c => c.match('./'))));
  else e.respondWith(caches.open(C).then(c => c.match(r).then(x => x || fetch(r).then(y => { if (y.ok) e.waitUntil(c.put(r, y.clone())); return y; })))); // önbellek silinmişse yeniden doldurur
});
