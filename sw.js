/* Test Series service worker — offline cache, relative paths (subpath-safe) */
'use strict';
var CACHE = 'ssca-test-series-v6';
var PRECACHE = [
  './', 'index.html', 'coach.html', 'tests.html', 'test.html', 'pyq.html', 'analysis.html', 'syllabus.html', 'progress.html', '404.html',
  'manifest.webmanifest', 'favicon.svg', 'assets/icons/icon.svg', 'assets/icons/icon-maskable.svg',
  'assets/css/style.css?v=6',
  'assets/js/common.js?v=6', 'assets/js/cards.js?v=6', 'assets/js/home.js?v=6', 'assets/js/tests.js?v=6',
  'assets/js/attempt.js?v=6', 'assets/js/pyq.js?v=6', 'assets/js/analysis.js?v=6', 'assets/js/syllabus.js?v=6', 'assets/js/progress.js?v=6', 'assets/js/coach-core.js?v=6', 'assets/js/coach.js?v=6',
  'data/questions-gk.js?v=6', 'data/questions-computer.js?v=6', 'data/questions-wave1-gk.js?v=6', 'data/questions-wave1-computer.js?v=6', 'data/rajasthan-gk-dates.js?v=6',
  'data/pyq.js?v=6', 'data/tests.js?v=6', 'data/notes.js?v=6'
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
