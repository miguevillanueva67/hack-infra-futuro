// Copiloto Pyme · cliente FALSO (paso 0). Sirve para que las pantallas (Rol D) y las pruebas
// de los otros roles avancen sin esperar a nadie. No llama a Mistral ni a ElevenLabs.
// Los números son de un vendedor ficticio: ocasional, cerca del techo del mes.

import {
  AVISO_ORIENTACION,
  FUENTES,
  PREGUNTAS_EJEMPLO,
  type ClienteCopiloto,
  type IdPregunta,
  type MensajeChat,
  type PaqueteCopiloto,
  type RespuestaCopiloto,
} from "./contratos";

/** Paquete de ejemplo con la forma exacta del contrato. Úsalo en pruebas y pantallas. */
export const PAQUETE_EJEMPLO: PaqueteCopiloto = {
  resumen: {
    periodo: "2026-12",
    nivel: "C2C_OCASIONAL",
    mes: { ventas: 4, montoClp: 714_000, comisionClp: 17_850, netoClp: 696_150 },
    semana: { ventas: 2, montoClp: 238_000, netoClp: 232_050 },
    techo: { limiteVentas: 5, limiteMontoClp: 1_000_000, quedanVentas: 1, quedaMontoClp: 286_000 },
    declaro: true,
    cumplimiento: "SIN_REVISAR",
    ventasConAnticipoIva: 0,
    ivaEstimadoClp: 114_000,
  },
  ruta: [
    {
      id: "DECLARACION",
      titulo: "Declarar que vendes de forma ocasional",
      explicacion: "Ya lo hiciste: puedes vender hasta 5 veces o $1.000.000 al mes sin inicio de actividades.",
      hecho: true,
      fuente: FUENTES.inicioActividades,
    },
    {
      id: "CUMPLIMIENTO",
      titulo: "Revisar tu situación en el SII",
      explicacion: "Comprobamos que estés al día con tus impuestos antes de pasar a Pyme.",
      hecho: false,
      fuente: FUENTES.sii,
    },
    {
      id: "INICIO_ACTIVIDADES",
      titulo: "Dar inicio de actividades",
      explicacion: "Es avisarle al SII que vendes de forma habitual. Es gratis y se hace en línea.",
      hecho: false,
      fuente: FUENTES.inicioActividades,
    },
    {
      id: "BOLETA",
      titulo: "Emitir boletas electrónicas",
      explicacion: "Con inicio de actividades, cada venta lleva su boleta. El SII tiene un sistema gratis.",
      hecho: false,
      fuente: FUENTES.sii,
    },
    {
      id: "PRIMER_F29",
      titulo: "Declarar tu primer F29",
      explicacion: "Cada mes informas tus ventas y pagas el IVA en el formulario 29.",
      hecho: false,
      fuente: FUENTES.sii,
    },
  ],
  calendario: [
    {
      fecha: "2026-12-20",
      titulo: "F29 de noviembre",
      detalle: "Solo si ya tienes inicio de actividades: declarar y pagar el IVA del mes anterior.",
      diasQueFaltan: 14,
      fuente: FUENTES.sii,
    },
    {
      fecha: "2026-12-31",
      titulo: "Se reinicia tu techo de ventas",
      detalle: "El 1 de enero vuelves a tener 5 ventas o $1.000.000 disponibles.",
      diasQueFaltan: 25,
      fuente: FUENTES.inicioActividades,
    },
  ],
};

const clp = (n: number) => `$${n.toLocaleString("es-CL")}`;

/** Respuestas de muestra para las preguntas de un toque. Miguel hace las definitivas en respuestas-preparadas.ts. */
export function respuestaDeMuestra(id: IdPregunta, p: PaqueteCopiloto): RespuestaCopiloto {
  const r = p.resumen;
  const textos: Record<IdPregunta, string> = {
    iva: `Este mes vendiste ${clp(r.mes.montoClp)}. El IVA incluido sería unos ${clp(r.ivaEstimadoClp)}, pero como vendes de forma ocasional todavía no lo declaras.`,
    inicio: r.techo
      ? `Te quedan ${r.techo.quedanVentas} venta(s) o ${clp(r.techo.quedaMontoClp)} este mes. Si vendes seguido, conviene dar inicio de actividades y pasar a Modo Pyme.`
      : "Ya eres Pyme: tu inicio de actividades está registrado.",
    techo: "Si llegas al techo, la app te pide pasar a Modo Pyme para seguir vendiendo. Tus ventas anteriores no se pierden.",
    fechas: p.calendario.map((f) => `${f.fecha}: ${f.titulo}`).join(". ") + ".",
    siguiente: `Tu siguiente paso: ${p.ruta.find((x) => !x.hecho)?.titulo ?? "¡ya completaste la ruta!"}.`,
  };
  return { texto: textos[id], fuentes: [FUENTES.sii], origen: "PREPARADA", aviso: AVISO_ORIENTACION };
}

function ultimaPregunta(mensajes: MensajeChat[]): string {
  return [...mensajes].reverse().find((m) => m.rol === "vendedor")?.texto.trim() ?? "";
}

export const clienteCopilotoFalso: ClienteCopiloto = {
  async resumen() {
    return structuredClone(PAQUETE_EJEMPLO);
  },
  async chat(_codigo, _k, mensajes) {
    const texto = ultimaPregunta(mensajes);
    const pregunta = PREGUNTAS_EJEMPLO.find((q) => q.texto === texto);
    if (pregunta) return respuestaDeMuestra(pregunta.id, PAQUETE_EJEMPLO);
    return {
      texto: "Soy tu copiloto de prueba. Toca una de las preguntas de ejemplo para ver una respuesta.",
      fuentes: [],
      origen: "PREPARADA",
      aviso: AVISO_ORIENTACION,
    };
  },
  async voz() {
    return { modo: "NAVEGADOR" };
  },
};
