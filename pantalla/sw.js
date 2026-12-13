// Guarda todo en el celular para que funcione sin señal; con señal trae lo último.
var CACHE = "pantalla-v1";
var ARCHIVOS = ["./", "index.html", "pantalla.css", "pantalla.js", "avisos.js", "qr.js", "manifest.json", "icon-192.png", "icon-512.png",
  "img/arbol.jpg", "img/parejas.jpg", "img/hogar.jpg", "img/tecnologia.jpg", "img/bebes.jpg", "img/mascotas.jpg"];
self.addEventListener("install", function (e) { e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(ARCHIVOS); }).then(function () { return self.skipWaiting(); })); });
self.addEventListener("activate", function (e) { e.waitUntil(self.clients.claim()); });
self.addEventListener("fetch", function (e) {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request, { cache: "no-cache" }).then(function (r) {
    if (r.ok) { var copia = r.clone(); caches.open(CACHE).then(function (c) { c.put(e.request, copia); }); }
    return r;
  }).catch(function () { return caches.match(e.request, { ignoreSearch: true }); }));
});
