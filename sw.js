/* PCU Media — Service Worker
   - App shell en caché (arranque instantáneo y modo sin conexión)
   - La API y los archivos multimedia NUNCA se guardan en caché (datos siempre actuales,
     sin ocupar memoria del dispositivo con videos)
   - Actualización controlada: la nueva versión espera hasta que el usuario pulse «Actualizar» */

const VERSION = "2.0.0";
const SHELL_CACHE = `pcu-shell-${VERSION}`;
const RUNTIME_CACHE = `pcu-runtime-${VERSION}`;

const SHELL = [
  "/",
  "/index.html",
  `/styles.css?v=${VERSION}`,
  `/app.js?v=${VERSION}`,
  `/firebase.js?v=${VERSION}`,
  "/manifest.webmanifest",
  "/Pcu-media.png",
  "/icons/favicon-32.png",
  "/icons/favicon-64.png",
  "/icons/icon-192.png",
  "/icons/icon-512.png",
  "/icons/apple-touch-icon.png",
];

const RUNTIME_HOSTS = ["www.gstatic.com"]; // SDK de Firebase

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(SHELL_CACHE);
      await cache.addAll(SHELL.map((u) => new Request(u, { cache: "reload" })));
      // Primera instalación: activar de inmediato. Actualizaciones: esperar al usuario.
      if (!self.registration.active) await self.skipWaiting();
    })(),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keep = new Set([SHELL_CACHE, RUNTIME_CACHE]);
      for (const key of await caches.keys()) {
        if (key.startsWith("pcu-") && !keep.has(key)) await caches.delete(key);
      }
      if (self.registration.navigationPreload) {
        await self.registration.navigationPreload.enable().catch(() => {});
      }
      await self.clients.claim();
    })(),
  );
});

self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "SKIP_WAITING") self.skipWaiting();
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  if (req.headers.has("range")) return; // streaming de video: directo a la red

  const url = new URL(req.url);

  // Páginas públicas de AROVIA Studio: siempre directas a la red, fuera de la app
  if (url.origin === self.location.origin && url.pathname.startsWith("/arovia")) return;

  // Navegación: red primero, con respaldo al shell en caché
  if (req.mode === "navigate") {
    event.respondWith(networkFirstPage(event));
    return;
  }

  if (url.origin === self.location.origin) {
    if (url.pathname.startsWith("/api/")) return; // datos siempre frescos
    if (url.pathname === "/sw.js") return;
    // Código e interfaz: red primero (nunca quedan versiones viejas), caché si no hay conexión
    if (/\.(?:js|css|webmanifest)$/.test(url.pathname)) {
      event.respondWith(networkFirst(req, SHELL_CACHE));
      return;
    }
    // Iconos e imágenes de la marca: caché primero
    if (url.pathname.startsWith("/icons/") || url.pathname === "/Pcu-media.png") {
      event.respondWith(staleWhileRevalidate(req, SHELL_CACHE));
    }
    return;
  }

  if (RUNTIME_HOSTS.includes(url.hostname)) {
    event.respondWith(staleWhileRevalidate(req, RUNTIME_CACHE));
  }
  // Todo lo demás (Firebase Storage, etc.) va directo a la red
});

async function networkFirstPage(event) {
  const cache = await caches.open(SHELL_CACHE);
  try {
    const preload = await event.preloadResponse;
    const res = preload || (await fetchWithTimeout(event.request, 4000));
    const path = new URL(event.request.url).pathname;
    if (res && res.ok && (path === "/" || path === "/index.html")) {
      cache.put("/index.html", res.clone()).catch(() => {});
    }
    return res;
  } catch (_) {
    return (
      (await cache.match("/index.html")) ||
      (await cache.match("/")) ||
      new Response("Sin conexión", { status: 503, headers: { "Content-Type": "text/plain; charset=utf-8" } })
    );
  }
}

async function networkFirst(req, cacheName) {
  const cache = await caches.open(cacheName);
  try {
    const res = await fetchWithTimeout(req, 4000);
    if (res && res.ok) cache.put(req, res.clone()).catch(() => {});
    return res;
  } catch (_) {
    const cached = await cache.match(req, { ignoreSearch: true });
    return cached || new Response("", { status: 504 });
  }
}

async function staleWhileRevalidate(req, cacheName) {
  const cache = await caches.open(cacheName);
  const cached = await cache.match(req);
  const network = fetch(req)
    .then((res) => {
      if (res && (res.ok || res.type === "opaque")) cache.put(req, res.clone()).catch(() => {});
      return res;
    })
    .catch(() => null);
  if (cached) return cached;
  const res = await network;
  return res || new Response("", { status: 504 });
}

function fetchWithTimeout(req, ms) {
  return new Promise((resolve, reject) => {
    const t = setTimeout(() => reject(new Error("timeout")), ms);
    fetch(req).then(
      (r) => {
        clearTimeout(t);
        resolve(r);
      },
      (e) => {
        clearTimeout(t);
        reject(e);
      },
    );
  });
}
