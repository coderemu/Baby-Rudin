/* sw.js: lets the app open without a connection. Always asks the network first, so a new version shows at once;
   the copy in the cache is only used when the network doesn't answer. "npm run release" fills in the list of files
   and a name for this version, so everything is stored on the first visit. */
const CACHE = 'any-and-some-dev', FILES = [];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => { const r = e.request; if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return; e.respondWith(fetch(r).then(x => { if (x.ok) { const copy = x.clone(); caches.open(CACHE).then(c => c.put(r, copy)); } return x; }).catch(() => caches.match(r, { ignoreSearch: true }).then(x => x || (r.mode === 'navigate' ? caches.match('./') : Response.error())))); });
