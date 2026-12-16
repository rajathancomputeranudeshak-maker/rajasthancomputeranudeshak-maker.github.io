/* Test Series service worker — offline cache, relative paths (subpath-safe) */
'use strict';
var CACHE = 'ssca-test-series-v73';
var PRECACHE = [
  './', 'index.html', 'vacancy.html', 'coach.html',
  'tests.html', 'test.html', 'pyq.html', 'analysis.html',
  'syllabus.html', 'progress.html', 'gk-hub.html', 'notes.html',
  '404.html', 'assets/css/style.css?v=72', 'assets/icons/icon-maskable.svg', 'assets/icons/icon.svg',
  'assets/js/analysis.js?v=72', 'assets/js/app-features.js?v=72', 'assets/js/app-features2.js?v=72', 'assets/js/attempt.js?v=72',
  'assets/js/cards.js?v=72', 'assets/js/coach-core.js?v=72', 'assets/js/coach.js?v=72', 'assets/js/common.js?v=72',
  'assets/js/figure.js?v=72', 'assets/js/gk-hub.js?v=72', 'assets/js/home.js?v=72', 'assets/js/notes8020.js?v=72', 'assets/js/book-bhugol.js?v=73',
  'assets/js/progress.js?v=72', 'assets/js/pyq.js?v=72', 'assets/js/syllabus.js?v=72', 'assets/js/tests.js?v=72',
  'assets/js/vacancy.js?v=72', 'data/bank-index.js?v=72', 'data/gk-hub-data.js?v=72', 'data/master-pack.js?v=72',
  'data/notes-india.js?v=72', 'data/notes.js?v=72', 'data/pyq-links.js?v=72', 'data/pyq-repeat.js?v=72',
  'data/sudhar-suchi.js?v=72', 'data/taaza-aankade.js?v=72', 'data/tests.js?v=72', 'data/vacancy.js?v=72',
  'favicon.svg', 'manifest.webmanifest'
  /* Question-bank chunks precache nahi (slow network par fast install);
     loadBank() par runtime-cache ho jaate hain, phir test offline chalte hain. */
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
