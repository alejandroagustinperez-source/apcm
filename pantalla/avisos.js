/* =============================================================
   COPIA DE RESPALDO. Los avisos se manejan desde /control/.
   -------------------------------------------------------------
   id      nombre interno (se usa en el contador)
   marca   nombre que se ve arriba
   tema    [color oscuro, color medio, color de acento]
   url     a dónde lleva el código QR del final
   desde / hasta  opcional, "AAAA-MM-DD": fuera de esas fechas no se muestra
   activo  false para sacarlo sin borrarlo
   portada {titulo, texto, visual}
   pasos   [{problema, solucion, visual}]
   cierre  {titulo, texto, leyendaQr, direccion}
   visual  (opcional) {chips:[…]} · {chat:[["yo"|"ellos", texto]]} ·
           {cuenta:{titulo, filas:[[concepto, monto]], total:[concepto, monto]}} ·
           {fotos:["img/a.jpg", …]} · {lista:[…]} · {grande:"texto", bajo:"texto"}
   El tiempo en pantalla se calcula solo según cuánto hay para leer (o poné seg: 12).
   ============================================================= */
window.AVISOS = [
  {
    id: "reparaciones", marca: "Reparaciones Simples del Hogar", tema: ["#14243d", "#2a5184", "#ff8a1f"],
    url: "https://www.reparacionessimplesdelhogar.com.ar/?utm_source=pantalla",
    qrFijo: "Escaneá",
    portada: { titulo: "¿Se rompió algo en tu casa?", texto: "Te ayudamos a entenderlo y a resolverlo.", visual: { chips: ["El lavarropas no desagota", "Gotea la canilla", "Saltó la térmica", "Humedad en la pared"] } },
    pasos: [
      {"problema": "No sabés qué le pasa ni por dónde empezar.", "solucion": "Preguntale a Remi, el asistente con inteligencia artificial. Es gratis y te explica paso a paso.", "visual": {"chat": [["yo", "El lavarropas no desagota"], ["ellos", "Primero desenchufalo. Después revisemos el filtro de abajo, paso a paso."]]}, "foto": "img/canilla.jpg"},
      {"problema": "No sabés si es peligroso meter mano.", "solucion": "Remi te avisa el riesgo y te dice qué puede estar pasando.", "visual": {"lista": ["Aviso de peligro", "Nivel de dificultad", "Causas probables y cómo comprobarlas", "Solución paso a paso", "Manual oficial, cuando lo hay"]}, "foto": "img/gas.jpg"},
      {"problema": "Querés ir directo a lo que te está pasando.", "solucion": "Tenés a un toque los problemas más consultados.", "visual": {"grilla": ["Lavarropas no desagota", "Gotea la canilla", "Saltó la térmica", "Inodoro tapado", "Humedad en la pared", "La puerta no cierra"]}, "foto": "img/humedad.jpg"},
      {"problema": "Querés arreglarlo vos y gastar menos.", "solucion": "En el blog tenés unas 90 guías gratis, con buscador.", "visual": {"grande": "90", "bajo": "guías gratis"}, "foto": "img/ventilador.jpg"},
      {"problema": "No sabés dónde buscar lo que necesitás.", "solucion": "Está todo ordenado en 10 categorías.", "visual": {"grilla": ["Electricidad", "Plomería", "Gas", "Humedad", "Pintura", "Carpintería", "Electrodomésticos", "Seguridad", "Limpieza", "Mantenimiento"]}, "foto": "img/gotera.jpg"},
      {"problema": "No sabés a quién llamar para arreglarlo.", "solucion": "Pedís un turno. Pedís presupuesto y, si llegan a un acuerdo, le das el trabajo.", "visual": {"chips": ["1. Pedís el turno", "2. Te pasan el presupuesto", "3. Si te sirve, hace el trabajo"]}, "foto": "img/cerradura.jpg"},
      {"problema": "No sabés si el que viene a tu casa es de confianza.", "solucion": "Vas a poder ver su ficha. En San Luis, La Punta, Juana Koslay y Potrero de los Funes.", "visual": {"lista": ["Rubro y zona", "Matrícula verificada", "Puntaje en Google", "Puntaje de otros clientes"]}, "foto": "img/tecnico.jpg"},
      {"etiqueta": "¿Sos profesional?", "etiqueta2": "Sumate", "problema": "¿Sos plomero, gasista, electricista o tenés otro oficio?", "solucion": "Sumate sin cuota mensual. Solo si hacés el trabajo, 10% de la mano de obra.", "qr": {"url": "https://wa.me/5492665066606?text=Hola%20Alejandro%2C%20soy%20profesional%20y%20quiero%20sumarme%20a%20Reparaciones%20Simples", "leyenda": "Escaneá y escribinos"}, "foto": "img/termica.jpg"}
    ],
    cierre: { titulo: "Tu casa, sin vueltas", texto: "Escaneá y contanos qué se rompió.", leyendaQr: "Abrí la cámara y apuntá", direccion: "reparacionessimplesdelhogar.com.ar" }
  },
  {
    id: "gustazo", marca: "Date un Gustazo", tema: ["#4a0b33", "#b4235f", "#ffb02e"],
    url: "https://www.dateungustazo.com/?utm_source=pantalla",
    portada: { titulo: "¿No sabés qué regalar?", texto: "Lo mejor de Mercado Libre, elegido por ocasión.", visual: { fotos: ["img/arbol.jpg", "img/parejas.jpg", "img/hogar.jpg", "img/tecnologia.jpg"] } },
    pasos: [
      { problema: "Buscás horas entre miles de productos.", solucion: "Ya están ordenados: Navidad, Bebés, Parejas, Belleza, Tecnología, Hogar, Mascotas y Fitness.", visual: { fotos: ["img/bebes.jpg", "img/mascotas.jpg", "img/hogar.jpg", "img/arbol.jpg"] } },
      { problema: "No se te ocurre nada para esa persona.", solucion: "Con «¿Qué le regalo?» elegís para quién es y cuánto querés gastar, y te damos 3 opciones.", visual: { chips: ["¿Para quién es?", "¿Cuánto querés gastar?", "3 ideas con el motivo"] } },
      { problema: "Querés sorprender y no decidirte vos.", solucion: "Gustazo Sorpresa: ponés el presupuesto y la ruleta elige el regalo.", visual: { grande: "🎡", bajo: "La ruleta elige por vos" } },
      { problema: "Se te pasan los cumpleaños.", solucion: "Cargá la fecha y te avisamos por email 7 días antes.", visual: { grande: "7 días antes", bajo: "Recordatorio de cumpleaños" } }
    ],
    cierre: { titulo: "Date un gustazo", texto: "Elegís en la tienda y comprás en Mercado Libre.", leyendaQr: "Escaneá y mirá la tienda", direccion: "dateungustazo.com" }
  },
  {
    id: "miquipu", marca: "MiQuipu · Tus cuentas al volante", tema: ["#101216", "#2b2f3a", "#f2b705"],
    url: "https://miquipu.com.ar/?utm_source=pantalla",
    portada: { titulo: "Facturar no es ganar", texto: "Para choferes de Uber, DiDi, Cabify, taxi y remis.", visual: { grande: "$148.500", bajo: "Facturaste hoy. ¿Cuánto es tuyo? (ejemplo)" } },
    pasos: [
      { problema: "La app te dice cuánto facturaste, no cuánto te queda.", solucion: "MiQuipu descuenta comisiones, combustible y la reserva para el auto.", visual: { cuenta: { titulo: "Un día de ejemplo", filas: [["Facturaste", "$148.500"], ["Comisión de las apps", "-$37.100"], ["Combustible", "-$31.800"], ["Reserva para el auto", "-$18.400"]], total: ["Te quedó de verdad", "$61.200"] } } },
      { problema: "No sabés si te conviene salir hoy.", solucion: "Te muestra cuánto vale tu hora, con los datos de tu propio historial.", visual: { grande: "$6.800", bajo: "por hora (ejemplo)" } },
      { problema: "Se vence el seguro o la VTV y te agarra sin plata.", solucion: "Te avisa los vencimientos y cuánto ir separando.", visual: { lista: ["Seguro", "Patente", "VTV", "Licencia"] } },
      { problema: "Anotar todo en una libreta cansa.", solucion: "Cerrás el día en un minuto desde el celular. Varias apps y varios turnos juntos.", visual: { grande: "1 minuto", bajo: "por cierre de día" } },
      { problema: "Manejar todos los días también puede tener premio.", solucion: "Desafío MiQuipu: sumá puntos y competí por 45 litros de nafta. Condiciones en la web.", visual: { grande: "⛽ 45 L", bajo: "Premio mensual por provincia" } }
    ],
    cierre: { titulo: "Tu primer mes es gratis", texto: "Después, $2.500 por semana.", leyendaQr: "Escaneá y probalo", direccion: "miquipu.com.ar" }
  },
  {
    id: "selah", marca: "Selah Vida", tema: ["#0c2b2b", "#17504b", "#d9a43b"],
    url: "https://www.selah-vida.com.ar/?utm_source=pantalla",
    portada: { titulo: "Cuando no sabes con quién hablar", texto: "Rafael te escucha: un acompañante espiritual cristiano con inteligencia artificial.", visual: { grande: "24 h", bajo: "A cualquier hora" } },
    pasos: [
      { problema: "La preocupación no te deja descansar.", solucion: "Cuéntale lo que te pasa y te responde con calma y con la Palabra.", visual: { chat: [["yo", "Hace semanas que duermo mal. Me preocupa todo."], ["ellos", "Gracias por contármelo. «Por nada estéis afanosos…» (Filipenses 4:6)"]] } },
      { problema: "Quieres orar y no encuentras las palabras.", solucion: "Oración guiada: siete caminos para acompañarte paso a paso.", visual: { grande: "7", bajo: "caminos de oración guiada" } },
      { problema: "Tu vida espiritual se siente fría.", solucion: "Un versículo cada día, música de alabanza y juegos bíblicos.", visual: { lista: ["Versículo del día", "Música de alabanza", "Juegos bíblicos", "El Lienzo Sagrado"] } }
    ],
    cierre: { titulo: "No estás solo", texto: "Empiezas gratis, sin tarjeta.", leyendaQr: "Escanea y habla con Rafael", direccion: "selah-vida.com.ar" }
  },
  {
    id: "apcm", marca: "AP Community Manager", tema: ["#1b1035", "#4b2a8a", "#ffd23f"],
    url: "https://ap-cm.vercel.app/?utm_source=pantalla",
    portada: { titulo: "¿Tus clientes no te encuentran?", texto: "Páginas web, reels y campañas de Meta Ads para negocios de San Luis y todo el país.", visual: { chips: ["Páginas web", "Reels y flyers", "Meta Ads"] } },
    pasos: [
      { problema: "Buscan lo que vendés y aparece tu competencia.", solucion: "Te hacemos tu página web desde $150.000, pago único. La demo es gratis.", visual: { grande: "$150.000", bajo: "Página web desde · pago único" } },
      { problema: "Tenés seguidores, pero no compran.", solucion: "Campañas de Meta Ads para llegar a quienes pueden ser tus clientes.", visual: { lista: ["Tráfico calificado", "Consultas", "Campañas de venta"] } },
      { problema: "No te queda tiempo para crear contenido.", solucion: "Diseñamos tus reels y flyers con una identidad que se reconoce.", visual: { lista: ["Flyers", "Reels", "Identidad visual"] } }
    ],
    cierre: { titulo: "Hacemos crecer tu marca", texto: "Pedí tu demo gratis, sin compromiso.", leyendaQr: "Escaneá y conocenos", direccion: "ap-cm.vercel.app" }
  },
  {
    id: "anunciate", marca: "Espacio publicitario", tema: ["#052e22", "#0f7a55", "#ffd23f"],
    url: "https://wa.me/5492665066606?text=" + encodeURIComponent("Hola Alejandro, quiero anunciar en la pantalla del auto"),
    portada: { titulo: "¿Querés que tu negocio se vea acá?", texto: "Esta pantalla viaja con los pasajeros.", visual: { grande: "📣", bajo: "Tu aviso puede estar en este lugar" } },
    pasos: [
      { problema: "Publicás y tu aviso se pierde entre miles.", solucion: "Acá se muestra solo, sin sonido, frente a quien va viajando.", visual: { lista: ["Pantalla completa", "Sin sonido", "Con tiempo para leer"] } },
      { problema: "No tenés el diseño armado.", solucion: "Lo armamos como una presentación: el problema que resolvés, cómo lo hacés y tu código QR.", visual: { chips: ["Tu problema a resolver", "Tu solución", "Tu QR"] } }
    ],
    cierre: { titulo: "Anunciá en esta pantalla", texto: "Escribinos y armamos tu aviso.", leyendaQr: "Escaneá y abrís WhatsApp", direccion: "WhatsApp 2665 066606" }
  }
];
