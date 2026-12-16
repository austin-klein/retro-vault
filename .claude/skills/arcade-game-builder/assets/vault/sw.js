// Retro Vault offline support. Once the vault has been opened online, this keeps a copy of the
// lobby and every game in it, so the whole arcade starts with no connection.
// Do not edit VERSION or FILES by hand: vault_sync.py rewrites them from the files on disk
// (VERSION is a fingerprint of every file, so any change makes installed copies update).
const VERSION = 'retro-vault-0';
const FILES = [
  // FILES:START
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
