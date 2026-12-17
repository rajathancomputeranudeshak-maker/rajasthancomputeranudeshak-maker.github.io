/* Test Series service worker — offline cache, relative paths (subpath-safe) */
'use strict';
var CACHE = 'ssca-test-series-v113';
var PRECACHE = [
  './', 'index.html', 'vacancy.html', 'coach.html',
  'tests.html', 'test.html', 'pyq.html', 'analysis.html',
  'syllabus.html', 'progress.html', 'gk-hub.html', 'notes.html',
  '404.html','current-affairs.html','revision.html','omr-checker.html','assets/js/omr-checker.js?v=113','data/omr-keys.js?v=113','assets/js/top10.js?v=113','assets/js/ux-upgrade.js?v=113','assets/js/ca-page.js?v=113','assets/js/revision.js?v=113', 'assets/css/style.css?v=113', 'assets/icons/icon-maskable.svg', 'assets/icons/icon.svg',
  'assets/js/analysis.js?v=113', 'assets/js/app-features.js?v=113', 'assets/js/app-features2.js?v=113', 'assets/js/attempt.js?v=113',
  'assets/js/cards.js?v=113', 'assets/js/coach-core.js?v=113', 'assets/js/coach.js?v=113','assets/js/coach-collapse.js?v=113', 'assets/js/common.js?v=113',
  'assets/js/figure.js?v=113', 'assets/js/gk-hub.js?v=113', 'assets/js/home.js?v=113', 'assets/js/notes8020.js?v=113', 'assets/js/book-bhugol.js?v=113',
  'assets/js/progress.js?v=113', 'assets/js/pyq.js?v=113', 'assets/js/syllabus.js?v=113', 'assets/js/tests.js?v=113',
  'assets/js/vacancy.js?v=113', 'assets/js/feature389.js?v=113', 'data/option-why.js?v=113', 'data/bank-index.js?v=113', 'data/site-counts.js?v=113', 'data/gk-hub-data.js?v=113', 'data/master-pack.js?v=113',
  'data/notes-india.js?v=113', 'data/notes.js?v=113', 'data/pyq-links.js?v=113', 'data/pyq-repeat.js?v=113',
  'data/sudhar-suchi.js?v=113', 'data/taaza-aankade.js?v=113', 'data/tests.js?v=113', 'data/vacancy.js?v=113',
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
