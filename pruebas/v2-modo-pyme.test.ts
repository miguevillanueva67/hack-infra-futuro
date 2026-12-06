// Prueba final de la versión 2 (Modo Pyme y cumplimiento SII): servicio de órdenes real +
// simulador de Payku + reglas v2, de punta a punta. Solo datos ficticios; el SII es simulado.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { ErrorEscudo, type CuentaBancaria, type ServicioOrdenes } from "@/lib/escudo/contratos";
import { crearRepositorioArchivo, type RepositorioOrdenes } from "@/lib/escudo/ordenes/repositorio";
import { crearServicioOrdenes } from "@/lib/escudo/ordenes/servicio";
import { pagarCobroSimulado, proveedorSimulado } from "@/lib/escudo/pagos/simulado";
import { normalizarRut } from "@/lib/escudo/rut";
import { informeAnual, nominaSemestral, usuariosRegistrados } from "@/lib/escudo/v2/informes";
import { crearServicioPyme, type ServicioPyme } from "@/lib/escudo/v2/pyme";
import { NICOLAS_NO_AL_DIA } from "@/lib/escudo/v2/sii-simulado";
import { crearRepositorioVendedoresMemoria, type RepositorioVendedores } from "@/lib/escudo/v2/vendedores";
import { COMPRADORA, VENDEDORA_HABITUAL, VENDEDOR, type PersonaFicticia } from "./datos-prueba";

const NICOLAS: PersonaFicticia = {
  nombre: NICOLAS_NO_AL_DIA.nombre,
  rut: NICOLAS_NO_AL_DIA.rut,
  email: NICOLAS_NO_AL_DIA.email,
  cuenta: { titular: NICOLAS_NO_AL_DIA.nombre, rut: NICOLAS_NO_AL_DIA.rut, codigoBanco: "012", tipo: 2, numero: "12121212" } as CuentaBancaria,
};

let carpeta: string;
let repo: RepositorioOrdenes;
let vendedores: RepositorioVendedores;
let pyme: ServicioPyme;
let servicio: ServicioOrdenes;

beforeEach(() => {
  carpeta = fs.mkdtempSync(path.join(os.tmpdir(), "escudo-v2-final-"));
  process.env.ESCUDO_DATA_DIR = carpeta;
  repo = crearRepositorioArchivo(path.join(carpeta, "escudo.json"));
  vendedores = crearRepositorioVendedoresMemoria();
  pyme = crearServicioPyme(vendedores);
  servicio = crearServicioOrdenes(proveedorSimulado, repo, { revisarVendedor: (o, ordenes) => pyme.revisarVenta(o, ordenes) });
});

afterEach(() => {
  delete process.env.ESCUDO_DATA_DIR;
  fs.rmSync(carpeta, { recursive: true, force: true });
});

/** Venta completa: crear → aceptar → pagar → QR → liberar. Devuelve "PAID_OUT" o el código de error. */
async function venderCompleto(vendedor: PersonaFicticia, montoClp = 100_000): Promise<string> {
  const { orden, claveComprador, claveVendedor } = await servicio.crear({
    titulo: "Polerón usado",
    montoClp,
    compradorRut: COMPRADORA.rut,
    compradorEmail: COMPRADORA.email,
    vendedorRut: vendedor.rut,
  });
  try {
    await servicio.aceptar(orden.codigo, claveVendedor, { vendedorEmail: vendedor.email, cuenta: vendedor.cuenta });
  } catch (e) {
    if (e instanceof ErrorEscudo) return e.codigo;
    throw e;
  }
  pagarCobroSimulado(repo.obtener(orden.codigo)!.pagoId!, COMPRADORA.rut);
  await servicio.sincronizarPago(orden.codigo);
  const { token } = await servicio.generarQr(orden.codigo, claveComprador);
  return (await servicio.liberar(orden.codigo, claveVendedor, token)).orden.estado;
}

function pasarAPyme(p: PersonaFicticia) {
  pyme.solicitarPyme(p.rut, { nombreORazonSocial: `${p.nombre} SpA`, rutContribuyente: p.rut, giro: "Venta de ropa usada", fechaInicioActividades: "2026-01-15" });
  pyme.revisarCumplimiento(p.rut);
  return pyme.verificarIdentidad(p.rut);
}

describe("v2 · Modo Pyme de punta a punta", () => {
  it("Nivel 1 → techo → Modo Pyme → sigue vendiendo", async () => {
    expect(await venderCompleto(VENDEDORA_HABITUAL)).toBe("DECLARACION_REQUERIDA");

    pyme.registrarDeclaracion(VENDEDORA_HABITUAL.rut);
    for (let i = 0; i < 5; i++) expect(await venderCompleto(VENDEDORA_HABITUAL)).toBe("PAID_OUT");
    expect(await venderCompleto(VENDEDORA_HABITUAL)).toBe("LIMITE_C2C");

    expect(pasarAPyme(VENDEDORA_HABITUAL).nivel).toBe("PYME");
    expect(await venderCompleto(VENDEDORA_HABITUAL)).toBe("PAID_OUT");
    expect(await venderCompleto(VENDEDORA_HABITUAL, 900_000)).toBe("PAID_OUT");

    const r = pyme.resumenVentas(VENDEDORA_HABITUAL.rut, repo.listar());
    expect(r.nivel).toBe("PYME");
    expect(r.totales.ventas).toBe(7);
    expect(r.ventas.some((v) => v.anticipoIvaPendiente)).toBe(false);
  });

  it("un Pyme no al día vende, pero con anticipo de IVA pendiente", async () => {
    const perfil = pasarAPyme(NICOLAS);
    expect(perfil.cumplimiento?.estado).toBe("NO_AL_DIA");
    expect(await venderCompleto(NICOLAS)).toBe("PAID_OUT");
    const r = pyme.resumenVentas(NICOLAS.rut, repo.listar());
    expect(r.ventas[0].anticipoIvaPendiente).toBe(true);
  });

  it("los informes de la plataforma cuadran con las ventas", async () => {
    pyme.registrarDeclaracion(VENDEDOR.rut);
    expect(await venderCompleto(VENDEDOR, 120_000)).toBe("PAID_OUT");
    expect(await venderCompleto(VENDEDOR, 30_000)).toBe("PAID_OUT");
    pasarAPyme(NICOLAS);
    expect(await venderCompleto(NICOLAS)).toBe("PAID_OUT");

    const todos = vendedores.listar();
    const anio = new Date().getFullYear();
    expect(informeAnual(anio, todos, repo.listar())).toEqual([{ rut: normalizarRut(VENDEDOR.rut), operaciones: 2, montoClp: 150_000 }]);
    expect(nominaSemestral(todos)).toHaveLength(2);
    expect(usuariosRegistrados(todos).map((u) => u.nivel).sort()).toEqual(["C2C_OCASIONAL", "PYME"]);
  });
});
