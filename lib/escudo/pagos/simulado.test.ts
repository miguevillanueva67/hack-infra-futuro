import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import type { CuentaBancaria } from "../contratos";
import { obtenerProveedorPagos } from "./index";
import { obtenerCobroSimulado, pagarCobroSimulado, proveedorSimulado as p } from "./simulado";

// RUT ficticios (válidos solo en su forma)
const COMPRADOR = "11.111.111-1";
const OTRO = "22.222.222-2";
const VENDEDOR = "12.345.678-5";
const cuenta: CuentaBancaria = { titular: "Vendedor Prueba", rut: "123456785", codigoBanco: "012", tipo: 2, numero: "98765432" };

let carpeta: string;
beforeEach(() => {
  carpeta = fs.mkdtempSync(path.join(os.tmpdir(), "escudo-pagos-"));
  process.env.ESCUDO_DATA_DIR = carpeta;
  process.env.ESCUDO_URL_BASE = "http://localhost:3000";
});
afterEach(() => {
  fs.rmSync(carpeta, { recursive: true, force: true });
  delete process.env.ESCUDO_DATA_DIR;
  delete process.env.ESCUDO_PAYKU_MODO;
});

const nuevoCobro = () =>
  p.crearCobro({ orden: "ESC-TEST01", asunto: "Bici aro 29", montoClp: 150000, email: "c@ejemplo.cl", pagadorRut: COMPRADOR, urlRetorno: "/escudo/c/ESC-TEST01?k=abc" });

describe("simulador de Payku", () => {
  it("por defecto el modo es simulado", () => {
    expect(obtenerProveedorPagos().modo).toBe("simulado");
  });

  it("crea un cobro pendiente con la URL del checkout falso", async () => {
    const { pagoId, urlPago } = await nuevoCobro();
    expect(urlPago).toBe(`http://localhost:3000/escudo/simulador/pago/${pagoId}?volver=${encodeURIComponent("/escudo/c/ESC-TEST01?k=abc")}`);
    expect(await p.consultarCobro(pagoId)).toEqual({ estado: "pendiente" });
    expect(fs.existsSync(path.join(carpeta, "payku-simulado.json"))).toBe(true);
  });

  it("rechaza un monto inválido o un RUT inválido", async () => {
    await expect(p.crearCobro({ orden: "X", asunto: "x", montoClp: 0, email: "a@b.cl", pagadorRut: COMPRADOR, urlRetorno: "/" })).rejects.toMatchObject({ codigo: "MONTO_INVALIDO" });
    await expect(p.crearCobro({ orden: "X", asunto: "x", montoClp: 1000, email: "a@b.cl", pagadorRut: "11.111.111-2", urlRetorno: "/" })).rejects.toMatchObject({ codigo: "RUT_INVALIDO" });
  });

  it("si paga otro RUT, el cobro queda rechazado con el RUT que intentó (anti cuenta mula)", async () => {
    const { pagoId } = await nuevoCobro();
    pagarCobroSimulado(pagoId, OTRO);
    expect(await p.consultarCobro(pagoId)).toEqual({ estado: "rechazado", pagadorRut: "222222222" });
  });

  it("si paga el comprador, queda pagado, y un intento posterior de otro RUT no lo cambia", async () => {
    const { pagoId } = await nuevoCobro();
    pagarCobroSimulado(pagoId, OTRO);
    pagarCobroSimulado(pagoId, COMPRADOR);
    pagarCobroSimulado(pagoId, OTRO);
    expect(await p.consultarCobro(pagoId)).toEqual({ estado: "pagado", pagadorRut: "111111111" });
  });

  it("consultar un cobro que no existe falla con PROVEEDOR_FALLO", async () => {
    await expect(p.consultarCobro("sim_nada")).rejects.toMatchObject({ codigo: "PROVEEDOR_FALLO" });
    expect(() => pagarCobroSimulado("sim_nada", COMPRADOR)).toThrow();
  });

  it("solo libera cobros pagados", async () => {
    const { pagoId } = await nuevoCobro();
    await expect(p.liberarRetencion([pagoId])).rejects.toMatchObject({ codigo: "PROVEEDOR_FALLO" });
    pagarCobroSimulado(pagoId, COMPRADOR);
    await p.liberarRetencion([pagoId]);
    await p.liberarRetencion([pagoId]); // dos veces no falla
    expect(obtenerCobroSimulado(pagoId)?.liberado).toBe(true);
  });

  it("pagar al vendedor es idempotente por orden: nunca paga dos veces", async () => {
    const a = await p.pagarAVendedor({ orden: "ESC-TEST01", montoClp: 146250, email: "v@ejemplo.cl", asunto: "Liquidación", cuenta });
    const b = await p.pagarAVendedor({ orden: "ESC-TEST01", montoClp: 146250, email: "v@ejemplo.cl", asunto: "Liquidación", cuenta });
    const c = await p.pagarAVendedor({ orden: "ESC-TEST02", montoClp: 1000, email: "v@ejemplo.cl", asunto: "Otra", cuenta });
    expect(b.payoutId).toBe(a.payoutId);
    expect(c.payoutId).not.toBe(a.payoutId);
    const guardado = fs.readFileSync(path.join(carpeta, "payku-simulado.json"), "utf8");
    expect(guardado).not.toContain("98765432"); // la cuenta completa nunca se guarda
  });

  it("rechaza una cuenta con letras o de un banco desconocido", async () => {
    await expect(p.pagarAVendedor({ orden: "A", montoClp: 1000, email: "v@e.cl", asunto: "x", cuenta: { ...cuenta, numero: "12AB" } })).rejects.toMatchObject({ codigo: "PROVEEDOR_FALLO" });
    await expect(p.pagarAVendedor({ orden: "B", montoClp: 1000, email: "v@e.cl", asunto: "x", cuenta: { ...cuenta, codigoBanco: "999" } })).rejects.toMatchObject({ codigo: "PROVEEDOR_FALLO" });
  });

  it("lista los 6 bancos fijos", async () => {
    const bancos = await p.listarBancos();
    expect(bancos.map((b) => b.codigo)).toEqual(["012", "001", "037", "016", "014", "039"]);
  });

  it("el vendedor de prueba tiene un RUT válido", () => {
    expect(VENDEDOR.replace(/[.-]/g, "")).toBe(cuenta.rut);
  });
});
