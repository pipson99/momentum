/* Momentum — offline shell. No network calls, no analytics, no remote data. */
const CACHE = "momentum-v8";
const ASSETS = ["./", "index.html", "seed.js", "manifest.webmanifest", "icon-180.png", "icon-192.png", "icon-512.png"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  const isShell = e.request.mode === "navigate" || e.request.url.endsWith("index.html");
  if (isShell && navigator.onLine) {
    // network-first for the app itself, so updates land on the next open
    e.respondWith(
      fetch(e.request, {cache: "no-cache"}).then(res => {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put("index.html", copy)).catch(() => {});
        return res;
      }).catch(() => caches.match("index.html"))
    );
    return;
  }
  e.respondWith(
    caches.match(e.request, { ignoreSearch: true }).then(hit =>
      hit || fetch(e.request).then(res => {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(e.request, copy)).catch(() => {});
        return res;
      }).catch(() => caches.match("index.html"))
    )
  );
});