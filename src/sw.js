/* To do — service worker: de app opent ook zonder verbinding.
   Pagina: eerst het netwerk (zodat een nieuwe versie meteen live is), na 3 s of zonder verbinding de bewaarde versie.
   Overige bestanden van deze site: bewaarde versie meteen, op de achtergrond vernieuwen. Supabase gaat er niet doorheen. */
var CACHE = 'todo-%%VERSION%%';
var SHELL = ['./', 'manifest.webmanifest', 'icon.svg', 'icon-180.png', 'icon-192.png?v=2', 'icon-512.png?v=2'];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(SHELL.map(function (u) { return new Request(u, { cache: 'reload' }); })); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k.indexOf('todo-') === 0 && k !== CACHE; }).map(function (k) { return caches.delete(k); })); }).then(function () { return self.clients.claim(); }));
});

async function page(req) {
  var c = await caches.open(CACHE);
  var net = fetch(req, { cache: 'no-cache' }).then(function (r) { if (r.ok) c.put('./', r.clone()); return r; });
  try { return await Promise.race([net, new Promise(function (ok, no) { setTimeout(no, 3000); })]); }
  catch (e) { return (await c.match('./')) || net; }
}
function asset(req) {
  return caches.open(CACHE).then(function (c) {
    return c.match(req).then(function (hit) {
      var net = fetch(req).then(function (r) { if (r.ok) c.put(req, r.clone()); return r; });
      if (hit) { net.catch(function () {}); return hit; }
      return net;
    });
  });
}
self.addEventListener('fetch', function (e) {
  var req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== self.location.origin) return;
  if (req.mode === 'navigate') return e.respondWith(page(req));
  if (/\.(png|svg|webmanifest)$/.test(url.pathname)) e.respondWith(asset(req));
});
