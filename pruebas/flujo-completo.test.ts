// Prueba del flujo completo (Rol 4): el servicio de órdenes real (Rol 2) con el
// simulador de Payku real (Rol 1), tal como corre en la demo. Solo datos ficticios.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { ErrorEscudo, REGLAS, type ServicioOrdenes } from "@/lib/escudo/contratos";
import { crearRepositorioArchivo, type RepositorioOrdenes } from "@/lib/escudo/ordenes/repositorio";
import { crearServicioOrdenes } from "@/lib/escudo/ordenes/servicio";
import { pagarCobroSimulado, proveedorSimulado } from "@/lib/escudo/pagos/simulado";
import { COMPRADORA, ESTAFADOR, PRODUCTO_DEMO, VENDEDOR, VENDEDORA_HABITUAL, type PersonaFicticia } from "./datos-prueba";

let carpeta: string;
let repo: RepositorioOrdenes;
let servicio: ServicioOrdenes;

beforeEach(() => {
  // Cada prueba parte con datos vacíos en una carpeta temporal (no toca .data/ de la demo).
  carpeta = fs.mkdtempSync(path.join(os.tmpdir(), "escudo-flujo-"));
  process.env.ESCUDO_DATA_DIR = carpeta;
  repo = crearRepositorioArchivo(path.join(carpeta, "escudo.json"));
  servicio = crearServicioOrdenes(proveedorSimulado, repo);
});

afterEach(() => {
  delete process.env.ESCUDO_DATA_DIR;
  fs.rmSync(carpeta, { recursive: true, force: true });
});

async function codigoDeError(p: Promise<unknown>): Promise<string> {
  try {
    await p;
  } catch (e) {
    if (e instanceof ErrorEscudo) return e.codigo;
    throw e;
  }
  return "SIN_ERROR";
}

function crear(vendedor: PersonaFicticia = VENDEDOR, montoClp: number = PRODUCTO_DEMO.montoClp) {
  return servicio.crear({
    titulo: PRODUCTO_DEMO.titulo,
    montoClp,
    compradorRut: COMPRADORA.rut,
    compradorEmail: COMPRADORA.email,
    vendedorRut: vendedor.rut,
  });
}

function aceptar(codigo: string, claveVendedor: string, vendedor: PersonaFicticia = VENDEDOR) {
  return servicio.aceptar(codigo, claveVendedor, { vendedorEmail: vendedor.email, cuenta: vendedor.cuenta });
}

/** Paga en el checkout simulado como lo haría una persona con ese RUT. */
function pagarComo(codigo: string, rut: string) {
  pagarCobroSimulado(repo.obtener(codigo)!.pagoId!, rut);
}

/** Lleva una orden hasta "plata retenida" (FUNDED_ESCROW). */
async function ordenPagada(vendedor: PersonaFicticia = VENDEDOR, montoClp: number = PRODUCTO_DEMO.montoClp) {
  const { orden, claveComprador, claveVendedor } = await crear(vendedor, montoClp);
  await aceptar(orden.codigo, claveVendedor, vendedor);
  pagarComo(orden.codigo, COMPRADORA.rut);
  await servicio.sincronizarPago(orden.codigo);
  return { codigo: orden.codigo, claveComprador, claveVendedor };
}

describe("Flujo completo con el simulador de Payku", () => {
  it("crear → aceptar → pagar → QR → liberar → depositado al vendedor", async () => {
    const { orden, claveComprador, claveVendedor } = await crear();
    expect(orden.estado).toBe("CREATED");

    const aceptada = await aceptar(orden.codigo, claveVendedor);
    expect(aceptada.orden.estado).toBe("PAYMENT_PENDING");
    expect(aceptada.orden.urlPago).toContain("/escudo/simulador/pago/");

    pagarComo(orden.codigo, COMPRADORA.rut);
    expect((await servicio.sincronizarPago(orden.codigo)).orden.estado).toBe("FUNDED_ESCROW");

    const { token } = await servicio.generarQr(orden.codigo, claveComprador);
    const { orden: final, comprobante } = await servicio.liberar(orden.codigo, claveVendedor, token);

    expect(final.estado).toBe("PAID_OUT");
    expect(comprobante.netoVendedorClp).toBe(146_250);
    expect(comprobante.comisionClp).toBe(3_750);
  });
});

describe("Los 5 ataques de la demo, con el simulador de Payku", () => {
  it("1. Paga un RUT distinto al comprador → PAGADOR_DISTINTO y la orden no avanza", async () => {
    const { orden, claveVendedor } = await crear();
    await aceptar(orden.codigo, claveVendedor);
    pagarComo(orden.codigo, ESTAFADOR.rut);
    expect(await codigoDeError(servicio.sincronizarPago(orden.codigo))).toBe("PAGADOR_DISTINTO");
    expect(repo.obtener(orden.codigo)!.estado).toBe("PAYMENT_PENDING");

    // Después, la compradora correcta sí puede pagar.
    pagarComo(orden.codigo, COMPRADORA.rut);
    expect((await servicio.sincronizarPago(orden.codigo)).orden.estado).toBe("FUNDED_ESCROW");
  });

  it("2. Cuenta a nombre de otro RUT → CUENTA_NO_COINCIDE", async () => {
    const { orden, claveVendedor } = await crear();
    const error = await codigoDeError(
      servicio.aceptar(orden.codigo, claveVendedor, { vendedorEmail: VENDEDOR.email, cuenta: ESTAFADOR.cuenta }),
    );
    expect(error).toBe("CUENTA_NO_COINCIDE");
    expect(repo.obtener(orden.codigo)!.estado).toBe("CREATED");
  });

  it("3. El mismo QR escaneado dos veces no paga de nuevo", async () => {
    const { codigo, claveComprador, claveVendedor } = await ordenPagada();
    const { token } = await servicio.generarQr(codigo, claveComprador);
    const primero = await servicio.liberar(codigo, claveVendedor, token);
    expect(await codigoDeError(servicio.liberar(codigo, claveVendedor, token))).not.toBe("SIN_ERROR");
    expect(repo.obtener(codigo)!.payoutId).toBe(primero.comprobante.payoutId);
  });

  it("4. Comprador y vendedor con el mismo RUT → MISMO_RUT", async () => {
    const error = await codigoDeError(
      servicio.crear({
        titulo: PRODUCTO_DEMO.titulo,
        montoClp: PRODUCTO_DEMO.montoClp,
        compradorRut: COMPRADORA.rut,
        compradorEmail: COMPRADORA.email,
        vendedorRut: COMPRADORA.rut,
      }),
    );
    expect(error).toBe("MISMO_RUT");
  });

  it("5. La vendedora habitual supera el techo de venta ocasional → LIMITE_C2C", async () => {
    for (let i = 0; i < REGLAS.LIMITE_C2C_VENTAS_MES; i++) await ordenPagada(VENDEDORA_HABITUAL, 10_000);
    const { orden, claveVendedor } = await crear(VENDEDORA_HABITUAL, 10_000);
    expect(await codigoDeError(aceptar(orden.codigo, claveVendedor, VENDEDORA_HABITUAL))).toBe("LIMITE_C2C");
    expect(repo.obtener(orden.codigo)!.estado).toBe("CREATED");
  });
});
