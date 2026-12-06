// Punto de entrada del Rol 1. El resto del equipo solo usa obtenerProveedorPagos().
// El modo lo decide ESCUDO_PAYKU_MODO: "simulado" (por defecto) o "sandbox".
// En sandbox, ESCUDO_PAYKU_RETENCION decide la retención: "payku" (escrow real, si Payku lo habilitó)
// o "simulada" (por defecto: modo híbrido, el cobro es real y la retención y el depósito se simulan).
import type { ModoPagos, ProveedorPagos } from "../contratos";
import { crearProveedorHibrido } from "./hibrido";
import { crearProveedorPayku } from "./payku";
import { proveedorSimulado } from "./simulado";

export function modoPagos(): ModoPagos {
  return process.env.ESCUDO_PAYKU_MODO === "sandbox" ? "sandbox" : "simulado";
}

export function retencionReal(): boolean {
  return process.env.ESCUDO_PAYKU_RETENCION === "payku";
}

export function obtenerProveedorPagos(): ProveedorPagos {
  if (modoPagos() !== "sandbox") return proveedorSimulado;
  return retencionReal() ? crearProveedorPayku() : crearProveedorHibrido(crearProveedorPayku());
}

/** Texto honesto para la pantalla: quién procesa el cobro y quién retiene la plata. */
export function describirModoPago(): { cobro: string; retencion: string } {
  if (modoPagos() !== "sandbox") return { cobro: "Simulador de Payku", retencion: "Simulada" };
  return { cobro: "Payku sandbox", retencion: retencionReal() ? "Payku (escrow)" : "Simulada (Payku sin escrow)" };
}

export { BANCOS_SIMULADOS } from "./simulado";
