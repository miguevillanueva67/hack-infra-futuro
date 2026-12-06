// Reglas de la versión 2: Nivel 1 reforzado (declaración + techo) y Modo Pyme
// (inicio de actividades, cumplimiento tributario y verificación, todo SIMULADO).

import {
  ErrorEscudo,
  REGLAS,
  type EstadoOrden,
  type Orden,
} from "../contratos";
import {
  TEXTO_DECLARACION,
  type DatosPyme,
  type PerfilVendedor,
  type ResumenVentas,
  type UsoDelMes,
  type VentaResumida,
} from "../contratos-v2";
import { normalizarRut, rutEsValido } from "../rut";
import { consultarSituacionSimulada, semestreDe } from "./sii-simulado";
import type { RepositorioVendedores } from "./vendedores";

/** Mismos estados que cuentan para el techo en la versión 1. */
export const ESTADOS_QUE_CUENTAN: readonly EstadoOrden[] = [
  "SELLER_ACCEPTED",
  "PAYMENT_PENDING",
  "FUNDED_ESCROW",
  "QR_VERIFIED",
  "ESCROW_RELEASED",
  "PAID_OUT",
  "PAYOUT_FAILED",
];

export function mismoMes(a: Date, b: Date): boolean {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth();
}

/** Ventas del vendedor que cuentan para el techo, en el mes de `hoy`. `excepto` deja fuera una orden. */
export function ventasDelMes(rut: string, ordenes: Orden[], hoy: Date, excepto?: string): Orden[] {
  return ordenes.filter(
    (o) =>
      o.codigo !== excepto &&
      o.vendedorRut === rut &&
      ESTADOS_QUE_CUENTAN.includes(o.estado) &&
      mismoMes(new Date(o.creadaEn), hoy),
  );
}

export function calcularUso(delMes: Orden[]): UsoDelMes {
  const montoClp = delMes.reduce((s, o) => s + o.montoClp, 0);
  return {
    ventas: delMes.length,
    montoClp,
    limiteVentas: REGLAS.LIMITE_C2C_VENTAS_MES,
    limiteMontoClp: REGLAS.LIMITE_C2C_MONTO_MES_CLP,
    quedanVentas: Math.max(0, REGLAS.LIMITE_C2C_VENTAS_MES - delMes.length),
  };
}

/**
 * ¿Puede este vendedor aceptar una venta de `montoClp`? Lanza el error que corresponda.
 * - C2C sin declaración → DECLARACION_REQUERIDA (la ley exige la declaración).
 * - C2C que supera el techo → LIMITE_C2C ("pasa a Modo Pyme").
 * - PYME → nunca bloquea (si no está al día, la venta queda marcada con anticipo de IVA pendiente).
 */
export function requisitoParaVender(perfil: PerfilVendedor | undefined, delMes: Orden[], montoClp: number): void {
  if (perfil?.nivel === "PYME") return;
  if (!perfil?.declaracionNoObligado) {
    throw new ErrorEscudo(
      "DECLARACION_REQUERIDA",
      "Para vender en modo ocasional debes declarar que vendes algo propio y usado de forma esporádica.",
    );
  }
  const uso = calcularUso(delMes);
  if (uso.ventas >= uso.limiteVentas || uso.montoClp + montoClp > uso.limiteMontoClp) {
    throw new ErrorEscudo("LIMITE_C2C", "Superaste el límite de venta ocasional: pasa a Modo Pyme");
  }
}

/** Pyme que no está al día: sus ventas desde que pasó a Pyme quedan con "anticipo de IVA pendiente". */
export function anticipoIvaPendiente(perfil: PerfilVendedor | undefined, orden: Orden): boolean {
  if (perfil?.nivel !== "PYME" || perfil.cumplimiento?.estado !== "NO_AL_DIA") return false;
  const desde = perfil.pyme?.verificadoEn;
  return !desde || orden.creadaEn >= desde;
}

export interface OpcionesPyme {
  ahora?: () => Date;
}

export function crearServicioPyme(repo: RepositorioVendedores, opciones: OpcionesPyme = {}) {
  const ahora = opciones.ahora ?? (() => new Date());

  function perfilDe(rutEntrada: string): PerfilVendedor {
    const rut = normalizarRut(rutEntrada);
    const existente = repo.obtener(rut);
    if (existente) return existente;
    const en = ahora().toISOString();
    return { rut, nivel: "C2C_OCASIONAL", creadoEn: en, actualizadoEn: en };
  }

  return {
    perfilDe,

    nivelDe(rut: string) {
      return perfilDe(rut).nivel;
    },

    /** Nivel 1: guarda la declaración de "no necesito inicio de actividades". */
    registrarDeclaracion(rut: string): PerfilVendedor {
      const perfil = perfilDe(rut);
      if (perfil.declaracionNoObligado) return perfil;
      return repo.guardar({ ...perfil, declaracionNoObligado: { aceptadaEn: ahora().toISOString(), texto: TEXTO_DECLARACION } });
    },

    /** Modo Pyme, paso 1: datos de inicio de actividades (validación local; NO se consulta al SII). */
    solicitarPyme(rut: string, datos: DatosPyme): PerfilVendedor {
      const perfil = perfilDe(rut);
      if (perfil.nivel === "PYME") throw new ErrorEscudo("YA_ES_PYME", "Ya estás en Modo Pyme.");
      const nombre = String(datos.nombreORazonSocial ?? "").trim();
      const rutContribuyente = normalizarRut(String(datos.rutContribuyente ?? ""));
      const giro = String(datos.giro ?? "").trim();
      const fecha = String(datos.fechaInicioActividades ?? "");
      const fechaOk = /^\d{4}-\d{2}-\d{2}$/.test(fecha) && !Number.isNaN(Date.parse(fecha)) && fecha <= ahora().toISOString().slice(0, 10);
      if (!nombre || !rutEsValido(rutContribuyente) || !giro || !fechaOk) {
        throw new ErrorEscudo("DATOS_PYME_INVALIDOS", "Revisa los datos: nombre, RUT válido, giro y una fecha de inicio que no sea futura.");
      }
      return repo.guardar({
        ...perfil,
        pyme: {
          nombreORazonSocial: nombre.slice(0, 120),
          rutContribuyente,
          giro: giro.slice(0, 120),
          fechaInicioActividades: fecha,
          solicitadaEn: ahora().toISOString(),
          metodoVerificacion: "simulado",
        },
      });
    },

    /** Modo Pyme, paso 2 (y revisión semestral): situación tributaria, SIMULADA. */
    revisarCumplimiento(rut: string): PerfilVendedor {
      const perfil = perfilDe(rut);
      if (!perfil.pyme) throw new ErrorEscudo("VERIFICACION_PENDIENTE", "Primero ingresa tus datos de inicio de actividades.");
      const hoy = ahora();
      const r = consultarSituacionSimulada(perfil.pyme.rutContribuyente);
      return repo.guardar({
        ...perfil,
        cumplimiento: { estado: r.estado, revisadoEn: hoy.toISOString(), semestre: semestreDe(hoy), metodo: "simulado" },
      });
    },

    /** Modo Pyme, paso 3: verificación reforzada SIMULADA → pasa a PYME. */
    verificarIdentidad(rut: string): PerfilVendedor {
      const perfil = perfilDe(rut);
      if (perfil.nivel === "PYME") throw new ErrorEscudo("YA_ES_PYME", "Ya estás en Modo Pyme.");
      if (!perfil.pyme || !perfil.cumplimiento) {
        throw new ErrorEscudo("VERIFICACION_PENDIENTE", "Primero completa el inicio de actividades y la consulta de cumplimiento.");
      }
      return repo.guardar({ ...perfil, nivel: "PYME", pyme: { ...perfil.pyme, verificadoEn: ahora().toISOString() } });
    },

    usoDelMes(rut: string, ordenes: Orden[]): UsoDelMes {
      return calcularUso(ventasDelMes(normalizarRut(rut), ordenes, ahora()));
    },

    /** Revisión al aceptar una venta (la usa el enganche del servicio de órdenes). */
    revisarVenta(orden: Orden, ordenes: Orden[]): void {
      const perfil = repo.obtener(orden.vendedorRut);
      requisitoParaVender(perfil, ventasDelMes(orden.vendedorRut, ordenes, ahora(), orden.codigo), orden.montoClp);
    },

    /** "Mis ventas": conciliación del mes. */
    resumenVentas(rutEntrada: string, ordenes: Orden[]): ResumenVentas {
      const rut = normalizarRut(rutEntrada);
      const perfil = perfilDe(rut);
      const hoy = ahora();
      const delMesTodas = ordenes
        .filter((o) => o.vendedorRut === rut && mismoMes(new Date(o.creadaEn), hoy))
        .sort((a, b) => b.creadaEn.localeCompare(a.creadaEn));
      const ventas: VentaResumida[] = delMesTodas.map((o) => ({
        codigo: o.codigo,
        titulo: o.titulo,
        estado: o.estado,
        montoClp: o.montoClp,
        // Anulada con devolución: no hubo venta ni comisión.
        comisionClp: o.estado === "REFUNDED" || o.estado === "REFUND_PENDING" ? 0 : o.comisionClp,
        netoVendedorClp: o.estado === "REFUNDED" || o.estado === "REFUND_PENDING" ? 0 : o.netoVendedorClp,
        creadaEn: o.creadaEn,
        anticipoIvaPendiente: anticipoIvaPendiente(perfil, o),
      }));
      const pagadas = delMesTodas.filter((o) => o.estado === "PAID_OUT");
      return {
        rut,
        nivel: perfil.nivel,
        periodo: hoy.toISOString().slice(0, 7),
        uso: calcularUso(ventasDelMes(rut, ordenes, hoy)),
        totales: {
          ventas: pagadas.length,
          montoClp: pagadas.reduce((s, o) => s + o.montoClp, 0),
          comisionClp: pagadas.reduce((s, o) => s + o.comisionClp, 0),
          netoVendedorClp: pagadas.reduce((s, o) => s + o.netoVendedorClp, 0),
        },
        ventas,
        declaracionNoObligado: perfil.declaracionNoObligado,
        cumplimiento: perfil.cumplimiento,
      };
    },
  };
}

export type ServicioPyme = ReturnType<typeof crearServicioPyme>;

/** Texto libre seguro para CSV: sin separadores ni saltos, y sin fórmulas de Excel (=, +, -, @). */
export function celdaSegura(texto: string): string {
  const limpio = texto.replace(/[;\r\n"]/g, " ").trim();
  return /^[=+\-@]/.test(limpio) ? `'${limpio}` : limpio;
}

/** CSV de "Mis ventas" (separador ; para que Excel en español lo abra bien). */
export function ventasACsv(r: ResumenVentas): string {
  const filas = [
    ["codigo", "titulo", "estado", "monto_clp", "comision_clp", "neto_clp", "creada_en", "anticipo_iva_pendiente"],
    ...r.ventas.map((v) => [
      v.codigo,
      celdaSegura(v.titulo),
      v.estado,
      String(v.montoClp),
      String(v.comisionClp),
      String(v.netoVendedorClp),
      v.creadaEn,
      v.anticipoIvaPendiente ? "si" : "no",
    ]),
  ];
  return filas.map((f) => f.join(";")).join("\r\n") + "\r\n";
}
