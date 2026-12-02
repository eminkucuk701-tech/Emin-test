/* Stempeluhr Pro – Offline-Hülle: Die App startet auch ohne Internet.
   Daten gehen nie über den Cache: Anfragen an die Datenbank laufen immer direkt. */
const CACHE = "stempeluhr-v1";
const SHELL = ["./", "index.html", "css/app.css", "js/config.js", "js/calc.js", "js/store-local.js", "js/store-supabase.js", "js/app.js", "manifest.webmanifest", "icons/icon-192.png", "icons/icon-512.png"];
self.addEventListener("install", (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener("activate", (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET") return;
  const own = u.origin === self.location.origin, lib = /cdn\.jsdelivr\.net|cdnjs\.cloudflare\.com|fonts\.(googleapis|gstatic)\.com/.test(u.host);
  if (!own && !lib) return;   // Supabase & Co.: nie aus dem Cache
  // Netz zuerst (immer aktuelle Version), bei Offline der Cache
  e.respondWith(fetch(e.request).then((r) => { if (r.ok) { const copy = r.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy)); } return r; })
    .catch(() => caches.match(e.request, { ignoreSearch: own }).then((r) => r || caches.match("index.html"))));
});
