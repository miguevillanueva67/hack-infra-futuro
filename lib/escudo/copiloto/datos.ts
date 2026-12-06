// Copiloto Pyme · Rol A (Renato): datos y cálculos que usa el copiloto.
// Sin IA: solo funciones puras. Arma el PaqueteCopiloto con lo que ya existe en la v2
// (ventas del mes, uso del techo, declaración y cumplimiento SIMULADO).
//
// REGLA DE ORO: nada de lo que sale de aquí lleva RUT, nombres, correos ni cuentas.
// Solo números y estados (ver ResumenPyme en contratos.ts).

import { REGLAS, type Orden } from "../contratos";
import type { PerfilVendedor } from "../contratos-v2";
import { anticipoIvaPendiente, calcularUso, mismoMes, ventasDelMes } from "../v2/pyme";
import {
  FUENTES,
  ORDEN_RUTA,
  TASA_IVA,
  type FechaTributaria,
  type IdPasoRuta,
  type PaqueteCopiloto,
  type PasoRuta,
  type ResumenPyme,
} from "./contratos";

const DIA_MS = 24 * 60 * 60 * 1000;

/** Día del mes en que vence el F29 (declaración y pago mensual de IVA, en línea). */
export const DIA_F29 = 20;

const MESES = [
  "enero", "febrero", "marzo", "abril", "mayo", "junio",
  "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre",
];

/** "Pagada" para el copiloto = la venta terminó y el vendedor recibió su plata (igual que el total de "Mis ventas"). */
const esPagada = (o: Orden) => o.estado === "PAID_OUT";

/** Anulada con devolución: no hubo venta. */
const esAnulada = (o: Orden) => o.estado === "REFUNDED" || o.estado === "REFUND_PENDING";

const dosDigitos = (n: number) => String(n).padStart(2, "0");

/** Fecha local en formato "2026-12-20". */
function fechaTexto(d: Date): string {
  return `${d.getFullYear()}-${dosDigitos(d.getMonth() + 1)}-${dosDigitos(d.getDate())}`;
}

/** Días completos entre hoy y una fecha (por calendario, sin contar horas). */
function diasEntre(hoy: Date, fecha: Date): number {
  const a = Date.UTC(hoy.getFullYear(), hoy.getMonth(), hoy.getDate());
  const b = Date.UTC(fecha.getFullYear(), fecha.getMonth(), fecha.getDate());
  return Math.round((b - a) / DIA_MS);
}

/**
 * IVA estimado que va INCLUIDO en un monto bruto: bruto × 19 / 119, redondeado.
 * Es solo una estimación para orientar (no considera IVA de compras ni otros ajustes).
 */
export function ivaEstimado(montoBrutoClp: number): number {
  if (!Number.isFinite(montoBrutoClp) || montoBrutoClp <= 0) return 0;
  const tasa = Math.round(TASA_IVA * 100); // 19, en enteros para no arrastrar decimales
  return Math.round((montoBrutoClp * tasa) / (100 + tasa));
}

/** IVA estimado de una lista de ventas (solo cuenta las pagadas). */
export function ivaEstimadoDeVentas(ordenes: Orden[]): number {
  return ivaEstimado(ordenes.filter(esPagada).reduce((s, o) => s + o.montoClp, 0));
}

/** Arma el ResumenPyme del vendedor. Solo números y estados: nunca el RUT. */
export function resumenPyme(perfil: PerfilVendedor, ordenes: Orden[], hoy: Date): ResumenPyme {
  const rut = perfil.rut;
  const propias = ordenes.filter((o) => o.vendedorRut === rut);

  const delMes = propias.filter((o) => mismoMes(new Date(o.creadaEn), hoy));
  const pagadasMes = delMes.filter(esPagada);
  const desde = hoy.getTime() - 7 * DIA_MS;
  const pagadasSemana = propias.filter((o) => {
    const t = new Date(o.creadaEn).getTime();
    return esPagada(o) && t >= desde && t <= hoy.getTime();
  });

  const montoMes = pagadasMes.reduce((s, o) => s + o.montoClp, 0);
  const uso = calcularUso(ventasDelMes(rut, ordenes, hoy));

  return {
    periodo: `${hoy.getFullYear()}-${dosDigitos(hoy.getMonth() + 1)}`,
    nivel: perfil.nivel,
    mes: {
      ventas: pagadasMes.length,
      montoClp: montoMes,
      comisionClp: pagadasMes.reduce((s, o) => s + o.comisionClp, 0),
      netoClp: pagadasMes.reduce((s, o) => s + o.netoVendedorClp, 0),
    },
    semana: {
      ventas: pagadasSemana.length,
      montoClp: pagadasSemana.reduce((s, o) => s + o.montoClp, 0),
      netoClp: pagadasSemana.reduce((s, o) => s + o.netoVendedorClp, 0),
    },
    techo:
      perfil.nivel === "PYME"
        ? null
        : {
            limiteVentas: uso.limiteVentas,
            limiteMontoClp: uso.limiteMontoClp,
            quedanVentas: uso.quedanVentas,
            quedaMontoClp: Math.max(0, uso.limiteMontoClp - uso.montoClp),
          },
    declaro: Boolean(perfil.declaracionNoObligado),
    cumplimiento: perfil.cumplimiento?.estado ?? "SIN_REVISAR",
    ventasConAnticipoIva: delMes.filter((o) => !esAnulada(o) && anticipoIvaPendiente(perfil, o)).length,
    ivaEstimadoClp: ivaEstimado(montoMes),
  };
}

/** Los 5 pasos de la ruta de formalización, con los ya hechos marcados según los datos de la app. */
export function rutaFormalizacion(perfil: PerfilVendedor): PasoRuta[] {
  const esPyme = perfil.nivel === "PYME";
  const alDia = perfil.cumplimiento?.estado === "AL_DIA";
  const noAlDia = perfil.cumplimiento?.estado === "NO_AL_DIA";
  const tieneInicio = Boolean(perfil.pyme?.fechaInicioActividades);
  // Si el SII (simulado) dice que una Pyme está al día, ya emite boletas y declara su F29.
  const pymeAlDia = esPyme && alDia;

  const pasos: Record<IdPasoRuta, Omit<PasoRuta, "id">> = {
    DECLARACION: {
      titulo: "Declarar que vendes de forma ocasional",
      explicacion: esPyme
        ? "Ya no la necesitas: como Pyme vendes sin techo."
        : perfil.declaracionNoObligado
          ? `Ya lo hiciste: puedes vender hasta ${REGLAS.LIMITE_C2C_VENTAS_MES} veces o $${REGLAS.LIMITE_C2C_MONTO_MES_CLP.toLocaleString("es-CL")} al mes sin inicio de actividades.`
          : "Es decir que vendes cosas propias y usadas de vez en cuando. Sin esto no puedes vender en modo ocasional.",
      hecho: esPyme || Boolean(perfil.declaracionNoObligado),
      fuente: FUENTES.inicioActividades,
    },
    CUMPLIMIENTO: {
      titulo: "Revisar tu situación en el SII",
      explicacion: alDia
        ? "Listo: el SII (simulado) dice que estás al día."
        : noAlDia
          ? "El SII (simulado) dice que tienes algo pendiente. Ponte al día para que tus ventas no queden con anticipo de IVA."
          : "Comprobamos que estés al día con tus impuestos antes de pasar a Pyme.",
      hecho: alDia,
      fuente: FUENTES.sii,
    },
    INICIO_ACTIVIDADES: {
      titulo: "Dar inicio de actividades",
      explicacion: tieneInicio
        ? "Listo: ya registraste tu inicio de actividades."
        : "Es avisarle al SII que vendes de forma habitual. Es gratis y se hace en línea.",
      hecho: tieneInicio,
      fuente: FUENTES.inicioActividades,
    },
    BOLETA: {
      titulo: "Emitir boletas electrónicas",
      explicacion: pymeAlDia
        ? "Como Pyme al día, ya entregas boleta por cada venta."
        : "Con inicio de actividades, cada venta lleva su boleta. El SII tiene un sistema gratis.",
      hecho: pymeAlDia,
      fuente: FUENTES.sii,
    },
    PRIMER_F29: {
      titulo: "Declarar tu primer F29",
      explicacion: pymeAlDia
        ? `Ya declaras tu F29: recuerda hacerlo cada mes, a más tardar el día ${DIA_F29}.`
        : `Cada mes informas tus ventas y pagas el IVA en el formulario 29, a más tardar el día ${DIA_F29}.`,
      hecho: pymeAlDia,
      fuente: FUENTES.sii,
    },
  };

  return ORDEN_RUTA.map((id) => ({ id, ...pasos[id] }));
}

/**
 * Próximas fechas tributarias desde `hoy`, ordenadas de la más cercana a la más lejana.
 * - F29: el día 20 de cada mes (declarar y pagar el IVA del mes anterior).
 * - Ocasional: el día en que se reinicia su techo de ventas (1 del mes siguiente).
 * - Pyme: la Operación Renta (F22), hasta el 30 de abril.
 */
export function calendario(hoy: Date, perfil?: Pick<PerfilVendedor, "nivel">): FechaTributaria[] {
  const esPyme = perfil?.nivel === "PYME";
  const fechas: FechaTributaria[] = [];

  // F29: este mes si aún no pasa el día 20; si ya pasó, el del mes siguiente.
  const f29 =
    hoy.getDate() <= DIA_F29
      ? new Date(hoy.getFullYear(), hoy.getMonth(), DIA_F29)
      : new Date(hoy.getFullYear(), hoy.getMonth() + 1, DIA_F29);
  const mesDeclarado = MESES[new Date(f29.getFullYear(), f29.getMonth() - 1, 1).getMonth()];
  fechas.push({
    fecha: fechaTexto(f29),
    titulo: `F29 de ${mesDeclarado}`,
    detalle: esPyme
      ? `Declarar y pagar el IVA de tus ventas de ${mesDeclarado}.`
      : "Solo si ya tienes inicio de actividades: declarar y pagar el IVA del mes anterior.",
    diasQueFaltan: diasEntre(hoy, f29),
    fuente: FUENTES.sii,
  });

  if (esPyme) {
    // Operación Renta: abril de cada año. Si ya pasó, la del año siguiente.
    const anio = hoy.getMonth() > 3 ? hoy.getFullYear() + 1 : hoy.getFullYear();
    const renta = new Date(anio, 3, 30);
    fechas.push({
      fecha: fechaTexto(renta),
      titulo: `Operación Renta ${anio} (F22)`,
      detalle: "Declaración anual de impuesto a la renta. Se hace en abril, en línea, en el SII.",
      diasQueFaltan: diasEntre(hoy, renta),
      fuente: FUENTES.sii,
    });
  } else {
    const reinicio = new Date(hoy.getFullYear(), hoy.getMonth() + 1, 1);
    fechas.push({
      fecha: fechaTexto(reinicio),
      titulo: "Se reinicia tu techo de ventas",
      detalle: `El 1 de ${MESES[reinicio.getMonth()]} vuelves a tener ${REGLAS.LIMITE_C2C_VENTAS_MES} ventas o $${REGLAS.LIMITE_C2C_MONTO_MES_CLP.toLocaleString("es-CL")} disponibles.`,
      diasQueFaltan: diasEntre(hoy, reinicio),
      fuente: FUENTES.inicioActividades,
    });
  }

  return fechas.sort((a, b) => a.fecha.localeCompare(b.fecha));
}

/** Todo lo que necesitan el chat y las pantallas. Sin RUT, nombres ni cuentas. */
export function paqueteCopiloto(perfil: PerfilVendedor, ordenes: Orden[], hoy: Date = new Date()): PaqueteCopiloto {
  return {
    resumen: resumenPyme(perfil, ordenes, hoy),
    ruta: rutaFormalizacion(perfil),
    calendario: calendario(hoy, perfil),
  };
}
