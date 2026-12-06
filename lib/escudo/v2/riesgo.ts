// Antifraude v2 · funciones puras: puntaje de riesgo, frase de seguridad y datos enmascarados.
// No leen archivos ni la hora real: todo entra por parámetros (así se prueban fácil).

import { createHmac } from "node:crypto";
import type { Orden } from "../contratos";
import type { EventoFraude, NivelRiesgo, ResultadoRiesgo } from "../contratos-v2";
import { formatearRut, normalizarRut } from "../rut";

const HORA = 3_600_000;
const DIA = 24 * HORA;

/** Umbrales altos a propósito: la demo del Modo Pyme hace 6 ventas seguidas entre las mismas personas. */
export const UMBRALES = {
  RAFAGA_MEDIA: 4, // órdenes del mismo comprador en 1 hora
  RAFAGA_ALTA: 8,
  PAR_REPETIDO: 3, // mismo comprador y vendedor en 24 horas
  MONTO_ALTO_VENDEDOR_NUEVO: 500_000,
  FALLOS_QR_VENDEDOR: 3, // QR equivocados en órdenes del vendedor, 24 horas
  QR_FALLOS_BLOQUEO: 5, // QR equivocados en una misma orden, 15 minutos → bloqueo
  QR_MINUTOS_BLOQUEO: 15,
  DEVOLUCIONES_MEDIA: 2, // compras anuladas con devolución por el mismo comprador, 7 días
  DEVOLUCIONES_ALTA: 3,
} as const;

export function nivelDe(puntos: number): NivelRiesgo {
  return puntos >= 4 ? "ALTO" : puntos >= 2 ? "MEDIO" : "BAJO";
}

/**
 * Puntaje de riesgo de una orden al momento de aceptarla.
 * `ordenes` son todas las guardadas; `eventos` las señales del antifraude.
 */
/** Solo cuentan órdenes que de verdad se pagaron (plata retenida o más): crear órdenes falsas no infla las señales. */
export const ESTADOS_PAGADOS = ["FUNDED_ESCROW", "QR_VERIFIED", "ESCROW_RELEASED", "PAID_OUT", "PAYOUT_FAILED"] as const;

export function evaluarRiesgo(orden: Orden, ordenes: Orden[], eventos: EventoFraude[], ahora: Date): ResultadoRiesgo {
  const t = ahora.getTime();
  const otras = ordenes.filter((o) => o.codigo !== orden.codigo && (ESTADOS_PAGADOS as readonly string[]).includes(o.estado));
  const desde = (ms: number) => (o: { creadaEn?: string; en?: string }) => t - Date.parse(o.creadaEn ?? o.en ?? "") <= ms;
  const motivos: string[] = [];
  let puntos = 0;
  const sumar = (p: number, motivo: string) => {
    puntos += p;
    motivos.push(motivo);
  };

  // 1 y 2. Ráfaga del mismo comprador en 1 hora, o el mismo par comprador–vendedor repetido en 24 horas.
  // Miden casi lo mismo: se toma la señal más fuerte, no se suman (si no, la demo del Modo Pyme saltaría).
  const delComprador = otras.filter((o) => o.compradorRut === orden.compradorRut).filter(desde(HORA)).length + 1;
  const par = otras.filter((o) => o.compradorRut === orden.compradorRut && o.vendedorRut === orden.vendedorRut).filter(desde(DIA)).length + 1;
  if (delComprador >= UMBRALES.RAFAGA_ALTA) sumar(4, `Ráfaga: ${delComprador} compras pagadas del mismo comprador en 1 hora`);
  else if (delComprador >= UMBRALES.RAFAGA_MEDIA) sumar(2, `${delComprador} compras pagadas del mismo comprador en 1 hora`);
  else if (par >= UMBRALES.PAR_REPETIDO) sumar(2, `El mismo comprador y vendedor repiten ${par} compras en 24 horas`);
  if (otras.some((o) => o.compradorRut === orden.vendedorRut && o.vendedorRut === orden.compradorRut && desde(7 * DIA)(o))) {
    sumar(2, "Comprador y vendedor también operan al revés (posible ciclo)");
  }

  // 3. Vendedor sin ventas pagadas que recibe un monto alto.
  const pagadas = otras.filter((o) => o.vendedorRut === orden.vendedorRut && o.estado === "PAID_OUT").length;
  if (pagadas === 0 && orden.montoClp >= UMBRALES.MONTO_ALTO_VENDEDOR_NUEVO) sumar(2, "Vendedor sin ventas previas con un monto alto");

  // 4. Señales guardadas por el antifraude.
  const recientes = (ms: number) => eventos.filter((e) => desde(ms)(e));
  const ruts = [orden.compradorRut, orden.vendedorRut];
  if (recientes(DIA).some((e) => e.tipo === "PAGADOR_DISTINTO" && e.ruts.some((r) => ruts.includes(r)))) {
    sumar(2, "Intento de pago con otro RUT (posible cuenta mula) en las últimas 24 horas");
  }
  const fallosQr = recientes(DIA).filter((e) => e.tipo === "QR_INVALIDO" && e.ruts.includes(orden.vendedorRut)).length;
  if (fallosQr >= UMBRALES.FALLOS_QR_VENDEDOR) sumar(2, `${fallosQr} códigos QR equivocados en ventas de este vendedor`);
  // Triangulación: cada reporte viene de una compra ya pagada. Con 2 compradores distintos pasa a alto.
  const reportes = recientes(7 * DIA).filter((e) => e.tipo === "NO_ES_LA_PERSONA" && e.ruts[1] === orden.vendedorRut);
  const compradoresQueReportan = new Set(reportes.map((e) => e.ruts[0])).size;
  if (compradoresQueReportan >= 2) sumar(4, `${compradoresQueReportan} compradores reportaron que quien entregaba no era este vendedor (posible triangulación)`);
  else if (compradoresQueReportan === 1) sumar(2, "Un comprador reportó que quien entregaba no era este vendedor (posible triangulación)");

  // Compras anuladas con devolución: quien anula seguido podría estar quedándose con productos sin pagar
  // (toma el producto, no muestra el QR y anula). Con muchas, se frena al comprador.
  const devoluciones = recientes(7 * DIA).filter((e) => e.tipo === "DEVOLUCION" && e.ruts[0] === orden.compradorRut).length;
  if (devoluciones >= UMBRALES.DEVOLUCIONES_ALTA) sumar(4, `El comprador anuló ${devoluciones} compras pagadas en 7 días`);
  else if (devoluciones >= UMBRALES.DEVOLUCIONES_MEDIA) sumar(2, `El comprador anuló ${devoluciones} compras pagadas en 7 días`);

  return { nivel: nivelDe(puntos), puntos, motivos };
}

/** ¿Hay que bloquear el QR de esta orden? (5 fallos en los últimos 15 minutos). Devuelve hasta cuándo, o null. */
export function bloqueoQr(fallos: string[], ahora: Date): Date | null {
  const ventana = UMBRALES.QR_MINUTOS_BLOQUEO * 60_000;
  const recientes = fallos.map((f) => Date.parse(f)).filter((f) => ahora.getTime() - f <= ventana).sort((a, b) => a - b);
  if (recientes.length < UMBRALES.QR_FALLOS_BLOQUEO) return null;
  return new Date(recientes[recientes.length - 1] + ventana);
}

// ---------- Frase de seguridad ----------

const PALABRAS = [
  "LORO", "PUMA", "COBRE", "VOLCAN", "CONDOR", "LLAMA", "HUEMUL", "PINGUINO",
  "ROBLE", "ARAUCARIA", "CANELO", "QUILLAY", "COPIHUE", "PEHUEN", "ALERCE", "LENGA",
  "RIO", "LAGO", "MAR", "ISLA", "CERRO", "VALLE", "BAHIA", "DUNA",
  "ROJO", "AZUL", "VERDE", "DORADO", "PLATA", "MORADO", "NARANJA", "CELESTE",
  "SOL", "LUNA", "ESTRELLA", "NUBE", "RAYO", "VIENTO", "NIEVE", "LLUVIA",
  "PAN", "MOTE", "HUESILLO", "EMPANADA", "PALTA", "CHOCLO", "MANZANA", "CEREZA",
  "GUITARRA", "TAMBOR", "CUECA", "KULTRUN", "TROMPO", "VOLANTIN", "BOLITA", "EMBOQUE",
  "FARO", "PUENTE", "MUELLE", "TORRE", "PLAZA", "FERIA", "KIOSKO", "TREN",
] as const;

/** Frase corta y fácil de dictar ("LORO-AZUL-42"), calculada con una clave del servidor: un link falso no la conoce. */
export function fraseSeguridad(secreto: string, codigo: string): string {
  const h = createHmac("sha256", secreto).update(codigo.toUpperCase(), "utf8").digest();
  return `${PALABRAS[h[0] % 64]}-${PALABRAS[h[1] % 64]}-${String(h[2] % 100).padStart(2, "0")}`;
}

// ---------- Datos enmascarados ----------

/** "18765432-7" → "••.•••.432-7" */
export function enmascararRut(rut: string): string {
  const r = formatearRut(normalizarRut(rut));
  return `••.•••.${r.slice(-5)}`;
}

/** "Vicente Vendedor Soto" → "Vicente V." */
export function nombreCorto(nombre: string): string {
  const partes = nombre.trim().split(/\s+/).filter(Boolean);
  if (partes.length === 0) return "(sin nombre)";
  return partes.length === 1 ? partes[0] : `${partes[0]} ${partes[1][0].toUpperCase()}.`;
}

/** Extrae el código de orden de un link o texto pegado ("…/escudo/v/ESC-ABC123?k=…" → "ESC-ABC123"). */
export function codigoDesdeTexto(texto: string): string | null {
  const m = texto.toUpperCase().match(/ESC-[A-Z0-9]{6}/);
  return m ? m[0] : null;
}

/**
 * ¿El texto pegado trae un link de OTRO sitio? Devuelve ese dominio, o null si no hay links o todos son nuestros.
 * Contra el phishing: un sitio falso puede copiar un código real ("escudo-pagos.xyz/escudo/v/ESC-REAL12").
 * `hostsPropios` son nuestros dominios con puerto si lo tienen ("localhost:3000", "escudo.cl").
 */
export function dominioAjeno(texto: string, hostsPropios: string[]): string | null {
  const propios = new Set(hostsPropios.map((h) => h.trim().toLowerCase()).filter(Boolean));
  for (const pedazo of texto.split(/\s+/)) {
    const tieneEsquema = /^[a-z][a-z0-9+.-]*:\/\//i.test(pedazo);
    const antesDeBarra = pedazo.split("/")[0];
    // Sin "https://" solo cuenta como link si parece dominio seguido de "/": "sitio.cl/…", "localhost:3000/…".
    const pareceLink = tieneEsquema || (pedazo.includes("/") && (antesDeBarra.includes(".") || antesDeBarra.includes(":") || /^localhost$/i.test(antesDeBarra)));
    if (!pareceLink) continue;
    let host: string;
    try {
      host = new URL(tieneEsquema ? pedazo : `https://${pedazo}`).host.toLowerCase();
    } catch {
      continue;
    }
    if (host && !propios.has(host)) return host.slice(0, 100);
  }
  return null;
}

/** El botón de pago solo puede abrir Payku o el simulador de esta misma app. */
export function urlPagoPermitida(url: string, origenApp: string): boolean {
  if (url.startsWith("falso:")) return true;
  try {
    const u = new URL(url, origenApp);
    if (u.origin === new URL(origenApp).origin) return u.pathname.startsWith("/escudo/simulador/");
    return u.protocol === "https:" && (u.hostname === "payku.cl" || u.hostname.endsWith(".payku.cl"));
  } catch {
    return false;
  }
}
