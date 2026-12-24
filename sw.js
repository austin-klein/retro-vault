// Retro Vault offline support. Once the vault has been opened online, this keeps a copy of the
// lobby and every game in it, so the whole arcade starts with no connection.
// Do not edit VERSION or FILES by hand: vault_sync.py rewrites them from the files on disk
// (VERSION is a fingerprint of every file, so any change makes installed copies update).
const VERSION = 'retro-vault-471f59ec08';
const FILES = [
  // FILES:START
  './',
  './index.html',
  './controllers.html',
  './vault-games.js',
  './manifest.webmanifest',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/maskable-512.png',
  './icons/apple-touch-icon.png',
  './games/starswarm/index.html',
  './games/starswarm/manifest.webmanifest',
  './games/starswarm/icons/icon-192.png',
  './games/starswarm/icons/icon-512.png',
  './games/starswarm/icons/maskable-512.png',
  './games/starswarm/icons/apple-touch-icon.png',
  './games/starswarm/preview.png',
  './games/hivefall/index.html',
  './games/hivefall/manifest.webmanifest',
  './games/hivefall/icons/icon-192.png',
  './games/hivefall/icons/icon-512.png',
  './games/hivefall/icons/maskable-512.png',
  './games/hivefall/icons/apple-touch-icon.png',
  './games/hivefall/preview.png',
  './games/glowbug/index.html',
  './games/glowbug/manifest.webmanifest',
  './games/glowbug/icons/icon-192.png',
  './games/glowbug/icons/icon-512.png',
  './games/glowbug/icons/maskable-512.png',
  './games/glowbug/icons/apple-touch-icon.png',
  './games/glowbug/preview.png',
  './games/lavaleap/index.html',
  './games/lavaleap/manifest.webmanifest',
  './games/lavaleap/icons/icon-192.png',
  './games/lavaleap/icons/icon-512.png',
  './games/lavaleap/icons/maskable-512.png',
  './games/lavaleap/icons/apple-touch-icon.png',
  './games/lavaleap/preview.png',
  './games/bumperbrawl/index.html',
  './games/bumperbrawl/manifest.webmanifest',
  './games/bumperbrawl/icons/icon-192.png',
  './games/bumperbrawl/icons/icon-512.png',
  './games/bumperbrawl/icons/maskable-512.png',
  './games/bumperbrawl/icons/apple-touch-icon.png',
  './games/bumperbrawl/preview.png',
  './games/endzonerush/index.html',
  './games/endzonerush/manifest.webmanifest',
  './games/endzonerush/icons/icon-192.png',
  './games/endzonerush/icons/icon-512.png',
  './games/endzonerush/icons/maskable-512.png',
  './games/endzonerush/icons/apple-touch-icon.png',
  './games/endzonerush/preview.png',
  './games/shatterwall/index.html',
  './games/shatterwall/manifest.webmanifest',
  './games/shatterwall/icons/icon-192.png',
  './games/shatterwall/icons/icon-512.png',
  './games/shatterwall/icons/maskable-512.png',
  './games/shatterwall/icons/apple-touch-icon.png',
  './games/shatterwall/preview.png',
  './games/cornered/index.html',
  './games/cornered/manifest.webmanifest',
  './games/cornered/icons/icon-192.png',
  './games/cornered/icons/icon-512.png',
  './games/cornered/icons/maskable-512.png',
  './games/cornered/icons/apple-touch-icon.png',
  './games/cornered/preview.png',
  './games/driftfire/index.html',
  './games/driftfire/manifest.webmanifest',
  './games/driftfire/icons/icon-192.png',
  './games/driftfire/icons/icon-512.png',
  './games/driftfire/icons/maskable-512.png',
  './games/driftfire/icons/apple-touch-icon.png',
  './games/driftfire/preview.png',
  './games/wakeline/index.html',
  './games/wakeline/manifest.webmanifest',
  './games/wakeline/icons/icon-192.png',
  './games/wakeline/icons/icon-512.png',
  './games/wakeline/icons/maskable-512.png',
  './games/wakeline/icons/apple-touch-icon.png',
  './games/wakeline/preview.png',
  './games/fusefield/index.html',
  './games/fusefield/manifest.webmanifest',
  './games/fusefield/icons/icon-192.png',
  './games/fusefield/icons/icon-512.png',
  './games/fusefield/icons/maskable-512.png',
  './games/fusefield/icons/apple-touch-icon.png',
  './games/fusefield/preview.png',
  './games/skidway/index.html',
  './games/skidway/manifest.webmanifest',
  './games/skidway/icons/icon-192.png',
  './games/skidway/icons/icon-512.png',
  './games/skidway/icons/maskable-512.png',
  './games/skidway/icons/apple-touch-icon.png',
  './games/skidway/preview.png',
  './games/fizztag/index.html',
  './games/fizztag/manifest.webmanifest',
  './games/fizztag/icons/icon-192.png',
  './games/fizztag/icons/icon-512.png',
  './games/fizztag/icons/maskable-512.png',
  './games/fizztag/icons/apple-touch-icon.png',
  './games/fizztag/preview.png',
  './games/last-outpost/index.html',
  './games/last-outpost/manifest.webmanifest',
  './games/last-outpost/icons/icon-192.png',
  './games/last-outpost/icons/icon-512.png',
  './games/last-outpost/icons/maskable-512.png',
  './games/last-outpost/icons/apple-touch-icon.png',
  './games/last-outpost/preview.png',
  // FILES:END
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))) /* skip the browser's HTTP cache so a new version never saves stale files */).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k.startsWith('retro-vault-') && k !== VERSION).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// "starswarm/" and "starswarm/index.html" are the same page.
const pageKey = url => { const u = new URL(url); u.hash = ''; u.search = ''; if (u.pathname.endsWith('/')) u.pathname += 'index.html'; return u.href; };

// Look in this helper's own saved copy first: the games and the Retro Vault share one site, and
// another helper's older copy of the same file must never win.
const own = (r, o) => caches.open(VERSION).then(c => c.match(r, o)).then(hit => hit || caches.match(r, o));

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  // Pages: try the network first so updates arrive; offline, use the saved copy of that page.
  if (req.mode === 'navigate') {
    const key = pageKey(req.url);
    e.respondWith(
      fetch(req, { cache: 'no-cache' }) // always check with the server, so an update shows up on the next visit
        .then(res => {
          if (res.ok) { const copy = res.clone(); caches.open(VERSION).then(c => c.put(key, copy)); }
          return res;
        })
        .catch(() => own(key).then(hit => hit || own(pageKey(self.registration.scope))))
    );
    return;
  }
  // Everything else (game list, icons, manifests): saved copy first.
  e.respondWith(own(req, { ignoreSearch: true }).then(hit => hit || fetch(req)));
});
