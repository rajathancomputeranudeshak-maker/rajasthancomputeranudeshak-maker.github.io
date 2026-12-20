/* Test Series service worker — offline cache, relative paths (subpath-safe) */
'use strict';
var CACHE = 'ssca-test-series-v134';
var PRECACHE = [
  './', 'index.html', 'vacancy.html', 'coach.html',
  'tests.html', 'test.html', 'pyq.html', 'analysis.html',
  'syllabus.html', 'progress.html', 'gk-hub.html', 'notes.html',
  '404.html','current-affairs.html','revision.html','omr-checker.html','assets/js/omr-checker.js?v=134','data/omr-keys.js?v=134','assets/js/top10.js?v=134','assets/js/ux-upgrade.js?v=134','assets/js/ca-page.js?v=134','assets/js/revision.js?v=134', 'assets/css/style.css?v=134', 'assets/icons/icon-maskable.svg', 'assets/icons/icon.svg',
  'assets/js/analysis.js?v=134', 'assets/js/app-features.js?v=134', 'assets/js/app-features2.js?v=134', 'assets/js/attempt.js?v=134',
  'assets/js/cards.js?v=134', 'assets/js/coach-core.js?v=134', 'assets/js/coach.js?v=134','assets/js/coach-collapse.js?v=134', 'assets/js/common.js?v=134',
  'assets/js/figure.js?v=134', 'assets/js/gk-hub.js?v=134', 'assets/js/home.js?v=134', 'assets/js/notes8020.js?v=134', 'assets/js/book-bhugol.js?v=134',
  'assets/js/progress.js?v=134', 'assets/js/pyq.js?v=134', 'assets/js/syllabus.js?v=134', 'assets/js/tests.js?v=134',
  'assets/js/vacancy.js?v=134', 'assets/js/feature389.js?v=134', 'data/option-why.js?v=134', 'data/option-why-2.js?v=134', 'data/option-why-3.js?v=134', 'data/option-why-4.js?v=134', 'data/bank-index.js?v=134', 'data/site-counts.js?v=134', 'data/gk-hub-data.js?v=134', 'data/master-pack.js?v=134',
  'data/notes-india.js?v=134', 'data/notes.js?v=134', 'data/pyq-links.js?v=134', 'data/pyq-repeat.js?v=134',
  'data/sudhar-suchi.js?v=134', 'data/taaza-aankade.js?v=134', 'data/tests.js?v=134', 'data/vacancy.js?v=134',
  'favicon.svg', 'manifest.webmanifest'
  /* Question-bank chunks precache nahi (slow network par fast install);
     loadBank() par runtime-cache ho jaate hain, phir test offline chalte hain. */
];
self.addEventListener('install', function (event) {
  event.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(PRECACHE); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (event) {
  event.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== CACHE && k !== 'ssca-offline-' + CACHE.replace('ssca-test-series-', ''); }).map(function (k) { return caches.delete(k); }));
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
    }).catch(function () { return caches.match(event.request, {ignoreSearch: true}).then(function (m) { return m || caches.match('index.html'); }); }));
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
