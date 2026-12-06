const CACHE_NAME = "sudoku-fuer-mama-pages-v1";
const BASE_URL = self.registration.scope;
const PRECACHE_MANIFEST_URL = new URL("precache-manifest.json", BASE_URL).href;

self.addEventListener("install", (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    const manifestResponse = await fetch(PRECACHE_MANIFEST_URL, { cache: "no-cache" });

    if (!manifestResponse.ok) {
      throw new Error(`Precache manifest could not be loaded: ${manifestResponse.status}`);
    }

    const files = await manifestResponse.json();
    const urls = [...new Set([
      BASE_URL,
      ...files.map((file) => new URL(file, BASE_URL).href),
    ])];

    await cache.addAll(urls);
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(
      keys
        .filter((key) => key.startsWith("sudoku-fuer-mama-pages-") && key !== CACHE_NAME)
        .map((key) => caches.delete(key)),
    );
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  // Do not intercept other GitHub Pages projects hosted on the same origin.
  if (url.origin !== self.location.origin || !url.href.startsWith(BASE_URL)) return;

  if (request.mode === "navigate") {
    event.respondWith((async () => {
      try {
        const response = await fetch(request);
        if (response.ok) {
          const cache = await caches.open(CACHE_NAME);
          await cache.put(request, response.clone());
        }
        return response;
      } catch {
        return (await caches.match(request)) || caches.match(BASE_URL);
      }
    })());
    return;
  }

  event.respondWith((async () => {
    const cached = await caches.match(request);
    if (cached) return cached;

    const response = await fetch(request);
    if (response.ok) {
      const cache = await caches.open(CACHE_NAME);
      await cache.put(request, response.clone());
    }
    return response;
  })());
});
