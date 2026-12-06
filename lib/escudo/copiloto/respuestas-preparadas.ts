// Copiloto Pyme · Rol B (Miguel): respuestas PREPARADAS.
// Se usan cuando no hay MISTRAL_API_KEY o cuando Mistral falla: así la demo nunca se cae.
// Responden con los números reales del paquete (Rol A), no con cifras inventadas.

import {
  AVISO_ORIENTACION,
  FUENTES,
  PREGUNTAS_EJEMPLO,
  type Fuente,
  type IdPregunta,
  type MensajeChat,
  type PaqueteCopiloto,
  type RespuestaCopiloto,
} from "./contratos";

export const clp = (n: number) => `$${Math.round(n).toLocaleString("es-CL")}`;

function quitarTildes(s: string): string {
  return s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
}

/** Palabras que llevan a cada pregunta de ejemplo cuando el vendedor escribe con sus palabras. */
const PALABRAS: Record<IdPregunta, string[]> = {
  iva: ["iva", "impuesto"],
  inicio: ["inicio", "actividades", "formaliz", "conviene"],
  techo: ["techo", "limite", "tope", "maximo"],
  fechas: ["fecha", "calendario", "cuando", "plazo", "f29", "vence"],
  siguiente: ["siguiente", "paso", "que hago", "que me falta", "ruta"],
};

/** Qué pregunta de ejemplo calza con el texto (exacta o por palabras). null si ninguna. */
export function detectarPregunta(texto: string): IdPregunta | null {
  const limpio = texto.trim();
  const exacta = PREGUNTAS_EJEMPLO.find((q) => q.texto === limpio);
  if (exacta) return exacta.id;
  const t = quitarTildes(limpio);
  for (const q of PREGUNTAS_EJEMPLO) {
    if (PALABRAS[q.id].some((p) => t.includes(p))) return q.id;
  }
  return null;
}

export function ultimaPreguntaDelVendedor(mensajes: MensajeChat[]): string {
  return [...mensajes].reverse().find((m) => m.rol === "vendedor")?.texto.trim() ?? "";
}

function textoYFuentes(id: IdPregunta, p: PaqueteCopiloto): { texto: string; fuentes: Fuente[] } {
  const r = p.resumen;
  const esPyme = r.nivel === "PYME";
  switch (id) {
    case "iva": {
      const base = `Este mes llevas ${r.mes.ventas} venta(s) por ${clp(r.mes.montoClp)}. El IVA incluido en ese monto es de unos ${clp(r.ivaEstimadoClp)} (es una estimación: ${clp(r.mes.montoClp)} × 19/119).`;
      if (!esPyme) {
        return {
          texto: `${base} Como vendes de forma ocasional y sin inicio de actividades, todavía no declaras IVA. Si pasas a Modo Pyme, lo declararías cada mes en el F29.`,
          fuentes: [FUENTES.sii, FUENTES.inicioActividades],
        };
      }
      const anticipo =
        r.ventasConAnticipoIva > 0
          ? ` Ojo: ${r.ventasConAnticipoIva} venta(s) quedaron con anticipo de IVA pendiente porque tu situación en el SII no está al día.`
          : "";
      return {
        texto: `${base} Como eres Pyme, lo declaras y pagas en el F29 el día 20 del mes siguiente.${anticipo}`,
        fuentes: [FUENTES.sii],
      };
    }
    case "inicio": {
      if (esPyme) {
        return {
          texto: "Ya eres Pyme: tu inicio de actividades está registrado. Ahora lo importante es emitir boleta en cada venta y declarar el F29 cada mes.",
          fuentes: [FUENTES.inicioActividades, FUENTES.sii],
        };
      }
      const techo = r.techo;
      const quedan = techo
        ? `Este mes te quedan ${techo.quedanVentas} venta(s) o ${clp(techo.quedaMontoClp)} antes del techo.`
        : "";
      const consejo =
        techo && (techo.quedanVentas <= 1 || techo.quedaMontoClp <= techo.limiteMontoClp * 0.3)
          ? "Estás cerca del límite: si vendes seguido, te conviene dar inicio de actividades y pasar a Modo Pyme."
          : "Si solo vendes de vez en cuando, puedes seguir así. Si empiezas a vender seguido, conviene dar inicio de actividades.";
      return {
        texto: `${quedan} ${consejo} El inicio de actividades es gratis y se hace en línea en el SII.`.trim(),
        fuentes: [FUENTES.inicioActividades],
      };
    }
    case "techo": {
      if (esPyme || !r.techo) {
        return {
          texto: "Como eres Pyme, no tienes techo de ventas en el Escudo: puedes vender lo que necesites, con boleta y declarando tu IVA.",
          fuentes: [FUENTES.sii],
        };
      }
      const t = r.techo;
      return {
        texto: `Tu techo es de ${t.limiteVentas} ventas o ${clp(t.limiteMontoClp)} al mes (es una regla del Escudo, no del SII). Te quedan ${t.quedanVentas} venta(s) o ${clp(t.quedaMontoClp)}. Si llegas al techo, la app te pide pasar a Modo Pyme para seguir vendiendo. Tus ventas anteriores no se pierden.`,
        fuentes: [FUENTES.inicioActividades],
      };
    }
    case "fechas": {
      if (p.calendario.length === 0) {
        return { texto: "Por ahora no tienes fechas próximas que recordar.", fuentes: [FUENTES.sii] };
      }
      const lineas = p.calendario
        .slice(0, 4)
        .map((f) => `${f.fecha} (en ${f.diasQueFaltan} día(s)): ${f.titulo}.`)
        .join(" ");
      return { texto: `Estas son tus próximas fechas: ${lineas}`, fuentes: unicas(p.calendario.map((f) => f.fuente)) };
    }
    case "siguiente": {
      const paso = p.ruta.find((x) => !x.hecho);
      if (!paso) {
        return { texto: "¡Completaste toda la ruta de formalización! Sigue declarando tu F29 cada mes.", fuentes: [FUENTES.sii] };
      }
      const hechos = p.ruta.filter((x) => x.hecho).length;
      return {
        texto: `Llevas ${hechos} de ${p.ruta.length} pasos. Tu siguiente paso es: ${paso.titulo}. ${paso.explicacion}`,
        fuentes: [paso.fuente],
      };
    }
  }
}

function unicas(fuentes: Fuente[]): Fuente[] {
  const vistas = new Set<string>();
  return fuentes.filter((f) => (vistas.has(f.url) ? false : (vistas.add(f.url), true)));
}

/** Respuesta preparada para una pregunta de ejemplo, con los números del paquete. */
export function respuestaPreparadaPara(id: IdPregunta, p: PaqueteCopiloto): RespuestaCopiloto {
  const { texto, fuentes } = textoYFuentes(id, p);
  return { texto, fuentes: unicas(fuentes), origen: "PREPARADA", aviso: AVISO_ORIENTACION };
}

/** Respuesta preparada para el último mensaje del vendedor. Si no calza con nada, ofrece las preguntas de ejemplo. */
export function respuestaPreparada(mensajes: MensajeChat[], p: PaqueteCopiloto): RespuestaCopiloto {
  const id = detectarPregunta(ultimaPreguntaDelVendedor(mensajes));
  if (id) return respuestaPreparadaPara(id, p);
  return {
    texto:
      "Puedo ayudarte con tus ventas, tu IVA, tu techo de ventas, tus fechas y tu ruta para formalizarte. Prueba con una de estas: " +
      PREGUNTAS_EJEMPLO.map((q) => `"${q.texto}"`).join(", ") +
      ".",
    fuentes: [],
    origen: "PREPARADA",
    aviso: AVISO_ORIENTACION,
  };
}
