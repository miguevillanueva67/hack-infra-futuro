// Devoluciones: el comprador anula con la plata retenida y recupera el 100 %. Solo datos ficticios.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { ErrorEscudo, type ProveedorPagos, type ServicioOrdenes } from "@/lib/escudo/contratos";
import { crearRepositorioArchivo, type RepositorioOrdenes } from "@/lib/escudo/ordenes/repositorio";
import { crearServicioOrdenes } from "@/lib/escudo/ordenes/servicio";
import { obtenerCobroSimulado, pagarCobroSimulado, proveedorSimulado } from "@/lib/escudo/pagos/simulado";
import { crearRepositorioAntifraudeMemoria, crearServicioAntifraude, type ServicioAntifraude } from "@/lib/escudo/v2/antifraude";
import { calcularDv, formatearRut } from "@/lib/escudo/rut";
import { COMPRADORA, VENDEDOR, type PersonaFicticia } from "./datos-prueba";

let carpeta: string;
let repo: RepositorioOrdenes;
let antifraude: ServicioAntifraude;
let servicio: ServicioOrdenes;

function armar(proveedor: ProveedorPagos = proveedorSimulado) {
  antifraude = crearServicioAntifraude(crearRepositorioAntifraudeMemoria());
  servicio = crearServicioOrdenes(proveedor, repo, { antifraude });
}

beforeEach(() => {
  carpeta = fs.mkdtempSync(path.join(os.tmpdir(), "escudo-devoluciones-"));
  process.env.ESCUDO_DATA_DIR = carpeta;
  repo = crearRepositorioArchivo(path.join(carpeta, "escudo.json"));
  armar();
});

afterEach(() => {
  delete process.env.ESCUDO_DATA_DIR;
  fs.rmSync(carpeta, { recursive: true, force: true });
});

async function codigoDe(p: Promise<unknown>): Promise<string> {
  try {
    await p;
  } catch (e) {
    if (e instanceof ErrorEscudo) return e.codigo;
    throw e;
  }
  return "OK";
}

function persona(cuerpo: string, nombre: string): PersonaFicticia {
  const rut = formatearRut(cuerpo + calcularDv(cuerpo));
  return { nombre, rut, email: `${cuerpo}@ejemplo.cl`, cuenta: { titular: nombre, rut, codigoBanco: "012", tipo: 2, numero: cuerpo.slice(-8) } };
}

/** Crea, acepta y paga una orden: queda con la plata retenida. */
async function pagada(comprador: PersonaFicticia = COMPRADORA, vendedor: PersonaFicticia = VENDEDOR) {
  const r = await servicio.crear({ titulo: "Bici", montoClp: 40_000, compradorRut: comprador.rut, compradorEmail: comprador.email, vendedorRut: vendedor.rut });
  await servicio.aceptar(r.orden.codigo, r.claveVendedor, { vendedorEmail: vendedor.email, cuenta: vendedor.cuenta });
  pagarCobroSimulado(repo.obtener(r.orden.codigo)!.pagoId!, comprador.rut);
  await servicio.sincronizarPago(r.orden.codigo);
  return r;
}

describe("devoluciones al comprador", () => {
  it("el comprador anula con la plata retenida: recupera el 100 % y el QR deja de servir", async () => {
    const { orden, claveComprador, claveVendedor } = await pagada();
    const { token } = await servicio.generarQr(orden.codigo, claveComprador);

    const r = await servicio.devolver(orden.codigo, claveComprador);
    expect(r.orden.estado).toBe("REFUNDED");
    expect(r.orden.devueltaEn).toBeTruthy();
    const guardada = repo.obtener(orden.codigo)!;
    expect(guardada.devolucionId).toMatch(/^dev_/);
    expect(guardada.qrTokenHash).toBeUndefined();
    expect(obtenerCobroSimulado(guardada.pagoId!)).toMatchObject({ devuelto: true, liberado: false });

    // El vendedor ya no puede cobrar con el QR de antes.
    expect(await codigoDe(servicio.liberar(orden.codigo, claveVendedor, token))).toBe("ESTADO_INVALIDO");
    expect(repo.obtener(orden.codigo)!.estado).toBe("REFUNDED");
  });

  it("solo el comprador puede anular con devolución", async () => {
    const { orden, claveVendedor } = await pagada();
    expect(await codigoDe(servicio.devolver(orden.codigo, claveVendedor))).toBe("CLAVE_INVALIDA");
    expect(await codigoDe(servicio.devolver(orden.codigo, "clave-inventada"))).toBe("CLAVE_INVALIDA");
    expect(repo.obtener(orden.codigo)!.estado).toBe("FUNDED_ESCROW");
  });

  it("antes de pagar no hay nada que devolver; después del QR ya no se puede", async () => {
    const r = await servicio.crear({ titulo: "Radio", montoClp: 10_000, compradorRut: COMPRADORA.rut, compradorEmail: COMPRADORA.email, vendedorRut: VENDEDOR.rut });
    expect(await codigoDe(servicio.devolver(r.orden.codigo, r.claveComprador))).toBe("ESTADO_INVALIDO");

    const { orden, claveComprador, claveVendedor } = await pagada();
    const { token } = await servicio.generarQr(orden.codigo, claveComprador);
    await servicio.liberar(orden.codigo, claveVendedor, token);
    expect(await codigoDe(servicio.devolver(orden.codigo, claveComprador))).toBe("ESTADO_INVALIDO");
    expect(repo.obtener(orden.codigo)!.estado).toBe("PAID_OUT");
  });

  it("devolver y liberar al mismo tiempo: solo una gana, nunca las dos", async () => {
    const { orden, claveComprador, claveVendedor } = await pagada();
    const { token } = await servicio.generarQr(orden.codigo, claveComprador);
    const [a, b] = await Promise.all([codigoDe(servicio.devolver(orden.codigo, claveComprador)), codigoDe(servicio.liberar(orden.codigo, claveVendedor, token))]);
    expect([a, b].filter((c) => c === "OK")).toHaveLength(1);
    const final = repo.obtener(orden.codigo)!;
    expect(["REFUNDED", "PAID_OUT"]).toContain(final.estado);
    const cobro = obtenerCobroSimulado(final.pagoId!)!;
    expect(cobro.devuelto && cobro.liberado).toBeFalsy();
  });

  it("si el proveedor falla, la orden queda trabada contra liberar y se puede reintentar sin devolver dos veces", async () => {
    let fallar = true;
    let llamadas = 0;
    armar({
      ...proveedorSimulado,
      async devolverCobro(p) {
        llamadas++;
        if (fallar) throw new Error("Payku no responde");
        return proveedorSimulado.devolverCobro!(p);
      },
    });
    const { orden, claveComprador, claveVendedor } = await pagada();
    const { token } = await servicio.generarQr(orden.codigo, claveComprador);

    expect(await codigoDe(servicio.devolver(orden.codigo, claveComprador))).toBe("PROVEEDOR_FALLO");
    expect(repo.obtener(orden.codigo)!.estado).toBe("REFUND_PENDING");
    expect(await codigoDe(servicio.liberar(orden.codigo, claveVendedor, token))).toBe("ESTADO_INVALIDO");

    fallar = false;
    expect((await servicio.devolver(orden.codigo, claveComprador)).orden.estado).toBe("REFUNDED");
    expect(await codigoDe(servicio.devolver(orden.codigo, claveComprador))).toBe("ESTADO_INVALIDO");
    expect(llamadas).toBe(2);
  });

  it("un proveedor sin devoluciones no traba la orden: sigue retenida y el vendedor puede cobrar", async () => {
    const { devolverCobro: _sin, ...sinDevolucion } = proveedorSimulado;
    void _sin;
    armar(sinDevolucion);
    const { orden, claveComprador, claveVendedor } = await pagada();
    expect(await codigoDe(servicio.devolver(orden.codigo, claveComprador))).toBe("PROVEEDOR_FALLO");
    expect(repo.obtener(orden.codigo)!.estado).toBe("FUNDED_ESCROW");
    const { token } = await servicio.generarQr(orden.codigo, claveComprador);
    expect((await servicio.liberar(orden.codigo, claveVendedor, token)).orden.estado).toBe("PAID_OUT");
  });

  it("el vendedor que escanea una compra anulada recibe un aviso claro", async () => {
    const { orden, claveComprador, claveVendedor } = await pagada();
    const { token } = await servicio.generarQr(orden.codigo, claveComprador);
    await servicio.devolver(orden.codigo, claveComprador);
    await expect(servicio.liberar(orden.codigo, claveVendedor, token)).rejects.toThrow(/anuló la compra/);
  });

  it("antifraude: quien anula muchas compras pagadas queda frenado", async () => {
    for (let i = 0; i < 3; i++) {
      const v = persona(String(22000000 + i), `Vendedor ${i}`);
      const { orden, claveComprador } = await pagada(COMPRADORA, v);
      await servicio.devolver(orden.codigo, claveComprador);
    }
    expect(antifraude.eventos().filter((e) => e.tipo === "DEVOLUCION")).toHaveLength(3);
    const r = await servicio.crear({ titulo: "Celular", montoClp: 30_000, compradorRut: COMPRADORA.rut, compradorEmail: COMPRADORA.email, vendedorRut: VENDEDOR.rut });
    const intento = servicio.aceptar(r.orden.codigo, r.claveVendedor, { vendedorEmail: VENDEDOR.email, cuenta: VENDEDOR.cuenta });
    await expect(intento).rejects.toThrow(/anuló 3 compras/);
    expect(repo.obtener(r.orden.codigo)!.estado).toBe("CREATED");
  });
});
