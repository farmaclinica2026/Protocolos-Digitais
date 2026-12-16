// sw.js — garante funcionamento completo no modo off-line e atualizações seguras.
const VERSAO = "v5"; // NOVA PUBLICAÇÃO: mude para v6, v7...
const BUILD_HASH = "dev"; // preenchido automaticamente no build de produção
const PREFIXO_CACHE = "protocolos-digitais-";
const CACHE_NAME = `${PREFIXO_CACHE}${VERSAO}-${BUILD_HASH}`;
const FONT_CACHE_NAME = "protocolos-digitais-fonts-v5";
const BUILD_ASSETS = []; // preenchido automaticamente no build de produção

// Arquivos locais essenciais para funcionar off-line desde o primeiro acesso.
const ARQUIVOS_DO_APP = [
  "/",
  "/index.html",
  "/app.js",
  "/style.css",
  "/manifest.webmanifest",
  "/favicon.svg",
  "/favicon-natal.svg",
  "/apple-touch-icon.png",
  "/pwa-192x192.png",
  "/pwa-512x512.png",
  "/pwa-maskable-512x512.png",
  "/pwa-192x192.svg",
  "/pwa-512x512.svg",
  "/pwa-natal-192x192.png",
  "/pwa-natal-512x512.png",
  "/pwa-natal-maskable-512x512.png",
  "/pwa-natal-192x192.svg",
  "/pwa-natal-512x512.svg"
];

const TODOS_ARQUIVOS = Array.from(new Set([...ARQUIVOS_DO_APP, ...BUILD_ASSETS]));

self.addEventListener("install", (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);

    // A opção "reload" reduz o risco de copiar arquivos antigos do cache HTTP.
    await cache.addAll(
      TODOS_ARQUIVOS.map((url) => new Request(url, { cache: "reload" }))
    );

    // Só ativa a versão nova depois de concluir o armazenamento dos arquivos.
    await self.skipWaiting();
  })());
});

self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "SKIP_WAITING") {
    self.skipWaiting();
  }
});

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    const nomes = await caches.keys();

    // Remove todos os caches antigos (preservando apenas o cache da versão atual e o de fontes).
    await Promise.all(
      nomes
        .filter((nome) => nome !== CACHE_NAME && nome !== FONT_CACHE_NAME)
        .map((nome) => caches.delete(nome))
    );

    await self.clients.claim();
  })());
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;

  const url = new URL(event.request.url);

  // Cache de fontes para manter a tipografia disponível off-line sem bloquear o carregamento.
  if (url.origin === "https://fonts.googleapis.com" || url.origin === "https://fonts.gstatic.com") {
    event.respondWith(
      caches.open(FONT_CACHE_NAME).then(async (cache) => {
        const cached = await cache.match(event.request);
        if (cached) return cached;
        try {
          const response = await fetch(event.request);
          if (response && (response.status === 200 || response.type === "opaque")) {
            cache.put(event.request, response.clone());
          }
          return response;
        } catch {
          return cached || Response.error();
        }
      })
    );
    return;
  }

  if (url.origin !== self.location.origin) return;

  if (event.request.mode === "navigate") {
    event.respondWith((async () => {
      const fallbackOffline = async () => {
        const cache = await caches.open(CACHE_NAME);
        return (
          (await cache.match("/index.html")) ||
          (await cache.match("/")) ||
          (await caches.match("/index.html")) ||
          (await caches.match("/")) ||
          Response.error()
        );
      };

      // Sem internet: entrega a versão em cache imediatamente sem esperar timeout de rede.
      if (typeof self.navigator !== "undefined" && self.navigator.onLine === false) {
        return fallbackOffline();
      }

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000);

      try {
        const networkResponse = await fetch(event.request, {
          cache: "no-store",
          signal: controller.signal
        });
        clearTimeout(timeoutId);

        if (networkResponse && networkResponse.ok) {
          const cache = await caches.open(CACHE_NAME);
          const jaExiste = await cache.match("/index.html");
          if (!jaExiste) {
            cache.put("/index.html", networkResponse.clone());
          }
          return networkResponse;
        }

        return fallbackOffline();
      } catch {
        clearTimeout(timeoutId);
        return fallbackOffline();
      }
    })());
    return;
  }

  // CSS, JS, ícones e manifesto: cache-first priorizando o cache da versão atual.
  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    const respostaAtual = await cache.match(event.request, { ignoreSearch: true });
    if (respostaAtual) return respostaAtual;

    try {
      const networkResponse = await fetch(event.request);
      if (
        networkResponse &&
        networkResponse.status === 200 &&
        networkResponse.type === "basic" &&
        (
          url.pathname.startsWith("/assets/") ||
          url.pathname.endsWith(".js") ||
          url.pathname.endsWith(".css") ||
          url.pathname.endsWith(".svg") ||
          url.pathname.endsWith(".png") ||
          url.pathname.endsWith(".woff2") ||
          url.pathname.endsWith(".webmanifest") ||
          url.pathname.endsWith(".json")
        )
      ) {
        cache.put(event.request, networkResponse.clone());
      }
      return networkResponse;
    } catch {
      return (await caches.match(event.request, { ignoreSearch: true })) || Response.error();
    }
  })());
});
