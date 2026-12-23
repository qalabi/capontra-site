var CACHE = 'capontra-shell-v20';
var SHELL = ['./', './index.html', './style.css', './auth.js', './app.js', './i18n.js', './data.js', './pwa.js', './manifest.webmanifest', './brand/icon-192.png', './brand/icon-512.png', './brand/icon-maskable-512.png', './brand/apple-touch-icon.png', './brand/favicon.ico', './brand/mark.svg', './brand/fonts/plex-ar-400.woff2', './brand/fonts/plex-ar-700.woff2', './brand/fonts/plex-lat-400.woff2'];
self.addEventListener('install', function (e) { e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(SHELL); }).then(function () { return self.skipWaiting(); })); });
self.addEventListener('activate', function (e) { e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); })); }).then(function () { return self.clients.claim(); })); });
self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET') return;
  /* الطلبات اللي على نطاقات تانية (زي قاعدة البيانات) مش بتتخزن: الرد القديم بيفضل قديم */
  try { if (new URL(e.request.url).origin !== location.origin) return; } catch (err) { return; }
  e.respondWith(caches.match(e.request).then(function (hit) {
    return hit || fetch(e.request).then(function (res) { var copy = res.clone(); caches.open(CACHE).then(function (c) { c.put(e.request, copy); }); return res; }).catch(function () { return caches.match('./index.html'); });
  }));
});
