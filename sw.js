/* Momentum — offline shell. No network calls, no analytics, no remote data.
 * Network-first for the app itself so updates always land on the next open.
 * Any older cache (momentum-v8 etc.) is deleted on activate. */
const CACHE = "momentum-v15";
const ASSETS = ["./", "index.html", "seed.js", "uber_seed.js", "manifest.webmanifest", "icon-180.png", "icon-192.png", "icon-512.png"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).catch(() => {}).then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
      .then(() => self.clients.matchAll({type: "window"}))
      .then(list => Promise.all(list.map(c => c.navigate(c.url).catch(() => {}))))
  );
});

self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  const isShell = e.request.mode === "navigate" || e.request.url.endsWith("index.html");
  if (isShell) {
    e.respondWith(
      fetch(e.request, {cache: "no-store"}).then(res => {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put("index.html", copy)).catch(() => {});
        return res;
      }).catch(() => caches.match("index.html"))
    );
    return;
  }
  e.respondWith(
    caches.match(e.request, {ignoreSearch: true}).then(hit =>
      hit || fetch(e.request).then(res => {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(e.request, copy)).catch(() => {});
        return res;
      }).catch(() => caches.match("index.html"))
    )
  );
});
