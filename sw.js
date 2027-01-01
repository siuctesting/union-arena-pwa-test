// UNION ARENA PWA 試版 service worker — gh-v17。
// 首頁只預載主程式；卡圖分包／卡圖按需要載入並逐檔入快取。
// 更新時保留舊快取，等新版頁面搬移完成先刪，避免重開突然無圖。
const VERSION = "gh-v17";
const CACHE = "ua-pwa-" + VERSION;
const ROOT = self.location.pathname.endsWith("/assets/sw.js") ? "../" : "./";
const MODE = "packs";
const INDEX_URL = ROOT + "index.html";
const SHELL = MODE === "packs"
  ? [INDEX_URL, ROOT + "manifest.webmanifest", ROOT + "icon.svg", ROOT + "sw.js"]
  : [INDEX_URL, ROOT + "assets/manifest.webmanifest", ROOT + "assets/icon-192.png",
     ROOT + "assets/icon-512.png", ROOT + "assets/icon-maskable-512.png",
     ROOT + "assets/apple-touch-icon.png", ROOT + "assets/sw.js"];

async function cacheNames() {
  const names = await caches.keys();
  return [CACHE].concat(names.filter((n) => n.startsWith("ua-pwa-") && n !== CACHE));
}

async function matchAny(request, options) {
  const names = await cacheNames();
  for (const name of names) {
    const cache = await caches.open(name);
    const hit = await cache.match(request, options);
    if (hit) return { hit, cacheName: name };
  }
  return null;
}

async function putNew(request, response) {
  const cache = await caches.open(CACHE);
  await cache.put(request, response);
}

self.addEventListener("install", (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    // 逐檔入快取：一檔失敗唔會拖冧成批，亦唔預載全部卡圖分包。
    await Promise.allSettled(SHELL.map(async (url) => {
      const response = await fetch(url, { cache: "reload" });
      if (!response.ok) throw new Error(url + " HTTP " + response.status);
      await cache.put(url, response);
    }));
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", (event) => {
  // 唔喺度刪舊快取。新版頁面確認搬移完成後先會要求刪除。
  event.waitUntil(self.clients.claim());
});

self.addEventListener("message", (event) => {
  if (!event.data) return;
  if (event.data.type === "SKIP_WAITING") {
    self.skipWaiting();
  } else if (event.data.type === "DELETE_OLD_CACHES") {
    event.waitUntil((async () => {
      const names = await caches.keys();
      await Promise.all(names
        .filter((n) => n.startsWith("ua-pwa-") && n !== CACHE)
        .map((n) => caches.delete(n)));
    })());
  }
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // Range 請求俾頁面續傳分包用，唔可以拎快取入面嘅完整檔冒充 206。
  if (req.headers.has("range")) {
    event.respondWith(fetch(req));
    return;
  }

  if (req.mode === "navigate") {
    event.respondWith((async () => {
      const cached = await matchAny(INDEX_URL, { ignoreSearch: true });
      const network = fetch(req).then(async (response) => {
        if (response.ok) {
          try { await putNew(INDEX_URL, response.clone()); } catch (e) { /* quota */ }
        }
        return response;
      });
      if (cached) {
        // 有快取就即刻開，背景先更新主程式；下次開啟用新版。
        event.waitUntil(network.catch(() => null));
        if (cached.cacheName !== CACHE) {
          event.waitUntil(putNew(INDEX_URL, cached.hit.clone()).catch(() => null));
        }
        return cached.hit;
      }
      try {
        return await network;
      } catch (e) {
        return new Response("離線快取未就緒，請連線後重新開啟。", {
          status: 503,
          headers: { "Content-Type": "text/plain; charset=utf-8" }
        });
      }
    })());
    return;
  }

  event.respondWith((async () => {
    const bypassCache = req.cache === "reload" || req.cache === "no-store" ||
      req.cache === "no-cache";
    if (!bypassCache) {
      const cached = await matchAny(req, { ignoreSearch: true });
      if (cached) {
        if (cached.cacheName !== CACHE) {
          event.waitUntil(putNew(req, cached.hit.clone()).catch(() => null));
        }
        return cached.hit;
      }
    }
    try {
      const response = await fetch(req);
      if (response.ok) {
        event.waitUntil(putNew(req, response.clone()).catch(() => null));
      }
      return response;
    } catch (e) {
      const cached = await matchAny(req, { ignoreSearch: true });
      if (cached) return cached.hit;
      return new Response("", { status: 504, statusText: "Offline cache miss" });
    }
  })());
});
