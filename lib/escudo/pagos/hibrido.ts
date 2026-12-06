// Modo HÍBRIDO (fase 2, parte 8): el cobro va REAL por Payku sandbox (crear, consultar, bancos) y la
// retención y el depósito al vendedor se simulan. Se usa cuando la cuenta sandbox no tiene "escrow"
// habilitado (sin escrow, POST /api/escrow no funciona). La pantalla lo dice con honestidad.
import type { ProveedorPagos } from "../contratos";
import { proveedorSimulado, BANCOS_SIMULADOS, registrarDevolucionSimulada } from "./simulado";

export function crearProveedorHibrido(payku: ProveedorPagos): ProveedorPagos {
  return {
    modo: "sandbox",
    crearCobro: (p) => payku.crearCobro(p),
    consultarCobro: (pagoId) => payku.consultarCobro(pagoId),
    listarBancos: () => payku.listarBancos(),
    async liberarRetencion() {
      // Retención simulada: la plata ya quedó cobrada en Payku; aquí solo se marca como liberada.
    },
    pagarAVendedor(p) {
      // Depósito simulado (idempotente por orden). Si el banco de Payku no está en la lista del simulador,
      // se registra igual con BancoEstado: es solo el registro de la demo, no se mueve plata.
      const conocido = BANCOS_SIMULADOS.some((b) => b.codigo.padStart(4, "0") === p.cuenta.codigoBanco.padStart(4, "0"));
      return proveedorSimulado.pagarAVendedor(conocido ? p : { ...p, cuenta: { ...p.cuenta, codigoBanco: "012" } });
    },
    async devolverCobro(p) {
      // Devolución simulada (idempotente por orden): en este modo la retención es simulada.
      // Con escrow real de Payku, la devolución usaría su API (por confirmar con las claves).
      return { devolucionId: registrarDevolucionSimulada(p) };
    },
  };
}
