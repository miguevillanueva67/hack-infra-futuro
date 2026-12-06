// Simulador de Payku: cumple ProveedorPagos sin mover dinero real.
// Sirve para desarrollar y es el respaldo de la demo si Payku sandbox no está disponible.
import { randomBytes } from "node:crypto";
import { ErrorEscudo, type CuentaBancaria, type ProveedorPagos, type Rut } from "../contratos";
import { normalizarRut, rutEsValido } from "../rut";
import { escribirJson, leerJson } from "./almacen";

const ARCHIVO = "payku-simulado.json";

export type EstadoCobro = "pendiente" | "pagado" | "rechazado";

export interface CobroSimulado {
  pagoId: string;
  orden: string;
  asunto: string;
  montoClp: number;
  email: string;
  /** RUT que tiene permitido pagar (el del comprador). */
  pagadorPermitido: Rut;
  urlRetorno: string;
  estado: EstadoCobro;
  /** RUT que pagó o que intentó pagar (si fue rechazado). */
  pagadorRut?: Rut;
  /** true después de liberarRetencion. */
  liberado: boolean;
  /** true después de devolverCobro (la plata volvió al comprador). */
  devuelto?: boolean;
  creadoEn: string;
  actualizadoEn: string;
}

export interface PagoVendedorSimulado {
  payoutId: string;
  orden: string;
  montoClp: number;
  /** Solo los últimos 4 dígitos: nunca guardamos la cuenta completa. */
  cuentaUltimos4: string;
  codigoBanco: string;
  creadoEn: string;
}

export interface DevolucionSimulada {
  devolucionId: string;
  orden: string;
  montoClp: number;
  pagadorRut: Rut;
  creadoEn: string;
}

interface DatosSimulador {
  cobros: Record<string, CobroSimulado>;
  /** Pagos al vendedor, indexados por código de orden (así nunca se paga dos veces). */
  pagos: Record<string, PagoVendedorSimulado>;
  /** Devoluciones al comprador, indexadas por código de orden (así nunca se devuelve dos veces). */
  devoluciones?: Record<string, DevolucionSimulada>;
}

const vacio = (): DatosSimulador => ({ cobros: {}, pagos: {}, devoluciones: {} });
const leer = () => leerJson<DatosSimulador>(ARCHIVO, vacio);
const guardar = (d: DatosSimulador) => escribirJson(ARCHIVO, d);
const ahora = () => new Date().toISOString();
const id = (prefijo: string) => `${prefijo}_${randomBytes(6).toString("hex")}`;

export const BANCOS_SIMULADOS: { codigo: string; nombre: string }[] = [
  { codigo: "012", nombre: "BancoEstado" },
  { codigo: "001", nombre: "Banco de Chile" },
  { codigo: "037", nombre: "Santander" },
  { codigo: "016", nombre: "BCI" },
  { codigo: "014", nombre: "Scotiabank" },
  { codigo: "039", nombre: "Itaú" },
];

function urlBase(): string {
  return (process.env.ESCUDO_URL_BASE || "http://localhost:3000").replace(/\/+$/, "");
}

/** Para la página del checkout falso. Devuelve undefined si no existe. */
export function obtenerCobroSimulado(pagoId: string): CobroSimulado | undefined {
  return leer().cobros[pagoId];
}

/**
 * Lo que pasa cuando alguien aprieta "Pagar" en el checkout falso.
 * - RUT distinto al permitido → el cobro queda "rechazado" con ese RUT (ataque anti cuenta mula).
 * - RUT correcto → "pagado". Si ya estaba pagado, no cambia nada.
 */
export function pagarCobroSimulado(pagoId: string, pagadorRutEntrada: string): CobroSimulado {
  if (!rutEsValido(pagadorRutEntrada)) {
    throw new ErrorEscudo("RUT_INVALIDO", "El RUT de quien paga no es válido.");
  }
  const datos = leer();
  const cobro = datos.cobros[pagoId];
  if (!cobro) throw new ErrorEscudo("NO_EXISTE", "Ese cobro no existe en el simulador.");
  if (cobro.estado === "pagado") return cobro;

  const pagadorRut = normalizarRut(pagadorRutEntrada);
  cobro.estado = pagadorRut === cobro.pagadorPermitido ? "pagado" : "rechazado";
  cobro.pagadorRut = pagadorRut;
  cobro.actualizadoEn = ahora();
  guardar(datos);
  return cobro;
}

export const proveedorSimulado: ProveedorPagos = {
  modo: "simulado",

  async crearCobro(p) {
    if (!Number.isInteger(p.montoClp) || p.montoClp <= 0) {
      throw new ErrorEscudo("MONTO_INVALIDO", "El monto del cobro debe ser un número entero mayor que cero.");
    }
    if (!rutEsValido(p.pagadorRut)) {
      throw new ErrorEscudo("RUT_INVALIDO", "El RUT del pagador no es válido.");
    }
    const datos = leer();
    const pagoId = id("sim");
    const creado = ahora();
    datos.cobros[pagoId] = {
      pagoId,
      orden: p.orden,
      asunto: p.asunto,
      montoClp: p.montoClp,
      email: p.email,
      pagadorPermitido: normalizarRut(p.pagadorRut),
      urlRetorno: p.urlRetorno,
      estado: "pendiente",
      liberado: false,
      creadoEn: creado,
      actualizadoEn: creado,
    };
    guardar(datos);
    const urlPago = `${urlBase()}/escudo/simulador/pago/${pagoId}?volver=${encodeURIComponent(p.urlRetorno)}`;
    return { pagoId, urlPago };
  },

  async consultarCobro(pagoId) {
    const cobro = leer().cobros[pagoId];
    if (!cobro) throw new ErrorEscudo("PROVEEDOR_FALLO", "El simulador no encuentra ese cobro.");
    return cobro.pagadorRut ? { estado: cobro.estado, pagadorRut: cobro.pagadorRut } : { estado: cobro.estado };
  },

  async liberarRetencion(pagoIds) {
    const datos = leer();
    for (const pagoId of pagoIds) {
      const cobro = datos.cobros[pagoId];
      if (!cobro) throw new ErrorEscudo("PROVEEDOR_FALLO", "El simulador no encuentra ese cobro.");
      if (cobro.estado !== "pagado") {
        throw new ErrorEscudo("PROVEEDOR_FALLO", "No se puede liberar un cobro que no está pagado.");
      }
      if (cobro.devuelto) throw new ErrorEscudo("PROVEEDOR_FALLO", "Ese cobro ya se devolvió al comprador; no se puede liberar.");
      cobro.liberado = true; // liberar dos veces no hace nada nuevo
      cobro.actualizadoEn = ahora();
    }
    guardar(datos);
  },

  async pagarAVendedor(p) {
    const datos = leer();
    const previo = datos.pagos[p.orden];
    if (previo) return { payoutId: previo.payoutId }; // idempotente: misma orden, mismo pago
    if (datos.devoluciones?.[p.orden]) throw new ErrorEscudo("PROVEEDOR_FALLO", "Esta orden ya se devolvió al comprador; no se paga al vendedor.");

    validarCuenta(p.cuenta);
    if (!Number.isInteger(p.montoClp) || p.montoClp <= 0) {
      throw new ErrorEscudo("MONTO_INVALIDO", "El monto a pagar debe ser un número entero mayor que cero.");
    }
    const payoutId = id("pay");
    datos.pagos[p.orden] = {
      payoutId,
      orden: p.orden,
      montoClp: p.montoClp,
      cuentaUltimos4: p.cuenta.numero.slice(-4),
      codigoBanco: p.cuenta.codigoBanco,
      creadoEn: ahora(),
    };
    guardar(datos);
    return { payoutId };
  },

  async listarBancos() {
    return BANCOS_SIMULADOS.map((b) => ({ ...b }));
  },

  async devolverCobro(p) {
    const datos = leer();
    const previa = datos.devoluciones?.[p.orden];
    if (previa) return { devolucionId: previa.devolucionId }; // idempotente: misma orden, misma devolución
    const cobro = datos.cobros[p.pagoId];
    if (!cobro) throw new ErrorEscudo("PROVEEDOR_FALLO", "El simulador no encuentra ese cobro.");
    if (cobro.estado !== "pagado") throw new ErrorEscudo("PROVEEDOR_FALLO", "No se puede devolver un cobro que no está pagado.");
    if (cobro.liberado) throw new ErrorEscudo("PROVEEDOR_FALLO", "Ese cobro ya se liberó al vendedor; no se puede devolver.");
    cobro.devuelto = true;
    cobro.actualizadoEn = ahora();
    guardar(datos);
    return { devolucionId: registrarDevolucionSimulada(p) };
  },
};

/**
 * Anota una devolución simulada (idempotente por orden). La usa también el modo híbrido,
 * donde el cobro fue real en Payku pero la retención y la devolución se simulan.
 */
export function registrarDevolucionSimulada(p: { orden: string; montoClp: number; pagadorRut: Rut }): string {
  const datos = leer();
  datos.devoluciones ??= {};
  const previa = datos.devoluciones[p.orden];
  if (previa) return previa.devolucionId;
  if (datos.pagos[p.orden]) throw new ErrorEscudo("PROVEEDOR_FALLO", "A esta orden ya se le pagó al vendedor; no se puede devolver.");
  const devolucionId = id("dev");
  datos.devoluciones[p.orden] = { devolucionId, orden: p.orden, montoClp: p.montoClp, pagadorRut: p.pagadorRut, creadoEn: ahora() };
  guardar(datos);
  return devolucionId;
}

function validarCuenta(cuenta: CuentaBancaria): void {
  // Acepta "012" o "0012" (Payku usa 4 dígitos)
  if (!BANCOS_SIMULADOS.some((b) => b.codigo.padStart(4, "0") === cuenta.codigoBanco.padStart(4, "0"))) {
    throw new ErrorEscudo("PROVEEDOR_FALLO", "El banco de la cuenta no está en la lista.");
  }
  if (!/^\d{1,12}$/.test(cuenta.numero)) {
    throw new ErrorEscudo("PROVEEDOR_FALLO", "El número de cuenta debe tener solo dígitos (máximo 12).");
  }
}

/**
 * Dirección de regreso segura después de pagar: solo rutas de esta misma app
 * (evita que alguien use el checkout para mandar a la gente a otro sitio).
 */
export function volverSeguro(volver: string | undefined): string | undefined {
  if (!volver) return undefined;
  if (volver.startsWith("/") && !volver.startsWith("//")) return volver;
  const base = urlBase();
  if (volver === base || volver.startsWith(`${base}/`)) return volver;
  return undefined;
}
