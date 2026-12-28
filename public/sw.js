/* Service worker do Portal de Missões Indígenas.
   Guarda páginas e imagens já vistas para abrir rápido e funcionar
   mesmo com internet fraca ou sem conexão. */
const VERSION = "v2";
const PAGES = `paginas-${VERSION}`;
const STATIC = `estaticos-${VERSION}`;
const IMAGES = `imagens-${VERSION}`;
const OFFLINE_URL = "/offline";

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(PAGES).then((cache) => cache.addAll([OFFLINE_URL, "/"])).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((k) => ![PAGES, STATIC, IMAGES].includes(k)).map((k) => caches.delete(k)))
      )
      .then(() => self.clients.claim())
  );
});

async function trimCache(name, max) {
  const cache = await caches.open(name);
  const keys = await cache.keys();
  for (let i = 0; i < keys.length - max; i++) await cache.delete(keys[i]);
}

// Painel, login e retorno do login nunca são guardados no aparelho.
const PRIVATE_PREFIXES = ["/dashboard", "/auth", "/login", "/solicitar-acesso", "/api"];

function isPrivate(url) {
  return PRIVATE_PREFIXES.some((p) => url.pathname === p || url.pathname.startsWith(p + "/"));
}

// Só guarda páginas públicas do próprio site que responderam direto (sem
// redirecionamento, que poderia levar ao login ou ao painel).
function isCacheable(response) {
  return response.ok && !response.redirected && response.type === "basic";
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);

  // Páginas: tenta a rede (com limite de tempo) e cai para a cópia guardada.
  if (request.mode === "navigate") {
    if (url.origin !== self.location.origin || isPrivate(url)) return;
    event.respondWith(
      (async () => {
        const cache = await caches.open(PAGES);
        try {
          const response = await Promise.race([
            fetch(request),
            new Promise((_, reject) => setTimeout(() => reject(new Error("timeout")), 6000)),
          ]);
          if (isCacheable(response) && !isPrivate(new URL(response.url))) {
            cache.put(request, response.clone());
            trimCache(PAGES, 30);
          }
          return response;
        } catch {
          return (await cache.match(request)) || (await cache.match(OFFLINE_URL)) || Response.error();
        }
      })()
    );
    return;
  }

  // Arquivos do site (JS, CSS, fontes, ícones): não mudam, então vêm do cache.
  if (url.origin === self.location.origin && (url.pathname.startsWith("/_next/static/") || url.pathname.startsWith("/icons/"))) {
    event.respondWith(
      caches.open(STATIC).then(async (cache) => {
        const cached = await cache.match(request);
        if (cached) return cached;
        const response = await fetch(request);
        if (response.ok) cache.put(request, response.clone());
        return response;
      })
    );
    return;
  }

  // Fotos: mostra a guardada na hora e atualiza em segundo plano.
  if (url.pathname.startsWith("/_next/image") || url.pathname.startsWith("/storage/v1/object/public/")) {
    event.respondWith(
      caches.open(IMAGES).then(async (cache) => {
        const cached = await cache.match(request);
        const network = fetch(request)
          .then((response) => {
            if (response.ok) {
              cache.put(request, response.clone());
              trimCache(IMAGES, 120);
            }
            return response;
          })
          .catch(() => cached);
        return cached || network;
      })
    );
  }
});
