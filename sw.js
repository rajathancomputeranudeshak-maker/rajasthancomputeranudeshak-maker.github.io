/* Test Series service worker — offline cache, relative paths (subpath-safe) */
'use strict';
var CACHE = 'ssca-test-series-v55';
var PRECACHE = [
  'data/sudhar-suchi.js',
  'data/gk-hub-data.js',
  'assets/js/gk-hub.js',
  'gk-hub.html',
  './', 'index.html', 'vacancy.html', 'coach.html', 'tests.html', 'test.html', 'pyq.html', 'analysis.html', 'syllabus.html', 'progress.html', '404.html',
  'manifest.webmanifest', 'favicon.svg', 'assets/icons/icon.svg', 'assets/icons/icon-maskable.svg',
  'assets/css/style.css?v=55',
  'assets/js/common.js?v=55', 'assets/js/cards.js?v=55', 'assets/js/home.js?v=55', 'assets/js/tests.js?v=55',
  'assets/js/attempt.js?v=55', 'assets/js/pyq.js?v=55', 'assets/js/analysis.js?v=55', 'assets/js/syllabus.js?v=55', 'assets/js/progress.js?v=55', 'assets/js/coach-core.js?v=55', 'assets/js/coach.js?v=55', 'assets/js/app-features.js?v=55', 'assets/js/app-features2.js?v=55', 'assets/js/figure.js?v=55', 'assets/js/vacancy.js?v=55',
  'data/bank-index.js?v=55', 'data/pyq-repeat.js?v=55', 'data/master-pack.js?v=55', 'data/taaza-aankade.js?v=55', 'data/pyq-links.js?v=55', 'data/tests.js?v=55', 'data/vacancy.js?v=55', 'data/notes.js?v=55'
  /* Question-bank chunks are NOT precached (fast install on slow networks);
     they are runtime-cached on first loadBank() so tests then work offline. */
];
self.addEventListener('install', function (event) {
  event.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(PRECACHE); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (event) {
  event.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (event) {
  if (event.request.method !== 'GET') return;
  var url = new URL(event.request.url);
  if (url.origin !== location.origin) return;
  if (event.request.mode === 'navigate') {
    event.respondWith(fetch(event.request).then(function (res) {
      if (res && res.status === 200) {
        var copy = res.clone();
        caches.open(CACHE).then(function (c) { c.put(event.request, copy); });
      }
      return res;
    }).catch(function () { return caches.match(event.request); }));
    return;
  }
  event.respondWith(caches.match(event.request).then(function (cached) {
    var network = fetch(event.request).then(function (res) {
      if (res && res.status === 200) {
        var copy = res.clone();
        caches.open(CACHE).then(function (c) { c.put(event.request, copy); });
      }
      return res;
    }).catch(function () { return cached; });
    return cached || network;
  }));
});
