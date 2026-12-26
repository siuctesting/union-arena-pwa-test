// UNION ARENA PWA 試版 service worker — GitHub Pages 版（子路徑相對路徑，gh-v11）。
const VERSION = "gh-v11";
const CACHE = "ua-pwa-" + VERSION;
const PRECACHE = ["./", "./index.html", "./cards-1.js", "./cards-2.js", "./cards-3.js", "./cards-4.js", "./cards-5.js", "./cards-6.js", "./manifest.webmanifest", "./icon.svg", "./sw.js"];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) =>
    Promise.allSettled(PRECACHE.map((url) => cache.add(url))))
    .then(() => self.skipWaiting()));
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
    }).catch(() => caches.match("./index.html", { ignoreSearch: true })
      .then((hit) => hit || new Response("離線快取未就緒，請連線後重新開啟。",
        { status: 503, headers: { "Content-Type": "text/plain; charset=utf-8" } }))));
    return;
  }
  // Cache-first for shell assets and card data, refreshed in background.
  event.respondWith(caches.match(req, { ignoreSearch: true }).then((hit) => {
    const network = fetch(req).then((res) => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); }
      return res;
    }).catch(() => hit || new Response("", { status: 504 }));
    return hit || network;
  }));
});
