// SII SIMULADO: imita la consulta "situación tributaria de terceros" (Res. Ex. SII 168/2025).
// NUNCA llama al SII real. En producción se usaría la API del SII (Res. Ex. SII 117/2025).

import type { EstadoCumplimiento } from "../contratos-v2";
import { calcularDv, formatearRut, normalizarRut } from "../rut";

/** Vendedor FICTICIO de la demo que aparece "no al día" con sus impuestos. */
export const NICOLAS_NO_AL_DIA = {
  nombre: "Nicolás No-al-día",
  rut: formatearRut("17222333" + calcularDv("17222333")),
  email: "nicolas@ejemplo.cl",
} as const;

/** RUT (normalizados) que la simulación marca como "no al día". */
const NO_AL_DIA = new Set([normalizarRut(NICOLAS_NO_AL_DIA.rut)]);

export function consultarSituacionSimulada(rut: string): { estado: EstadoCumplimiento; metodo: "simulado" } {
  return { estado: NO_AL_DIA.has(normalizarRut(rut)) ? "NO_AL_DIA" : "AL_DIA", metodo: "simulado" };
}

/** "2026-S1" (enero–junio) o "2026-S2" (julio–diciembre), como la revisión semestral del SII. */
export function semestreDe(fecha: Date): string {
  return `${fecha.getFullYear()}-S${fecha.getMonth() < 6 ? 1 : 2}`;
}
