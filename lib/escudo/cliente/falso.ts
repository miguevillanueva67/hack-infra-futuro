// Cliente FALSO: imita la API del Escudo dentro del navegador, sin servidor ni Payku.
// Sirve para construir y probar las pantallas mientras el Rol 2 termina la API real.
// Guarda todo en localStorage, así la ventana del comprador y la del vendedor
// (en el mismo navegador) ven la misma orden. Sin navegador (pruebas) usa memoria.
// Copia las reglas del contrato para que los errores se vean igual que con la API real.

import {
  REGLAS,
  calcularMontos,
  puedeTransicionar,
  type Comprobante,
  type CuentaBancaria,
  type EstadoOrden,
  type EventoOrden,
  type OrdenPublica,
  type RolEnOrden,
} from "@/lib/escudo/contratos";
import { normalizarRut, rutEsValido } from "@/lib/escudo/rut";
import { ErrorCliente, type ClienteEscudo } from "./tipos";

export const BANCOS_FALSOS = [
  { codigo: "012", nombre: "BancoEstado" },
  { codigo: "001", nombre: "Banco de Chile" },
  { codigo: "037", nombre: "Santander" },
  { codigo: "016", nombre: "BCI" },
  { codigo: "014", nombre: "Scotiabank" },
  { codigo: "039", nombre: "Itaú" },
];

const TIPOS_CUENTA: Record<number, string> = { 1: "Cuenta corriente", 2: "CuentaRUT / Vista", 3: "Ahorro" };

interface OrdenFalsa {
  codigo: string;
  titulo: string;
  montoClp: number;
  comisionClp: number;
  netoVendedorClp: number;
  compradorRut: string;
  compradorEmail: string;
  vendedorRut: string;
  vendedorEmail?: string;
  cuentaVendedor?: CuentaBancaria;
  estado: EstadoOrden;
  claveComprador: string;
  claveVendedor: string;
  qrToken?: string;
  qrExpiraEn?: string;
  urlPago?: string;
  cobro?: { estado: "pendiente" | "pagado" | "rechazado"; pagadorRut?: string };
  payoutId?: string;
  creadaEn: string;
  actualizadaEn: string;
  liberadaEn?: string;
  historial: EventoOrden[];
}

type Datos = Record<string, OrdenFalsa>;

const LLAVE = "escudo-cliente-falso-v1";
let memoria: Datos = {};

function hayNavegador(): boolean {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

function leer(): Datos {
  if (!hayNavegador()) return memoria;
  try {
    return JSON.parse(window.localStorage.getItem(LLAVE) ?? "{}") as Datos;
  } catch {
    return {};
  }
}

function guardar(datos: Datos): void {
  if (!hayNavegador()) {
    memoria = datos;
    return;
  }
  window.localStorage.setItem(LLAVE, JSON.stringify(datos));
}

/** Borra todas las órdenes falsas (útil para partir limpio). */
export function reiniciarFalso(): void {
  guardar({});
}

function aleatorio(largo: number, alfabeto = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"): string {
  const bytes = new Uint8Array(largo);
  globalThis.crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => alfabeto[b % alfabeto.length]).join("");
}

const ahora = () => new Date().toISOString();
const espera = () => new Promise((r) => setTimeout(r, 150)); // se siente como una llamada real

function resumenCuenta(c?: CuentaBancaria): string | undefined {
  if (!c) return undefined;
  const banco = BANCOS_FALSOS.find((b) => b.codigo === c.codigoBanco)?.nombre ?? `Banco ${c.codigoBanco}`;
  return `${banco} · ${TIPOS_CUENTA[c.tipo] ?? "Cuenta"} ····${c.numero.slice(-4)}`;
}

function publica(o: OrdenFalsa): OrdenPublica {
  return {
    codigo: o.codigo,
    titulo: o.titulo,
    montoClp: o.montoClp,
    comisionClp: o.comisionClp,
    netoVendedorClp: o.netoVendedorClp,
    compradorRut: o.compradorRut,
    vendedorRut: o.vendedorRut,
    estado: o.estado,
    urlPago: o.urlPago,
    cuentaVendedorResumen: resumenCuenta(o.cuentaVendedor),
    qrExpiraEn: o.qrExpiraEn,
    creadaEn: o.creadaEn,
    liberadaEn: o.liberadaEn,
    historial: o.historial,
  };
}

function buscar(datos: Datos, codigo: string): OrdenFalsa {
  const o = datos[codigo];
  if (!o) throw new ErrorCliente("NO_EXISTE", "No encontramos esa orden. Revisa que el link esté completo.");
  return o;
}

function rolDe(o: OrdenFalsa, k: string): RolEnOrden {
  if (k && k === o.claveComprador) return "comprador";
  if (k && k === o.claveVendedor) return "vendedor";
  throw new ErrorCliente("CLAVE_INVALIDA", "Este link no corresponde a la orden. Pide el link correcto.");
}

function exigirRol(o: OrdenFalsa, k: string, rol: RolEnOrden): void {
  if (rolDe(o, k) !== rol) {
    throw new ErrorCliente("CLAVE_INVALIDA", `Solo el ${rol} puede hacer esto.`);
  }
}

function pasar(o: OrdenFalsa, a: EstadoOrden, nota?: string): void {
  if (!puedeTransicionar(o.estado, a)) {
    throw new ErrorCliente("ESTADO_INVALIDO", `La orden está en ${o.estado} y no puede pasar a ${a}.`);
  }
  o.estado = a;
  o.actualizadaEn = ahora();
  o.historial.push({ estado: a, en: o.actualizadaEn, nota });
}

const ESTADOS_QUE_CUENTAN: EstadoOrden[] = [
  "SELLER_ACCEPTED",
  "PAYMENT_PENDING",
  "FUNDED_ESCROW",
  "QR_VERIFIED",
  "ESCROW_RELEASED",
  "PAID_OUT",
  "PAYOUT_FAILED",
];

export const clienteFalso: ClienteEscudo = {
  falso: true,

  async crearOrden(e) {
    await espera();
    const titulo = e.titulo.trim();
    if (!titulo) throw new ErrorCliente("MONTO_INVALIDO", "Escribe qué estás comprando.");
    if (!rutEsValido(e.compradorRut)) throw new ErrorCliente("RUT_INVALIDO", "Tu RUT no es válido.");
    if (!rutEsValido(e.vendedorRut)) throw new ErrorCliente("RUT_INVALIDO", "El RUT del vendedor no es válido.");
    const compradorRut = normalizarRut(e.compradorRut);
    const vendedorRut = normalizarRut(e.vendedorRut);
    if (compradorRut === vendedorRut) {
      throw new ErrorCliente("MISMO_RUT", "El comprador y el vendedor no pueden ser la misma persona.");
    }
    if (!Number.isInteger(e.montoClp) || e.montoClp < REGLAS.MONTO_MINIMO_CLP || e.montoClp > REGLAS.MONTO_MAXIMO_CLP) {
      throw new ErrorCliente("MONTO_INVALIDO", "El monto está fuera de los límites permitidos.");
    }
    const datos = leer();
    let codigo = `ESC-${aleatorio(6)}`;
    while (datos[codigo]) codigo = `ESC-${aleatorio(6)}`;
    const en = ahora();
    const o: OrdenFalsa = {
      codigo,
      titulo,
      montoClp: e.montoClp,
      ...calcularMontos(e.montoClp),
      compradorRut,
      compradorEmail: e.compradorEmail.trim(),
      vendedorRut,
      estado: "CREATED",
      claveComprador: aleatorio(24),
      claveVendedor: aleatorio(24),
      creadaEn: en,
      actualizadaEn: en,
      historial: [{ estado: "CREATED", en }],
    };
    datos[codigo] = o;
    guardar(datos);
    return {
      orden: publica(o),
      claveComprador: o.claveComprador,
      claveVendedor: o.claveVendedor,
      linkComprador: `/escudo/c/${codigo}?k=${encodeURIComponent(o.claveComprador)}`,
      linkVendedor: `/escudo/v/${codigo}?k=${encodeURIComponent(o.claveVendedor)}`,
    };
  },

  /**
   * Imitación simple: crea la orden y la acepta de inmediato con la cuenta del vendedor.
   * OJO: este cliente de prueba NO imita la seguridad del reclamo (usa la clave del comprador como código).
   */
  async crearVenta(d) {
    const r = await clienteFalso.crearOrden({ titulo: d.titulo, montoClp: d.montoClp, compradorRut: d.compradorRut, compradorEmail: d.compradorEmail, vendedorRut: d.vendedorRut });
    const { orden } = await clienteFalso.aceptar(r.orden.codigo, r.claveVendedor, { vendedorEmail: d.vendedorEmail, cuenta: d.cuenta });
    return {
      orden: { ...orden, creadaPor: "vendedor" },
      claveVendedor: r.claveVendedor,
      linkComprador: `/escudo/c/${orden.codigo}?r=${encodeURIComponent(r.claveComprador)}`,
      linkVendedor: r.linkVendedor,
    };
  },

  async reclamar(codigo, r) {
    const { orden, rol } = await clienteFalso.obtenerOrden(codigo, r);
    if (rol !== "comprador") throw new ErrorCliente("CLAVE_INVALIDA", "El link no corresponde a esta orden.");
    return { orden, claveComprador: r };
  },

  async obtenerOrden(codigo, k) {
    await espera();
    const o = buscar(leer(), codigo);
    return { orden: publica(o), rol: rolDe(o, k) };
  },

  async aceptar(codigo, k, e) {
    await espera();
    const datos = leer();
    const o = buscar(datos, codigo);
    exigirRol(o, k, "vendedor");
    if (o.estado !== "CREATED") throw new ErrorCliente("ESTADO_INVALIDO", "Esta orden ya no se puede aceptar.");
    const c = e.cuenta;
    if (!c.titular.trim()) throw new ErrorCliente("CUENTA_INVALIDA", "Escribe el nombre del titular de la cuenta.");
    if (normalizarRut(c.rut) !== o.vendedorRut) {
      throw new ErrorCliente("CUENTA_NO_COINCIDE", "La cuenta debe estar a nombre de tu mismo RUT.");
    }
    if (!/^\d{1,12}$/.test(c.numero)) {
      throw new ErrorCliente("CUENTA_INVALIDA", "El número de cuenta debe tener solo dígitos (máximo 12).");
    }
    if (!BANCOS_FALSOS.some((b) => b.codigo === c.codigoBanco)) {
      throw new ErrorCliente("CUENTA_INVALIDA", "Elige un banco de la lista.");
    }
    // Límite de venta ocasional (C2C): órdenes del mismo vendedor este mes.
    const mes = ahora().slice(0, 7);
    const delMes = Object.values(datos).filter(
      (x) => x.vendedorRut === o.vendedorRut && x.codigo !== o.codigo && ESTADOS_QUE_CUENTAN.includes(x.estado) && x.creadaEn.slice(0, 7) === mes,
    );
    const montoMes = delMes.reduce((s, x) => s + x.montoClp, 0);
    if (delMes.length >= REGLAS.LIMITE_C2C_VENTAS_MES || montoMes + o.montoClp > REGLAS.LIMITE_C2C_MONTO_MES_CLP) {
      throw new ErrorCliente("LIMITE_C2C", "Superaste el límite de venta ocasional: pasa a Modo Pyme");
    }
    o.vendedorEmail = e.vendedorEmail.trim();
    o.cuentaVendedor = { ...c, rut: normalizarRut(c.rut), titular: c.titular.trim() };
    pasar(o, "SELLER_ACCEPTED");
    o.cobro = { estado: "pendiente" };
    o.urlPago = `falso:${o.codigo}`; // las pantallas abren el simulador propio del cliente falso
    pasar(o, "PAYMENT_PENDING");
    guardar(datos);
    return { orden: publica(o) };
  },

  async rechazar(codigo, k) {
    await espera();
    const datos = leer();
    const o = buscar(datos, codigo);
    exigirRol(o, k, "vendedor");
    pasar(o, "REJECTED_BY_SELLER");
    guardar(datos);
    return { orden: publica(o) };
  },

  async sincronizar(codigo) {
    await espera();
    const datos = leer();
    const o = buscar(datos, codigo);
    if (o.estado === "PAYMENT_PENDING" && o.cobro) {
      if (o.cobro.estado === "pagado" && o.cobro.pagadorRut === o.compradorRut) {
        pasar(o, "FUNDED_ESCROW", "Pago recibido y retenido");
        guardar(datos);
      } else if (o.cobro.pagadorRut && o.cobro.pagadorRut !== o.compradorRut) {
        throw new ErrorCliente("PAGADOR_DISTINTO", "El pago lo intentó otro RUT. La orden no avanza.");
      }
    }
    return { orden: publica(o) };
  },

  async generarQr(codigo, k) {
    await espera();
    const datos = leer();
    const o = buscar(datos, codigo);
    exigirRol(o, k, "comprador");
    if (o.estado !== "FUNDED_ESCROW") throw new ErrorCliente("ESTADO_INVALIDO", "El QR solo existe cuando la plata está retenida.");
    o.qrToken = aleatorio(8);
    o.qrExpiraEn = new Date(Date.now() + REGLAS.QR_MINUTOS * 60_000).toISOString();
    guardar(datos);
    return { token: o.qrToken, expiraEn: o.qrExpiraEn };
  },

  async liberar(codigo, k, token) {
    await espera();
    const datos = leer();
    const o = buscar(datos, codigo);
    exigirRol(o, k, "vendedor");
    if (o.estado !== "FUNDED_ESCROW") {
      throw new ErrorCliente("ESTADO_INVALIDO", "Esta orden ya fue liberada o no está lista para liberar.");
    }
    if (!o.qrToken || token !== o.qrToken) throw new ErrorCliente("QR_INVALIDO", "Ese código no corresponde a esta orden.");
    if (!o.qrExpiraEn || Date.parse(o.qrExpiraEn) < Date.now()) {
      throw new ErrorCliente("QR_EXPIRADO", "El QR expiró. Pide al comprador que genere otro.");
    }
    pasar(o, "QR_VERIFIED");
    pasar(o, "ESCROW_RELEASED");
    o.payoutId = o.payoutId ?? `PAYOUT-${o.codigo}`;
    o.liberadaEn = ahora();
    pasar(o, "PAID_OUT", "Depositado al vendedor");
    o.qrToken = undefined;
    guardar(datos);
    const comprobante: Comprobante = {
      codigoOrden: o.codigo,
      netoVendedorClp: o.netoVendedorClp,
      comisionClp: o.comisionClp,
      payoutId: o.payoutId,
      cuentaVendedorResumen: resumenCuenta(o.cuentaVendedor) ?? "",
      fecha: o.liberadaEn,
    };
    return { orden: publica(o), comprobante };
  },

  async cancelar(codigo, k) {
    await espera();
    const datos = leer();
    const o = buscar(datos, codigo);
    rolDe(o, k);
    pasar(o, "CANCELLED");
    guardar(datos);
    return { orden: publica(o) };
  },

  async devolver(codigo, k) {
    await espera();
    const datos = leer();
    const o = buscar(datos, codigo);
    exigirRol(o, k, "comprador");
    if (o.estado !== "FUNDED_ESCROW") throw new ErrorCliente("ESTADO_INVALIDO", "Solo se puede anular con devolución cuando la plata está retenida.");
    o.qrToken = undefined;
    pasar(o, "REFUND_PENDING", "El comprador anuló la compra antes de la entrega");
    pasar(o, "REFUNDED", "Plata devuelta al comprador");
    guardar(datos);
    return { orden: publica(o) };
  },

  async listarBancos() {
    await espera();
    return BANCOS_FALSOS;
  },

  async pagarFalso(codigo, pagadorRut) {
    await espera();
    const datos = leer();
    const o = buscar(datos, codigo);
    if (o.estado !== "PAYMENT_PENDING" || !o.cobro) throw new ErrorCliente("ESTADO_INVALIDO", "Esta orden no está esperando pago.");
    if (!rutEsValido(pagadorRut)) throw new ErrorCliente("RUT_INVALIDO", "Ese RUT no es válido.");
    const rut = normalizarRut(pagadorRut);
    o.cobro = rut === o.compradorRut ? { estado: "pagado", pagadorRut: rut } : { estado: "rechazado", pagadorRut: rut };
    guardar(datos);
  },
};
