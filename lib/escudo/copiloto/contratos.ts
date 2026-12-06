// Copiloto Pyme · ACUERDO TÉCNICO entre los 4 roles (paso 0).
// Nadie lo edita salvo José (Rol D). Si necesitas un cambio, pídeselo.
// Plan completo: notas/Copiloto Pyme (propuesta).md
//
// Rol A · Renato   → lib/escudo/copiloto/datos.ts           (arma PaqueteCopiloto)
// Rol B · Miguel   → lib/escudo/copiloto/mistral.ts         (cumple ResponderCopiloto)
// Rol C · Clemente → lib/escudo/copiloto/voz.ts             (texto ↔ voz, resumen semanal)
// Rol D · José     → app/escudo/copiloto + components/escudo/copiloto (usa ClienteCopiloto)
//
// REGLA DE ORO: nada de este archivo lleva RUT, nombres, correos ni cuentas.
// Lo que viaja a la IA (Mistral) o a la voz (ElevenLabs) son solo números y estados.

import type { EstadoCumplimiento, Nivel } from "../contratos-v2";
import { URL_INICIO_ACTIVIDADES_SII } from "../contratos-v2";

// ───────────────────────── Fuentes y avisos ─────────────────────────

export interface Fuente {
  nombre: string;
  url: string;
}

/** Fuentes oficiales que el copiloto puede citar. Renato puede afinar las URL si encuentra una más exacta. */
export const FUENTES = {
  sii: { nombre: "Servicio de Impuestos Internos (SII)", url: "https://www.sii.cl" },
  inicioActividades: { nombre: "SII · ¿Quiénes deben dar inicio de actividades?", url: URL_INICIO_ACTIVIDADES_SII },
  leyChile: { nombre: "Ley Chile (Biblioteca del Congreso Nacional)", url: "https://www.bcn.cl/leychile" },
} as const satisfies Record<string, Fuente>;

/** Va al final de toda respuesta del copiloto. */
export const AVISO_ORIENTACION = "Esto es orientación, no asesoría tributaria. En esta demo el SII es simulado.";

/** Tasa de IVA en Chile. El IVA incluido en un monto bruto es bruto × 19 / 119. */
export const TASA_IVA = 0.19;

// ───────────────────────── Rol A · Datos (Renato) ─────────────────────────

/** Lo que el copiloto sabe del vendedor. SOLO números y estados (sin RUT, nombres ni cuentas). */
export interface ResumenPyme {
  /** "2026-12" */
  periodo: string;
  nivel: Nivel;
  /** Ventas que cuentan (pagadas) en el mes y en los últimos 7 días. */
  mes: { ventas: number; montoClp: number; comisionClp: number; netoClp: number };
  semana: { ventas: number; montoClp: number; netoClp: number };
  /** Techo del Nivel 1 (ocasional). null si es Pyme (no tiene techo). */
  techo: { limiteVentas: number; limiteMontoClp: number; quedanVentas: number; quedaMontoClp: number } | null;
  /** true si aceptó la declaración de no requerir inicio de actividades. */
  declaro: boolean;
  cumplimiento: EstadoCumplimiento | "SIN_REVISAR";
  /** Ventas del mes marcadas con anticipo de IVA pendiente (Pyme no al día). */
  ventasConAnticipoIva: number;
  /** IVA incluido en las ventas del mes (estimado: monto × 19/119, redondeado). Solo orienta. */
  ivaEstimadoClp: number;
}

export type IdPasoRuta = "DECLARACION" | "CUMPLIMIENTO" | "INICIO_ACTIVIDADES" | "BOLETA" | "PRIMER_F29";

/** Los 5 pasos, en este orden. */
export const ORDEN_RUTA: readonly IdPasoRuta[] = ["DECLARACION", "CUMPLIMIENTO", "INICIO_ACTIVIDADES", "BOLETA", "PRIMER_F29"];

export interface PasoRuta {
  id: IdPasoRuta;
  titulo: string;
  /** Una o dos frases simples: qué es y por qué importa. */
  explicacion: string;
  hecho: boolean;
  fuente: Fuente;
}

export interface FechaTributaria {
  /** "2026-12-20" */
  fecha: string;
  titulo: string;
  detalle: string;
  diasQueFaltan: number;
  fuente: Fuente;
}

/** Todo lo que necesitan el chat y las pantallas. Lo arma el Rol A. */
export interface PaqueteCopiloto {
  resumen: ResumenPyme;
  ruta: PasoRuta[];
  calendario: FechaTributaria[];
}

// ───────────────────────── Rol B · Cerebro (Miguel) ─────────────────────────

export type RolMensaje = "vendedor" | "copiloto";

export interface MensajeChat {
  rol: RolMensaje;
  texto: string;
}

export type OrigenRespuesta = "IA" | "PREPARADA";

export interface RespuestaCopiloto {
  texto: string;
  fuentes: Fuente[];
  /** "IA" si respondió Mistral; "PREPARADA" si fue una respuesta preparada (sin clave o si Mistral falló). */
  origen: OrigenRespuesta;
  /** Siempre AVISO_ORIENTACION. */
  aviso: string;
}

/**
 * Lo que cumple el cerebro (mistral.ts). La ruta del chat arma el paquete con el Rol A
 * y se lo pasa; la IA solo ve el paquete, nunca la orden ni los datos personales.
 * Herramientas que la IA puede pedir: ver_resumen, ver_iva, ver_calendario, ver_ruta.
 */
export type ResponderCopiloto = (mensajes: MensajeChat[], paquete: PaqueteCopiloto) => Promise<RespuestaCopiloto>;

export const HERRAMIENTAS_IA = ["ver_resumen", "ver_iva", "ver_calendario", "ver_ruta"] as const;
export type HerramientaIA = (typeof HERRAMIENTAS_IA)[number];

/** Preguntas de un toque. Cada una DEBE tener respuesta preparada (modo sin clave). */
export const PREGUNTAS_EJEMPLO = [
  { id: "iva", texto: "¿Cuánto IVA me toca este mes?" },
  { id: "inicio", texto: "¿Me conviene dar inicio de actividades?" },
  { id: "techo", texto: "¿Qué pasa si paso el techo de ventas?" },
  { id: "fechas", texto: "¿Qué fechas tengo que recordar?" },
  { id: "siguiente", texto: "¿Cuál es mi siguiente paso?" },
] as const;
export type IdPregunta = (typeof PREGUNTAS_EJEMPLO)[number]["id"];

// ───────────────────────── Rol C · Voz (Clemente) ─────────────────────────

/**
 * POST /api/escudo/copiloto/voz  { texto } →
 *  - con ELEVENLABS_API_KEY: audio (Content-Type audio/mpeg).
 *  - sin clave: JSON { ok: true, data: { modo: "NAVEGADOR" } } y el navegador lee el texto.
 * POST /api/escudo/copiloto/transcribir (audio) → { ok: true, data: { texto } }
 *  - sin clave: { ok: true, data: { modo: "NAVEGADOR" } } y se usa el dictado del navegador.
 * El audio nunca se guarda en el servidor.
 */
export type ResultadoVoz = { modo: "AUDIO"; url: string } | { modo: "NAVEGADOR" };

// ───────────────────────── Rol D · Pantallas (José) ─────────────────────────

export const LIMITES_COPILOTO = {
  /** Máximo de mensajes de historial que se mandan al chat. */
  maxMensajes: 20,
  /** Máximo de caracteres por mensaje del vendedor. */
  maxCaracteres: 500,
  /** Mensajes por minuto por link de vendedor (para no gastar créditos). */
  mensajesPorMinuto: 10,
  /** Máximo de caracteres que se convierten a voz. */
  maxCaracteresVoz: 600,
} as const;

/**
 * Rutas de la API. Todas usan el link del vendedor (codigo + k), igual que "Mis ventas":
 *  GET  /api/escudo/copiloto/resumen?codigo=&k=      → PaqueteCopiloto           (Rol A)
 *  POST /api/escudo/copiloto/chat  { codigo, k, mensajes } → RespuestaCopiloto  (Rol B)
 *  POST /api/escudo/copiloto/voz   { texto }         → audio o modo NAVEGADOR     (Rol C)
 *  POST /api/escudo/copiloto/transcribir (audio)     → { texto } o modo NAVEGADOR (Rol C)
 */
export const RUTAS_COPILOTO = {
  resumen: "/api/escudo/copiloto/resumen",
  chat: "/api/escudo/copiloto/chat",
  voz: "/api/escudo/copiloto/voz",
  transcribir: "/api/escudo/copiloto/transcribir",
} as const;

export interface PedidoChat {
  codigo: string;
  k: string;
  mensajes: MensajeChat[];
}

export const PAGINA_COPILOTO = (codigo: string, k: string) =>
  `/escudo/copiloto?codigo=${encodeURIComponent(codigo)}&k=${encodeURIComponent(k)}`;

/** Lo que usan las pantallas. Hoy lo cumple falso.ts; en la integración, el cliente real. */
export interface ClienteCopiloto {
  resumen(codigo: string, k: string): Promise<PaqueteCopiloto>;
  chat(codigo: string, k: string, mensajes: MensajeChat[]): Promise<RespuestaCopiloto>;
  voz(texto: string): Promise<ResultadoVoz>;
}
