// Proveedor de pagos FALSO del Rol 2 (cumple ProveedorPagos).
// Sirve para las pruebas y para que el servicio funcione mientras el Rol 1 no se integra.
// Al integrar, servicio.ts usará obtenerProveedorPagos() del Rol 1.
// Nunca mueve dinero real.

import { randomBytes } from "node:crypto";
import { ErrorEscudo, type CuentaBancaria, type ProveedorPagos, type Rut } from "../contratos";
import { normalizarRut } from "../rut";
import { BANCOS } from "./bancos";

interface Cobro {
  estado: "pendiente" | "pagado" | "rechazado";
  pagadorEsperado: Rut;
  pagadorRut?: Rut;
  montoClp: number;
}

export interface ProveedorFalso extends ProveedorPagos {
  /** Simula que alguien pagó el cobro con ese RUT. */
  pagar(pagoId: string, pagadorRut: string): void;
  /** Para pruebas: hace fallar la próxima(s) llamada(s) a pagarAVendedor. */
  fallarPagos: number;
  /** Para pruebas: cuántos depósitos reales (no repetidos) se hicieron. */
  readonly depositos: { orden: string; montoClp: number; cuenta: CuentaBancaria }[];
  readonly liberados: string[];
}

export function crearProveedorFalso(urlBase = "http://localhost:3000"): ProveedorFalso {
  const cobros = new Map<string, Cobro>();
  const payouts = new Map<string, string>(); // orden → payoutId (idempotencia)
  const depositos: ProveedorFalso["depositos"] = [];
  const liberados: string[] = [];

  const proveedor: ProveedorFalso = {
    modo: "simulado",
    fallarPagos: 0,
    depositos,
    liberados,

    async crearCobro(p) {
      const pagoId = `SIM-${randomBytes(6).toString("hex")}`;
      cobros.set(pagoId, { estado: "pendiente", pagadorEsperado: normalizarRut(p.pagadorRut), montoClp: p.montoClp });
      return { pagoId, urlPago: `${urlBase}/escudo/simulador/pago/${pagoId}` };
    },

    async consultarCobro(pagoId) {
      const cobro = cobros.get(pagoId);
      if (!cobro) throw new ErrorEscudo("PROVEEDOR_FALLO", "El cobro no existe en el simulador.");
      return { estado: cobro.estado, pagadorRut: cobro.pagadorRut };
    },

    pagar(pagoId, pagadorRut) {
      const cobro = cobros.get(pagoId);
      if (!cobro) throw new ErrorEscudo("PROVEEDOR_FALLO", "El cobro no existe en el simulador.");
      const rut = normalizarRut(pagadorRut);
      if (cobro.estado === "pagado") return;
      // Como Payku con payer_rut: si paga otro RUT, el cobro queda rechazado (y se informa quién intentó).
      cobro.estado = rut === cobro.pagadorEsperado ? "pagado" : "rechazado";
      cobro.pagadorRut = rut;
    },

    async liberarRetencion(pagoIds) {
      liberados.push(...pagoIds);
    },

    async pagarAVendedor(p) {
      const previo = payouts.get(p.orden);
      if (previo) return { payoutId: previo }; // idempotente: nunca paga dos veces
      if (proveedor.fallarPagos > 0) {
        proveedor.fallarPagos--;
        throw new ErrorEscudo("PROVEEDOR_FALLO", "El simulador rechazó el depósito.");
      }
      const payoutId = `PAYOUT-${randomBytes(6).toString("hex")}`;
      payouts.set(p.orden, payoutId);
      depositos.push({ orden: p.orden, montoClp: p.montoClp, cuenta: p.cuenta });
      return { payoutId };
    },

    async listarBancos() {
      return BANCOS.map((b) => ({ ...b }));
    },
  };
  return proveedor;
}
