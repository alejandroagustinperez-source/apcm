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
  {"id": "gustazo", "marca": "Date un Gustazo", "tema": ["#4a0b33", "#b4235f", "#ffb02e"], "url": "https://www.dateungustazo.com/?utm_source=pantalla", "qrFijo": "Escaneá", "portada": {"titulo": "¿Y los regalos de Navidad?", "texto": "Lo mejor de Mercado Libre, elegido por ocasión.", "visual": {"chips": ["🎄 Árboles y luces", "🎁 Ideas para regalar", "🏷️ Descuentos destacados"]}, "foto": "img/arbol.jpg"}, "pasos": [{"problema": "Buscás horas entre miles de productos.", "solucion": "Más de 500 productos, ordenados en 8 secciones.", "visual": {"grilla": ["Navidad", "Bebés", "Parejas", "Belleza", "Tecnología", "Hogar y cocina", "Mascotas", "Fitness"]}, "foto": "img/hogar.jpg"}, {"problema": "Querés regalar lindo sin gastar de más.", "solucion": "Mirá los descuentos destacados, con el precio de antes y el de ahora.", "visual": {"grande": "% OFF", "bajo": "Descuentos destacados"}, "foto": "img/tecnologia.jpg"}, {"problema": "Te da desconfianza comprar por internet.", "solucion": "Pagás en Mercado Libre, con Compra Protegida y sin costo extra.", "visual": {"lista": ["Compra Protegida", "Cuotas según el producto", "Envíos según el producto", "Sin costo extra para vos"]}, "foto": "img/belleza.jpg"}, {"problema": "No se te ocurre nada para esa persona.", "solucion": "Con «¿Qué le regalo?» te damos 3 ideas, con el motivo de cada una.", "visual": {"chips": ["1. ¿Para quién es?", "2. ¿Cuánto querés gastar?", "3. Elegís entre 3 ideas"]}, "foto": "img/ofertas.jpg"}, {"problema": "No te podés decidir.", "solucion": "Gustazo sorpresa: ponés el presupuesto y la ruleta elige por vos.", "visual": {"grande": "¡Girá!", "bajo": "La ruleta elige tu regalo"}, "foto": "img/ruleta.jpg"}, {"problema": "Querés armar un regalo completo.", "solucion": "Armá tu combo de 2 a 5 productos y mirá cuánto suma.", "visual": {"lista": ["Una taza", "Un peluche", "Una caja", "= El total, a la vista"]}, "foto": "img/parejas.jpg"}, {"problema": "Te regalan cosas que no querías.", "solucion": "Armá tu lista de deseos y mandala por WhatsApp.", "visual": {"chat": [["yo", "Mirá lo que me gustaría 🎁"], ["ellos", "¡Anotado!"]]}, "foto": "img/regalo.jpg"}, {"problema": "En el cumple te regalan dos veces lo mismo.", "solucion": "Lista sin repetidos: tus invitados marcan qué regalan.", "visual": {"chips": ["Cumpleaños", "Baby shower", "Casamiento"]}, "foto": "img/bebes.jpg"}, {"problema": "Se te pasan los cumpleaños.", "solucion": "Cargá la fecha y 7 días antes te mandamos 3 ideas por email.", "visual": {"grande": "7 días", "bajo": "antes del cumple"}, "foto": "img/fitness.jpg"}, {"problema": "No se ponen de acuerdo en quién regala.", "solucion": "Desafío de a dos: piedra, papel o tijera. El que pierde le regala al otro.", "visual": {"grande": "✊ ✋ ✌️", "bajo": "El primero en ganar 3 rondas"}, "foto": "img/mascotas.jpg"}], "cierre": {"titulo": "Date un gustazo", "texto": "Elegís en la tienda y comprás en Mercado Libre.", "leyendaQr": "Escaneá y mirá la tienda", "direccion": "dateungustazo.com", "foto": "img/arbol.jpg"}},
  {"id": "miquipu", "marca": "MiQuipu · Tus cuentas al volante", "tema": ["#101216", "#2b2f3a", "#f2b705"], "url": "https://miquipu.com.ar/?utm_source=pantalla", "qrFijo": "Escaneá", "portada": {"titulo": "Facturar no es ganar", "texto": "Para choferes de Uber, DiDi, Cabify, taxi y remis.", "visual": {"celu": "img/mq-inicio.jpg"}, "foto": ""}, "pasos": [{"problema": "La app te dice cuánto facturaste, no cuánto te queda.", "solucion": "Cerrás el día y ves cuánto te quedó de verdad, con todas las apps y turnos juntos.", "visual": {"celu": "img/mq-resultado.jpg"}, "foto": ""}, {"problema": "No sabés si te conviene salir hoy.", "solucion": "Mirá cuánto vale tu hora, con los datos de tu propio historial.", "visual": {"celu": "img/mq-semana.jpg"}, "foto": ""}, {"problema": "Toca el service o las cubiertas y no hay plata.", "solucion": "MiQuipu te dice cuánto separar para el auto.", "visual": {"celu": "img/mq-metas.jpg"}, "foto": ""}, {"problema": "Sentís que el auto está gastando de más.", "solucion": "Controlá el rendimiento de nafta o GNC en cada carga.", "visual": {"grande": "⛽", "bajo": "Nafta y GNC"}, "foto": ""}, {"problema": "Se vence el seguro o la VTV y te enterás tarde.", "solucion": "Seguro, patente, VTV y licencia en un solo lugar.", "visual": {"celu": "img/mq-auto.jpg"}, "foto": ""}, {"problema": "Alquilás el auto y las cuentas son otras.", "solucion": "También sirve: cargás el alquiler semanal y lo suma a tus gastos.", "visual": {"chips": ["Auto propio", "Auto alquilado"]}, "foto": ""}, {"problema": "Cambiás de celular y perdés todo lo anotado.", "solucion": "Tu historial queda en la nube: entrás desde cualquier celular.", "visual": {"grande": "☁️", "bajo": "Tus días siguen ahí"}, "foto": ""}, {"problema": "No querés otra cuenta con contraseña.", "solucion": "Entrás con un link, sin mails ni contraseñas. Se instala sin ir a la tienda.", "visual": {"celu": "img/mq-preguntas.jpg"}, "foto": ""}, {"problema": "En la calle no siempre hay señal.", "solucion": "Cargás igual: se guarda en el celular y se respalda después.", "visual": {"grande": "📶", "bajo": "Podés cargar sin señal"}, "foto": ""}, {"problema": "Querés ver si te sirve antes de decidir.", "solucion": "En la web hay una calculadora gratis para probar con tus números.", "visual": {"celu": "img/mq-calculadora.jpg"}, "foto": ""}, {"problema": "¿Y cuánto sale?", "solucion": "El primer mes es gratis. Después, $2.500 por semana, o US$1,50 en dólares.", "visual": {"grande": "$2.500", "bajo": "por semana · primer mes gratis"}, "foto": "", "etiqueta": "El precio", "etiqueta2": "Un solo plan"}], "cierre": {"titulo": "¿Manejás o conocés a alguien que maneje?", "texto": "Escaneá y mirá cuánto te queda de verdad.", "leyendaQr": "Escaneá y probalo", "direccion": "miquipu.com.ar", "foto": ""}},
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
