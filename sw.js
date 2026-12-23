// UNION ARENA PWA 試版 service worker — GitHub Pages 版（子路徑相對路徑）。
const VERSION = "gh-v1";
const CACHE = "ua-pwa-" + VERSION;
const PRECACHE = ["./", "./index.html", "./cards.js", "./manifest.webmanifest", "./icon.svg", "./sw.js"];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) =>
    Promise.allSettled(PRECACHE.map((url) => cache.add(url)))));
});
self.addEventListener("activate", (event) => {
  event.waitUntil(caches.keys().then((keys) => Promise.all(
    keys.filter((k) => k.startsWith("ua-pwa-") && k !== CACHE).map((k) => caches.delete(k))
  )).then(() => self.clients.claim()));
});
self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "SKIP_WAITING") self.skipWaiting();
});
self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (req.mode === "navigate") {
    // Network-first so updates appear online; cached shell serves offline reloads.
    event.respondWith(fetch(req).then((res) => {
      const copy = res.clone();
      caches.open(CACHE).then((c) => c.put("./index.html", copy));
      return res;
    }).catch(() => caches.match("./index.html", { ignoreSearch: true })));
    return;
  }
  // Cache-first for shell assets (cards.js carries all 28 card images), refreshed in background.
  event.respondWith(caches.match(req, { ignoreSearch: true }).then((hit) => {
    const network = fetch(req).then((res) => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); }
      return res;
    }).catch(() => hit);
    return hit || network;
  }));
});
