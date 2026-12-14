/* Anudeshak OS v2 — Service Worker
   Offline-first for same-origin pages/assets/data.
   Relative paths only, so it works from the GitHub Pages subpath.
   Strategy: stale-while-revalidate (instant load + background update),
   navigation fallback to cache, runtime cache for fonts/icons CDN. */
'use strict';

var CACHE = 'anudeshak-os-v2';
var RUNTIME = 'anudeshak-os-runtime-v2';
var PRECACHE = [
  './',
  'index.html',
  'syllabus.html',
  'quiz.html',
  'typing.html',
  'focus.html',
  'tracker.html',
  'notes.html',
  'todo.html',
  '404.html',
  'manifest.webmanifest',
  'favicon.svg',
  'assets/icons/icon.svg',
  'assets/icons/icon-maskable.svg',
  'assets/css/main.css',
  'assets/js/site-config.js',
  'assets/js/core.js',
  'assets/js/layout.js',
  'assets/js/app.js',
  'assets/js/quiz.js',
  'assets/js/syllabus.js',
  'assets/js/typing.js',
  'assets/js/focus.js',
  'assets/js/tracker.js',
  'assets/js/notes.js',
  'assets/js/todo.js',
  'data/rajasthan-gk-dates.js',
  'data/computer-questions.js'
];

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(CACHE)
      .then(function (cache) { return cache.addAll(PRECACHE); })
      .then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (key) {
        if (key !== CACHE && key !== RUNTIME) return caches.delete(key);
        return null;
      }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (event) {
  var request = event.request;
  if (request.method !== 'GET') return;
  var url = new URL(request.url);

  // Same-origin: stale-while-revalidate
  if (url.origin === self.location.origin) {
    event.respondWith(
      caches.match(request, { ignoreSearch: request.mode === 'navigate' }).then(function (cached) {
        var network = fetch(request).then(function (response) {
          if (response && response.ok) {
            var copy = response.clone();
            caches.open(CACHE).then(function (cache) { cache.put(request, copy); });
          }
          return response;
        }).catch(function () {
          if (cached) return cached;
          if (request.mode === 'navigate') return caches.match('index.html');
          return new Response('', { status: 504, statusText: 'Offline' });
        });
        return cached || network;
      })
    );
    return;
  }

  // Cross-origin (Google Fonts, Font Awesome): cache-first with runtime fill
  event.respondWith(
    caches.open(RUNTIME).then(function (cache) {
      return cache.match(request).then(function (cached) {
        var network = fetch(request).then(function (response) {
          if (response && (response.ok || response.type === 'opaque')) {
            cache.put(request, response.clone());
          }
          return response;
        }).catch(function () { return cached; });
        return cached || network;
      });
    })
  );
});
