// Foto de fondo por defecto de cada lámina: [portada, problema 1, problema 2, …, cierre].
// Desde /control/ se puede poner otra foto en cualquier lámina ("" = sin foto, fondo animado).
window.FOTOS = {
  reparaciones: ["lavarropas", "canilla", "gas", "humedad", "ventilador", "gotera", "cerradura", "tecnico", "termica", "lavarropas"],
  gustazo: ["arbol", "hogar", "tecnologia", "belleza", "ofertas", "ruleta", "parejas", "regalo", "bebes", "fitness", "mascotas", "arbol"],
  miquipu: ["", "", "", "", "", "", "", "", "", "", "", "", ""],
  selah: ["rafael", "rafael", "sv-rio", "sv-sinai", "cena", "sv-david", "sv-zarza", "sv-marrojo", "cena", "sv-rio", "rafael", "sv-sinai", "sv-marrojo", "rafael"],
  apcm: ["tecnologia", "tecnologia", "belleza", "tecnologia", "hogar", "", "", "tecnologia", "", "hogar", "ap-trabajos", "", "belleza", "", "", ""],
  shammah: ["sh-f1", "sh-f5", "sh-f1", "sh-f3", "sh-f1", "sh-f4", "sh-f3", "sh-f6", "sh-f2", "sh-f5", "sh-f1", "sh-f4", "sh-f2", "sh-f3", "sh-f6", "sh-f2"],
  anunciate: ["", "", "tecnologia", "", ""]
};
window.fotoDe = function (aviso, i) {
  var d = i === 0 ? aviso.portada : i > aviso.pasos.length ? aviso.cierre : aviso.pasos[i - 1];
  if (typeof d.foto === "string") return d.foto;
  if (i === 0 && d.visual && d.visual.fotos && d.visual.fotos[0].indexOf("data:") === 0) return d.visual.fotos[0];
  var base = (window.FOTOS[aviso.id] || [])[i];
  return base ? "img/" + base + ".jpg" : "";
};
