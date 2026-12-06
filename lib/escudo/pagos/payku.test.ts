import { describe, expect, it, vi } from "vitest";
import { codigoBancoPayku, crearProveedorPayku, firmar, traducirEstado, type ConfigPayku } from "./payku";

function config(respuesta: unknown, status = 200) {
  const llamadas: { url: string; init: RequestInit }[] = [];
  const fetchFalso = vi.fn(async (url: string, init: RequestInit) => {
    llamadas.push({ url, init });
    return new Response(JSON.stringify(respuesta), { status, headers: { "Content-Type": "application/json" } });
  });
  const c: ConfigPayku = { baseUrl: "https://des.payku.cl", tokenPublico: "PUB_TEST", tokenPrivado: "PRIV_TEST", medioPago: 19, fetch: fetchFalso as unknown as typeof fetch };
  return { c, llamadas };
}

const cuenta = { titular: "Vendedor Prueba", rut: "12.345.678-5", codigoBanco: "012", tipo: 2 as const, numero: "98765432" };

describe("cliente Payku sandbox (sin llamar a Payku de verdad)", () => {
  it("crearCobro envía payer_rut normalizado y el medio de pago", async () => {
    const { c, llamadas } = config({ status: "pending", id: "trx_1", url: "https://des.payku.cl/pagar/trx_1" });
    const r = await crearProveedorPayku(c).crearCobro({ orden: "ESC-1", asunto: "Bici", montoClp: 150000, email: "c@e.cl", pagadorRut: "11.111.111-1", urlRetorno: "http://localhost:3000/escudo/c/ESC-1" });
    expect(r).toEqual({ pagoId: "trx_1", urlPago: "https://des.payku.cl/pagar/trx_1" });
    expect(llamadas[0].url).toBe("https://des.payku.cl/api/transaction");
    expect((llamadas[0].init.headers as Record<string, string>).Authorization).toBe("Bearer PUB_TEST");
    const cuerpo = JSON.parse(String(llamadas[0].init.body));
    expect(cuerpo).toMatchObject({ order: "ESC-1", amount: 150000, payment: 19, additional_parameters: { payer_rut: "111111111" } });
  });

  it("consultarCobro traduce el estado y el RUT que pagó", async () => {
    const { c, llamadas } = config({ status: "success", id: "trx_1", payment: { additional_parameters: { identificador: "11.111.111-1" } } });
    expect(await crearProveedorPayku(c).consultarCobro("trx_1")).toEqual({ estado: "pagado", pagadorRut: "111111111" });
    expect(llamadas[0].url).toBe("https://des.payku.cl/api/transaction/trx_1");
  });

  it("liberarRetencion llama a /api/escrow con la lista de cobros", async () => {
    const { c, llamadas } = config({ transactions: [{ status: "liquidate", transaction_id: "trx_1" }] });
    await crearProveedorPayku(c).liberarRetencion(["trx_1"]);
    expect(llamadas[0].url).toBe("https://des.payku.cl/api/escrow");
    expect(JSON.parse(String(llamadas[0].init.body))).toEqual({ transactions: ["trx_1"] });
  });

  it("si la cuenta no tiene escrow, liberarRetencion no falla (Plan B)", async () => {
    const { c } = config({ status: "failed", type: "Account permissions", message_error: "Not data or your account is not escrow" });
    await expect(crearProveedorPayku(c).liberarRetencion(["trx_1"])).resolves.toBeUndefined();
  });

  it("pagarAVendedor firma el cuerpo con el token privado y usa un order fijo por orden", async () => {
    const { c, llamadas } = config({ status: "success", identifier_wallet: "wab1", identifier_payout: "mor_1" });
    const r = await crearProveedorPayku(c).pagarAVendedor({ orden: "ESC-1", montoClp: 146250, email: "v@e.cl", asunto: "Liquidación", cuenta });
    expect(r).toEqual({ payoutId: "mor_1" });
    const { body, headers } = llamadas[0].init;
    const cuerpo = JSON.parse(String(body));
    expect((headers as Record<string, string>).Sign).toBe(firmar("/api/wallet/payout", cuerpo, "PRIV_TEST"));
    expect(cuerpo).toMatchObject({ order: "PAYOUT-ESC-1", accountbank_rut: "123456785", accountbank_sbif: "0012", accountbank_type: "2" });
  });

  it("listarBancos entiende la respuesta de Payku", async () => {
    const { c } = config({ status: "success", banks: [{ code: "0012", name: "Banco Estado", currency: "CLP" }] });
    expect(await crearProveedorPayku(c).listarBancos()).toEqual([{ codigo: "0012", nombre: "Banco Estado" }]);
  });

  it("un error de Payku se lanza como PROVEEDOR_FALLO sin mostrar claves", async () => {
    const { c } = config({ message: "unauthorized" }, 401);
    const error = await crearProveedorPayku(c).listarBancos().catch((e) => e);
    expect(error).toMatchObject({ codigo: "PROVEEDOR_FALLO" });
    expect(error.message).not.toContain("PUB_TEST");
    expect(error.message).not.toContain("PRIV_TEST");
  });

  it("sin token público avisa que falta configurarlo", async () => {
    const { c } = config({});
    await expect(crearProveedorPayku({ ...c, tokenPublico: "" }).listarBancos()).rejects.toMatchObject({ codigo: "PROVEEDOR_FALLO" });
  });

  it("traduce estados conocidos", () => {
    expect(traducirEstado("success")).toBe("pagado");
    expect(traducirEstado("rejected")).toBe("rechazado");
    expect(traducirEstado("pending")).toBe("pendiente");
    expect(traducirEstado("register")).toBe("pendiente");
  });

  it("Payku responde 200 con status failed: se trata como error", async () => {
    const { c } = config({ status: "failed", type: "Unprocessable Entity", message_error: "amount:is empty" });
    await expect(crearProveedorPayku(c).crearCobro({ orden: "X", asunto: "x", montoClp: 1000, email: "a@b.cl", pagadorRut: "11111111-1", urlRetorno: "/" })).rejects.toThrow(/amount:is empty/);
  });

  it("la firma reproduce el ejemplo oficial de la documentación de Payku", () => {
    const datos = { email: "support@youwebsite.cl", name: "Joe Doe", phone: "923122312", address: "Moneda 101", country: "Chile", region: "Metropolitana", city: "Santiago", postal_code: "850000", additional_parameters: { parameter_1: "example" } };
    expect(firmar("/api/suclient", datos, "fe551abcef62fcf002dc598922e68f0a")).toBe("d891663698d31aa8b68babe96ac6497f5a0d874024368102998d5b79a4d12c36");
  });

  it("convierte códigos de banco a 4 dígitos", () => {
    expect(codigoBancoPayku("012")).toBe("0012");
    expect(codigoBancoPayku("0001")).toBe("0001");
  });
});

describe("candado de producción", () => {
  it("se niega a usar producción (app.payku.cl)", async () => {
    const { configDesdeEntorno } = await import("./payku");
    process.env.PAYKU_BASE_URL = "https://app.payku.cl";
    expect(() => configDesdeEntorno()).toThrow(/sandbox/);
    process.env.PAYKU_BASE_URL = "https://api.payku.cl";
    expect(() => configDesdeEntorno()).toThrow(/sandbox/);
    delete process.env.PAYKU_BASE_URL;
    expect(configDesdeEntorno().baseUrl).toBe("https://des.payku.cl");
  });
});
