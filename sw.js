/* Test Series service worker — offline cache, relative paths (subpath-safe) */
'use strict';
var CACHE = 'ssca-test-series-v169';
var PRECACHE = [
  './', 'index.html', 'vacancy.html', 'coach.html',
  'tests.html', 'test.html', 'pyq.html', 'analysis.html',
  'syllabus.html', 'progress.html', 'gk-hub.html', 'notes.html',
  '404.html','login.html','privacy.html','legal.html','assets/js/premium.js?v=169','assets/js/auth.js?v=169','assets/js/views.js?v=169','data/auth-config.js?v=169','current-affairs.html','revision.html','omr-checker.html','meri-padhai.html','assets/js/omr-checker.js?v=169','data/omr-keys.js?v=169','assets/js/top10.js?v=169','assets/js/ux-upgrade.js?v=169','assets/js/ca-page.js?v=169','assets/js/focus.js?v=169','assets/js/share.js?v=169','assets/js/revision.js?v=169', 'assets/css/style.css?v=169', 'assets/icons/icon-maskable.svg', 'assets/icons/icon.svg',
  'assets/js/analysis.js?v=169', 'assets/js/app-features.js?v=169', 'assets/js/app-features2.js?v=169', 'assets/js/attempt.js?v=169',
  'assets/js/cards.js?v=169', 'assets/js/coach-core.js?v=169', 'assets/js/coach.js?v=169','assets/js/coach-collapse.js?v=169', 'assets/js/common.js?v=169',
  'assets/js/figure.js?v=169', 'assets/js/gk-hub.js?v=169', 'assets/js/home.js?v=169', 'assets/js/notes8020.js?v=169', 'assets/js/book-bhugol.js?v=169',
  'assets/js/progress.js?v=169', 'assets/js/pyq.js?v=169', 'assets/js/syllabus.js?v=169', 'assets/js/tests.js?v=169',
  'assets/js/vacancy.js?v=169', 'assets/js/feature389.js?v=169', 'assets/js/guide8.js?v=169', 'data/bank-index.js?v=169', 'data/site-counts.js?v=169', 'data/gk-hub-data.js?v=169', 'data/tests-meta.js?v=169',
  'data/pyq-links.js?v=169', 'data/vacancy.js?v=169',
  'favicon.svg', 'manifest.webmanifest'
  /* Bhaari data precache nahi (2026-12-22 audit: precache 2.96MB tha):
     data/tests.js (942 KB; halka tests-meta.js precache me hai taaki
     list page pehli baar se offline khulein), notes.js, notes-india.js, pyq-repeat.js,
     master-pack.js, sudhar-suchi.js, taaza-aankade.js aur question-bank
     chunks pehli baar page khulne par runtime-cache ho jaate hain,
     phir woh page offline chalta hai. Precache sirf halka shell hai
     taaki slow network par install tez aur pakka ho. */
];
self.addEventListener('install', function (event) {
  /* Resilient precache: ek file 404/fail ho to poora SW nahi marega —
     har file alag cache hoti hai, fail wali chhod di jaati hai aur
     agle online visit par runtime-cache se bhar jaati hai. */
  event.waitUntil(caches.open(CACHE).then(function (c) {
    return Promise.all(PRECACHE.map(function (u) {
      return c.add(u).catch(function () { return null; });
    }));
  }).then(function () { return self.skipWaiting(); }));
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
