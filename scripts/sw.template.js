// Filled in by scripts/serviceWorkerPlugin.ts during `npm run build`.
const VERSION = "__VERSION__";
const FILES = __FILES__;

// github.io is shared by all projects of one account, so only our own caches are touched.
const PREFIX = "dikir-";
const CACHE = PREFIX + VERSION;

self.addEventListener("install", (event) => {
  const requests = FILES.map((url) => new Request(url, { cache: "reload" }));
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(requests)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((key) => key.startsWith(PREFIX) && key !== CACHE).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  );
});

// Cache first: the app opens instantly and works without a connection.
// ignoreVary: hosts send "Vary: Origin", and <script crossorigin> would otherwise miss the cache.
self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET" || new URL(request.url).origin !== location.origin) return;
  const key = request.mode === "navigate" ? "./index.html" : request;
  event.respondWith(
    caches.open(CACHE).then((cache) => cache.match(key, { ignoreVary: true })).then((cached) => cached ?? fetch(request)),
  );
});
