/* Service worker: оболочка сайта кэшируется, данные (data/) — network-first. */
var CACHE = 'prayers-v3';
var SHELL = [
  './',
  './index.html',
  './reader.html',
  './places.html',
  './calendar.html',
  './icons.html',
  './manifest.webmanifest',
  './assets/styles.css',
  './assets/app.js',
  './assets/ui.js',
  './assets/prayer-page.js',
  './assets/places-map.js',
  './assets/places-page.js',
  './assets/icons-page.js',
  './assets/calendar-view.js',
  './assets/heat-bg.js',
  './data/prayers.js',
  './data/places.js',
  './data/icons.js',
  './data/icons-wiki.js',
  './data/icons-patch.js',
  './data/icon-links.js',
  './data/calendar.js',
  './assets/icon.svg'
];

self.addEventListener('install', function (e) {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(function (c) {
    return c.addAll(SHELL).catch(function () {});
  }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  var isData = url.pathname.indexOf('/data/') !== -1;

  if (isData) {
    /* данные всегда сначала из сети, кэш — только офлайн */
    e.respondWith(fetch(req).then(function (res) {
      var copy = res.clone();
      caches.open(CACHE).then(function (c) { c.put(req, copy); });
      return res;
    }).catch(function () {
      return caches.match(req);
    }));
    return;
  }

  e.respondWith(caches.match(req).then(function (hit) {
    if (hit) return hit;
    return fetch(req).then(function (res) {
      var copy = res.clone();
      caches.open(CACHE).then(function (c) { c.put(req, copy); });
      return res;
    }).catch(function () {
      return caches.match('./index.html');
    });
  }));
});
