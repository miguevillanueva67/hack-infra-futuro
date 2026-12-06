import { beforeEach, describe, expect, it } from "vitest";
import { clienteFalso as c, reiniciarFalso } from "./falso";
import { ErrorCliente } from "./tipos";

// RUT ficticios con dígito verificador válido (solo para pruebas).
const COMPRADOR = "11.111.111-1";
const VENDEDOR = "22.222.222-2";
const OTRO = "33.333.333-3";

const cuenta = (rut = VENDEDOR) => ({ titular: "Vendedora Prueba", rut, codigoBanco: "012", tipo: 2 as const, numero: "98765432" });

async function falla(p: Promise<unknown>, codigo: string) {
  await expect(p).rejects.toBeInstanceOf(ErrorCliente);
  await p.catch((e: ErrorCliente) => expect(e.codigo).toBe(codigo));
}

async function crear(monto = 150_000, vendedor = VENDEDOR) {
  return c.crearOrden({ titulo: "Bici aro 29", montoClp: monto, compradorRut: COMPRADOR, compradorEmail: "c@prueba.cl", vendedorRut: vendedor });
}

describe("cliente falso del Escudo", () => {
  beforeEach(() => reiniciarFalso());

  it("recorre el flujo completo y no paga dos veces", async () => {
    const r = await crear();
    expect(r.orden.estado).toBe("CREATED");
    expect(r.orden.comisionClp).toBe(3750);
    const cod = r.orden.codigo;
    expect((await c.obtenerOrden(cod, r.claveVendedor)).rol).toBe("vendedor");

    const a = await c.aceptar(cod, r.claveVendedor, { vendedorEmail: "v@prueba.cl", cuenta: cuenta() });
    expect(a.orden.estado).toBe("PAYMENT_PENDING");
    expect(a.orden.cuentaVendedorResumen).toContain("5432");

    await c.pagarFalso!(cod, COMPRADOR);
    expect((await c.sincronizar(cod)).orden.estado).toBe("FUNDED_ESCROW");

    const qr = await c.generarQr(cod, r.claveComprador);
    const l = await c.liberar(cod, r.claveVendedor, qr.token);
    expect(l.orden.estado).toBe("PAID_OUT");
    expect(l.comprobante.netoVendedorClp).toBe(146_250);

    await falla(c.liberar(cod, r.claveVendedor, qr.token), "ESTADO_INVALIDO");
  });

  it("bloquea los ataques de la demo", async () => {
    await falla(c.crearOrden({ titulo: "x", montoClp: 5000, compradorRut: COMPRADOR, compradorEmail: "", vendedorRut: COMPRADOR }), "MISMO_RUT");

    const r = await crear();
    const cod = r.orden.codigo;
    await falla(c.aceptar(cod, r.claveVendedor, { vendedorEmail: "", cuenta: cuenta(OTRO) }), "CUENTA_NO_COINCIDE");
    await falla(c.aceptar(cod, r.claveComprador, { vendedorEmail: "", cuenta: cuenta() }), "CLAVE_INVALIDA");

    await c.aceptar(cod, r.claveVendedor, { vendedorEmail: "", cuenta: cuenta() });
    await c.pagarFalso!(cod, OTRO);
    await falla(c.sincronizar(cod), "PAGADOR_DISTINTO");
    expect((await c.obtenerOrden(cod, r.claveComprador)).orden.estado).toBe("PAYMENT_PENDING");
  });

  it("pide pasar a Modo Pyme al superar el límite de venta ocasional", async () => {
    for (let i = 0; i < 5; i++) {
      const r = await crear(10_000);
      await c.aceptar(r.orden.codigo, r.claveVendedor, { vendedorEmail: "", cuenta: cuenta() });
    }
    const sexta = await crear(10_000);
    await falla(c.aceptar(sexta.orden.codigo, sexta.claveVendedor, { vendedorEmail: "", cuenta: cuenta() }), "LIMITE_C2C");
  });

  it("rechaza un QR equivocado", async () => {
    const r = await crear();
    const cod = r.orden.codigo;
    await c.aceptar(cod, r.claveVendedor, { vendedorEmail: "", cuenta: cuenta() });
    await c.pagarFalso!(cod, COMPRADOR);
    await c.sincronizar(cod);
    await c.generarQr(cod, r.claveComprador);
    await falla(c.liberar(cod, r.claveVendedor, "NOESESTE"), "QR_INVALIDO");
  });
});
