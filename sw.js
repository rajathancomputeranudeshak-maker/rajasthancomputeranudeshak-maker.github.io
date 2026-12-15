/* Test Series service worker — offline cache, relative paths (subpath-safe) */
'use strict';
var CACHE = 'ssca-test-series-v11';
var PRECACHE = [
  './', 'index.html', 'coach.html', 'tests.html', 'test.html', 'pyq.html', 'analysis.html', 'syllabus.html', 'progress.html', '404.html',
  'manifest.webmanifest', 'favicon.svg', 'assets/icons/icon.svg', 'assets/icons/icon-maskable.svg',
  'assets/css/style.css?v=11',
  'assets/js/common.js?v=11', 'assets/js/cards.js?v=11', 'assets/js/home.js?v=11', 'assets/js/tests.js?v=11',
  'assets/js/attempt.js?v=11', 'assets/js/pyq.js?v=11', 'assets/js/analysis.js?v=11', 'assets/js/syllabus.js?v=11', 'assets/js/progress.js?v=11', 'assets/js/coach-core.js?v=11', 'assets/js/coach.js?v=11', 'assets/js/figure.js?v=11',
  'data/bank-index.js?v=11', 'data/pyq-links.js?v=11', 'data/tests.js?v=11', 'data/notes.js?v=11'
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
