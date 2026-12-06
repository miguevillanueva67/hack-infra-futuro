// Modo híbrido: el cobro va por Payku (aquí uno falso que cuenta llamadas) y la retención y el depósito se simulan.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import type { ProveedorPagos } from "../contratos";
import { crearProveedorHibrido } from "./hibrido";
import { describirModoPago, obtenerProveedorPagos } from "./index";

let carpeta: string;
beforeEach(() => {
  carpeta = fs.mkdtempSync(path.join(os.tmpdir(), "escudo-hibrido-"));
  process.env.ESCUDO_DATA_DIR = carpeta;
});
afterEach(() => {
  delete process.env.ESCUDO_DATA_DIR;
  delete process.env.ESCUDO_PAYKU_MODO;
  delete process.env.ESCUDO_PAYKU_RETENCION;
  fs.rmSync(carpeta, { recursive: true, force: true });
});

function paykuFalso(llamadas: string[]): ProveedorPagos {
  return {
    modo: "sandbox",
    crearCobro: async () => (llamadas.push("crearCobro"), { pagoId: "trx123", urlPago: "https://des.payku.cl/pago/trx123" }),
    consultarCobro: async () => (llamadas.push("consultarCobro"), { estado: "pagado", pagadorRut: "154328769" }),
    listarBancos: async () => (llamadas.push("listarBancos"), [{ codigo: "0012", nombre: "BancoEstado" }, { codigo: "0051", nombre: "Falabella" }]),
    liberarRetencion: async () => void llamadas.push("liberarRetencion"),
    pagarAVendedor: async () => (llamadas.push("pagarAVendedor"), { payoutId: "real" }),
  };
}

describe("Payku modo híbrido", () => {
  it("cobra con Payku y simula la retención y el depósito (idempotente, aunque el banco no esté en el simulador)", async () => {
    const llamadas: string[] = [];
    const p = crearProveedorHibrido(paykuFalso(llamadas));
    expect((await p.crearCobro({ orden: "ESC-H1", asunto: "x", montoClp: 1000, email: "a@b.cl", pagadorRut: "154328769", urlRetorno: "/" })).pagoId).toBe("trx123");
    expect((await p.consultarCobro("trx123")).estado).toBe("pagado");
    await p.liberarRetencion(["trx123"]);
    const cuenta = { titular: "V", rut: "187654327", codigoBanco: "0051", tipo: 2 as const, numero: "123" };
    const a = await p.pagarAVendedor({ orden: "ESC-H1", montoClp: 975, email: "v@b.cl", asunto: "x", cuenta });
    const b = await p.pagarAVendedor({ orden: "ESC-H1", montoClp: 975, email: "v@b.cl", asunto: "x", cuenta });
    expect(a.payoutId).toBe(b.payoutId);
    expect(a.payoutId).not.toBe("real");
    expect(llamadas).toEqual(["crearCobro", "consultarCobro"]);
  });

  it("elige el proveedor y describe el modo según las variables", () => {
    expect(describirModoPago()).toEqual({ cobro: "Simulador de Payku", retencion: "Simulada" });
    expect(obtenerProveedorPagos().modo).toBe("simulado");
    process.env.ESCUDO_PAYKU_MODO = "sandbox";
    expect(describirModoPago().retencion).toContain("sin escrow");
    process.env.ESCUDO_PAYKU_RETENCION = "payku";
    expect(describirModoPago().retencion).toBe("Payku (escrow)");
  });
});
