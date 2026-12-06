// Copiloto Pyme · Rol B (Miguel): el CEREBRO con Mistral AI.
// Cumple ResponderCopiloto (contratos.ts). La IA nunca ve la orden ni datos personales:
// solo el texto del vendedor (limpio de RUT, correos y números de cuenta) y los números del paquete.
// Sin MISTRAL_API_KEY, o si Mistral falla, responde con respuestas preparadas.

import {
  AVISO_ORIENTACION,
  FUENTES,
  HERRAMIENTAS_IA,
  LIMITES_COPILOTO,
  TASA_IVA,
  type Fuente,
  type HerramientaIA,
  type MensajeChat,
  type PaqueteCopiloto,
  type ResponderCopiloto,
  type RespuestaCopiloto,
} from "./contratos";
import { respuestaPreparada } from "./respuestas-preparadas";

export const URL_MISTRAL = "https://api.mistral.ai/v1/chat/completions";
export const MODELO_MISTRAL = "mistral-small-latest";
/** Máximo de vueltas de herramientas antes de exigir la respuesta final. */
const MAX_VUELTAS = 3;
const TIEMPO_MAXIMO_MS = 20_000;

export const INSTRUCCIONES_IA = `Eres el Copiloto Pyme del Escudo de Pago, una app chilena para vender seguro por WhatsApp o Instagram.
Acompañas a un vendedor (persona o pyme) a entender sus ventas, su IVA, su techo de ventas y cómo formalizarse.

Reglas:
- Responde en español de Chile, simple y cercano. Frases cortas. Máximo 4 frases. Sin jerga ni tecnicismos.
- Escribe texto plano: sin asteriscos, sin negritas, sin títulos ni listas con viñetas.
- Para cualquier número del vendedor (ventas, montos, IVA, techo, fechas, pasos) usa SIEMPRE las herramientas ver_resumen, ver_iva, ver_calendario o ver_ruta. Nunca inventes cifras.
- Escribe los montos en pesos chilenos así: $714.000.
- El IVA estimado es solo una orientación. Un vendedor ocasional (sin inicio de actividades) no declara IVA; una Pyme lo declara en el F29 el día 20 del mes siguiente.
- El techo de 5 ventas o $1.000.000 al mes es una regla del Escudo, no del SII.
- Si te preguntan algo que no tiene que ver con las ventas, impuestos o la formalización del vendedor, di amablemente que solo puedes ayudar con eso.
- No pidas ni repitas RUT, nombres, correos ni números de cuenta.
- No puedes mover plata ni cambiar nada en la app: solo lees y explicas.
- No agregues el aviso de "orientación" ni enlaces: la app los muestra aparte.`;

const DESCRIPCIONES: Record<HerramientaIA, string> = {
  ver_resumen: "Ventas del vendedor en el mes y en la semana, su nivel (ocasional o Pyme), su techo de ventas y su situación en el SII.",
  ver_iva: "IVA estimado incluido en las ventas del mes y si tiene ventas con anticipo de IVA pendiente.",
  ver_calendario: "Próximas fechas tributarias del vendedor (por ejemplo el F29) y cuántos días faltan.",
  ver_ruta: "Los 5 pasos de la ruta de formalización y cuáles ya hizo.",
};

const HERRAMIENTAS_MISTRAL = HERRAMIENTAS_IA.map((name) => ({
  type: "function" as const,
  function: { name, description: DESCRIPCIONES[name], parameters: { type: "object", properties: {} } },
}));

// ───────────────────────── Datos personales fuera ─────────────────────────

const RUT = /\b\d{1,2}\.?\d{3}\.?\d{3}\s*-\s*[\dkK]\b/g;
const CORREO = /[\w.+-]+@[\w-]+(\.[\w-]+)+/g;
/** 9 o más dígitos seguidos (con espacios o guiones): cuentas, teléfonos, RUT sin formato. No toma fechas ni "$1.000.000". */
const NUMERO_LARGO = /\+?(?<![\d-])(?:\d[\s-]?){8,}\d(?![\d-])/g;
const PATRONES_PERSONALES: RegExp[] = [RUT, CORREO, NUMERO_LARGO];

/** Reemplaza RUT, correos y números largos (cuentas, teléfonos) por "[dato oculto]". */
export function ocultarDatosPersonales(texto: string): string {
  return PATRONES_PERSONALES.reduce((t, re) => t.replace(re, "[dato oculto]"), texto);
}

function calza(re: RegExp, texto: string): boolean {
  re.lastIndex = 0;
  const hay = re.test(texto);
  re.lastIndex = 0;
  return hay;
}

/** true si el texto parece llevar un RUT, un correo o un número de cuenta. */
export function tieneDatosPersonales(texto: string): boolean {
  return PATRONES_PERSONALES.some((re) => calza(re, texto));
}

/**
 * Última barrera antes de enviar: los textos del chat no pueden llevar nada personal,
 * y los resultados de herramientas (montos que pueden ser grandes) no pueden llevar RUT ni correos.
 */
export function historialSeguro(historial: { role: string; content: unknown }[]): boolean {
  return historial.every((m) => {
    if (m.role === "system") return true;
    const texto = typeof m.content === "string" ? m.content : JSON.stringify(m.content ?? "");
    return m.role === "tool" ? !calza(RUT, texto) && !calza(CORREO, texto) : !tieneDatosPersonales(texto);
  });
}

/**
 * Lo que devuelve cada herramienta. Se copian SOLO campos de números y estados,
 * campo por campo: si el paquete trae algo de más, no viaja a Mistral.
 */
export function resultadoHerramienta(nombre: string, p: PaqueteCopiloto): Record<string, unknown> {
  const r = p.resumen;
  switch (nombre) {
    case "ver_resumen":
      return {
        periodo: r.periodo,
        nivel: r.nivel === "PYME" ? "PYME" : "OCASIONAL",
        mes: { ventas: r.mes.ventas, montoClp: r.mes.montoClp, comisionClp: r.mes.comisionClp, netoClp: r.mes.netoClp },
        semana: { ventas: r.semana.ventas, montoClp: r.semana.montoClp, netoClp: r.semana.netoClp },
        techo: r.techo
          ? {
              limiteVentas: r.techo.limiteVentas,
              limiteMontoClp: r.techo.limiteMontoClp,
              quedanVentas: r.techo.quedanVentas,
              quedaMontoClp: r.techo.quedaMontoClp,
            }
          : "SIN_TECHO (es Pyme)",
        declaroVentaOcasional: r.declaro,
        situacionSii: r.cumplimiento,
      };
    case "ver_iva":
      return {
        montoVentasMesClp: r.mes.montoClp,
        ivaEstimadoClp: r.ivaEstimadoClp,
        tasaIva: TASA_IVA,
        calculo: "monto × 19/119 (estimado)",
        declaraIva: r.nivel === "PYME",
        ventasConAnticipoIvaPendiente: r.ventasConAnticipoIva,
      };
    case "ver_calendario":
      return {
        fechas: p.calendario.map((f) => ({ fecha: f.fecha, titulo: f.titulo, detalle: f.detalle, diasQueFaltan: f.diasQueFaltan })),
      };
    case "ver_ruta":
      return {
        pasos: p.ruta.map((x, i) => ({ orden: i + 1, titulo: x.titulo, explicacion: x.explicacion, hecho: x.hecho })),
      };
    default:
      return { error: "Herramienta desconocida." };
  }
}

function fuentesDeHerramienta(nombre: string, p: PaqueteCopiloto): Fuente[] {
  switch (nombre) {
    case "ver_calendario":
      return p.calendario.map((f) => f.fuente);
    case "ver_ruta":
      return p.ruta.map((x) => x.fuente);
    case "ver_resumen":
      return p.resumen.nivel === "PYME" ? [FUENTES.sii] : [FUENTES.inicioActividades];
    default:
      return [FUENTES.sii];
  }
}

function unicas(fuentes: Fuente[]): Fuente[] {
  const vistas = new Set<string>();
  return fuentes.filter((f) => (vistas.has(f.url) ? false : (vistas.add(f.url), true)));
}

/** Últimos mensajes, recortados y sin datos personales, con los roles de Mistral. */
export function mensajesParaMistral(mensajes: MensajeChat[]): { role: "user" | "assistant"; content: string }[] {
  return mensajes
    .filter((m) => m.texto.trim().length > 0)
    .slice(-LIMITES_COPILOTO.maxMensajes)
    .map((m) => ({
      role: m.rol === "vendedor" ? ("user" as const) : ("assistant" as const),
      content: ocultarDatosPersonales(m.texto.slice(0, LIMITES_COPILOTO.maxCaracteres)),
    }));
}

// ───────────────────────── Llamada a Mistral ─────────────────────────

interface LlamadaHerramienta {
  id: string;
  type?: string;
  function: { name: string; arguments?: string | Record<string, unknown> };
}

interface MensajeMistral {
  role: "system" | "user" | "assistant" | "tool";
  content: string | null | { type: string; text?: string }[];
  tool_calls?: LlamadaHerramienta[];
  tool_call_id?: string;
  name?: string;
}

function textoDe(content: MensajeMistral["content"]): string {
  if (typeof content === "string") return content;
  if (Array.isArray(content)) return content.map((c) => (typeof c?.text === "string" ? c.text : "")).join("");
  return "";
}

/** Quita marcas de formato (negritas, títulos, viñetas) para que el chat muestre texto limpio. */
export function textoPlano(texto: string): string {
  return texto
    .replace(/\*\*(.+?)\*\*/g, "$1")
    .replace(/__(.+?)__/g, "$1")
    .replace(/^#{1,6}\s+/gm, "")
    .replace(/^[ \t]*[-*•][ \t]+/gm, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export interface OpcionesMistral {
  apiKey?: string;
  fetch?: typeof fetch;
  modelo?: string;
}

/** Crea el cerebro. Las pruebas le pasan un fetch falso para no gastar créditos. */
export function crearResponderMistral(opciones: OpcionesMistral = {}): ResponderCopiloto {
  return async (mensajes, paquete) => {
    const apiKey = opciones.apiKey ?? process.env.MISTRAL_API_KEY ?? "";
    if (!apiKey.trim()) return respuestaPreparada(mensajes, paquete);
    try {
      return await conversarConMistral(mensajes, paquete, apiKey.trim(), opciones.fetch ?? fetch, opciones.modelo ?? MODELO_MISTRAL);
    } catch (e) {
      // Nunca se muestra el detalle (podría traer la clave en algún encabezado): solo el tipo de error.
      console.error("[copiloto] Mistral falló, se usa respuesta preparada:", e instanceof Error ? e.message.slice(0, 80) : typeof e);
      return respuestaPreparada(mensajes, paquete);
    }
  };
}

async function conversarConMistral(
  mensajes: MensajeChat[],
  paquete: PaqueteCopiloto,
  apiKey: string,
  fetchFn: typeof fetch,
  modelo: string,
): Promise<RespuestaCopiloto> {
  const historial: MensajeMistral[] = [{ role: "system", content: INSTRUCCIONES_IA }, ...mensajesParaMistral(mensajes)];
  if (historial.length === 1) throw new Error("sin mensajes del vendedor");
  const usadas = new Set<string>();

  for (let vuelta = 0; vuelta <= MAX_VUELTAS; vuelta++) {
    const ultima = vuelta === MAX_VUELTAS;
    const cuerpo = JSON.stringify({
      model: modelo,
      messages: historial,
      tools: HERRAMIENTAS_MISTRAL,
      tool_choice: ultima ? "none" : "auto",
      temperature: 0.3,
      max_tokens: 400,
    });
    // Última barrera: si algo personal se coló, no se envía.
    if (!historialSeguro(historial)) {
      throw new Error("el mensaje para Mistral parecía llevar datos personales");
    }
    const res = await fetchFn(URL_MISTRAL, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json", Authorization: `Bearer ${apiKey}` },
      body: cuerpo,
      signal: AbortSignal.timeout(TIEMPO_MAXIMO_MS),
    });
    if (!res.ok) throw new Error(`Mistral respondió HTTP ${res.status}`);
    const json = (await res.json()) as { choices?: { message?: MensajeMistral }[] };
    const msg = json.choices?.[0]?.message;
    if (!msg) throw new Error("respuesta de Mistral sin mensaje");

    const llamadas = msg.tool_calls ?? [];
    if (llamadas.length > 0 && !ultima) {
      historial.push({ role: "assistant", content: textoDe(msg.content), tool_calls: llamadas });
      for (const ll of llamadas) {
        const nombre = ll.function?.name ?? "";
        usadas.add(nombre);
        historial.push({
          role: "tool",
          name: nombre,
          tool_call_id: ll.id,
          content: JSON.stringify(resultadoHerramienta(nombre, paquete)),
        });
      }
      continue;
    }

    const texto = textoPlano(textoDe(msg.content));
    if (!texto) throw new Error("Mistral respondió sin texto");
    const fuentes = usadas.size > 0 ? [...usadas].flatMap((n) => fuentesDeHerramienta(n, paquete)) : [FUENTES.sii];
    return { texto, fuentes: unicas(fuentes), origen: "IA", aviso: AVISO_ORIENTACION };
  }
  throw new Error("Mistral no terminó de responder");
}

/** El cerebro listo para usar (lee MISTRAL_API_KEY de .env.local). */
export const responderCopiloto: ResponderCopiloto = crearResponderMistral();

// ───────────────────────── Límite de mensajes ─────────────────────────

/** Límite de mensajes por minuto por link de vendedor (en memoria), para no gastar créditos. */
export function crearLimitador(maximoPorMinuto: number = LIMITES_COPILOTO.mensajesPorMinuto, ahora: () => number = Date.now) {
  const registro = new Map<string, number[]>();
  return {
    /** true si se permite; false si ya pasó el límite en el último minuto. */
    permitir(clave: string): boolean {
      const t = ahora();
      if (registro.size > 10_000) registro.clear();
      const recientes = (registro.get(clave) ?? []).filter((x) => t - x < 60_000);
      if (recientes.length >= maximoPorMinuto) {
        registro.set(clave, recientes);
        return false;
      }
      recientes.push(t);
      registro.set(clave, recientes);
      return true;
    },
  };
}
