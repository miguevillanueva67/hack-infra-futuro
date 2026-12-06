// =============================================================================
// CONTRATO DE LA VERSIÓN 2: Nivel 1 reforzado, Modo Pyme y cumplimiento SII
// -----------------------------------------------------------------------------
// Todo esto se usa solo con NEXT_PUBLIC_ESCUDO_V2=1. Con el interruptor apagado,
// la app es exactamente la versión 1 (lib/escudo/contratos.ts).
// Base legal: art. 68 inc. 12 del Código Tributario (Ley 21.713) y Res. Ex. SII 168/2025.
// En la demo, el SII y la verificación de identidad son SIMULADOS.
// =============================================================================

import type { FechaIso, Nivel, Rut } from "./contratos";

export type { Nivel } from "./contratos";

/** Texto exacto que acepta el vendedor ocasional (Nivel 1). */
export const TEXTO_DECLARACION =
  "Declaro que vendo artículos propios y usados de forma esporádica, que no me dedico al comercio y que por eso no estoy obligado a dar inicio de actividades ante el SII.";

/** Enlace al trámite oficial (para que el vendedor se formalice cuando quiera). */
export const URL_INICIO_ACTIVIDADES_SII = "https://www.sii.cl/destacados/ley_cumplimiento_obligaciones_tributarias/quienes_deben_inicio.html";

export type EstadoCumplimiento = "AL_DIA" | "NO_AL_DIA";

export interface DeclaracionNoObligado {
  aceptadaEn: FechaIso;
  texto: string;
}

export interface DatosPyme {
  nombreORazonSocial: string;
  /** RUT con que hizo inicio de actividades (persona o empresa). */
  rutContribuyente: Rut;
  giro: string;
  /** Fecha de inicio de actividades, formato AAAA-MM-DD. */
  fechaInicioActividades: string;
}

export interface SolicitudPyme extends DatosPyme {
  solicitadaEn: FechaIso;
  verificadoEn?: FechaIso;
  metodoVerificacion: "simulado";
}

export interface Cumplimiento {
  estado: EstadoCumplimiento;
  revisadoEn: FechaIso;
  /** Ej. "2026-S2" (enero–junio = S1, julio–diciembre = S2). */
  semestre: string;
  metodo: "simulado";
}

/** Lo que sabemos de cada vendedor (se guarda en .data/vendedores.json). */
export interface PerfilVendedor {
  rut: Rut;
  nivel: Nivel;
  declaracionNoObligado?: DeclaracionNoObligado;
  pyme?: SolicitudPyme;
  cumplimiento?: Cumplimiento;
  creadoEn: FechaIso;
  actualizadoEn: FechaIso;
}

/** Cuánto lleva vendido el vendedor en el mes (techo del Nivel 1). */
export interface UsoDelMes {
  ventas: number;
  montoClp: number;
  limiteVentas: number;
  limiteMontoClp: number;
  quedanVentas: number;
}

export interface VentaResumida {
  codigo: string;
  titulo: string;
  estado: string;
  montoClp: number;
  comisionClp: number;
  netoVendedorClp: number;
  creadaEn: FechaIso;
  /** Pyme que no está al día: la plataforma debería anticipar parte del IVA (porcentaje por definir por el SII). */
  anticipoIvaPendiente: boolean;
}

/** "Mis ventas": conciliación del vendedor. */
export interface ResumenVentas {
  rut: Rut;
  nivel: Nivel;
  periodo: string; // "2026-12"
  uso: UsoDelMes;
  totales: { ventas: number; montoClp: number; comisionClp: number; netoVendedorClp: number };
  ventas: VentaResumida[];
  declaracionNoObligado?: DeclaracionNoObligado;
  cumplimiento?: Cumplimiento;
}

/** Fila del informe anual al SII: vendedores que declararon no requerir inicio de actividades. */
export interface FilaInformeAnual {
  rut: Rut;
  operaciones: number;
  montoClp: number;
}

/** Fila de la lista de usuarios registrados (las plataformas deben comunicarla). */
export interface FilaUsuario {
  rut: Rut;
  nivel: Nivel;
  declaro: boolean;
  cumplimiento?: EstadoCumplimiento;
}

/**
 * Rutas de la API v2 (todas bajo /api/escudo/v2, responden RespuestaApi como la v1,
 * y V2_APAGADA si el interruptor está apagado). `k` es la clave del link de VENDEDOR.
 *
 * GET  /api/escudo/v2/vendedor?codigo=&k=                → { perfil, uso }
 * POST /api/escudo/v2/declaracion        { codigo, k }   → { perfil }
 * POST /api/escudo/v2/pyme/solicitar     { codigo, k, datos: DatosPyme } → { perfil }
 * POST /api/escudo/v2/pyme/cumplimiento  { codigo, k }   → { perfil }   (consulta simulada)
 * POST /api/escudo/v2/pyme/verificar     { codigo, k }   → { perfil }   (verificación simulada)
 * GET  /api/escudo/v2/ventas?codigo=&k=                  → ResumenVentas
 * GET  /api/escudo/v2/ventas/csv?codigo=&k=              → archivo CSV
 * GET  /api/escudo/v2/plataforma/informe-anual?clave=&anio= → CSV (rut;operaciones;monto)
 * GET  /api/escudo/v2/plataforma/nomina?clave=           → CSV "RUT;DV" (verificación semestral)
 * GET  /api/escudo/v2/plataforma/usuarios?clave=         → CSV de usuarios registrados
 *   `clave` = ESCUDO_ADMIN_CLAVE de .env.local.
 */
export interface RespuestaVendedor {
  perfil: PerfilVendedor;
  uso: UsoDelMes;
}

export const PAGINAS_V2 = {
  pyme: (codigo: string, k: string) => `/escudo/pyme?codigo=${encodeURIComponent(codigo)}&k=${encodeURIComponent(k)}`,
  ventas: (codigo: string, k: string) => `/escudo/ventas?codigo=${encodeURIComponent(codigo)}&k=${encodeURIComponent(k)}`,
  plataforma: "/escudo/plataforma",
} as const;

// ---------- Antifraude (fase 2, parte 9) ----------

/** Señales que guarda el antifraude (en .data/antifraude.json, aparte de las órdenes). */
export type TipoEvento = "CLAVE_INVALIDA" | "QR_INVALIDO" | "PAGADOR_DISTINTO" | "NO_ES_LA_PERSONA" | "RIESGO_ALTO" | "DEVOLUCION";

export interface EventoFraude {
  tipo: TipoEvento;
  codigo: string;
  /** RUT normalizados involucrados (comprador y/o vendedor). */
  ruts: string[];
  en: string;
}

export type NivelRiesgo = "BAJO" | "MEDIO" | "ALTO";

export interface ResultadoRiesgo {
  nivel: NivelRiesgo;
  puntos: number;
  motivos: string[];
}

/**
 * Etapa de la compra, para dar el consejo correcto a cualquiera de los dos:
 * ESPERANDO_PAGO (aún no se paga) · PLATA_RETENIDA (pagada, falta la entrega) ·
 * ENTREGADA (QR escaneado; la plata va o ya llegó al vendedor) · CERRADA (anulada, rechazada o vencida).
 */
export type FaseCompra = "ESPERANDO_PAGO" | "PLATA_RETENIDA" | "ENTREGADA" | "CERRADA";

/** Lo que muestra el verificador público de links (sin claves ni datos completos). */
export interface Verificacion {
  existe: boolean;
  codigo?: string;
  titulo?: string;
  montoClp?: number;
  estado?: string;
  pagoRetenido?: boolean;
  fase?: FaseCompra;
  compradorRut?: string; // enmascarado
  vendedorRut?: string; // enmascarado
  frase?: string;
  /** El link pegado es de otro sitio (posible phishing), aunque el código exista. Con esto no se envían más datos. */
  dominioAjeno?: string;
}

/** Lo que ve el comprador antes de mostrar el QR (contra la triangulación). */
export interface IdentidadEntrega {
  vendedorNombre: string; // "Vicente V."
  vendedorRutFinal: string; // "432-7"
  frase: string;
}
