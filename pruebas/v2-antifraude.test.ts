// Antifraude v2 de punta a punta: servicio de órdenes real + simulador de Payku + antifraude.
// Los ataques de la demo: link falso, QR adivinado, ráfaga de órdenes y triangulación. Solo datos ficticios.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { ErrorEscudo, type ServicioOrdenes } from "@/lib/escudo/contratos";
import { crearRepositorioArchivo, type RepositorioOrdenes } from "@/lib/escudo/ordenes/repositorio";
import { crearServicioOrdenes } from "@/lib/escudo/ordenes/servicio";
import { pagarCobroSimulado, proveedorSimulado } from "@/lib/escudo/pagos/simulado";
import { calcularDv, formatearRut } from "@/lib/escudo/rut";
import { crearRepositorioAntifraudeMemoria, crearServicioAntifraude, type ServicioAntifraude } from "@/lib/escudo/v2/antifraude";
import { COMPRADORA, ESTAFADOR, VENDEDOR, type PersonaFicticia } from "./datos-prueba";

let carpeta: string;
let repo: RepositorioOrdenes;
let antifraude: ServicioAntifraude;
let servicio: ServicioOrdenes;

beforeEach(() => {
  carpeta = fs.mkdtempSync(path.join(os.tmpdir(), "escudo-v2-antifraude-"));
  process.env.ESCUDO_DATA_DIR = carpeta;
  repo = crearRepositorioArchivo(path.join(carpeta, "escudo.json"));
  antifraude = crearServicioAntifraude(crearRepositorioAntifraudeMemoria());
  servicio = crearServicioOrdenes(proveedorSimulado, repo, { antifraude });
});

afterEach(() => {
  delete process.env.ESCUDO_DATA_DIR;
  fs.rmSync(carpeta, { recursive: true, force: true });
});

function persona(cuerpo: string, nombre: string): PersonaFicticia {
  const rut = formatearRut(cuerpo + calcularDv(cuerpo));
  return { nombre, rut, email: `${cuerpo}@ejemplo.cl`, cuenta: { titular: nombre, rut, codigoBanco: "012", tipo: 2, numero: cuerpo.slice(-8) } };
}

async function codigoDe(p: Promise<unknown>): Promise<string> {
  try {
    await p;
  } catch (e) {
    if (e instanceof ErrorEscudo) return e.codigo;
    throw e;
  }
  return "OK";
}

/** Crea, acepta y paga una orden (queda con la plata retenida). */
async function pagada(comprador: PersonaFicticia, vendedor: PersonaFicticia) {
  const r = await servicio.crear({ titulo: "Zapatillas", montoClp: 30_000, compradorRut: comprador.rut, compradorEmail: comprador.email, vendedorRut: vendedor.rut });
  await servicio.aceptar(r.orden.codigo, r.claveVendedor, { vendedorEmail: vendedor.email, cuenta: vendedor.cuenta });
  pagarCobroSimulado(repo.obtener(r.orden.codigo)!.pagoId!, comprador.rut);
  await servicio.sincronizarPago(r.orden.codigo);
  return r;
}

describe("v2 · antifraude", () => {
  it("link falso: el verificador dice que no existe; uno real muestra si la plata está retenida, sin regalar la frase", async () => {
    expect(antifraude.verificar(repo.obtener("ESC-FALSO1"))).toEqual({ existe: false });

    const r = await servicio.crear({ titulo: "Bici", montoClp: 50_000, compradorRut: COMPRADORA.rut, compradorEmail: COMPRADORA.email, vendedorRut: VENDEDOR.rut });
    const v = antifraude.verificar(repo.obtener(r.orden.codigo));
    expect(v).toMatchObject({ existe: true, pagoRetenido: false, vendedorRut: "••.•••.432-7" });
    expect(v).not.toHaveProperty("frase");

    const frase = antifraude.frase(r.orden.codigo);
    expect(antifraude.verificar(repo.obtener(r.orden.codigo), frase).fraseCoincide).toBe(true);
    expect(antifraude.verificar(repo.obtener(r.orden.codigo), "LORO-PUMA-00").fraseCoincide).toBe(frase === "LORO-PUMA-00");
  });

  it("QR adivinado: 5 códigos equivocados bloquean la orden, aunque después venga el correcto", async () => {
    const { orden, claveComprador, claveVendedor } = await pagada(COMPRADORA, VENDEDOR);
    const { token } = await servicio.generarQr(orden.codigo, claveComprador);
    for (let i = 0; i < 5; i++) expect(await codigoDe(servicio.liberar(orden.codigo, claveVendedor, "ZZZZZZZZ"))).toBe("QR_INVALIDO");
    expect(await codigoDe(servicio.liberar(orden.codigo, claveVendedor, token))).toBe("DEMASIADOS_INTENTOS");
    expect(repo.obtener(orden.codigo)!.estado).toBe("FUNDED_ESCROW");
  });

  it("ráfaga: la octava compra pagada del mismo comprador en una hora se frena", async () => {
    for (let i = 0; i < 7; i++) await pagada(COMPRADORA, persona(String(21000000 + i), `Vendedor ${i}`));
    const r = await servicio.crear({ titulo: "Celular", montoClp: 30_000, compradorRut: COMPRADORA.rut, compradorEmail: COMPRADORA.email, vendedorRut: VENDEDOR.rut });
    expect(await codigoDe(servicio.aceptar(r.orden.codigo, r.claveVendedor, { vendedorEmail: VENDEDOR.email, cuenta: VENDEDOR.cuenta }))).toBe("RIESGO_ALTO");
    expect(repo.obtener(r.orden.codigo)!.estado).toBe("CREATED");
    expect(antifraude.eventos().some((e) => e.tipo === "RIESGO_ALTO")).toBe(true);
  });

  it("triangulación: solo se reporta con la plata retenida; dos compradores distintos frenan al vendedor", async () => {
    const r0 = await servicio.crear({ titulo: "Tele", montoClp: 30_000, compradorRut: COMPRADORA.rut, compradorEmail: COMPRADORA.email, vendedorRut: VENDEDOR.rut });
    expect(() => antifraude.noEsLaPersona(repo.obtener(r0.orden.codigo)!)).toThrow(ErrorEscudo);

    const a = await pagada(COMPRADORA, VENDEDOR);
    antifraude.noEsLaPersona(repo.obtener(a.orden.codigo)!);
    antifraude.noEsLaPersona(repo.obtener(a.orden.codigo)!); // una vez por orden
    const otroComprador = persona("17333444", "Otra Compradora");
    const b = await pagada(otroComprador, VENDEDOR);
    antifraude.noEsLaPersona(repo.obtener(b.orden.codigo)!);
    expect(antifraude.eventos().filter((e) => e.tipo === "NO_ES_LA_PERSONA")).toHaveLength(2);

    const nueva = await servicio.crear({ titulo: "Radio", montoClp: 10_000, compradorRut: ESTAFADOR.rut, compradorEmail: ESTAFADOR.email, vendedorRut: VENDEDOR.rut });
    expect(await codigoDe(servicio.aceptar(nueva.orden.codigo, nueva.claveVendedor, { vendedorEmail: VENDEDOR.email, cuenta: VENDEDOR.cuenta }))).toBe("RIESGO_ALTO");
  });

  it("cuenta mula: el intento queda registrado una sola vez aunque la pantalla consulte muchas veces", async () => {
    const r = await servicio.crear({ titulo: "Bici", montoClp: 30_000, compradorRut: COMPRADORA.rut, compradorEmail: COMPRADORA.email, vendedorRut: VENDEDOR.rut });
    await servicio.aceptar(r.orden.codigo, r.claveVendedor, { vendedorEmail: VENDEDOR.email, cuenta: VENDEDOR.cuenta });
    pagarCobroSimulado(repo.obtener(r.orden.codigo)!.pagoId!, ESTAFADOR.rut);
    for (let i = 0; i < 3; i++) expect(await codigoDe(servicio.sincronizarPago(r.orden.codigo))).toBe("PAGADOR_DISTINTO");
    expect(antifraude.eventos().filter((e) => e.tipo === "PAGADOR_DISTINTO")).toHaveLength(1);
  });

  it("identidad en la entrega: nombre corto y final del RUT del vendedor", async () => {
    const { orden } = await pagada(COMPRADORA, VENDEDOR);
    expect(antifraude.identidadEntrega(repo.obtener(orden.codigo)!)).toMatchObject({ vendedorNombre: "Vicente V.", vendedorRutFinal: "432-7" });
  });
});
