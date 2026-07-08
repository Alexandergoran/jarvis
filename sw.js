/* JARVIS service worker — bump CACHE on every push (see CLAUDE.md) */
const CACHE = "jarvis-v2.0.0";
const ASSETS = [
  "./", "./index.html", "./manifest.webmanifest",
  "./css/tokens.css", "./css/hud.css",
  "./js/config.js", "./js/storage.js", "./js/components.js", "./js/brain.js", "./js/app.js",
  "./icons/icon-180.png", "./icons/icon-192.png", "./icons/icon-512.png"
];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((keys) =>
    Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))
  ).then(() => self.clients.claim()));
});

self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  const url = new URL(e.request.url);

  /* never intercept the brain — api.anthropic.com must hit the network */
  if (url.hostname === "api.anthropic.com") return;

  /* Google Fonts: cache-first after first successful fetch, so the HUD
     typography survives offline */
  if (url.hostname === "fonts.googleapis.com" || url.hostname === "fonts.gstatic.com") {
    e.respondWith(
      caches.match(e.request).then((hit) => hit || fetch(e.request).then((res) => {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(e.request, copy));
        return res;
      }).catch(() => new Response("", { status: 504 })))
    );
    return;
  }

  /* navigations go network-first so a fresh deploy shows up on next launch;
     everything else is cache-first for offline speed */
  if (e.request.mode === "navigate") {
    e.respondWith(
      fetch(e.request).then((res) => {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put("./index.html", copy));
        return res;
      }).catch(() => caches.match("./index.html"))
    );
    return;
  }

  if (url.origin === location.origin) {
    e.respondWith(caches.match(e.request).then((hit) => hit || fetch(e.request)));
  }
});
