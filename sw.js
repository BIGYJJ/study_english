// Lumen Service Worker — CACHE_VERSION injected at build time
var CACHE_VERSION = "v1.0.0-dev";
// @BUILD_INJECT: CACHE_VERSION = "v1.0.0-${SHA}"

var CACHE_NAME = "lumen-" + CACHE_VERSION;

// Static assets that can be safely cached-first (immutable URLs)
var STATIC_EXT = /\.(css|js|jsx|png|svg|woff2?|json|ico)$/;

self.addEventListener("install", function (event) {
  // Skip waiting so new SW activates immediately
  self.skipWaiting();
});

self.addEventListener("activate", function (event) {
  event.waitUntil(
    // Delete ALL caches that don't match current version
    caches.keys().then(function (keys) {
      return Promise.all(
        keys.map(function (k) {
          if (k !== CACHE_NAME) return caches.delete(k);
        })
      );
    })
  );
  // Claim all clients so new SW takes over without reload
  self.clients.claim();
});

self.addEventListener("fetch", function (event) {
  // Skip non-GET requests
  if (event.request.method !== "GET") return;

  // HTML: NetworkFirst (must see latest version)
  // This prevents cache-deadlock on new deployments
  if (event.request.mode === "navigate" || event.request.destination === "document") {
    event.respondWith(
      fetch(event.request)
        .then(function (response) {
          // Cache fresh response for offline fallback
          var clone = response.clone();
          caches.open(CACHE_NAME).then(function (c) {
            c.put(event.request, clone);
          });
          return response;
        })
        .catch(function () {
          // Offline: serve from cache
          return caches.match(event.request);
        })
    );
    return;
  }

  // Static assets: CacheFirst (immutable URLs change when content changes)
  if (event.request.url.match(STATIC_EXT) || event.request.destination === "style" || event.request.destination === "script") {
    event.respondWith(
      caches.match(event.request).then(function (cached) {
        return (
          cached ||
          fetch(event.request).then(function (response) {
            var clone = response.clone();
            caches.open(CACHE_NAME).then(function (c) {
              c.put(event.request, clone);
            });
            return response;
          })
        );
      })
    );
    return;
  }

  // API: NetworkFirst with cache fallback
  event.respondWith(
    fetch(event.request)
      .then(function (response) {
        if (response.ok) {
          var clone = response.clone();
          caches.open(CACHE_NAME).then(function (c) {
            c.put(event.request, clone);
          });
        }
        return response;
      })
      .catch(function () {
        return caches.match(event.request);
      })
  );
});
