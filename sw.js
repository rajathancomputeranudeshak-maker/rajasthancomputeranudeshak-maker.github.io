/* Test Series service worker — offline cache, relative paths (subpath-safe) */
'use strict';
var CACHE = 'ssca-test-series-v5';
var PRECACHE = [
  './', 'index.html', 'coach.html', 'tests.html', 'test.html', 'pyq.html', 'analysis.html', 'syllabus.html', 'progress.html', '404.html',
  'manifest.webmanifest', 'favicon.svg', 'assets/icons/icon.svg', 'assets/icons/icon-maskable.svg',
  'assets/css/style.css?v=5',
  'assets/js/common.js?v=5', 'assets/js/cards.js?v=5', 'assets/js/home.js?v=5', 'assets/js/tests.js?v=5',
  'assets/js/attempt.js?v=5', 'assets/js/pyq.js?v=5', 'assets/js/analysis.js?v=5', 'assets/js/syllabus.js?v=5', 'assets/js/progress.js?v=5', 'assets/js/coach-core.js?v=5', 'assets/js/coach.js?v=5',
  'data/questions-gk.js?v=5', 'data/questions-computer.js?v=5', 'data/questions-wave1-gk.js?v=5', 'data/questions-wave1-computer.js?v=5', 'data/rajasthan-gk-dates.js?v=5',
  'data/pyq.js?v=5', 'data/tests.js?v=5', 'data/notes.js?v=5'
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
  event.respondWith(caches.match(event.request, { ignoreSearch: true }).then(function (cached) {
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
