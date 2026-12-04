/* ============================================================
   NutriFlow — Service Worker (PWA: funciona offline, instala no PC/celular)
   Estratégia: REDE PRIMEIRO — edições feitas no Live Server aparecem
   imediatamente ao recarregar; o cache só entra quando você está offline.
   ============================================================ */
const CACHE = "nutriflow-v28";
const ASSETS = [
  "./",
  "./index.html",
  "./assets/fonts/inter-latin-wght-normal.woff2",
  "./js/data.js",
  "./js/icons.js",
  "./js/store.js",
  "./js/pages-a.js",
  "./js/pages-b.js",
  "./js/pages-c.js",
  "./js/app.js",
  "./js/vendor/vue.global.prod.js",
  "./js/vendor/tailwindcss.js",
  "./manifest.webmanifest",
  "./icon.svg",
  "./icon-192.png",
  "./icon-512.png",
  "./icon-maskable-512.png",
  "./apple-touch-icon.png",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) =>
      // "reload" ignora o cache HTTP do navegador: sem isso, uma versão
      // antiga de um JS pode ser gravada no cache novo e nunca atualizar.
      Promise.allSettled(
        ASSETS.map((a) =>
          fetch(a, { cache: "reload" }).then((res) => {
            if (res && res.ok) return cache.put(a, res);
          })
        )
      )
    )
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;

  // Rede primeiro; cache só se estiver offline. "no-cache" força
  // revalidação para o navegador não servir um JS antigo do cache HTTP.
  event.respondWith(
    fetch(req, { cache: "no-cache" })
      .then((res) => {
        if (res && res.status === 200 && res.type === "basic") {
          const clone = res.clone();
          caches.open(CACHE).then((cache) => cache.put(req, clone));
        }
        return res;
      })
      .catch(() =>
        caches
          .match(req, { ignoreSearch: true })
          .then((m) => m || caches.match("./index.html"))
      )
  );
});
