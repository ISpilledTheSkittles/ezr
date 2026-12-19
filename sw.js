/* EzShuffle offline copy: the app opens without internet. Songs live in the app's own storage, not here.
   A new version is picked up the next time EzShuffle opens with internet (it checks in the background). */
const CACHE = "ezshuffle-7928f90777";
const FILES = ["./", "index.html", "manifest.webmanifest", "icons/icon-180.png", "icons/icon-192.png", "icons/icon-512.png", "icons/icon-512-maskable.png", "vendor/pdf.min.mjs", "vendor/nsfw/nsfw.min.js", "vendor/nsfw/model.json", "vendor/nsfw/group1-shard1of2.bin", "vendor/nsfw/group1-shard2of2.bin", "vendor/pdf.worker.min.mjs"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin) return;   // friends server, lyrics, YouTube: always live
  // the page: try the network first (so updates arrive), fall back to the saved copy offline
  if (e.request.mode === "navigate" || u.pathname.endsWith("/index.html")) {
    e.respondWith(fetch(e.request).then(r => { const c = r.clone(); caches.open(CACHE).then(x => x.put("index.html", c)); return r; }).catch(() => caches.match("index.html")));
    return;
  }
  e.respondWith(caches.match(e.request).then(r => r || fetch(e.request)));
});
