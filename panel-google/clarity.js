// Interpreta el texto del panel de Clarity (get_page_text de cada proyecto, "Últimos 30 días").
const PROYECTOS = {
  zsvtgtv7io: "AP Community Manager", zsvtvvc2jf: "Reparaciones Simples", zsvu1ixmrf: "Blog",
  zsvu71bpmo: "MiQuipu", zsvucbac9z: "Shammah Bebé", zsvuhtr388: "Date un Gustazo",
  zsvun7po3v: "Selah Vida", zjmk4352o1: "Nuestro detalle",
};
const num = (t) => Number(String(t || "0").replace(/\./g, "").replace(",", ".").replace(/[^0-9.]/g, "")) || 0;

function leer(texto) {
  const m = texto.match(/URL: https:\/\/clarity\.microsoft\.com\/projects\/view\/([a-z0-9]+)\/(dashboard\?date=Last\+30\+days|gettingstarted)/);
  if (!m || !PROYECTOS[m[1]]) return null;
  if (m[2] === "gettingstarted") return { id: m[1], sinDatos: true };
  const L = texto.split("\n").map((x) => x.trim()).filter(Boolean);
  const tras = (t) => { const i = L.indexOf(t); return i < 0 ? null : L[i + 1]; };
  if (tras("Sesiones") === null || !/^\d/.test(tras("Sesiones"))) return null; // todavía cargando
  const i = L.indexOf("Usuarios únicos");
  const pares = (desde, hasta) => {
    const r = [];
    for (let k = desde; k >= 0 && k + 1 < L.length && !hasta(L[k]) && /^[\d.]+$/.test(L[k + 1]); k += 2) r.push([L[k], num(L[k + 1])]);
    return r;
  };
  let o = L.indexOf("Origen de referencia");
  if (o >= 0) { o++; while (["Canal", "Campaña", "Origen"].includes(L[o])) o++; }
  const nav = [];
  for (let k = L.indexOf("Sistemas operativos") + 1; k > 0 && /%$/.test(L[k + 1] || ""); k += 3) nav.push([L[k], num(L[k + 2])]);
  const p = L.indexOf("Ordenar por: Más populares");
  return {
    id: m[1], sinDatos: num(tras("Sesiones")) === 0,
    sesiones: num(tras("Sesiones")), usuarios: i > 0 ? num(L[i - 1]) : 0,
    paginas: num(tras("Páginas por sesión")), scroll: num(tras("Profundidad de desplazamiento")),
    tiempo: tras("Tiempo activo empleado") || "",
    fallidos: num(tras("Clics fallidos")), rapidos: num(tras("Retrocesos rápidos")), continuos: num(tras("Clics continuos")),
    origenes: o >= 0 ? pares(o, (x) => x === "Exploradores").slice(0, 8) : [],
    navegadores: nav.slice(0, 6),
    top: p >= 0 ? pares(p + 1, (x) => !x.startsWith("http")).slice(0, 8) : [],
  };
}
module.exports = { PROYECTOS, leer };
