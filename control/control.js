(function () {
  "use strict";
  // Tablero de la pantalla del auto. Los valores de Supabase son públicos; la seguridad la dan las reglas de la base.
  var db = supabase.createClient("https://bgjwxlfopuaebuqciaes.supabase.co", "sb_publishable_NsEDXG1sWXYl5MmuhM0ZIQ_ySf6loIm");
  var EMAIL = "alejandro.agustin.perez@gmail.com";
  var app = document.getElementById("app");

  var COLORES = [
    ["Violeta", ["#1b1035", "#4b2a8a", "#ffd23f"]], ["Azul y naranja", ["#14243d", "#2a5184", "#ff8a1f"]], ["Fucsia", ["#4a0b33", "#b4235f", "#ffb02e"]],
    ["Negro y amarillo", ["#101216", "#2b2f3a", "#f2b705"]], ["Verde azulado", ["#0c2b2b", "#17504b", "#d9a43b"]], ["Verde", ["#052e22", "#0f7a55", "#ffd23f"]], ["Rojo", ["#3d0c0c", "#a82a2a", "#ffd23f"]]
  ];
  var TINTE = { "En pantalla": "#1d8a4a", "Pausado": "#7a7590", "Programado": "#1769c2", "Vencido": "#b03a2e" };

  // h("div", {class:"x", onclick:f}, hijo, "texto") — el texto siempre entra como texto, nunca como HTML.
  function h(tag, props) {
    var n = document.createElement(tag);
    Object.keys(props || {}).forEach(function (k) {
      if (k.slice(0, 2) === "on") n.addEventListener(k.slice(2), props[k]);
      else if (k === "class" || k === "style") n.setAttribute(k, props[k]);
      else n[k] = props[k];
    });
    [].slice.call(arguments, 2).forEach(function (c) { if (c != null && c !== false) n.append(c); });
    return n;
  }
  function pintar() { app.textContent = ""; app.append.apply(app, [].slice.call(arguments).filter(Boolean)); }
  function boton(texto, accion, clase) { return h("button", { type: "button", class: "btn " + (clase || ""), onclick: accion }, texto); }

  function ingreso() {
    var clave = h("input", { type: "password", autocomplete: "current-password", required: true });
    var error = h("p", { class: "error" });
    pintar(h("form", { class: "panel ingreso", onsubmit: function (e) {
      e.preventDefault(); error.textContent = "";
      db.auth.signInWithPassword({ email: EMAIL, password: clave.value }).then(function (r) { if (r.error) error.textContent = "Contraseña incorrecta."; else lista(); });
    } }, h("h1", {}, "Publicidad del auto"), h("input", { type: "email", autocomplete: "username", value: EMAIL, hidden: true }), h("label", {}, "Contraseña", clave), h("button", { class: "btn principal" }, "Entrar"), error));
  }

  function cambiarClave() {
    var a = h("input", { type: "password", autocomplete: "new-password", minLength: 8, required: true });
    var b = h("input", { type: "password", autocomplete: "new-password", minLength: 8, required: true });
    var aviso = h("p", {});
    pintar(h("form", { class: "panel ingreso", onsubmit: function (e) {
      e.preventDefault();
      if (a.value !== b.value) { aviso.textContent = "Las dos contraseñas no coinciden."; return; }
      db.auth.updateUser({ password: a.value }).then(function (r) { aviso.textContent = r.error ? "No se pudo cambiar: " + r.error.message : "Contraseña cambiada."; });
    } }, h("h2", {}, "Cambiar contraseña"), h("p", { class: "suave" }, "Es la misma cuenta que usás en MiQuipu y Reparaciones: cambia en todos."),
      h("label", {}, "Contraseña nueva", a), h("label", {}, "Repetila", b), h("button", { class: "btn principal" }, "Guardar contraseña"), boton("Volver", lista), aviso));
  }

  function hoy() { return new Date().toLocaleDateString("sv-SE"); }
  function situacion(a) { return !a.activo ? "Pausado" : a.desde && hoy() < a.desde ? "Programado" : a.hasta && hoy() > a.hasta ? "Vencido" : "En pantalla"; }
  function hace(fecha) {
    var m = Math.round((Date.now() - new Date(fecha).getTime()) / 60000);
    if (m < 6) return "ahora";
    if (m < 60) return "hace " + m + " minutos";
    if (m < 2880) return "hace " + Math.round(m / 60) + " horas";
    return "hace " + Math.round(m / 1440) + " días";
  }

  function lista() {
    Promise.all([db.from("rs_pantalla").select("*").order("orden"), db.from("rs_pantalla_estado").select("visto, vueltas").maybeSingle(), db.from("rs_pantalla_mando").select("*").maybeSingle()]).then(function (r) {
      var avisos = r[0].data || [], estado = r[1].data, error = h("p", { class: "error" }, r[0].error ? "No pude cargar: " + r[0].error.message : "");
      var mando = r[2].data || { encendida: true, liberar: false, volumen: 60 };
      function aplicar(q) { q.then(function (x) { if (x.error) error.textContent = x.error.message; else lista(); }); }
      function mover(i, p) {
        var l = avisos.slice(), t = l[i]; l[i] = l[i + p]; l[i + p] = t;
        aplicar(db.from("rs_pantalla").upsert(l.map(function (a, j) { return Object.assign({}, a, { orden: j + 1 }); })));
      }
      pintar(
        h("header", {}, h("div", {}, h("h1", {}, "Publicidad del auto"), h("p", {}, "AP Community Manager")), h("div", { class: "fila" }, boton("Cambiar contraseña", cambiarClave), boton("Salir", function () { db.auth.signOut().then(ingreso); }))),
        h("section", { class: "panel mando " + (mando.encendida ? "on" : "off") },
          h("h2", {}, mando.encendida ? "🟢 Pantalla encendida" : "⚫ Pantalla apagada"),
          boton(mando.encendida ? "Apagar la pantalla" : "Encender la pantalla", function () { aplicar(db.from("rs_pantalla_mando").update({ encendida: !mando.encendida }).eq("id", 1)); }, "grande " + (mando.encendida ? "" : "principal")),
          h("p", { class: "suave" }, "Tarda hasta 30 segundos y el celular del auto necesita internet."),
          h("p", {}, "Música: " + (mando.volumen === 0 ? "apagada" : "volumen " + (mando.volumen <= 40 ? "bajo" : mando.volumen <= 75 ? "medio" : "alto"))),
          h("div", { class: "volumen" }, [["🔇 Sin música", 0], ["Bajo", 35], ["Medio", 60], ["Alto", 90]].map(function (o) {
            return boton(o[0], function () { aplicar(db.from("rs_pantalla_mando").update({ volumen: o[1] }).eq("id", 1)); }, mando.volumen === o[1] ? "principal" : "");
          })),
          boton(mando.liberar ? "Volver a bloquear el celular" : "Desbloquear el celular (para hacerle cambios)", function () {
            if (mando.liberar || confirm("El celular del auto va a quedar desbloqueado y cualquiera lo va a poder usar. ¿Seguir?")) aplicar(db.from("rs_pantalla_mando").update({ liberar: !mando.liberar }).eq("id", 1));
          }),
          mando.liberar ? h("p", { class: "error" }, "El celular del auto está desbloqueado.") : null),
        h("section", { class: "panel" },
          h("p", {}, estado ? "Última conexión de la pantalla: " : "La pantalla todavía no se conectó.", estado ? h("strong", {}, hace(estado.visto)) : null),
          h("p", { class: "suave" }, "Lo que cambies acá la pantalla lo toma sola en un par de minutos, si tiene internet."),
          h("div", { class: "fila" },
            boton("+ Nueva publicidad", function () { editar(nuevo(avisos.reduce(function (m, a) { return Math.max(m, a.orden); }, 0) + 1), true); }, "principal"),
            h("a", { class: "btn", href: "/pantalla/", target: "_blank" }, "Ver cómo se ve"), boton("Actualizar", lista))),
        error,
        h.apply(null, ["div", { class: "grid" }].concat(avisos.map(function (a, i) {
          var s = situacion(a), arriba = boton("↑", function () { mover(i, -1); }), abajo = boton("↓", function () { mover(i, 1); });
          arriba.disabled = !i; abajo.disabled = i === avisos.length - 1; arriba.setAttribute("aria-label", "Mostrar antes"); abajo.setAttribute("aria-label", "Mostrar después");
          return h("article", { class: "card", style: "--estado:" + TINTE[s] }, h("span", { class: "badge" }, s), h("strong", {}, a.datos.marca), h("span", { class: "suave" }, a.datos.portada.titulo),
            h("span", { class: "suave" }, "Vueltas completas: " + ((estado && estado.vueltas && estado.vueltas[a.id]) || 0) + (a.hasta ? " · hasta " + a.hasta.split("-").reverse().join("/") : "")),
            h("div", { class: "fila acciones" },
              boton(a.activo ? "Pausar" : "Activar", function () { aplicar(db.from("rs_pantalla").update({ activo: !a.activo }).eq("id", a.id)); }),
              boton("Editar", function () { editar(JSON.parse(JSON.stringify(a))); }), arriba, abajo,
              boton("Borrar", function () { if (confirm("¿Borrar la publicidad de " + a.datos.marca + "? No se puede deshacer. Si solo querés sacarla un tiempo, usá Pausar.")) aplicar(db.from("rs_pantalla").delete().eq("id", a.id)); })));
        })))
      );
    });
  }

  function nuevo(orden) {
    return { id: "aviso-" + Date.now().toString(36), orden: orden, activo: true, desde: null, hasta: null, datos: { marca: "", tema: COLORES[0][1], url: "", portada: { titulo: "", texto: "" }, pasos: [{ problema: "", solucion: "" }], cierre: { titulo: "", texto: "", leyendaQr: "Escaneá el código", direccion: "" } } };
  }

  // Achica la foto en el celular antes de guardarla, así la pantalla la baja rápido.
  function achicar(archivo) {
    return createImageBitmap(archivo).then(function (img) {
      var k = Math.min(1, 1100 / Math.max(img.width, img.height)), c = document.createElement("canvas");
      c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
      c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
      return c.toDataURL("image/jpeg", 0.72);
    });
  }

  function editar(a, esNuevo) {
    var d = a.datos, error = h("p", { class: "error" });
    function campo(texto, obj, clave, max, obligatorio, area) {
      var n = h(area ? "textarea" : "input", { maxLength: max, required: obligatorio !== false, oninput: function () { obj[clave] = n.value; } });
      if (area) n.rows = 2;
      n.value = obj[clave] || "";
      return h("label", {}, texto, n);
    }
    function fecha(texto, clave) { var n = h("input", { type: "date", value: a[clave] || "", onchange: function () { a[clave] = n.value || null; } }); return h("label", {}, texto, n); }

    var barra = h("div", { class: "colores" });
    function pintarBarra() { barra.style.background = "linear-gradient(90deg," + d.tema.join() + ")"; }
    var color = h.apply(null, ["select", { onchange: function () { d.tema = color.value.split(","); pintarBarra(); } }].concat(COLORES.map(function (c) { return h("option", { value: c[1].join() }, c[0]); })));
    color.value = d.tema.join(); pintarBarra();

    // Foto de fondo de cada lámina. Se fija la que tiene hoy para que no cambie al agregar o quitar problemas.
    var todo = { id: a.id, portada: d.portada, pasos: d.pasos, cierre: d.cierre };
    var actuales = [d.portada].concat(d.pasos, [d.cierre]).map(function (o, i) { return window.fotoDe(todo, i); });
    [d.portada].concat(d.pasos, [d.cierre]).forEach(function (o, i) { o.foto = actuales[i]; });
    function foto(obj) {
      var caja = h("div", { class: "fila fotos" });
      function pintarFoto() {
        caja.textContent = "";
        var f = obj.foto;
        if (f) caja.append(h("img", { src: f.indexOf("data:") === 0 ? f : "/pantalla/" + f, alt: "" }));
        var archivo = h("input", { type: "file", accept: "image/*", onchange: function () {
          if (!archivo.files[0]) return;
          achicar(archivo.files[0]).then(function (u) { obj.foto = u; pintarFoto(); }).catch(function () { error.textContent = "No pude leer esa foto. Probá con otra."; });
        } });
        caja.append(h("label", {}, f ? "Cambiar la foto de fondo" : "Foto de fondo (sin foto: fondo animado)", archivo));
        if (f) caja.append(boton("Sin foto", function () { obj.foto = ""; pintarFoto(); }));
      }
      pintarFoto();
      return caja;
    }

    var pasos = h("section", {});
    function pintarPasos() {
      pasos.textContent = ""; pasos.append(h("h3", {}, "2. Problemas y soluciones"));
      d.pasos.forEach(function (p, i) {
        pasos.append(h("div", { class: "paso" }, campo("Problema " + (i + 1), p, "problema", 120, true, true), campo("Cómo lo soluciona", p, "solucion", 160, true, true), foto(p),
          d.pasos.length > 1 ? h("div", {}, boton("Quitar este problema", function () { d.pasos.splice(i, 1); pintarPasos(); })) : null));
      });
      pasos.append(h("div", {}, boton("+ Otro problema", function () { d.pasos.push({ problema: "", solucion: "", foto: "" }); pintarPasos(); })));
    }
    pintarPasos();

    var esWa = d.url.indexOf("https://wa.me/") === 0;
    var link = { web: esWa ? "" : d.url, numero: esWa ? d.url.slice(14).split("?")[0] : "", mensaje: esWa ? decodeURIComponent(d.url.split("text=")[1] || "") : "" };
    var destino = h("div", { class: "campos" });
    var tipo = h("select", { onchange: function () { pintarDestino(); } }, h("option", { value: "web" }, "Una página web"), h("option", { value: "wa" }, "Un WhatsApp"));
    tipo.value = esWa ? "wa" : "web";
    function pintarDestino() {
      destino.textContent = "";
      if (tipo.value === "web") destino.append(campo("Dirección de la página", link, "web", 300));
      else destino.append(campo("Número de WhatsApp (característica y número, sin 15)", link, "numero", 20), campo("Mensaje que ya aparece escrito (opcional)", link, "mensaje", 160, false));
    }
    pintarDestino();

    var guardar = h("button", { class: "btn principal" }, "Guardar");
    pintar(h("form", { class: "editar", onsubmit: function (e) {
      e.preventDefault(); error.textContent = "";
      var url = link.web.trim();
      if (tipo.value === "wa") {
        var n = link.numero.replace(/\D/g, "").replace(/^0/, "");
        if (n.length === 10) n = "549" + n;
        if (n.length < 11) { error.textContent = "Revisá el número de WhatsApp: característica y número, sin el 15."; return; }
        url = "https://wa.me/" + n + (link.mensaje ? "?text=" + encodeURIComponent(link.mensaje) : "");
      } else if (!/^https?:\/\//.test(url)) url = "https://" + url;
      d.url = url; d.v = Date.now(); guardar.disabled = true; // v: la pantalla baja el aviso de nuevo solo si cambió
      db.from("rs_pantalla").upsert(a).then(function (r) { guardar.disabled = false; if (r.error) error.textContent = r.error.message; else { lista(); scrollTo(0, 0); } });
    } },
      h("section", {}, h("h2", {}, esNuevo ? "Nueva publicidad" : d.marca), h("div", { class: "campos" }, campo("Nombre del negocio", d, "marca", 40), h("label", {}, "Colores", color), fecha("Desde (opcional)", "desde"), fecha("Hasta (opcional)", "hasta")), barra),
      h("section", {}, h("h3", {}, "1. Portada"), campo("Título grande", d.portada, "titulo", 60), campo("Texto de abajo", d.portada, "texto", 140, false, true), foto(d.portada)),
      pasos,
      h("section", {}, h("h3", {}, "3. Cierre con código QR"), h("label", {}, "El QR lleva a", tipo), destino, campo("Título del cierre", d.cierre, "titulo", 40), campo("Texto", d.cierre, "texto", 100, false), campo("Texto debajo del QR", d.cierre, "leyendaQr", 40), campo("Dirección o teléfono que se lee", d.cierre, "direccion", 50, false), foto(d.cierre)),
      error, h("div", { class: "guardar" }, guardar, boton("Volver sin guardar", lista))));
    scrollTo(0, 0);
  }

  db.auth.getSession().then(function (r) { if (r.data.session) lista(); else ingreso(); });
})();
