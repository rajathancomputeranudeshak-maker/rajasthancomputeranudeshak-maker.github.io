/* Test Series service worker — offline cache, relative paths (subpath-safe) */
'use strict';
var CACHE = 'ssca-test-series-v299';
var DATA_CACHE = 'pyqghar-data-v1'; /* data chunk + test pack cache update par nahi mit-ta; pack pehli baar khulne par yahi runtime-cache hota hai, phir test offline bhi turant khulta hai (v225) */
var PRECACHE = [
  './', 'index.html', 'vacancy.html', 'coach.html',
  'tests.html', 'test.html', 'pyq.html', 'analysis.html',
  'syllabus.html', 'progress.html', 'gk-hub.html', 'notes.html',
  '404.html','login.html','profile.html','saathi.html','assets/js/saathi.js?v=258','assets/js/payment.js?v=210','data/payment-config.js?v=210','assets/js/login-theme.js?v=201','assets/js/login-page.js?v=248','privacy.html','legal.html','assets/js/profile.js?v=242','assets/js/premium.js?v=220','assets/js/auth.js?v=248','assets/js/views.js?v=242','data/auth-config.js?v=250','current-affairs.html','revision.html','omr-checker.html','meri-padhai.html','yaad-karo.html','battle.html','assets/js/battle.js?v=292','assets/js/yaad-karo.js?v=252','assets/js/omr-checker.js?v=220','data/omr-keys.js?v=185','assets/js/top10.js?v=258','assets/js/ux-upgrade.js?v=220','assets/js/ca-page.js?v=243','assets/js/focus.js?v=296','assets/js/share.js?v=220','assets/js/revision.js?v=220', 'assets/css/style.css?v=258',
  'assets/js/analysis.js?v=220', 'assets/js/app-features.js?v=220', 'assets/js/app-features2.js?v=225', 'assets/js/attempt.js?v=296',
  'assets/js/cards.js?v=220', 'assets/js/coach-core.js?v=242', 'assets/js/coach.js?v=220','assets/js/coach-collapse.js?v=220', 'assets/js/common.js?v=298','assets/js/organise.js?v=246',
  'assets/js/figure.js?v=220', 'assets/js/gk-hub.js?v=220', 'assets/js/home.js?v=220', 'assets/js/personal-report.js?v=220', 'assets/js/notes8020.js?v=220',
  'assets/js/progress.js?v=220', 'assets/js/pyq.js?v=220', 'assets/js/syllabus.js?v=220', 'assets/js/tests.js?v=220',
  'assets/js/vacancy.js?v=246', 'assets/js/feature389.js?v=225', 'assets/js/guide8.js?v=258', 'data/bank-index.js?v=185', 'data/site-counts.js?v=242', 'data/gk-hub-data.js?v=185', 'data/tests-meta.js?v=185',
  'data/vacancy.js?v=185',
  'favicon.svg', 'assets/logo-mark.svg', 'assets/icons/icon.svg', 'assets/icons/icon-maskable.svg', 'assets/icons/icon-192.png', 'manifest.webmanifest'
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
    return Promise.all(keys.filter(function (k) { return k !== CACHE && k !== DATA_CACHE && k !== 'ssca-offline-' + CACHE.replace('ssca-test-series-', ''); }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (event) {
  if (event.request.method !== 'GET') return;
  var url = new URL(event.request.url);
  if (url.origin !== location.origin) return;
  if (event.request.mode === 'navigate') {
    /* Network-first page (2026-12-28): online ho to hamesha taaza page,
       purana cache dost ko naya feature chhupa nahi sakta. Offline par
       cache wala page. */
    event.respondWith(fetch(event.request).then(function (res) {
      if (res && res.status === 200) {
        var copy = res.clone();
        caches.open(CACHE).then(function (c) { c.put(event.request, copy); });
      }
      return res;
    }).catch(function () {
      return caches.match(event.request, {ignoreSearch: true}).then(function (cached) {
        return cached || caches.match('index.html');
      });
    }));
    return;
  }
  event.respondWith(caches.match(event.request).then(function (cached) {
    var network = fetch(event.request).then(function (res) {
      if (res && res.status === 200) {
        var copy = res.clone();
        var target = url.pathname.indexOf('/data/') >= 0 ? DATA_CACHE : CACHE;
        caches.open(target).then(function (c) { c.put(event.request, copy); });
      }
      return res;
    }).catch(function () { return cached; });
    return cached || network;
  }));
});
