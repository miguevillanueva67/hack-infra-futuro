// Enganche de la versión 2 en la venta: sin la opción, todo igual que la v1; con la opción,
// el Nivel 1 exige la declaración y el Modo Pyme vende sin techo.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { ErrorEscudo, type CuentaBancaria, type ServicioOrdenes } from "../contratos";
import { crearProveedorFalso } from "../ordenes/proveedor-falso";
import { crearRepositorioArchivo, type RepositorioOrdenes } from "../ordenes/repositorio";
import { crearServicioOrdenes } from "../ordenes/servicio";
import { crearServicioPyme, type ServicioPyme } from "./pyme";
import { crearRepositorioVendedoresMemoria } from "./vendedores";

const COMPRADOR = "12.345.678-5";
const VENDEDOR = "22.222.222-2";
const RUT_EMPRESA = "76.123.456-0";
const cuenta: CuentaBancaria = { titular: "Vendedora", rut: "22222222-2", codigoBanco: "012", tipo: 2, numero: "98765432" };
const reloj = new Date("2026-12-06T12:00:00Z");

let carpeta: string;
let repo: RepositorioOrdenes;
let pyme: ServicioPyme;

beforeEach(() => {
  carpeta = fs.mkdtempSync(path.join(os.tmpdir(), "escudo-v2-venta-"));
  repo = crearRepositorioArchivo(path.join(carpeta, "escudo.json"));
  pyme = crearServicioPyme(crearRepositorioVendedoresMemoria(), { ahora: () => reloj });
});
afterEach(() => fs.rmSync(carpeta, { recursive: true, force: true }));

function servicio(conV2: boolean): ServicioOrdenes {
  return crearServicioOrdenes(crearProveedorFalso(), repo, {
    ahora: () => reloj,
    revisarVendedor: conV2 ? (o, ordenes) => pyme.revisarVenta(o, ordenes) : undefined,
  });
}

async function vender(s: ServicioOrdenes): Promise<string> {
  const r = await s.crear({ titulo: "Cosa usada", montoClp: 10_000, compradorRut: COMPRADOR, compradorEmail: "c@ejemplo.cl", vendedorRut: VENDEDOR });
  try {
    await s.aceptar(r.orden.codigo, r.claveVendedor, { vendedorEmail: "v@ejemplo.cl", cuenta });
    return "OK";
  } catch (e) {
    if (e instanceof ErrorEscudo) return e.codigo;
    throw e;
  }
}

describe("enganche v2 en la venta", () => {
  it("sin la opción v2, la sexta venta sigue dando LIMITE_C2C y no se pide declaración", async () => {
    const s = servicio(false);
    for (let i = 0; i < 5; i++) expect(await vender(s)).toBe("OK");
    expect(await vender(s)).toBe("LIMITE_C2C");
  });

  it("con la v2, un vendedor ocasional sin declaración no puede vender", async () => {
    expect(await vender(servicio(true))).toBe("DECLARACION_REQUERIDA");
  });

  it("con la v2 y la declaración, vende hasta el techo; al pasar a Pyme vende sin límite", async () => {
    const s = servicio(true);
    pyme.registrarDeclaracion(VENDEDOR);
    for (let i = 0; i < 5; i++) expect(await vender(s)).toBe("OK");
    expect(await vender(s)).toBe("LIMITE_C2C");

    pyme.solicitarPyme(VENDEDOR, { nombreORazonSocial: "Vendedora SpA", rutContribuyente: RUT_EMPRESA, giro: "Venta de artículos usados", fechaInicioActividades: "2026-11-01" });
    pyme.revisarCumplimiento(VENDEDOR);
    pyme.verificarIdentidad(VENDEDOR);
    expect(await vender(s)).toBe("OK");
    expect(await vender(s)).toBe("OK");
  });
});
