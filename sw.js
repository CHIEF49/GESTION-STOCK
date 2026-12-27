// Service worker : permet d'installer l'appli et de l'ouvrir sans réseau.
// - Fichiers de l'appli : réseau d'abord (pour recevoir les mises à jour), copie locale si hors ligne.
// - Bibliothèques externes (Firebase, polices, PDF) : copie locale d'abord, mise à jour en arrière-plan.
// Les données du stock ne passent pas par ici : Firebase les garde lui-même sur l'appareil.
const VERSION = "stock-v11";
const SHELL = [
  "./", "./index.html", "./firebase-store.js", "./config.js", "./logo.png",
  "./manifest.webmanifest", "./icon-v3-192.png", "./icon-v3-512.png", "./apple-touch-icon-v3.png", "./favicon-v3.ico", "./favicon-v3-32.png"
];
const LIBS = [
  "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js",
  "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js",
  "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js"
];
const LIB_HOSTS = ["www.gstatic.com", "fonts.googleapis.com", "fonts.gstatic.com", "cdnjs.cloudflare.com"];

self.addEventListener("install", e => {
  e.waitUntil((async () => {
    const c = await caches.open(VERSION);
    await c.addAll(SHELL);
    await Promise.all(LIBS.map(u => c.add(new Request(u, { mode: "cors" })).catch(() => {})));
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", e => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k !== VERSION) await caches.delete(k);
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);

  if (url.origin === self.location.origin) {
    e.respondWith((async () => {
      const c = await caches.open(VERSION);
      try {
        const res = await fetch(req, { cache: "no-cache" });
        if (res.ok) c.put(req, res.clone());
        return res;
      } catch {
        return (await c.match(req, { ignoreSearch: true }))
          || (req.mode === "navigate" ? await c.match("./index.html") : undefined)
          || Response.error();
      }
    })());
    return;
  }

  if (LIB_HOSTS.includes(url.hostname)) {
    const net = fetch(req).then(async res => {
      if (res.ok || res.type === "opaque") await (await caches.open(VERSION)).put(req, res.clone());
      return res;
    }).catch(() => null);
    e.waitUntil(net);
    e.respondWith((async () => {
      const hit = await (await caches.open(VERSION)).match(req);
      return hit || (await net) || Response.error();
    })());
  }
  // Tout le reste (Firebase Auth, Firestore) va directement au réseau.
});
