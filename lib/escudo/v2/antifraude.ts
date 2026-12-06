// Antifraude v2 · almacén de señales (.data/antifraude.json, aparte de las órdenes) y servicio.
// Funciones SINCRÓNICAS, igual que los otros repositorios: nadie se mete entre leer y escribir.

import { randomBytes } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { ErrorEscudo, type Orden } from "../contratos";
import type { EventoFraude, FaseCompra, IdentidadEntrega, ResultadoRiesgo, TipoEvento, Verificacion } from "../contratos-v2";
import { bloqueoQr, enmascararRut, evaluarRiesgo, fraseSeguridad, nombreCorto, UMBRALES } from "./riesgo";

const MAX_EVENTOS = 500;

interface Datos {
  secreto: string;
  eventos: EventoFraude[];
  fallosQr: Record<string, string[]>;
}

export interface RepositorioAntifraude {
  leer(): Datos;
  escribir(d: Datos): void;
}

export const ARCHIVO_ANTIFRAUDE = path.join(process.cwd(), ".data", "antifraude.json");

const vacio = (): Datos => ({ secreto: randomBytes(32).toString("hex"), eventos: [], fallosQr: {} });

export function crearRepositorioAntifraude(archivo: string = ARCHIVO_ANTIFRAUDE): RepositorioAntifraude {
  function escribir(d: Datos): void {
    fs.mkdirSync(path.dirname(archivo), { recursive: true });
    const temporal = `${archivo}.tmp`;
    fs.writeFileSync(temporal, JSON.stringify(d, null, 2), "utf8");
    fs.renameSync(temporal, archivo);
  }
  return {
    leer() {
      const texto = fs.existsSync(/*turbopackIgnore: true*/ archivo) ? fs.readFileSync(/*turbopackIgnore: true*/ archivo, "utf8") : "";
      if (texto.trim()) return JSON.parse(texto) as Datos;
      const d = vacio(); // el secreto se crea una sola vez y queda guardado
      escribir(d);
      return d;
    },
    escribir,
  };
}

export function crearRepositorioAntifraudeMemoria(): RepositorioAntifraude {
  let d = vacio();
  return { leer: () => structuredClone(d), escribir: (n) => void (d = structuredClone(n)) };
}

const ESTADOS: Record<string, string> = {
  CREATED: "Esperando que el vendedor acepte",
  SELLER_ACCEPTED: "Aceptada, esperando el pago",
  PAYMENT_PENDING: "Esperando el pago del comprador",
  FUNDED_ESCROW: "Pagada: la plata está retenida",
  QR_VERIFIED: "Entregada",
  ESCROW_RELEASED: "Entregada, depositando al vendedor",
  PAID_OUT: "Terminada: depositada al vendedor",
  PAYOUT_FAILED: "Entregada, reintentando el depósito",
  REJECTED_BY_SELLER: "Rechazada por el vendedor",
  EXPIRED: "Vencida",
  CANCELLED: "Anulada",
  REFUND_PENDING: "Anulada: devolviendo la plata al comprador",
  REFUNDED: "Anulada: la plata volvió al comprador",
};
const FASES: Record<string, FaseCompra> = {
  CREATED: "ESPERANDO_PAGO",
  SELLER_ACCEPTED: "ESPERANDO_PAGO",
  PAYMENT_PENDING: "ESPERANDO_PAGO",
  FUNDED_ESCROW: "PLATA_RETENIDA",
  QR_VERIFIED: "ENTREGADA",
  ESCROW_RELEASED: "ENTREGADA",
  PAYOUT_FAILED: "ENTREGADA",
  PAID_OUT: "ENTREGADA",
  // Devolución en curso: la plata sigue retenida, pero la compra está anulada y NO se debe entregar.
  REFUND_PENDING: "CERRADA",
};
const RETENIDA = ["FUNDED_ESCROW", "QR_VERIFIED", "ESCROW_RELEASED", "PAYOUT_FAILED", "REFUND_PENDING"];

export function crearServicioAntifraude(repo: RepositorioAntifraude, opciones: { ahora?: () => Date } = {}) {
  const ahora = opciones.ahora ?? (() => new Date());
  /** Claves equivocadas: solo un contador en memoria (no se guarda, así nadie llena el disco ni borra señales útiles). */
  const clavesMalas = new Map<string, number>();

  function registrar(tipo: TipoEvento, codigo: string, ruts: string[], unaVezPorOrden = false): void {
    const d = repo.leer();
    if (unaVezPorOrden && d.eventos.some((e) => e.tipo === tipo && e.codigo === codigo)) return;
    d.eventos.push({ tipo, codigo, ruts, en: ahora().toISOString() });
    if (d.eventos.length > MAX_EVENTOS) d.eventos = d.eventos.slice(-MAX_EVENTOS);
    repo.escribir(d);
  }

  return {
    eventos: (): EventoFraude[] => repo.leer().eventos,
    clavesMalas: (codigo: string) => clavesMalas.get(codigo) ?? 0,
    frase: (codigo: string) => fraseSeguridad(repo.leer().secreto, codigo),

    // ----- Enganches del servicio de órdenes -----

    claveInvalida(codigo: string): void {
      if (clavesMalas.size > 5_000) clavesMalas.clear();
      clavesMalas.set(codigo, (clavesMalas.get(codigo) ?? 0) + 1);
    },

    pagadorDistinto(orden: Orden): void {
      registrar("PAGADOR_DISTINTO", orden.codigo, [orden.compradorRut, orden.vendedorRut], true);
    },

    /** Antes de comparar el QR: si la orden está bloqueada por intentos, se corta aquí. */
    exigirSinBloqueo(codigo: string): void {
      const hasta = bloqueoQr(repo.leer().fallosQr[codigo] ?? [], ahora());
      if (hasta) {
        throw new ErrorEscudo("DEMASIADOS_INTENTOS", `Demasiados códigos equivocados. Intenta de nuevo después de las ${hasta.toLocaleTimeString("es-CL", { hour: "2-digit", minute: "2-digit" })}.`);
      }
    },

    falloQr(orden: Orden): void {
      const d = repo.leer();
      const ventana = UMBRALES.QR_MINUTOS_BLOQUEO * 60_000;
      const t = ahora().getTime();
      d.fallosQr[orden.codigo] = [...(d.fallosQr[orden.codigo] ?? []).filter((f) => t - Date.parse(f) <= ventana), ahora().toISOString()];
      d.eventos.push({ tipo: "QR_INVALIDO", codigo: orden.codigo, ruts: [orden.vendedorRut], en: ahora().toISOString() });
      if (d.eventos.length > MAX_EVENTOS) d.eventos = d.eventos.slice(-MAX_EVENTOS);
      repo.escribir(d);
    },

    evaluar(orden: Orden, ordenes: Orden[]): ResultadoRiesgo {
      return evaluarRiesgo(orden, ordenes, repo.leer().eventos, ahora());
    },

    /** Al aceptar (dentro del candado): riesgo alto → no se acepta. */
    revisarRiesgo(orden: Orden, ordenes: Orden[]): void {
      const r = evaluarRiesgo(orden, ordenes, repo.leer().eventos, ahora());
      if (r.nivel !== "ALTO") return;
      registrar("RIESGO_ALTO", orden.codigo, [orden.compradorRut, orden.vendedorRut], true);
      throw new ErrorEscudo("RIESGO_ALTO", `Frenamos esta venta por señales de posible fraude: ${r.motivos.join("; ")}.`);
    },

    /** El comprador anuló con la plata retenida: queda anotado para el puntaje de riesgo. */
    devolucion(orden: Orden): void {
      registrar("DEVOLUCION", orden.codigo, [orden.compradorRut, orden.vendedorRut], true);
    },

    // ----- Pantallas -----

    /** Verificador público: ¿este link es real? Sin claves, RUT enmascarados y SIN la frase (si no, un estafador la copiaría). */
    verificar(orden: Orden | undefined, frase?: string): Verificacion & { fraseCoincide?: boolean } {
      if (!orden) return { existe: false };
      const v: Verificacion & { fraseCoincide?: boolean } = {
        existe: true,
        codigo: orden.codigo,
        titulo: orden.titulo,
        montoClp: orden.montoClp,
        estado: ESTADOS[orden.estado] ?? orden.estado,
        pagoRetenido: RETENIDA.includes(orden.estado),
        fase: FASES[orden.estado] ?? "CERRADA",
        compradorRut: enmascararRut(orden.compradorRut),
        vendedorRut: enmascararRut(orden.vendedorRut),
      };
      if (frase) v.fraseCoincide = frase.trim().toUpperCase().replace(/\s+/g, "-") === fraseSeguridad(repo.leer().secreto, orden.codigo);
      return v;
    },

    /** Lo que ve el comprador antes de mostrar el QR. */
    identidadEntrega(orden: Orden): IdentidadEntrega {
      const rut = enmascararRut(orden.vendedorRut);
      return {
        vendedorNombre: nombreCorto(orden.cuentaVendedor?.titular ?? ""),
        vendedorRutFinal: rut.slice(-5),
        frase: fraseSeguridad(repo.leer().secreto, orden.codigo),
      };
    },

    /** El comprador dice que quien entrega NO es el vendedor. Solo con la plata retenida y una vez por orden. */
    noEsLaPersona(orden: Orden): void {
      if (orden.estado !== "FUNDED_ESCROW") {
        throw new ErrorEscudo("ESTADO_INVALIDO", "Solo se puede reportar durante la entrega, con el pago retenido.");
      }
      registrar("NO_ES_LA_PERSONA", orden.codigo, [orden.compradorRut, orden.vendedorRut], true);
    },
  };
}

export type ServicioAntifraude = ReturnType<typeof crearServicioAntifraude>;
