import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { beforeEach, afterEach, describe, expect, it } from "vitest";
import { ErrorEscudo, REGLAS, type CuentaBancaria, type ServicioOrdenes } from "../contratos";
import { crearProveedorFalso, type ProveedorFalso } from "./proveedor-falso";
import { crearRepositorioArchivo, type RepositorioOrdenes } from "./repositorio";
import { crearServicioOrdenes, resumirCuenta } from "./servicio";

// RUT ficticios (válidos solo en su forma).
const COMPRADOR = "12.345.678-5";
const VENDEDOR = "22.222.222-2";
const OTRO = "11.111.111-1";

const cuentaVendedor: CuentaBancaria = {
  titular: "Vendedora de Prueba",
  rut: "22222222-2",
  codigoBanco: "012",
  tipo: 2,
  numero: "98765432",
};

let carpeta: string;
let repo: RepositorioOrdenes;
let proveedor: ProveedorFalso;
let servicio: ServicioOrdenes;
let reloj: Date;

beforeEach(() => {
  carpeta = fs.mkdtempSync(path.join(os.tmpdir(), "escudo-"));
  repo = crearRepositorioArchivo(path.join(carpeta, "escudo.json"));
  proveedor = crearProveedorFalso();
  reloj = new Date("2026-12-06T12:00:00Z");
  servicio = crearServicioOrdenes(proveedor, repo, { ahora: () => reloj });
});

afterEach(() => {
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

async function crearOrden(monto = 150_000, vendedor = VENDEDOR) {
  return servicio.crear({
    titulo: "Bici aro 29 usada",
    montoClp: monto,
    compradorRut: COMPRADOR,
    compradorEmail: "comprador@ejemplo.cl",
    vendedorRut: vendedor,
  });
}

/** Lleva una orden hasta FUNDED_ESCROW. */
async function ordenPagada(monto = 150_000) {
  const { orden, claveComprador, claveVendedor } = await crearOrden(monto);
  const aceptada = await servicio.aceptar(orden.codigo, claveVendedor, {
    vendedorEmail: "vendedora@ejemplo.cl",
    cuenta: cuentaVendedor,
  });
  proveedor.pagar(repo.obtener(orden.codigo)!.pagoId!, COMPRADOR);
  await servicio.sincronizarPago(orden.codigo);
  return { codigo: aceptada.orden.codigo, claveComprador, claveVendedor };
}

describe("Flujo feliz", () => {
  it("crear → aceptar → pagar → QR → liberar → pagado al vendedor", async () => {
    const { orden, claveComprador, claveVendedor } = await crearOrden();
    expect(orden.codigo).toMatch(/^ESC-[A-Z2-9]{6}$/);
    expect(orden.estado).toBe("CREATED");
    expect(orden.compradorRut).toBe("123456785");
    expect(orden.comisionClp).toBe(3_750);
    expect(orden.netoVendedorClp).toBe(146_250);

    // Las claves se guardan solo como hash.
    const guardada = repo.obtener(orden.codigo)!;
    expect(JSON.stringify(guardada)).not.toContain(claveComprador);
    expect(JSON.stringify(guardada)).not.toContain(claveVendedor);

    expect((await servicio.obtener(orden.codigo, claveComprador)).rol).toBe("comprador");
    expect((await servicio.obtener(orden.codigo, claveVendedor)).rol).toBe("vendedor");

    const aceptada = await servicio.aceptar(orden.codigo, claveVendedor, {
      vendedorEmail: "vendedora@ejemplo.cl",
      cuenta: cuentaVendedor,
    });
    expect(aceptada.orden.estado).toBe("PAYMENT_PENDING");
    expect(aceptada.orden.urlPago).toContain("/escudo/simulador/pago/");
    expect(aceptada.orden.cuentaVendedorResumen).toBe("BancoEstado · CuentaRUT ····5432");
    expect(JSON.stringify(aceptada.orden)).not.toContain("98765432");

    // Aún no paga: sigue pendiente.
    expect((await servicio.sincronizarPago(orden.codigo)).orden.estado).toBe("PAYMENT_PENDING");

    proveedor.pagar(repo.obtener(orden.codigo)!.pagoId!, COMPRADOR);
    expect((await servicio.sincronizarPago(orden.codigo)).orden.estado).toBe("FUNDED_ESCROW");

    const { token, expiraEn } = await servicio.generarQr(orden.codigo, claveComprador);
    expect(token).toMatch(/^[A-Z2-9]{8}$/);
    expect(new Date(expiraEn).getTime() - reloj.getTime()).toBe(REGLAS.QR_MINUTOS * 60_000);

    // El vendedor puede escribir el código en minúsculas y con espacios.
    const { orden: final, comprobante } = await servicio.liberar(
      orden.codigo,
      claveVendedor,
      `${token.slice(0, 4).toLowerCase()} ${token.slice(4)}`,
    );
    expect(final.estado).toBe("PAID_OUT");
    expect(final.historial.map((h) => h.estado)).toEqual([
      "CREATED",
      "SELLER_ACCEPTED",
      "PAYMENT_PENDING",
      "FUNDED_ESCROW",
      "QR_VERIFIED",
      "ESCROW_RELEASED",
      "PAID_OUT",
    ]);
    expect(comprobante.netoVendedorClp).toBe(146_250);
    expect(comprobante.payoutId).toMatch(/^PAYOUT-/);
    expect(proveedor.depositos).toHaveLength(1);
    expect(proveedor.depositos[0].montoClp).toBe(146_250);
    expect(proveedor.liberados).toHaveLength(1);
  });
});

describe("Los 5 ataques de la demo", () => {
  it("1. Paga un RUT distinto al comprador → PAGADOR_DISTINTO y la orden no avanza", async () => {
    const { orden, claveVendedor } = await crearOrden();
    await servicio.aceptar(orden.codigo, claveVendedor, { vendedorEmail: "v@ejemplo.cl", cuenta: cuentaVendedor });
    proveedor.pagar(repo.obtener(orden.codigo)!.pagoId!, OTRO);
    expect(await codigoDeError(servicio.sincronizarPago(orden.codigo))).toBe("PAGADOR_DISTINTO");
    expect(repo.obtener(orden.codigo)!.estado).toBe("PAYMENT_PENDING");
    expect((await proveedor.consultarCobro(repo.obtener(orden.codigo)!.pagoId!)).estado).toBe("rechazado");

    // Después paga el comprador correcto: la orden avanza.
    proveedor.pagar(repo.obtener(orden.codigo)!.pagoId!, COMPRADOR);
    expect((await servicio.sincronizarPago(orden.codigo)).orden.estado).toBe("FUNDED_ESCROW");
  });

  it("1b. PAGADOR_DISTINTO también si el proveedor informa el cobro como pagado por otro RUT", async () => {
    const { orden, claveVendedor } = await crearOrden();
    await servicio.aceptar(orden.codigo, claveVendedor, { vendedorEmail: "v@ejemplo.cl", cuenta: cuentaVendedor });
    const pagoId = repo.obtener(orden.codigo)!.pagoId!;
    const original = proveedor.consultarCobro;
    proveedor.consultarCobro = async () => ({ estado: "pagado", pagadorRut: "111111111" });
    expect(await codigoDeError(servicio.sincronizarPago(orden.codigo))).toBe("PAGADOR_DISTINTO");
    proveedor.consultarCobro = original;
    expect(repo.obtener(orden.codigo)!.estado).toBe("PAYMENT_PENDING");
    expect(pagoId).toBeTruthy();
  });

  it("2. Cuenta a nombre de otro RUT → CUENTA_NO_COINCIDE", async () => {
    const { orden, claveVendedor } = await crearOrden();
    const error = await codigoDeError(
      servicio.aceptar(orden.codigo, claveVendedor, {
        vendedorEmail: "v@ejemplo.cl",
        cuenta: { ...cuentaVendedor, rut: OTRO },
      }),
    );
    expect(error).toBe("CUENTA_NO_COINCIDE");
    expect(repo.obtener(orden.codigo)!.estado).toBe("CREATED");
  });

  it("3. El mismo QR escaneado dos veces no paga de nuevo", async () => {
    const { codigo, claveComprador, claveVendedor } = await ordenPagada();
    const { token } = await servicio.generarQr(codigo, claveComprador);
    await servicio.liberar(codigo, claveVendedor, token);
    expect(await codigoDeError(servicio.liberar(codigo, claveVendedor, token))).toBe("ESTADO_INVALIDO");
    expect(proveedor.depositos).toHaveLength(1);
  });

  it("4. Comprador y vendedor con el mismo RUT → MISMO_RUT", async () => {
    expect(await codigoDeError(crearOrden(150_000, "12345678-5"))).toBe("MISMO_RUT");
  });

  it("5. El vendedor supera el techo de venta ocasional → LIMITE_C2C", async () => {
    for (let i = 0; i < REGLAS.LIMITE_C2C_VENTAS_MES; i++) await ordenPagada(10_000);
    const { orden, claveVendedor } = await crearOrden(10_000);
    let mensaje = "";
    try {
      await servicio.aceptar(orden.codigo, claveVendedor, { vendedorEmail: "v@ejemplo.cl", cuenta: cuentaVendedor });
    } catch (e) {
      expect(e).toBeInstanceOf(ErrorEscudo);
      expect((e as ErrorEscudo).codigo).toBe("LIMITE_C2C");
      mensaje = (e as ErrorEscudo).message;
    }
    expect(mensaje).toContain("Modo Pyme");
    expect(repo.obtener(orden.codigo)!.estado).toBe("CREATED");
  });

  it("5b. También por monto del mes", async () => {
    await ordenPagada(900_000);
    const { orden, claveVendedor } = await crearOrden(200_000);
    expect(
      await codigoDeError(
        servicio.aceptar(orden.codigo, claveVendedor, { vendedorEmail: "v@ejemplo.cl", cuenta: cuentaVendedor }),
      ),
    ).toBe("LIMITE_C2C");
  });
});

describe("Doble liberación en paralelo", () => {
  it("dos liberar al mismo tiempo pagan una sola vez", async () => {
    const { codigo, claveComprador, claveVendedor } = await ordenPagada();
    const { token } = await servicio.generarQr(codigo, claveComprador);
    const resultados = await Promise.allSettled([
      servicio.liberar(codigo, claveVendedor, token),
      servicio.liberar(codigo, claveVendedor, token),
      servicio.liberar(codigo, claveVendedor, token),
    ]);
    expect(resultados.filter((r) => r.status === "fulfilled")).toHaveLength(1);
    expect(proveedor.depositos).toHaveLength(1);
    expect(proveedor.liberados).toHaveLength(1);
    expect(repo.obtener(codigo)!.estado).toBe("PAID_OUT");
  });

  it("si falla el depósito queda PAYOUT_FAILED y el reintento paga una sola vez", async () => {
    const { codigo, claveComprador, claveVendedor } = await ordenPagada();
    const { token } = await servicio.generarQr(codigo, claveComprador);
    proveedor.fallarPagos = 1;
    expect(await codigoDeError(servicio.liberar(codigo, claveVendedor, token))).toBe("PROVEEDOR_FALLO");
    expect(repo.obtener(codigo)!.estado).toBe("PAYOUT_FAILED");

    const { orden } = await servicio.liberar(codigo, claveVendedor, token);
    expect(orden.estado).toBe("PAID_OUT");
    expect(proveedor.depositos).toHaveLength(1);
    expect(proveedor.liberados).toHaveLength(1);
  });
});

describe("Otras reglas", () => {
  it("valida RUT y monto", async () => {
    expect(await codigoDeError(servicio.crear({ titulo: "x", montoClp: 5_000, compradorRut: "12.345.678-9", compradorEmail: "a@b.cl", vendedorRut: VENDEDOR }))).toBe("RUT_INVALIDO");
    expect(await codigoDeError(crearOrden(999))).toBe("MONTO_INVALIDO");
    expect(await codigoDeError(crearOrden(2_000_001))).toBe("MONTO_INVALIDO");
    expect(await codigoDeError(crearOrden(1500.5))).toBe("MONTO_INVALIDO");
  });

  it("clave equivocada → CLAVE_INVALIDA; rol equivocado también", async () => {
    const { orden, claveComprador } = await crearOrden();
    expect(await codigoDeError(servicio.obtener(orden.codigo, "no-es-la-clave"))).toBe("CLAVE_INVALIDA");
    expect(
      await codigoDeError(servicio.aceptar(orden.codigo, claveComprador, { vendedorEmail: "v@e.cl", cuenta: cuentaVendedor })),
    ).toBe("CLAVE_INVALIDA");
    expect(await codigoDeError(servicio.obtener("ESC-NOEXIS", "x"))).toBe("NO_EXISTE");
  });

  it("cuenta inválida: más de 12 dígitos, letras o banco desconocido", async () => {
    const { orden, claveVendedor } = await crearOrden();
    const aceptar = (cuenta: CuentaBancaria) =>
      codigoDeError(servicio.aceptar(orden.codigo, claveVendedor, { vendedorEmail: "v@e.cl", cuenta }));
    expect(await aceptar({ ...cuentaVendedor, numero: "1234567890123" })).toBe("CUENTA_INVALIDA");
    expect(await aceptar({ ...cuentaVendedor, numero: "12AB" })).toBe("CUENTA_INVALIDA");
    expect(await aceptar({ ...cuentaVendedor, codigoBanco: "999" })).toBe("CUENTA_INVALIDA");
  });

  it("QR: solo el comprador lo genera, código equivocado y expirado", async () => {
    const { codigo, claveComprador, claveVendedor } = await ordenPagada();
    expect(await codigoDeError(servicio.generarQr(codigo, claveVendedor))).toBe("CLAVE_INVALIDA");
    const { token } = await servicio.generarQr(codigo, claveComprador);
    expect(await codigoDeError(servicio.liberar(codigo, claveComprador, token))).toBe("CLAVE_INVALIDA");
    expect(await codigoDeError(servicio.liberar(codigo, claveVendedor, "ZZZZZZZZ"))).toBe("QR_INVALIDO");
    reloj = new Date(reloj.getTime() + (REGLAS.QR_MINUTOS + 1) * 60_000);
    expect(await codigoDeError(servicio.liberar(codigo, claveVendedor, token))).toBe("QR_EXPIRADO");
    // Un QR nuevo reemplaza al anterior.
    const nuevo = await servicio.generarQr(codigo, claveComprador);
    expect(await codigoDeError(servicio.liberar(codigo, claveVendedor, token))).toBe("QR_INVALIDO");
    expect((await servicio.liberar(codigo, claveVendedor, nuevo.token)).orden.estado).toBe("PAID_OUT");
  });

  it("QR antes de pagar → ESTADO_INVALIDO", async () => {
    const { orden, claveComprador } = await crearOrden();
    expect(await codigoDeError(servicio.generarQr(orden.codigo, claveComprador))).toBe("ESTADO_INVALIDO");
  });

  it("rechazar y cancelar", async () => {
    const a = await crearOrden();
    expect((await servicio.rechazar(a.orden.codigo, a.claveVendedor)).orden.estado).toBe("REJECTED_BY_SELLER");
    expect(await codigoDeError(servicio.cancelar(a.orden.codigo, a.claveComprador))).toBe("ESTADO_INVALIDO");

    const b = await crearOrden();
    await servicio.aceptar(b.orden.codigo, b.claveVendedor, { vendedorEmail: "v@e.cl", cuenta: cuentaVendedor });
    expect((await servicio.cancelar(b.orden.codigo, b.claveComprador)).orden.estado).toBe("CANCELLED");
  });

  it("no se puede cancelar si ya pagó", async () => {
    const { orden, claveComprador, claveVendedor } = await crearOrden();
    await servicio.aceptar(orden.codigo, claveVendedor, { vendedorEmail: "v@e.cl", cuenta: cuentaVendedor });
    proveedor.pagar(repo.obtener(orden.codigo)!.pagoId!, COMPRADOR);
    expect(await codigoDeError(servicio.cancelar(orden.codigo, claveComprador))).toBe("ESTADO_INVALIDO");
  });

  it("expira si el vendedor no acepta a tiempo", async () => {
    const { orden, claveVendedor } = await crearOrden();
    reloj = new Date(reloj.getTime() + (REGLAS.HORAS_PARA_ACEPTAR + 1) * 3_600_000);
    expect((await servicio.obtener(orden.codigo, claveVendedor)).orden.estado).toBe("EXPIRED");
    expect(
      await codigoDeError(servicio.aceptar(orden.codigo, claveVendedor, { vendedorEmail: "v@e.cl", cuenta: cuentaVendedor })),
    ).toBe("ESTADO_INVALIDO");
  });

  it("resumen de cuenta enmascarado", () => {
    expect(resumirCuenta({ ...cuentaVendedor, codigoBanco: "001", tipo: 1, numero: "0011223344" })).toBe(
      "Banco de Chile · Cuenta Corriente ····3344",
    );
    // Payku sandbox entrega códigos de 4 dígitos.
    expect(resumirCuenta({ ...cuentaVendedor, codigoBanco: "0012" })).toBe("BancoEstado · CuentaRUT ····5432");
  });
});

describe("El vendedor arma el link de venta", () => {
  const venta = (cambios: Partial<Parameters<ServicioOrdenes["crearComoVendedor"]>[0]> = {}) =>
    servicio.crearComoVendedor({
      titulo: "Bici aro 29 usada",
      montoClp: 150_000,
      compradorRut: COMPRADOR,
      compradorEmail: "comprador@ejemplo.cl",
      vendedorRut: VENDEDOR,
      vendedorEmail: "vendedora@ejemplo.cl",
      cuenta: cuentaVendedor,
      ...cambios,
    });

  it("nace aceptada, con el cobro amarrado al RUT del comprador, y sigue el flujo normal", async () => {
    const { orden, codigoReclamo, claveVendedor } = await venta();
    expect(orden.estado).toBe("PAYMENT_PENDING");
    expect(orden.creadaPor).toBe("vendedor");
    expect(orden.compradorAbrioLink).toBe(false);
    expect(orden.cuentaVendedorResumen).toContain("5432");
    expect((await servicio.obtener(orden.codigo, claveVendedor)).rol).toBe("vendedor");

    // El comprador abre su link: canjea el código por su clave.
    const { claveComprador } = await servicio.reclamar(orden.codigo, codigoReclamo);
    const vista = await servicio.obtener(orden.codigo, claveComprador);
    expect(vista.rol).toBe("comprador");
    expect(vista.orden.urlPago).toBeTruthy();
    expect(vista.orden.compradorAbrioLink).toBe(true);

    // Solo el RUT del comprador puede pagar.
    proveedor.pagar(repo.obtener(orden.codigo)!.pagoId!, OTRO);
    expect(await codigoDeError(servicio.sincronizarPago(orden.codigo))).toBe("PAGADOR_DISTINTO");

    // Con el pago del comprador y su QR, el vendedor cobra.
    const otra = await venta({ titulo: "Casco" });
    const comprador = await servicio.reclamar(otra.orden.codigo, otra.codigoReclamo);
    proveedor.pagar(repo.obtener(otra.orden.codigo)!.pagoId!, COMPRADOR);
    await servicio.sincronizarPago(otra.orden.codigo);
    const { token } = await servicio.generarQr(otra.orden.codigo, comprador.claveComprador);
    const r = await servicio.liberar(otra.orden.codigo, otra.claveVendedor, token);
    expect(r.orden.estado).toBe("PAID_OUT");
  });

  it("ataque: el vendedor no puede generar el QR del comprador ni ver el link de pago", async () => {
    const { orden, codigoReclamo, claveVendedor } = await venta();
    // Nada de lo que recibe el vendedor sirve como clave del comprador.
    expect(await codigoDeError(servicio.generarQr(orden.codigo, claveVendedor))).toBe("CLAVE_INVALIDA");
    expect(await codigoDeError(servicio.generarQr(orden.codigo, codigoReclamo))).toBe("CLAVE_INVALIDA");
    // El link de pago solo lo ve el comprador.
    expect((await servicio.obtener(orden.codigo, claveVendedor)).orden.urlPago).toBeUndefined();
  });

  it("el código de reclamo sirve una sola vez; un código falso no sirve", async () => {
    const { orden, codigoReclamo } = await venta();
    expect(await codigoDeError(servicio.reclamar(orden.codigo, "inventado"))).toBe("CLAVE_INVALIDA");
    await servicio.reclamar(orden.codigo, codigoReclamo);
    // Si el vendedor (u otro) lo abrió primero, el comprador real recibe el aviso y no puede entrar.
    let mensaje = "";
    try {
      await servicio.reclamar(orden.codigo, codigoReclamo);
    } catch (e) {
      mensaje = (e as ErrorEscudo).message;
    }
    expect(mensaje).toContain("ya se abrió en otro equipo");
  });

  it("la declaración se guarda solo con la cuenta a su RUT y el banco válidos", async () => {
    const declarados: string[] = [];
    servicio = crearServicioOrdenes(proveedor, repo, { ahora: () => reloj, declararVentaOcasional: (rut) => declarados.push(rut) });
    expect(await codigoDeError(venta({ declara: true, cuenta: { ...cuentaVendedor, rut: "11111111-1" } }))).toBe("CUENTA_NO_COINCIDE");
    expect(await codigoDeError(venta({ declara: true, cuenta: { ...cuentaVendedor, codigoBanco: "999" } }))).toBe("CUENTA_INVALIDA");
    expect(declarados).toEqual([]);
    await venta({ declara: true });
    expect(declarados).toEqual(["222222222"]);
  });

  it("mismas revisiones que aceptar: cuenta de otro RUT, banco desconocido, mismo RUT y monto", async () => {
    expect(await codigoDeError(venta({ cuenta: { ...cuentaVendedor, rut: "11111111-1" } }))).toBe("CUENTA_NO_COINCIDE");
    expect(await codigoDeError(venta({ cuenta: { ...cuentaVendedor, codigoBanco: "999" } }))).toBe("CUENTA_INVALIDA");
    expect(await codigoDeError(venta({ compradorRut: VENDEDOR }))).toBe("MISMO_RUT");
    expect(await codigoDeError(venta({ montoClp: 10 }))).toBe("MONTO_INVALIDO");
    expect(repo.listar()).toHaveLength(0); // ninguna orden a medias
  });

  it("respeta el techo de venta ocasional sin guardar la orden", async () => {
    for (let i = 0; i < REGLAS.LIMITE_C2C_VENTAS_MES; i++) await ordenPagada(10_000);
    const antes = repo.listar().length;
    expect(await codigoDeError(venta({ montoClp: 10_000 }))).toBe("LIMITE_C2C");
    expect(repo.listar()).toHaveLength(antes);
  });

  it("si el cobro falla, la orden queda anulada (no colgando)", async () => {
    const original = proveedor.crearCobro;
    proveedor.crearCobro = async () => {
      throw new Error("Payku no respondió");
    };
    try {
      expect(await codigoDeError(venta())).toBe("PROVEEDOR_FALLO");
    } finally {
      proveedor.crearCobro = original;
    }
    const [orden] = repo.listar();
    expect(orden.estado).toBe("CANCELLED");
    expect(orden.creadaPor).toBe("vendedor");
  });
});
