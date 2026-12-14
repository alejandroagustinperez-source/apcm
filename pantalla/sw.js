// Guarda todo en el celular para que funcione sin señal; con señal trae lo último.
var CACHE = "pantalla-v9";
var ARCHIVOS = ["./", "index.html", "pantalla.css", "pantalla.js", "avisos.js", "fotos.js", "qr.js", "manifest.json", "musica.ogg", "icon-192.png", "icon-512.png",
  "img/ap-alejandro.jpg", "img/ap-trabajos.jpg", "img/arbol.jpg", "img/bebes.jpg", "img/belleza.jpg", "img/canilla.jpg", "img/cena.jpg", "img/cerradura.jpg", "img/fitness.jpg", "img/gas.jpg", "img/gotera.jpg", "img/hogar.jpg", "img/humedad.jpg", "img/lavarropas.jpg", "img/mascotas.jpg", "img/mq-auto.jpg", "img/mq-calculadora.jpg", "img/mq-inicio.jpg", "img/mq-metas.jpg", "img/mq-preguntas.jpg", "img/mq-resultado.jpg", "img/mq-semana.jpg", "img/ofertas.jpg", "img/parejas.jpg", "img/rafael.jpg", "img/regalo.jpg", "img/ruleta.jpg", "img/sh-ale.jpg", "img/sh-baberos.jpg", "img/sh-babitas.jpg", "img/sh-f1.jpg", "img/sh-f2.jpg", "img/sh-f3.jpg", "img/sh-f4.jpg", "img/sh-f5.jpg", "img/sh-f6.jpg", "img/sh-logo.jpg", "img/sh-mantas.jpg", "img/sh-munecos.jpg", "img/sh-porta.jpg", "img/sh-set1.jpg", "img/sh-set2.jpg", "img/sh-unicornio.jpg", "img/sv-david.jpg", "img/sv-marrojo.jpg", "img/sv-rio.jpg", "img/sv-sinai.jpg", "img/sv-zarza.jpg", "img/tecnico.jpg", "img/tecnologia.jpg", "img/termica.jpg", "img/ventilador.jpg"];
self.addEventListener("install", function (e) { e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(ARCHIVOS); }).then(function () { return self.skipWaiting(); })); });
self.addEventListener("activate", function (e) { e.waitUntil(self.clients.claim()); });
self.addEventListener("fetch", function (e) {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request, { cache: "no-cache" }).then(function (r) {
    if (r.ok) { var copia = r.clone(); caches.open(CACHE).then(function (c) { c.put(e.request, copia); }); }
    return r;
  }).catch(function () { return caches.match(e.request, { ignoreSearch: true }); }));
});
