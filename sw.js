/* Test Series service worker — offline cache, relative paths (subpath-safe) */
'use strict';
var CACHE = 'ssca-test-series-v406';
var DATA_CACHE = 'pyqghar-data-v1'; /* data chunk + test pack cache update par nahi mit-ta */
var PRECACHE = [
  'index.html', 'tests.html', 'test.html', 'battle.html', 'login.html', '404.html', 'rajasthan-map.html',
  'assets/css/style.css?v=398',
  'assets/js/common.js?v=400', 'assets/js/attempt.js?v=400', 'assets/js/battle.js?v=400',
  'assets/js/focus.js?v=398', 'assets/js/cards.js?v=400', 'assets/js/app-features.js?v=220',
  'assets/js/figure.js?v=220', 'assets/js/share.js?v=398', 'assets/js/tests.js?v=395',
  'assets/js/organise.js?v=393', 'assets/js/auth.js?v=400', 'assets/js/login-page.js?v=400',
  'data/tests-meta.js?v=185', 'data/bank-index.js?v=185', 'data/gk-hub-data.js?v=185',
  'data/site-counts.js?v=307', 'data/auth-config.js?v=250',
  'favicon.svg', 'manifest.webmanifest'
  /* v322 smooth: pehle 78 file (~512KB gzip) har version par dobara
     download hoti thi — student ka test/mock usi bheed me atakta tha.
     Ab sirf core shell precache; baaki page/script pehli baar khulne
     par runtime-cache ho jaate hain, phir offline bhi chalte hain. */
];
self.addEventListener('install', function (event) {
  event.waitUntil(caches.open(CACHE).then(function (c) {
    return Promise.all(PRECACHE.map(function (u) {
      return c.add(u).catch(function () { return null; });
    }));
  }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (event) {
  event.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== CACHE && k !== DATA_CACHE && k !== 'ssca-offline-' + CACHE.replace('ssca-test-series-', ''); }).map(function (k) { return caches.delete(k); }));
  }).then(function () {
    /* v400 SRE: DATA_CACHE bina seema badhta tha — purane pack saaf,
       aakhri 250 entry rakho taaki quota par poora cache na ude */
    return caches.open(DATA_CACHE).then(function (c) {
      return c.keys().then(function (reqs) {
        var extra = reqs.slice(0, Math.max(0, reqs.length - 250));
        return Promise.all(extra.map(function (r) { return c.delete(r); }));
      });
    }).catch(function () { return null; });
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (event) {
  if (event.request.method !== 'GET') return;
  var url = new URL(event.request.url);
  if (url.origin !== location.origin) return;
  if (event.request.mode === 'navigate') {
    /* Network-first page, par slow net par 3 sec se zyada cache wala
       page roke nahi — taaza page peeche se cache me aa jata hai. */
    var network = fetch(event.request).then(function (res) {
      if (res && res.status === 200) {
        var copy = res.clone();
        caches.open(CACHE).then(function (c) { c.put(event.request, copy); });
      }
      return res;
    });
    event.respondWith(Promise.race([
      network,
      new Promise(function (resolve) {
        setTimeout(function () {
          caches.match(event.request, {ignoreSearch: true}).then(function (cached) {
            if (cached) resolve(cached);
          });
        }, 3000);
      })
    ]).catch(function () {
      return caches.match(event.request, {ignoreSearch: true}).then(function (cached) {
        return cached || caches.match('index.html');
      });
    }));
    return;
  }
  var versioned = /[?&](v|d\d)/.test(url.search);
  event.respondWith(caches.match(event.request).then(function (cached) {
    if (cached && versioned) return cached; /* version wali file badalti nahi — network bheed band */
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
