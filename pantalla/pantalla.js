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
    var p = el("section", "lamina portada" + (a.portada.visual ? "" : " sola"));
    var izq = p.appendChild(el("div"));
    izq.appendChild(el("h1", "titulo entra", a.portada.titulo));
    izq.appendChild(el("p", "texto entra d1", a.portada.texto));
    p.appendChild(visual(a.portada.visual));
    lista.push({ nodo: p, ms: tiempo(p, a.portada.seg) });

    a.pasos.forEach(function (s) {
      var n = el("section", "lamina paso" + (s.visual ? "" : " sola")), t = n.appendChild(el("div"));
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

  var instalada = matchMedia("(display-mode: fullscreen), (display-mode: standalone)").matches;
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

  function despierta() { if (navigator.wakeLock) navigator.wakeLock.request("screen").then(function (l) { bloqueo = l; }).catch(function () {}); }
  document.addEventListener("visibilitychange", function () {
    if (!corriendo) return;
    if (document.visibilityState === "visible") { despierta(); reanudar(); actualizar(); } else detener();
  });

  function empezar(completa) {
    if (completa && document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().catch(function () {});
    despierta();
    if (corriendo) return;
    $("inicio").style.display = "none"; corriendo = true;
    // Espera la lista como mucho 4 segundos; sin señal arranca con la guardada.
    Promise.race([traer(), new Promise(function (ok) { setTimeout(ok, 4000); })]).then(function () {
      cargarAviso(0);
      setInterval(reloj, 100);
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
