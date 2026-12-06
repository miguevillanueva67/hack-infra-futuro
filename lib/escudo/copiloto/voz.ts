// Copiloto Pyme · Rol C (Clemente): voz con ElevenLabs.
//
// - Texto a voz: la respuesta del copiloto y el resumen semanal se escuchan.
// - Voz a texto: el vendedor dicta su pregunta.
// - Modo sin clave: si no hay ELEVENLABS_API_KEY, se usa la voz y el dictado del navegador.
//
// Reglas: a ElevenLabs solo viaja el texto de la respuesta (montos y estados). Antes de enviarlo
// se borran RUT, correos y links por si acaso. El audio NUNCA se guarda en el servidor: pasa directo.

import { LIMITES_COPILOTO, RUTAS_COPILOTO, type ResultadoVoz, type ResumenPyme } from "./contratos";

// ───────────────────────── Textos (sirven en el servidor y en el navegador) ─────────────────────────

const clp = (n: number) => `$${Math.round(n).toLocaleString("es-CL")}`;
const plural = (n: number, uno: string, varios: string) => `${n} ${n === 1 ? uno : varios}`;

/** La frase del resumen de la semana. Solo números y estados: nada de RUT ni nombres. */
export function textoResumenSemanal(r: ResumenPyme): string {
  const partes: string[] = [];

  if (r.semana.ventas === 0) {
    partes.push("Esta semana no tuviste ventas pagadas.");
  } else {
    partes.push(
      `Esta semana vendiste ${clp(r.semana.montoClp)} en ${plural(r.semana.ventas, "venta", "ventas")} y te llegan ${clp(r.semana.netoClp)} después de la comisión.`,
    );
  }

  if (r.techo) {
    const { quedanVentas, quedaMontoClp } = r.techo;
    if (quedanVentas <= 0 || quedaMontoClp <= 0) {
      partes.push("Ya llegaste al techo del mes: para seguir vendiendo, pasa a Modo Pyme.");
    } else {
      partes.push(`Este mes te ${quedanVentas === 1 ? "queda" : "quedan"} ${plural(quedanVentas, "venta", "ventas")} o ${clp(quedaMontoClp)} antes del techo.`);
    }
  } else {
    partes.push("Como eres Pyme, no tienes techo de ventas.");
  }

  partes.push(`Tu IVA estimado del mes es ${clp(r.ivaEstimadoClp)}.`);
  if (r.ventasConAnticipoIva > 0) {
    partes.push(`Ojo: ${plural(r.ventasConAnticipoIva, "venta tiene", "ventas tienen")} anticipo de IVA pendiente.`);
  }
  partes.push("Es orientación, no asesoría tributaria.");
  return partes.join(" ");
}

/** Link para compartir un texto por WhatsApp (el vendedor elige a quién). */
export function linkWhatsApp(texto: string): string {
  return `https://wa.me/?text=${encodeURIComponent(texto)}`;
}

const RUT = /\b\d{1,2}\.?\d{3}\.?\d{3}-?[\dkK]\b/g;
const CORREO = /[\w.+-]+@[\w-]+(\.[\w-]+)+/g;
const LINK = /\bhttps?:\/\/\S+/gi;

/** Quita RUT, correos y links: nunca deben salir hacia ElevenLabs. */
export function quitarDatosPersonales(texto: string): string {
  return texto.replace(LINK, "").replace(CORREO, "").replace(RUT, "");
}

/**
 * Deja el texto listo para leerse en voz alta: sin datos personales, sin emojis ni símbolos raros,
 * "$238.000" → "238.000 pesos", y cortado a LIMITES_COPILOTO.maxCaracteresVoz (en un punto si se puede).
 */
export function prepararTextoVoz(texto: string): string {
  let t = quitarDatosPersonales(texto)
    .replace(/\$\s?(\d{1,3}(?:\.\d{3})*|\d+)/g, "$1 pesos")
    .replace(/[\p{Extended_Pictographic}️]/gu, "")
    .replace(/[*_#`>|]/g, "")
    .replace(/\s+/g, " ")
    .trim();
  const max = LIMITES_COPILOTO.maxCaracteresVoz;
  if (t.length > max) {
    const corte = t.slice(0, max);
    const punto = corte.lastIndexOf(". ");
    t = punto > max / 2 ? corte.slice(0, punto + 1) : corte.trimEnd() + "…";
  }
  return t;
}

// ───────────────────────── Servidor: llamadas a ElevenLabs ─────────────────────────

export const ELEVENLABS_API = "https://api.elevenlabs.io/v1";
/** Voz "George" (voz de ejemplo de ElevenLabs). Se cambia con ELEVENLABS_VOZ_ID en .env.local. */
export const VOZ_POR_DEFECTO = "JBFqnCBsd6RMkjVDRZzb";
/** Modelo multilingüe: habla bien en español. Se cambia con ELEVENLABS_MODELO. */
export const MODELO_VOZ_POR_DEFECTO = "eleven_multilingual_v2";
export const MODELO_TRANSCRIPCION = "scribe_v2";
/** Tamaño máximo del audio dictado (unos 30 segundos de sobra). */
export const MAX_BYTES_AUDIO = 2_000_000;

export interface ConfigVoz {
  apiKey: string;
  vozId?: string;
  modelo?: string;
  /** Para las pruebas: un fetch falso que no gasta créditos. */
  fetch?: typeof fetch;
}

/** Lee la configuración desde las variables de entorno. null = modo sin clave (voz del navegador). */
export function configDesdeEntorno(env: Record<string, string | undefined> = process.env): ConfigVoz | null {
  const apiKey = env.ELEVENLABS_API_KEY?.trim();
  if (!apiKey) return null;
  return { apiKey, vozId: env.ELEVENLABS_VOZ_ID?.trim() || undefined, modelo: env.ELEVENLABS_MODELO?.trim() || undefined };
}

export class ErrorVoz extends Error {
  constructor(mensaje: string) {
    super(mensaje);
    this.name = "ErrorVoz";
  }
}

/** Texto → audio MP3 con ElevenLabs. El texto ya debe venir preparado (prepararTextoVoz). */
export async function textoAVoz(texto: string, cfg: ConfigVoz): Promise<ArrayBuffer> {
  const f = cfg.fetch ?? fetch;
  const voz = encodeURIComponent(cfg.vozId ?? VOZ_POR_DEFECTO);
  const res = await f(`${ELEVENLABS_API}/text-to-speech/${voz}?output_format=mp3_44100_128`, {
    method: "POST",
    headers: { "xi-api-key": cfg.apiKey, "Content-Type": "application/json", Accept: "audio/mpeg" },
    body: JSON.stringify({
      text: texto,
      model_id: cfg.modelo ?? MODELO_VOZ_POR_DEFECTO,
      voice_settings: { stability: 0.5, similarity_boost: 0.75 },
    }),
  });
  if (!res.ok) throw new ErrorVoz(`ElevenLabs respondió ${res.status} al convertir texto a voz.`);
  return res.arrayBuffer();
}

/** Audio dictado → texto con ElevenLabs (Scribe), en español. */
export async function vozATexto(audio: Blob, cfg: ConfigVoz): Promise<string> {
  const f = cfg.fetch ?? fetch;
  const form = new FormData();
  form.append("file", audio, "pregunta.webm");
  form.append("model_id", MODELO_TRANSCRIPCION);
  form.append("language_code", "spa");
  form.append("tag_audio_events", "false");
  const res = await f(`${ELEVENLABS_API}/speech-to-text`, {
    method: "POST",
    headers: { "xi-api-key": cfg.apiKey },
    body: form,
  });
  if (!res.ok) throw new ErrorVoz(`ElevenLabs respondió ${res.status} al transcribir.`);
  const json = (await res.json()) as { text?: unknown };
  return typeof json.text === "string" ? json.text.trim() : "";
}

/**
 * Límite simple de pedidos por minuto (en memoria) para no gastar créditos.
 * Si se pasa, la ruta responde "modo NAVEGADOR": la demo sigue funcionando.
 */
export function crearLimitador(maximo: number, ventanaMs = 60_000, ahora: () => number = Date.now) {
  const vistos = new Map<string, number[]>();
  return (clave: string): boolean => {
    const t = ahora();
    const recientes = (vistos.get(clave) ?? []).filter((x) => t - x < ventanaMs);
    if (recientes.length >= maximo) {
      vistos.set(clave, recientes);
      return false;
    }
    recientes.push(t);
    vistos.set(clave, recientes);
    if (vistos.size > 1000) vistos.clear();
    return true;
  };
}

/** Un solo límite para voz y transcripción, por origen del pedido. */
export const limiteVoz = crearLimitador(LIMITES_COPILOTO.mensajesPorMinuto * 2);

export function claveDelPedido(req: Request): string {
  return req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || req.headers.get("x-real-ip") || "local";
}

// ───────────────────────── Navegador: lo que usa el BotonVoz ─────────────────────────

type Envoltura<T> = { ok: true; data: T } | { ok: false };

/** Cumple ClienteCopiloto.voz: pide el audio a nuestra API. Si no hay clave o falla, modo NAVEGADOR. */
export async function pedirVoz(texto: string): Promise<ResultadoVoz> {
  try {
    const res = await fetch(RUTAS_COPILOTO.voz, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ texto }),
    });
    if (res.ok && res.headers.get("Content-Type")?.startsWith("audio/")) {
      const blob = await res.blob();
      return { modo: "AUDIO", url: URL.createObjectURL(blob) };
    }
  } catch {
    // sin conexión: seguimos con la voz del navegador
  }
  return { modo: "NAVEGADOR" };
}

/** ¿El servidor tiene ElevenLabs para dictar? */
export async function hayDictadoElevenLabs(): Promise<boolean> {
  try {
    const res = await fetch(RUTAS_COPILOTO.transcribir);
    const json = (await res.json()) as Envoltura<{ modo: string }>;
    return json.ok && json.data.modo === "ELEVENLABS";
  } catch {
    return false;
  }
}

/** Manda el audio dictado a nuestra API. null = no se pudo (usar el dictado del navegador). */
export async function pedirTranscripcion(audio: Blob): Promise<string | null> {
  try {
    const form = new FormData();
    form.append("audio", audio, "pregunta.webm");
    const res = await fetch(RUTAS_COPILOTO.transcribir, { method: "POST", body: form });
    const json = (await res.json()) as Envoltura<{ texto?: string; modo?: string }>;
    if (json.ok && typeof json.data.texto === "string") return json.data.texto;
  } catch {
    // seguimos con el navegador
  }
  return null;
}

/** Lee el texto con la voz del navegador (modo sin clave). Devuelve false si el navegador no puede. */
export function hablarConNavegador(texto: string, alTerminar: () => void): boolean {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return false;
  const voz = new SpeechSynthesisUtterance(prepararTextoVoz(texto));
  voz.lang = "es-CL";
  const espanol = window.speechSynthesis.getVoices().find((v) => v.lang.toLowerCase().startsWith("es"));
  if (espanol) voz.voice = espanol;
  voz.onend = alTerminar;
  voz.onerror = alTerminar;
  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(voz);
  return true;
}
