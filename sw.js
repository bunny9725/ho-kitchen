// HealthOrigin Kitchen — offline shell. Data always comes live from the database.
const CACHE = "ho-kitchen-v15";
const SHELL = ["./", "index.html", "config.js", "supabase.js", "manifest.webmanifest", "icon-192.png", "icon-512.png", "apple-touch-icon.png", "logo.png", "img/chicken.jpg", "img/egg.jpg", "img/korean.jpg", "img/ktofu.jpg", "img/paneer.jpg", "img/tandoori.jpg", "img/tofu.jpg"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  const req = e.request; if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.hostname.endsWith("supabase.co") || url.hostname.endsWith("supabase.in")) return; // never cache data
  const sameOrigin = url.origin === self.location.origin;
  const cdn = /(jsdelivr\.net|fonts\.googleapis\.com|fonts\.gstatic\.com)$/.test(url.hostname);
  if (!sameOrigin && !cdn) return;
  // Network first, fall back to cache when offline.
  e.respondWith(fetch(req).then(res => { if (res && (res.ok || res.type === "opaque")) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); } return res; })
    .catch(() => caches.match(req).then(r => r || (req.mode === "navigate" ? caches.match("index.html") : undefined))));
});
self.addEventListener("notificationclick", e => { e.notification.close(); e.waitUntil(self.clients.matchAll({ type:"window", includeUncontrolled:true }).then(cs => cs.length ? cs[0].focus() : self.clients.openWindow("./"))); });
