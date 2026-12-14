// Arma datos.json (cifrado) con las tablas leídas de Search Console con extraer.js.
// Toma las líneas GSCDATA| del registro de la sesión:  node actualizar.js [registro.jsonl]
const fs = require("fs"), path = require("path"), crypto = require("crypto"), os = require("os");
const clarity = require("./clarity.js");

const SITIOS = [
  ["AP Community Manager", "https://ap-cm.vercel.app/"],
  ["Blog Reparaciones Simples", "https://blog.reparacionessimplesdelhogar.com.ar/"],
  ["MiQuipu", "https://miquipu.com.ar/"],
  ["Shammah Bebé", "https://shammah-bebe.vercel.app/"],
  ["Date un Gustazo", "https://www.dateungustazo.com/"],
  ["Selah Vida", "https://www.selah-vida.com.ar/"],
];
const TABLAS = { date: "dias", query: "consultas", page: "paginas", country: "paises", device: "dispositivos" };

function registro() {
  if (process.argv[2]) return process.argv[2];
  const base = path.join(os.homedir(), ".claude", "projects");
  const todos = fs.readdirSync(base).flatMap((d) => {
    const p = path.join(base, d);
    return fs.statSync(p).isDirectory() ? fs.readdirSync(p).filter((f) => f.endsWith(".jsonl")).map((f) => path.join(p, f)) : [];
  });
  return todos.sort((a, b) => fs.statSync(b).mtimeMs - fs.statSync(a).mtimeMs)[0];
}

const leidas = {}, vistas = {};
function revisar(v, hora) {
  if (typeof v === "string") {
    if (v.includes("clarity.microsoft.com/projects/view/")) {
      const c = clarity.leer(v);
      if (c && Date.now() - hora < 6 * 3600e3) vistas[c.id] = c;
    }
    for (const m of v.matchAll(/GSCDATA\|([a-z0-9.-]+)\|(date|query|page|country|device)\|(\d+)§([\s\S]*?)§FIN/g))
      leidas[m[1] + "|" + m[2]] = { total: Number(m[3]), filas: m[4], hora };
  } else if (v && typeof v === "object") Object.values(v).forEach((x) => revisar(x, hora));
}
for (const linea of fs.readFileSync(registro(), "utf8").split("\n")) {
  if (!linea.includes("GSCDATA|") && !linea.includes("clarity.microsoft.com/projects/view/")) continue;
  const j = JSON.parse(linea);
  revisar(j, Date.parse(j.timestamp));
}

const MESES = { ene: 1, feb: 2, mar: 3, abr: 4, may: 5, jun: 6, jul: 7, ago: 8, sep: 9, oct: 10, nov: 11, dic: 12 };
function fecha(t) {
  const [d, m, a] = t.split(" ");
  const n = MESES[(m || "").slice(0, 3)];
  if (!n) throw new Error("Fecha que no entiendo: " + t + " (Search Console tiene que estar en español)");
  return `${a}-${String(n).padStart(2, "0")}-${d.padStart(2, "0")}`;
}

const faltan = [], viejas = [];
const sitios = SITIOS.map(([nombre, url]) => {
  const s = { nombre, url };
  for (const [b, campo] of Object.entries(TABLAS)) {
    const clave = new URL(url).host + "|" + b, t = leidas[clave];
    if (!t) { faltan.push(clave); continue; }
    if (Date.now() - t.hora > 6 * 3600e3) viejas.push(clave);
    if (b === "query") s.totalConsultas = t.total;
    s[campo] = t.filas ? t.filas.split("§").map((f) => {
      const c = f.split("¦"), n = c.slice(1).map(Number);
      let nom = c[0].split(" Copiar URL")[0];
      if (b === "page") nom = url.slice(0, -1) + nom.replace(/~/g, "?");
      return b === "date" ? [fecha(nom), n[0], n[1]] : [nom, ...n];
    }) : [];
  }
  return s;
});
if (faltan.length || viejas.length) {
  console.error("No actualizo. Faltan:", faltan.join(", ") || "nada", "| De hace más de 6 horas:", viejas.join(", ") || "nada");
  process.exit(1);
}

const hasta = sitios.flatMap((s) => s.dias.map((d) => d[0])).sort().pop();
if (!hasta) throw new Error("No hay ningún día con datos");
for (const s of sitios) {
  s.dias.sort((a, b) => a[0].localeCompare(b[0]));
  s.pendiente = !s.dias.some((d) => d[2] > 0);
  if (!s.dias.length) s.dias = [[hasta, 0, 0]];
}

const visitas = Object.entries(clarity.PROYECTOS).map(([id, nombre]) => ({ nombre, ...(vistas[id] || { id, noLeido: true }) }));
const sinLeer = visitas.filter((v) => v.noLeido).map((v) => v.nombre);
if (sinLeer.length) console.warn("Atención: no se leyó Clarity de", sinLeer.join(", "));

const actualizado = new Date().toISOString();
const clave = crypto.randomBytes(32), iv = crypto.randomBytes(12);
const cifra = crypto.createCipheriv("aes-256-gcm", clave, iv);
const datos = Buffer.concat([cifra.update(JSON.stringify({ actualizado, hasta, sitios, visitas }), "utf8"), cifra.final(), cifra.getAuthTag()]);
const llave = crypto.publicEncrypt({ key: fs.readFileSync(path.join(__dirname, "llave-publica.pem")), padding: crypto.constants.RSA_PKCS1_OAEP_PADDING, oaepHash: "sha256" }, clave);
fs.writeFileSync(path.join(__dirname, "datos.json"), JSON.stringify({ actualizado, hasta, llave: llave.toString("base64"), iv: iv.toString("base64"), datos: datos.toString("base64") }));
for (const s of sitios) console.log(s.nombre.padEnd(28), "clics", s.dias.reduce((a, d) => a + d[1], 0), "impresiones", s.dias.reduce((a, d) => a + d[2], 0), "consultas", s.consultas.length, "páginas", s.paginas.length);
for (const v of visitas) console.log("Clarity", v.nombre.padEnd(24), v.noLeido ? "sin leer" : v.sinDatos ? "sin visitas todavía" : `${v.sesiones} sesiones, ${v.usuarios} personas, ${v.origenes.length} orígenes, ${v.navegadores.length} navegadores, ${v.top.length} páginas`);
console.log("Listo. Datos de Google hasta", hasta);
