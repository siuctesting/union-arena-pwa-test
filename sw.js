// UNION ARENA PWA 試版 service worker — GitHub Pages 版（子路徑相對路徑，gh-v16）。
const VERSION = "gh-v16";
const CACHE = "ua-pwa-" + VERSION;
const PRECACHE = ["./", "./index.html", "./cards-1.js", "./cards-2.js", "./cards-3.js", "./cards-4.js", "./cards-5.js", "./cards-6.js", "./cards-7.js", "./cards-8.js", "./cards-9.js", "./cards-10.js", "./cards-11.js", "./cards-12.js", "./cards-13.js", "./cards-14.js", "./cards-15.js", "./cards-16.js", "./cards-17.js", "./cards-18.js", "./cards-19.js", "./cards-20.js", "./cards-21.js", "./cards-22.js", "./cards-23.js", "./cards-24.js", "./cards-25.js", "./cards-26.js", "./cards-27.js", "./cards-28.js", "./cards-29.js", "./cards-30.js", "./cards-31.js", "./cards-32.js", "./cards-33.js", "./cards-34.js", "./cards-35.js", "./cards-36.js", "./cards-37.js", "./cards-38.js", "./cards-39.js", "./cards-40.js", "./cards-41.js", "./cards-42.js", "./cards-43.js", "./cards-44.js", "./manifest.webmanifest", "./icon.svg", "./sw.js"];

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
