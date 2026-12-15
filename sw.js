/* Bruce Containers · funcionamento offline e carregamento rápido */
const VERSAO = "bc-v5";
const BASE = ["./", "index.html", "css/estilo.css", "config.js", "js/dados.js", "js/site.js", "js/atendimento.js", "js/maquete360.js", "js/previa.js", "vendor/three.min.js", "img/emblema.svg", "img/assinatura-branca.png", "img/icone-192.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(VERSAO).then(c => c.addAll(BASE)).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSAO).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin || u.pathname.includes("painel")) return;
  const rede = /\.(html|json|js|css)$|\/$/.test(u.pathname);
  if (rede) {
    e.respondWith(fetch(e.request).then(r => { const c = r.clone(); caches.open(VERSAO).then(x => x.put(e.request, c)); return r; }).catch(() => caches.match(e.request)));
  } else {
    e.respondWith(caches.match(e.request).then(m => m || fetch(e.request).then(r => { if (r.ok) { const c = r.clone(); caches.open(VERSAO).then(x => x.put(e.request, c)); } return r; })));
  }
});
