// Punto de entrada del Rol 1. El resto del equipo solo usa obtenerProveedorPagos().
// El modo lo decide ESCUDO_PAYKU_MODO: "simulado" (por defecto) o "sandbox".
import type { ModoPagos, ProveedorPagos } from "../contratos";
import { crearProveedorPayku } from "./payku";
import { proveedorSimulado } from "./simulado";

export function modoPagos(): ModoPagos {
  return process.env.ESCUDO_PAYKU_MODO === "sandbox" ? "sandbox" : "simulado";
}

export function obtenerProveedorPagos(): ProveedorPagos {
  return modoPagos() === "sandbox" ? crearProveedorPayku() : proveedorSimulado;
}

export { BANCOS_SIMULADOS } from "./simulado";
