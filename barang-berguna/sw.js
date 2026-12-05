/* Service worker Barang Berguna — cakupan folder ini. */
const SHELL_CACHE = "bb-shell-v1";
const DATA_CACHE = "bb-data-v1";

const SHELL_PATHS = [
  "./",
  "./index.html",
  "./styles.css",
  "./hijau.css",
  "./paket.css",
  "./pull-refresh.css",
  "./fitur-baru.css",
  "./artikel/artikel.css",
  "./app.js",
  "./paket.js",
  "./hijau.js",
  "./pull-refresh.js",
  "./track-affiliate.js",
  "./fitur-baru.js",
  "./favicon.svg",
  "./icon.svg",
  "./manifest.webmanifest"
];

const isDataFile = (url) => {
  const path = url.pathname;
  return (
    path.endsWith("/products.json") ||
    path.endsWith("/paket.json") ||
    path.endsWith("/lynk.json")
  );
};

const toScopeUrl = (path) => new URL(path, self.registration.scope).href;

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(SHELL_CACHE)
      .then((cache) =>
        Promise.all(
          SHELL_PATHS.map((path) =>
            cache.add(toScopeUrl(path)).catch(() => undefined)
          )
        )
      )
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key !== SHELL_CACHE && key !== DATA_CACHE)
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;

  let url;
  try {
    url = new URL(request.url);
  } catch {
    return;
  }

  if (url.origin !== self.location.origin) return;

  if (isDataFile(url)) {
    event.respondWith(networkFirst(request, DATA_CACHE));
    return;
  }

  if (request.mode === "navigate") {
    event.respondWith(
      networkFirst(request, SHELL_CACHE).catch(() =>
        caches.match(toScopeUrl("./index.html"))
      )
    );
    return;
  }

  event.respondWith(cacheFirst(request, SHELL_CACHE));
});

const networkFirst = (request, cacheName) =>
  fetch(request)
    .then((response) => {
      if (response && response.ok) {
        const copy = response.clone();
        caches.open(cacheName).then((cache) => cache.put(request, copy));
      }
      return response;
    })
    .catch(() => caches.match(request));

const cacheFirst = (request, cacheName) =>
  caches.match(request).then((cached) => {
    const fetched = fetch(request)
      .then((response) => {
        if (response && response.ok) {
          const copy = response.clone();
          caches.open(cacheName).then((cache) => cache.put(request, copy));
        }
        return response;
      })
      .catch(() => cached);
    return cached || fetched;
  });
