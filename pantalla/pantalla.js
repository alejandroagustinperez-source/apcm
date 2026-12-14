(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var el = function (tag, clase, texto) { var n = document.createElement(tag); if (clase) n.className = clase; if (texto != null) n.textContent = texto; return n; };

  // Los avisos se manejan desde /control/. Orden de preferencia:
  // lo último bajado de internet, la copia guardada en el celular y, la primera vez sin señal, avisos.js.
  var API = "https://bgjwxlfopuaebuqciaes.supabase.co/rest/v1/", CLAVE = "sb_publishable_NsEDXG1sWXYl5MmuhM0ZIQ_ySf6loIm";
  var lista = null;
  try { lista = JSON.parse(localStorage.getItem("pantalla_avisos")); } catch (e) {}

  function vigentes() {
    var d = new Date(), hoy = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
    var todos = lista || window.AVISOS;
    var v = todos.filter(function (a) { return a.activo !== false && (!a.desde || hoy >= a.desde) && (!a.hasta || hoy <= a.hasta); });
    // Si no queda ninguno activo, se ofrece el espacio.
    return v.length ? v : window.AVISOS.filter(function (a) { return a.id === "anunciate"; });
  }

  // Para gastar pocos datos: primero pregunta solo si algo cambió (menos de 1 KB)
  // y baja los avisos completos, con sus fotos, únicamente cuando hay cambios.
  var firma = "";
  try { firma = localStorage.getItem("pantalla_firma") || ""; } catch (e) {}
  function pedir(consulta) {
    return fetch(API + "rs_pantalla?order=orden&select=" + consulta, { headers: { apikey: CLAVE }, cache: "no-store" })
      .then(function (r) { if (!r.ok) throw r.status; return r.json(); });
  }
  function traer() {
    return pedir("id,orden,activo,desde,hasta,v:datos->>v").then(function (marcas) {
      var nueva = JSON.stringify(marcas);
      if (lista && nueva === firma) return;
      return pedir("*").then(function (filas) {
        lista = filas.map(function (f) { return Object.assign({}, f.datos, { id: f.id, activo: f.activo, desde: f.desde, hasta: f.hasta }); });
        firma = nueva;
        try { localStorage.setItem("pantalla_avisos", JSON.stringify(lista)); localStorage.setItem("pantalla_firma", firma); } catch (e) {}
      });
    }).catch(function () {});
  }

  function visual(v) {
    if (!v || v.fotos) return null;
    var caja = el("div", "visual"), n = 0;
    function sumar(padre, nodo) { nodo.style.setProperty("--i", n++); padre.appendChild(nodo); return nodo; }
    if (v.celu) { var tel = caja.appendChild(el("img", "celu uno")); tel.src = v.celu; tel.alt = ""; }
    else if (v.grilla) { var gr = caja.appendChild(el("ul", "lista grilla")); v.grilla.forEach(function (t) { sumar(gr, el("li", "uno", t)); }); }
    else if (v.chips) { var c = caja.appendChild(el("div", "chips")); v.chips.forEach(function (t) { sumar(c, el("span", "uno", t)); }); }
    else if (v.lista) { var u = caja.appendChild(el("ul", "lista")); v.lista.forEach(function (t) { sumar(u, el("li", "uno", t)); }); }
    else if (v.chat) { var h = caja.appendChild(el("div", "chat")); v.chat.forEach(function (m) { sumar(h, el("div", "uno globo " + m[0], m[1])); }); }
    else if (v.cuenta) {
      var q = caja.appendChild(el("div", "tarjeta cuenta")); q.appendChild(el("h3", "", v.cuenta.titulo));
      v.cuenta.filas.concat([v.cuenta.total]).forEach(function (f, i) {
        var r = sumar(q, el("div", "uno" + (i === v.cuenta.filas.length ? " total" : ""))); r.appendChild(el("span", "", f[0])); r.appendChild(el("span", "", f[1]));
      });
    }
    else if (v.grande) { var b = caja.appendChild(el("div", "grande uno")); b.appendChild(el("b", "", v.grande)); b.appendChild(el("span", "", v.bajo || "")); }
    return caja;
  }

  // Texto grande que entra palabra por palabra.
  function palabras(etiqueta, clase, texto, desde) {
    var n = el(etiqueta, clase + " palabras");
    String(texto || "").split(/\s+/).forEach(function (w, i) { var s = el("span", "", w); s.style.animationDelay = ((desde || 0) + i * 0.09) + "s"; n.appendChild(s); n.appendChild(document.createTextNode(" ")); });
    return n;
  }

  // Tiempo para leer: 3 s de arranque más 0,35 s por palabra, entre 7 y 15 segundos.
  function tiempo(nodo, fijo) {
    if (fijo) return fijo * 1000;
    var cuantas = 0;
    nodo.querySelectorAll(".contenido p,.titulo,.globo,.cuenta span,li,.chips span,.grande b,.grande span").forEach(function (n) { cuantas += n.textContent.trim().split(/\s+/).length; });
    return Math.min(15, Math.max(7, 3 + cuantas * 0.35)) * 1000;
  }

  // Cada lámina: foto a pantalla completa en movimiento (o fondo animado) y el texto encima.
  function lamina(a, i, clase) {
    var n = el("section", "lamina " + clase), f = window.fotoDe(a, i);
    var fondo = n.appendChild(el("div", "fondo" + (f ? "" : " sinfoto") + " m" + (i % 4)));
    if (f) { var img = fondo.appendChild(el("img")); img.alt = ""; img.src = f; }
    else { fondo.appendChild(el("div", "ruta")); for (var k = 0; k < 6; k++) fondo.appendChild(el("i", "luz l" + k)); }
    n.appendChild(el("div", "velo"));
    return n;
  }

  function dibujarQr(url, leyenda) {
    var caja = el("div", "qr"), qr = qrcode(0, "M"); qr.addData(url); qr.make();
    caja.innerHTML = qr.createSvgTag({ cellSize: 4, margin: 8, scalable: true });
    caja.appendChild(el("small", "", leyenda));
    return caja;
  }
  function codigo(url, leyenda, llamado) {
    var w = el("div", "visual"); w.appendChild(el("div", "apunta", llamado)); w.appendChild(dibujarQr(url, leyenda));
    return w;
  }
  // QR chico en una esquina, para que se pueda escanear sin esperar al final del aviso.
  function fijo(a, n) {
    if (!a.qrFijo) return;
    n.classList.add("conqr");
    var q = dibujarQr(a.url, a.qrFijo); q.classList.add("chico"); n.appendChild(q);
  }

  function laminas(a) {
    var lista = [];
    var p = lamina(a, 0, "portada"), c0 = p.appendChild(el("div", "contenido"));
    c0.appendChild(palabras("h1", "titulo", a.portada.titulo, 0.5));
    c0.appendChild(el("p", "texto sube", a.portada.texto));
    var v0 = visual(a.portada.visual); if (v0) p.appendChild(v0); else p.classList.add("sola");
    fijo(a, p);
    lista.push({ nodo: p, ms: tiempo(p, a.portada.seg) });

    a.pasos.forEach(function (s, i) {
      var n = lamina(a, i + 1, "paso");
      // Primero el problema solo, bien grande; a los 2,8 segundos aparece la solución.
      var g = n.appendChild(el("div", "gancho"));
      g.appendChild(el("span", "etiqueta", s.etiqueta || "¿Te pasó?"));
      g.appendChild(palabras("div", "titulo", s.problema, 0.3));
      var c = n.appendChild(el("div", "contenido despues"));
      c.appendChild(el("p", "antes", s.problema));
      c.appendChild(el("span", "etiqueta acento", s.etiqueta2 || "La solución"));
      c.appendChild(el("p", "solucion", s.solucion));
      var v = s.qr ? codigo(s.qr.url, s.qr.leyenda, "📱 ¡Escaneá ahora!") : visual(s.visual);
      if (v) { v.classList.add("despues"); n.appendChild(v); } else n.classList.add("sola");
      if (!s.qr) fijo(a, n);
      lista.push({ nodo: n, ms: tiempo(n, s.seg) + 2800 });
    });

    var f = lamina(a, a.pasos.length + 1, "cierre"), c1 = f.appendChild(el("div", "contenido"));
    c1.appendChild(palabras("h2", "titulo", a.cierre.titulo, 0.4));
    c1.appendChild(el("p", "texto sube", a.cierre.texto));
    c1.appendChild(el("div", "direccion sube", a.cierre.direccion));
    f.appendChild(codigo(a.url, a.cierre.leyendaQr, a.cierre.encabezado || "📱 ¡Escaneá ahora!"));
    lista.push({ nodo: f, ms: (a.cierre.seg || 13) * 1000 });
    return lista;
  }

  // Cortina de color con el nombre del negocio entre un aviso y el siguiente.
  function cortina(nombre) {
    var c = $("cortina"); c.textContent = ""; c.appendChild(el("b", "", nombre));
    c.classList.remove("pasa"); void c.offsetWidth; c.classList.add("pasa");
  }

  var app = window.AndroidQuiosco || null; // puente con la app de Android
  var instalada = !!app || matchMedia("(display-mode: fullscreen), (display-mode: standalone)").matches;
  var avisos = [], iA = 0, actual = "", actuales = [], iL = 0, inicio = 0, transcurrido = 0, pausado = false, corriendo = false, bloqueo = null;

  function leer() { try { return JSON.parse(localStorage.getItem("pantalla_vueltas") || "{}"); } catch (e) { return {}; } }
  function guardar(o) { try { localStorage.setItem("pantalla_vueltas", JSON.stringify(o)); } catch (e) {} }

  // Se vuelve a armar la lista en cada cambio de aviso: lo que cambies en el tablero entra solo.
  function siguiente() {
    var v = vigentes(), i = v.map(function (a) { return a.id; }).indexOf(actual);
    // Si el que se estaba mostrando ya no está, sigue por la misma posición.
    cargarAviso(i < 0 ? iA : i + 1);
  }

  function cargarAviso(i) {
    avisos = vigentes();
    iA = i % avisos.length;
    var a = avisos[iA];
    actual = a.id;
    cortina(a.marca);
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
    var o = leer(); o[actual] = (o[actual] || 0) + 1; guardar(o);
    siguiente();
  }

  function reloj() {
    if (!corriendo || pausado) return;
    var p = (transcurrido + Date.now() - inicio) / actuales[iL].ms;
    $("barra").style.width = Math.min(100, p * 100) + "%";
    if (p >= 1) avanzar();
  }

  function detener() { if (!pausado) { transcurrido += Date.now() - inicio; pausado = true; } }
  function reanudar() { if (pausado) { inicio = Date.now(); pausado = false; } }

  // Música de fondo (compuesta para la pantalla, ver componer-musica.py): suena en continuo
  // con todos los avisos. El volumen se maneja desde el tablero; 0 es sin música.
  var musica = new Audio(), volumen = 60, pidiendo = false;
  musica.loop = true;
  try { var guardado = parseInt(localStorage.getItem("pantalla_volumen"), 10); if (guardado >= 0 && guardado <= 100) volumen = guardado; } catch (e) {}
  function cargarMusica() {
    if (musica.src || pidiendo) return;
    pidiendo = true;
    fetch("musica.ogg").then(function (r) { if (!r.ok) throw r.status; return r.blob(); })
      .then(function (b) { musica.src = URL.createObjectURL(b); sonar(); })
      .catch(function () {}).then(function () { pidiendo = false; });
  }
  function sonar() {
    if (app && app.volumen) { app.volumen(volumen); musica.volume = 1; } else musica.volume = volumen / 100;
    var callar = !corriendo || apagada || volumen === 0 || document.visibilityState !== "visible";
    if (callar) return musica.pause();
    if (!musica.src) return cargarMusica();
    if (musica.paused) { var p = musica.play(); if (p) p.catch(function () {}); }
  }

  function despierta() { if (navigator.wakeLock) navigator.wakeLock.request("screen").then(function (l) { bloqueo = l; }).catch(function () {}); }
  document.addEventListener("visibilitychange", function () {
    if (!corriendo) return;
    if (document.visibilityState === "visible") { despierta(); reanudar(); actualizar(); } else detener();
    sonar();
  });

  function empezar(completa) {
    if (completa && document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().catch(function () {});
    despierta();
    if (corriendo) return;
    $("inicio").style.display = "none"; corriendo = true;
    sonar();
    // Espera la lista como mucho 4 segundos; sin señal arranca con la guardada.
    Promise.race([traer(), new Promise(function (ok) { setTimeout(ok, 4000); })]).then(function () {
      cargarAviso(0);
      setInterval(reloj, 100);
      if (apagada && instalada) poner(true);
      mando();
      setInterval(mando, 30 * 1000);
      latido();
      setInterval(actualizar, 2 * 60 * 1000);
    });
  }

  // Le avisa al tablero que la pantalla está encendida (solo la app instalada, no las vistas previas).
  function latido() {
    if (!instalada || !navigator.onLine) return;
    fetch(API + "rpc/rs_pantalla_latido", { method: "POST", headers: { apikey: CLAVE, "Content-Type": "application/json" }, body: JSON.stringify({ p_vueltas: leer() }) }).catch(function () {});
  }
  function actualizar() { traer(); latido(); }

  // Encendido y apagado desde /control/. "Apagada" es pantalla negra, sin brillo.
  var apagada = false;
  try { apagada = localStorage.getItem("pantalla_apagada") === "1"; } catch (e) {}
  function poner(si) {
    apagada = si;
    try { localStorage.setItem("pantalla_apagada", si ? "1" : "0"); } catch (e) {}
    $("negro").classList.toggle("on", si);
    document.body.classList.toggle("apagada", si);
    if (app && app.brillo) app.brillo(!si);
    if (si) detener(); else reanudar();
    sonar();
  }
  function mando() {
    if (!instalada) return;
    fetch(API + "rs_pantalla_mando?select=*&id=eq.1", { headers: { apikey: CLAVE }, cache: "no-store" })
      .then(function (r) { return r.ok ? r.json() : []; })
      .then(function (f) {
        if (!f[0]) return;
        if (app && app.quiosco) app.quiosco(!f[0].liberar);
        if (apagada === f[0].encendida) poner(!f[0].encendida);
        if (typeof f[0].volumen === "number" && f[0].volumen !== volumen) {
          volumen = f[0].volumen;
          try { localStorage.setItem("pantalla_volumen", String(volumen)); } catch (e) {}
        }
        sonar(); // si algo la frenó, vuelve a sonar sola
      }).catch(function () {});
  }
  $("empezar").addEventListener("click", function () { trabar(); empezar(true); });

  // El pasajero no puede hacer nada: todo se maneja desde el tablero.
  // Sin menú al mantener apretado, sin arrastrar, sin zoom y sin teclas.
  ["contextmenu", "dragstart", "gesturestart", "dblclick", "selectstart", "wheel", "keydown"].forEach(function (n) { document.addEventListener(n, function (e) { if (corriendo) e.preventDefault(); }, { passive: false }); });
  // El botón "atrás" no saca de la publicidad.
  function trabar() { history.pushState({ pantalla: true }, ""); }
  addEventListener("popstate", function () { if (corriendo) trabar(); });
  document.addEventListener("pointerdown", function () { if (corriendo && (!history.state || !history.state.pantalla)) trabar(); });

  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("sw.js").then(function () { return navigator.serviceWorker.ready; })
      .then(function () { $("estado").textContent = "Lista para funcionar sin internet."; }).catch(function () {});
    // Cada 6 horas, si hay señal, recarga para tomar avisos nuevos.
    setInterval(function () { if (navigator.onLine) location.reload(); }, 6 * 3600 * 1000);
  }
  // Instalada como app arranca sola.
  if (instalada) { trabar(); empezar(false); }
})();
