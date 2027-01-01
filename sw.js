const CACHE = "macros-v67";
const LIBS = "macros-lib-zxing-3.1.9"; // barcode reader: kept between versions so it is downloaded only once
const SHELL = ["./", "./index.html", "./manifest.webmanifest", "./apple-touch-icon.png", "./icon-192.png", "./icon-512.png"];
const LIB_FILES = ["./vendor/zxing-reader-3.1.9.js", "./vendor/zxing-reader-3.1.9.wasm"];
const WAIT = 1500; // ms to wait for a slow network before opening the saved copy

async function saveLibs() {
  const c = await caches.open(LIBS);
  for (const f of LIB_FILES) if (!(await c.match(f))) await c.add(f);
}

self.addEventListener("install", e => {
  e.waitUntil(
    caches.open(CACHE).then(c => c.addAll(SHELL.map(u => new Request(u, {cache: "reload"}))))
      .then(() => saveLibs().catch(() => {})) // without the reader the app still works; it is retried later
      .then(() => self.skipWaiting())
  );
});

// Other apps share this domain (github.io): only delete old versions of this one.
self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(k => (k.startsWith("macros-v") && k !== CACHE) || (k.startsWith("macros-lib-") && k !== LIBS)).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

async function saved(req) {
  const c = await caches.open(CACHE);
  return (await c.match(req, {ignoreSearch: true})) || (req.mode === "navigate" ? c.match("./index.html") : undefined);
}

// Network first for the app itself (so updates arrive), but never make the user wait for it:
// offline opens the saved copy at once, and a slow network gets WAIT ms before the saved copy is used.
self.addEventListener("fetch", e => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin) return;

  if (url.pathname.includes("/vendor/")) { // versioned files: never change
    e.respondWith(caches.open(LIBS).then(async c => {
      const hit = await c.match(e.request);
      if (hit) return hit;
      const res = await fetch(e.request);
      if (res.ok) await c.put(e.request, res.clone());
      return res;
    }));
    return;
  }

  const net = fetch(e.request, {cache: "no-cache"}).then(async res => {
    if (res.ok) { const copy = res.clone(); const c = await caches.open(CACHE); await c.put(e.request, copy); }
    return res;
  });
  e.waitUntil(net.catch(() => {}));
  e.respondWith((async () => {
    const copy = await saved(e.request);
    if (!copy) return net;
    if (!navigator.onLine) return copy;
    const slow = new Promise(r => setTimeout(() => r(copy), WAIT));
    return Promise.race([net.then(r => r.ok ? r : copy).catch(() => copy), slow]);
  })());
});
