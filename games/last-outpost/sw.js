// Offline support for the installed app. Once the game has been opened online,
// this keeps a copy of every file so it starts with no connection.
// Change VERSION whenever you change any file, so installed copies pick up the update.
const VERSION = 'last-outpost-v8';
const FILES = [
  './',
  './index.html',
  './manifest.webmanifest',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/maskable-512.png',
  './icons/apple-touch-icon.png',
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))) /* skip the browser's HTTP cache so a new version never saves stale files */).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      // Only this game's own old copies: other games and the Retro Vault share the same site.
      .then(keys => Promise.all(keys.filter(k => k.startsWith('last-outpost-') && k !== VERSION).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Look in this helper's own saved copy first: the games and the Retro Vault share one site, and
// another helper's older copy of the same file must never win.
const own = (r, o) => caches.open(VERSION).then(c => c.match(r, o)).then(hit => hit || caches.match(r, o));

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  // The page itself: try the network first so updates arrive, fall back to the saved copy offline.
  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req, { cache: 'no-cache' }) // always check with the server, so an update shows up on the next visit
        .then(res => {
          if (res.ok) { const copy = res.clone(); caches.open(VERSION).then(c => c.put('./index.html', copy)); }
          return res;
        })
        .catch(() => own('./index.html'))
    );
    return;
  }
  // Everything else (icons, manifest): saved copy first.
  e.respondWith(own(req).then(hit => hit || fetch(req)));
});
