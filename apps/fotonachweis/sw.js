/* FotoNachweis – Offline-Hülle: Die App startet auch im Keller ohne Netz.
   Protokolle und Fotos liegen nicht im Cache, sondern in der Datenbank des Geräts. */
const CACHE = "fotonachweis-v6";
const SHELL = ["./", "index.html", "css/fonts.css", "css/app.css", "js/config.js", "js/vendor/jspdf.umd.min.js", "js/util.js", "js/store.js",
  "js/templates.js", "js/protokoll.js", "js/vendor/qrcode.js", "js/zahlung.js", "js/exif.js", "js/image.js", "js/signature.js", "js/license.js", "js/pdf.js", "js/werbebild.js", "js/kamera.js", "js/demo.js", "js/app.js", "js/vendor/pdf.min.js", "js/vendor/pdf.worker.min.js",
  "manifest.webmanifest", "icons/icon-192.png", "icons/icon-512.png",
  "fonts/archivo-2d6953.woff2", "fonts/ibm-plex-sans-868a23.woff2", "fonts/ibm-plex-mono-e5509a.woff2"];
self.addEventListener("install", (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== self.location.origin) return;
  // Netz zuerst (immer die neueste Version), ohne Netz aus dem Cache
  e.respondWith(fetch(e.request).then((r) => {
    if (r.ok) { const copy = r.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy)); }
    return r;
  }).catch(() => caches.match(e.request, { ignoreSearch: true }).then((r) => r || caches.match("index.html"))));
});
