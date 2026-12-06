const CACHE_NAME = "voicesahayak-v1";
const APP_URL = "/VoiceSahayak-AI/";

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.add(APP_URL))
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;

  event.respondWith(
    fetch(event.request).catch(async () => {
      const cached = await caches.match(event.request);
      return cached || (event.request.mode === "navigate"
        ? caches.match(APP_URL)
        : Response.error());
    })
  );
});
