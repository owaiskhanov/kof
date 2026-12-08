/*
 * King of Fruits service worker.
 *
 * First visit: the page and its assets are fetched normally and stored here.
 * The loading splash (AppSplash) also reports every URL it preloaded via a
 * KOF_PRECACHE message, so JS chunks, images and fonts land in the cache
 * immediately.
 *
 * Later visits: static files are served from cache instantly and refreshed
 * in the background, page navigations prefer the network (falling back to
 * cache when offline), and the site opens smoothly even on a flaky network.
 */

const VERSION = "kof-v1";
const PAGE_CACHE = `${VERSION}-pages`;
const ASSET_CACHE = `${VERSION}-assets`;
const FONT_CACHE = `${VERSION}-fonts`;

const PRECACHE_PAGES = [
  "/",
  "/delivery-areas/",
  "/replacement-policy/",
  "/jogeshwari-west/",
  "/blog/",
];

const isFontHost = (hostname) =>
  hostname === "fonts.googleapis.com" || hostname === "fonts.gstatic.com";

const cacheNameFor = (url) => {
  try {
    return isFontHost(new URL(url).hostname) ? FONT_CACHE : ASSET_CACHE;
  } catch {
    return ASSET_CACHE;
  }
};

async function store(request, response) {
  if (!response) return;
  if (!response.ok && response.type !== "opaque") return;
  try {
    const cache = await caches.open(cacheNameFor(request.url || request));
    await cache.put(request, response);
  } catch {
    /* some responses cannot be cached; the network path still works */
  }
}

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(PAGE_CACHE);
      // Precache the main pages one by one so a single failure cannot
      // break the install.
      await Promise.all(
        PRECACHE_PAGES.map(async (url) => {
          try {
            const response = await fetch(url, { cache: "reload" });
            if (response.ok) await cache.put(url, response);
          } catch {
            /* offline install: runtime caching still works */
          }
        })
      );
      try {
        const favicon = await fetch("/favicon.svg", { cache: "reload" });
        if (favicon.ok) await cache.put("/favicon.svg", favicon);
      } catch {
        /* ignore */
      }
      await self.skipWaiting();
    })()
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(
        keys
          .filter((key) => key.startsWith("kof-") && !key.startsWith(`${VERSION}-`))
          .map((key) => caches.delete(key))
      );
      await self.clients.claim();
    })()
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  let url;
  try {
    url = new URL(request.url);
  } catch {
    return;
  }
  const sameOrigin = url.origin === self.location.origin;
  if (!sameOrigin && !isFontHost(url.hostname)) return;

  // Keep navigations fresh; only use the matching saved page when offline.
  if (request.mode === "navigate") {
    event.respondWith((async () => {
      const cache = await caches.open(PAGE_CACHE);
      try {
        const fresh = await fetch(request);
        if (fresh.ok) {
          try { await cache.put(request, fresh.clone()); } catch { /* Storage may be full. */ }
        }
        return fresh;
      } catch {
        return (await cache.match(request)) || Response.error();
      }
    })());
    return;
  }

  // Do not cache arbitrary same-origin endpoints, e.g. future API requests.
  if (sameOrigin && !/\.(?:js|css|png|jpe?g|webp|avif|svg|ico|woff2?)$/i.test(url.pathname)) return;

  // Schedule the refresh synchronously with the fetch event, so the worker
  // stays alive while updating a cached asset.
  const cachePromise = caches.open(cacheNameFor(request.url));
  const cachedPromise = cachePromise.then((cache) => cache.match(request));
  const refresh = fetch(request).then(async (response) => {
    await store(request, response.clone());
    return response;
  });
  event.waitUntil(refresh.catch(() => undefined));
  event.respondWith(cachedPromise.then((cached) => cached || refresh));
});

// The loading splash reports everything it downloaded so the first visit
// ends with the whole site sitting in the cache.
self.addEventListener("message", (event) => {
  const data = event.data;
  if (!data || data.type !== "KOF_PRECACHE" || !Array.isArray(data.urls)) return;
  const urls = data.urls.slice(0, 200);
  event.waitUntil(
    (async () => {
      for (const url of urls) {
        try {
          const parsed = new URL(url, self.location.origin);
          if (
            parsed.origin !== self.location.origin &&
            !isFontHost(parsed.hostname)
          ) {
            continue;
          }
          const cache = await caches.open(cacheNameFor(parsed.href));
          if (await cache.match(parsed.href)) continue;
          const response = await fetch(parsed.href, { cache: "reload" });
          if (response.ok || response.type === "opaque") {
            await cache.put(parsed.href, response);
          }
        } catch {
          /* skip anything that cannot be fetched right now */
        }
      }
    })()
  );
});
