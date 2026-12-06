import { describe, expect, it, vi } from "vitest";
import { crearProveedorPayku, firmar, traducirEstado, type ConfigPayku } from "./payku";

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
    const { c, llamadas } = config({ id: "trx_1", url: "https://des.payku.cl/pagar/trx_1" });
    const r = await crearProveedorPayku(c).crearCobro({ orden: "ESC-1", asunto: "Bici", montoClp: 150000, email: "c@e.cl", pagadorRut: "11.111.111-1", urlRetorno: "http://localhost:3000/escudo/c/ESC-1" });
    expect(r).toEqual({ pagoId: "trx_1", urlPago: "https://des.payku.cl/pagar/trx_1" });
    expect(llamadas[0].url).toBe("https://des.payku.cl/api/transaction");
    expect((llamadas[0].init.headers as Record<string, string>).Authorization).toBe("Bearer PUB_TEST");
    const cuerpo = JSON.parse(String(llamadas[0].init.body));
    expect(cuerpo).toMatchObject({ order: "ESC-1", amount: 150000, payment: 19, payer_rut: "111111111" });
  });

  it("consultarCobro traduce el estado y el RUT que pagó", async () => {
    const { c, llamadas } = config({ status: "success", payer_rut: "11.111.111-1" });
    expect(await crearProveedorPayku(c).consultarCobro("trx_1")).toEqual({ estado: "pagado", pagadorRut: "111111111" });
    expect(llamadas[0].url).toBe("https://des.payku.cl/api/transaction/trx_1");
  });

  it("liberarRetencion llama a /api/escrow con la lista de cobros", async () => {
    const { c, llamadas } = config({ status: "ok" });
    await crearProveedorPayku(c).liberarRetencion(["trx_1"]);
    expect(llamadas[0].url).toBe("https://des.payku.cl/api/escrow");
    expect(JSON.parse(String(llamadas[0].init.body))).toEqual({ transactions: ["trx_1"] });
  });

  it("pagarAVendedor firma el cuerpo con el token privado y usa un order fijo por orden", async () => {
    const { c, llamadas } = config({ id: "po_1" });
    const r = await crearProveedorPayku(c).pagarAVendedor({ orden: "ESC-1", montoClp: 146250, email: "v@e.cl", asunto: "Liquidación", cuenta });
    expect(r).toEqual({ payoutId: "po_1" });
    const { body, headers } = llamadas[0].init;
    expect((headers as Record<string, string>).Sign).toBe(firmar(String(body), "PRIV_TEST"));
    expect(JSON.parse(String(body))).toMatchObject({ order: "PAYOUT-ESC-1", accountbank_rut: "123456785", accountbank_sbif: "012", accountbank_type: 2 });
  });

  it("listarBancos entiende la respuesta de Payku", async () => {
    const { c } = config({ data: [{ sbif: "012", name: "BancoEstado" }] });
    expect(await crearProveedorPayku(c).listarBancos()).toEqual([{ codigo: "012", nombre: "BancoEstado" }]);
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
    expect(traducirEstado("failed")).toBe("rechazado");
    expect(traducirEstado("pending")).toBe("pendiente");
  });
});

describe("candado de producción", () => {
  it("se niega a usar api.payku.cl (producción)", async () => {
    const { configDesdeEntorno } = await import("./payku");
    process.env.PAYKU_BASE_URL = "https://api.payku.cl";
    expect(() => configDesdeEntorno()).toThrow(/sandbox/);
    delete process.env.PAYKU_BASE_URL;
    expect(configDesdeEntorno().baseUrl).toBe("https://des.payku.cl");
  });
});
