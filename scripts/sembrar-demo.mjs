// Siembra un vendedor FICTICIO ("Camila") con 4 ventas pagadas, para mostrar el Copiloto Pyme.
// Uso: npm run demo:sembrar   (se puede repetir: no duplica). Solo escribe en .data/ (que no se sube a GitHub).
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";

const dir = path.join(process.cwd(), ".data");
const hash = (t) => createHash("sha256").update(t, "utf8").digest("hex");

export const DEMO = { codigo: "ESC-DEMO01", clave: "demo-camila-2026", vendedorRut: "123456785", compradorRut: "111111111" };

const leer = (f, vacio) => (fs.existsSync(f) && fs.readFileSync(f, "utf8").trim() ? JSON.parse(fs.readFileSync(f, "utf8")) : vacio);
const escribir = (f, d) => {
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(f, JSON.stringify(d, null, 2), "utf8");
};

const hoy = Date.now();
const hace = (dias) => new Date(hoy - dias * 86_400_000).toISOString();
const ventas = [
  ["ESC-DEMO01", "Bici aro 29 usada", 238_000, 1],
  ["ESC-DEMO02", "Mesa de comedor de madera", 180_000, 2],
  ["ESC-DEMO03", "Notebook usado", 196_000, 4],
  ["ESC-DEMO04", "Silla gamer", 100_000, 5],
];

const archivoOrdenes = path.join(dir, "escudo.json");
const o = leer(archivoOrdenes, { ordenes: {} });
for (const [codigo, titulo, monto, dias] of ventas) {
  const comision = Math.round(monto * 0.025);
  const t = (n) => hace(dias - n * 0.01);
  o.ordenes[codigo] = {
    codigo,
    titulo,
    montoClp: monto,
    comisionClp: comision,
    netoVendedorClp: monto - comision,
    compradorRut: DEMO.compradorRut,
    compradorEmail: "comprador@demo.cl",
    vendedorRut: DEMO.vendedorRut,
    vendedorEmail: "camila@demo.cl",
    estado: "PAID_OUT",
    claveCompradorHash: hash("demo-comprador-2026"),
    claveVendedorHash: hash(DEMO.clave),
    creadaEn: hace(dias),
    actualizadaEn: t(3),
    liberadaEn: t(2),
    historial: [
      { estado: "CREATED", en: hace(dias) },
      { estado: "SELLER_ACCEPTED", en: t(0.5) },
      { estado: "FUNDED_ESCROW", en: t(1) },
      { estado: "QR_VERIFIED", en: t(1.5) },
      { estado: "ESCROW_RELEASED", en: t(2) },
      { estado: "PAID_OUT", en: t(3) },
    ],
  };
}
escribir(archivoOrdenes, o);

const archivoVend = path.join(dir, "vendedores.json");
const v = leer(archivoVend, { vendedores: {} });
v.vendedores[DEMO.vendedorRut] = {
  rut: DEMO.vendedorRut,
  nivel: "C2C_OCASIONAL",
  creadoEn: hace(10),
  actualizadoEn: hace(10),
  declaracionNoObligado: {
    aceptadaEn: hace(10),
    texto: "Declaro que vendo artículos propios y usados de forma esporádica, que no me dedico al comercio y que por eso no estoy obligado a dar inicio de actividades ante el SII.",
  },
};
escribir(archivoVend, v);

console.log("Demo lista (datos ficticios). Abre:");
console.log(`  /escudo/copiloto?codigo=${DEMO.codigo}&k=${DEMO.clave}`);
console.log(`  /escudo/ventas?codigo=${DEMO.codigo}&k=${DEMO.clave}`);
