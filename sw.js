/* Test Series service worker — offline cache, relative paths (subpath-safe) */
'use strict';
var CACHE = 'ssca-test-series-v71';
var PRECACHE = [
  'data/sudhar-suchi.js',
  'data/gk-hub-data.js',
  'assets/js/gk-hub.js',
  'gk-hub.html', 'notes.html', 'data/notes-india.js?v=71', 'assets/js/notes8020.js?v=71',
  './', 'index.html', 'vacancy.html', 'coach.html', 'tests.html', 'test.html', 'pyq.html', 'analysis.html', 'syllabus.html', 'progress.html', '404.html',
  'manifest.webmanifest', 'favicon.svg', 'assets/icons/icon.svg', 'assets/icons/icon-maskable.svg',
  'assets/css/style.css?v=65',
  'assets/js/common.js?v=65', 'assets/js/cards.js?v=65', 'assets/js/home.js?v=65', 'assets/js/tests.js?v=65',
  'assets/js/attempt.js?v=65', 'assets/js/pyq.js?v=65', 'assets/js/analysis.js?v=65', 'assets/js/syllabus.js?v=65', 'assets/js/progress.js?v=65', 'assets/js/coach-core.js?v=65', 'assets/js/coach.js?v=65', 'assets/js/app-features.js?v=65', 'assets/js/app-features2.js?v=65', 'assets/js/figure.js?v=65', 'assets/js/vacancy.js?v=65',
  'data/bank-index.js?v=65', 'data/pyq-repeat.js?v=65', 'data/master-pack.js?v=65', 'data/taaza-aankade.js?v=65', 'data/pyq-links.js?v=65', 'data/tests.js?v=65', 'data/vacancy.js?v=65', 'data/notes.js?v=65'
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
