(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var el = function (tag, clase, texto) { var n = document.createElement(tag); if (clase) n.className = clase; if (texto != null) n.textContent = texto; return n; };

  function vigentes() {
    var d = new Date(), hoy = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
    return window.AVISOS.filter(function (a) { return a.activo !== false && (!a.desde || hoy >= a.desde) && (!a.hasta || hoy <= a.hasta); });
  }

  function visual(v) {
    var caja = el("div", "visual entra d3");
    if (!v) return caja;
    if (v.chips) { var c = caja.appendChild(el("div", "chips")); v.chips.forEach(function (t) { c.appendChild(el("span", "", t)); }); }
    else if (v.lista) { var u = caja.appendChild(el("ul", "lista")); v.lista.forEach(function (t) { u.appendChild(el("li", "", t)); }); }
    else if (v.chat) { var h = caja.appendChild(el("div", "tarjeta chat")); v.chat.forEach(function (m) { h.appendChild(el("div", "globo " + m[0], m[1])); }); }
    else if (v.cuenta) {
      var q = caja.appendChild(el("div", "tarjeta cuenta")); q.appendChild(el("h3", "", v.cuenta.titulo));
      v.cuenta.filas.concat([v.cuenta.total]).forEach(function (f, i) {
        var r = q.appendChild(el("div", i === v.cuenta.filas.length ? "total" : "")); r.appendChild(el("span", "", f[0])); r.appendChild(el("span", "", f[1]));
      });
    }
    else if (v.fotos) { var g = caja.appendChild(el("div", "fotos")); v.fotos.forEach(function (s) { var i = g.appendChild(el("img")); i.src = s; i.alt = ""; }); }
    else if (v.grande) { var b = caja.appendChild(el("div", "grande")); b.appendChild(el("b", "", v.grande)); b.appendChild(el("span", "", v.bajo || "")); }
    return caja;
  }

  // Tiempo para leer: 3,5 s de arranque más 0,4 s por palabra, entre 8 y 18 segundos.
  function tiempo(nodo, fijo) {
    if (fijo) return fijo * 1000;
    var palabras = 0;
    nodo.querySelectorAll("p,.titulo,.globo,.cuenta span,li,.chips span,.grande b,.grande span").forEach(function (n) { palabras += n.textContent.trim().split(/\s+/).length; });
    return Math.min(18, Math.max(8, 3.5 + palabras * 0.4)) * 1000;
  }

  function laminas(a) {
    var lista = [];
    var p = el("section", "lamina portada");
    var izq = p.appendChild(el("div"));
    izq.appendChild(el("h1", "titulo entra", a.portada.titulo));
    izq.appendChild(el("p", "texto entra d1", a.portada.texto));
    p.appendChild(visual(a.portada.visual));
    lista.push({ nodo: p, ms: tiempo(p, a.portada.seg) });

    a.pasos.forEach(function (s) {
      var n = el("section", "lamina paso"), t = n.appendChild(el("div"));
      var pr = t.appendChild(el("div", "problema entra")); pr.appendChild(el("span", "etiqueta", "El problema")); pr.appendChild(el("p", "", s.problema));
      var so = t.appendChild(el("div", "solucion entra d2")); so.appendChild(el("span", "etiqueta", "La solución")); so.appendChild(el("p", "", s.solucion));
      n.appendChild(visual(s.visual));
      lista.push({ nodo: n, ms: tiempo(n, s.seg) });
    });

    var f = el("section", "lamina cierre"), c = f.appendChild(el("div"));
    c.appendChild(el("h2", "titulo entra", a.cierre.titulo));
    c.appendChild(el("p", "texto entra d1", a.cierre.texto));
    c.appendChild(el("div", "direccion entra d1", a.cierre.direccion));
    var w = f.appendChild(el("div", "visual entra d3")), caja = w.appendChild(el("div", "qr"));
    var qr = qrcode(0, "M"); qr.addData(a.url); qr.make();
    caja.innerHTML = qr.createSvgTag({ cellSize: 4, margin: 8, scalable: true });
    caja.appendChild(el("small", "", a.cierre.leyendaQr));
    lista.push({ nodo: f, ms: (a.cierre.seg || 14) * 1000 });
    return lista;
  }

  var avisos = [], iA = 0, actuales = [], iL = 0, inicio = 0, transcurrido = 0, pausado = false, corriendo = false, bloqueo = null;

  function leer() { try { return JSON.parse(localStorage.getItem("pantalla_vueltas") || "{}"); } catch (e) { return {}; } }
  function guardar(o) { try { localStorage.setItem("pantalla_vueltas", JSON.stringify(o)); } catch (e) {} }

  function cargarAviso(i) {
    if (i === 0) avisos = vigentes();
    iA = i % avisos.length;
    var a = avisos[iA];
    var r = document.documentElement.style;
    r.setProperty("--c1", a.tema[0]); r.setProperty("--c2", a.tema[1]); r.setProperty("--a", a.tema[2]);
    $("marca").textContent = a.marca;
    $("escena").textContent = "";
    actuales = laminas(a);
    $("puntos").textContent = "";
    actuales.forEach(function (l) { $("escena").appendChild(l.nodo); $("puntos").appendChild(el("i")); });
    mostrar(0);
  }

  function mostrar(n) {
    actuales.forEach(function (l, k) { l.nodo.classList.toggle("on", k === n); $("puntos").children[k].classList.toggle("on", k === n); });
    iL = n; transcurrido = 0; inicio = Date.now();
  }

  function avanzar() {
    if (iL + 1 < actuales.length) return mostrar(iL + 1);
    var o = leer(), id = avisos[iA].id; o[id] = (o[id] || 0) + 1; guardar(o);
    cargarAviso((iA + 1) % avisos.length);
  }

  function reloj() {
    if (!corriendo || pausado) return;
    var p = (transcurrido + Date.now() - inicio) / actuales[iL].ms;
    $("barra").style.width = Math.min(100, p * 100) + "%";
    if (p >= 1) avanzar();
  }

  function detener() { if (!pausado) { transcurrido += Date.now() - inicio; pausado = true; } }
  function reanudar() { if (pausado) { inicio = Date.now(); pausado = false; } }

  function despierta() { if (navigator.wakeLock) navigator.wakeLock.request("screen").then(function (l) { bloqueo = l; }).catch(function () {}); }
  document.addEventListener("visibilitychange", function () {
    if (!corriendo) return;
    if (document.visibilityState === "visible") { despierta(); if (!$("panel").classList.contains("abierto")) reanudar(); } else detener();
  });

  function empezar(completa) {
    if (completa && document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().catch(function () {});
    despierta();
    if (corriendo) return;
    $("inicio").style.display = "none"; corriendo = true;
    cargarAviso(0);
    setInterval(reloj, 100);
  }
  $("empezar").addEventListener("click", function () { empezar(true); });

  // Panel del chofer: mantener apretado el rincón de abajo a la izquierda.
  var apretado;
  $("rincon").addEventListener("pointerdown", function () { apretado = setTimeout(abrirPanel, 900); });
  ["pointerup", "pointerleave", "pointercancel"].forEach(function (e) { $("rincon").addEventListener(e, function () { clearTimeout(apretado); }); });
  $("rincon").addEventListener("contextmenu", function (e) { e.preventDefault(); });
  function filas() {
    var o = leer(); $("filas").textContent = "";
    window.AVISOS.forEach(function (a) { var r = $("filas").appendChild(el("tr")); r.appendChild(el("td", "", a.marca)); r.appendChild(el("td", "", String(o[a.id] || 0))); });
  }
  function abrirPanel() { detener(); filas(); $("panel").classList.add("abierto"); }
  function cerrarPanel() { $("panel").classList.remove("abierto"); $("pausa").textContent = "Pausar"; reanudar(); }
  $("seguir").addEventListener("click", function () { cerrarPanel(); empezar(true); });
  $("pausa").addEventListener("click", function () { $("panel").classList.remove("abierto"); });
  $("saltar").addEventListener("click", function () { cerrarPanel(); cargarAviso((iA + 1) % avisos.length); });
  $("cero").addEventListener("click", function () { guardar({}); filas(); });

  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("sw.js").then(function () { return navigator.serviceWorker.ready; })
      .then(function () { $("estado").textContent = "Lista para funcionar sin internet."; }).catch(function () {});
    // Cada 6 horas, si hay señal, recarga para tomar avisos nuevos.
    setInterval(function () { if (navigator.onLine) location.reload(); }, 6 * 3600 * 1000);
  }
  // Instalada como app arranca sola.
  if (matchMedia("(display-mode: fullscreen), (display-mode: standalone)").matches) empezar(false);
})();
