import { describe, expect, it } from "vitest";
import { ErrorEscudo, calcularMontos, type EstadoOrden, type Orden } from "../contratos";
import { calcularDv } from "../rut";
import { celdaSegura, crearServicioPyme, requisitoParaVender, ventasACsv } from "./pyme";
import { NICOLAS_NO_AL_DIA, consultarSituacionSimulada, semestreDe } from "./sii-simulado";
import { crearRepositorioVendedoresMemoria } from "./vendedores";

const rut = (cuerpo: string) => cuerpo + calcularDv(cuerpo);
const VENDEDORA = rut("13579246");
const RUT_EMPRESA = rut("76123456");
const HOY = new Date("2026-12-06T12:00:00Z");

let n = 0;
function orden(estado: EstadoOrden, montoClp = 10_000, vendedorRut = VENDEDORA, creadaEn = HOY.toISOString()): Orden {
  n++;
  return {
    codigo: `ESC-T${n}`,
    titulo: "Cosa usada",
    montoClp,
    ...calcularMontos(montoClp),
    compradorRut: rut("15432876"),
    compradorEmail: "c@ejemplo.cl",
    vendedorRut,
    estado,
    claveCompradorHash: "x",
    claveVendedorHash: "y",
    creadaEn,
    actualizadaEn: creadaEn,
    historial: [],
  };
}

function codigoDe(fn: () => unknown): string | undefined {
  try {
    fn();
  } catch (e) {
    return e instanceof ErrorEscudo ? e.codigo : "OTRO";
  }
  return undefined;
}

const datosPyme = (r = RUT_EMPRESA) => ({ nombreORazonSocial: "Valentina Ventas SpA", rutContribuyente: r, giro: "Venta de ropa usada", fechaInicioActividades: "2026-11-01" });

describe("reglas v2 · Nivel 1", () => {
  it("sin declaración, la venta ocasional se bloquea", () => {
    expect(codigoDe(() => requisitoParaVender(undefined, [], 10_000))).toBe("DECLARACION_REQUERIDA");
  });

  it("con declaración vende hasta el techo y la sexta pide Modo Pyme", () => {
    const pyme = crearServicioPyme(crearRepositorioVendedoresMemoria(), { ahora: () => HOY });
    const perfil = pyme.registrarDeclaracion(VENDEDORA);
    expect(perfil.declaracionNoObligado?.texto).toContain("no estoy obligado");
    const cinco = Array.from({ length: 5 }, () => orden("PAID_OUT"));
    expect(codigoDe(() => requisitoParaVender(perfil, cinco.slice(0, 4), 10_000))).toBeUndefined();
    expect(codigoDe(() => requisitoParaVender(perfil, cinco, 10_000))).toBe("LIMITE_C2C");
    expect(codigoDe(() => requisitoParaVender(perfil, [orden("PAID_OUT", 995_000)], 10_000))).toBe("LIMITE_C2C");
  });

  it("calcula el uso del mes (no cuenta anuladas ni otros meses)", () => {
    const pyme = crearServicioPyme(crearRepositorioVendedoresMemoria(), { ahora: () => HOY });
    const ordenes = [orden("PAID_OUT"), orden("PAYMENT_PENDING"), orden("CANCELLED"), orden("PAID_OUT", 10_000, VENDEDORA, "2026-11-20T10:00:00Z")];
    const uso = pyme.usoDelMes(VENDEDORA, ordenes);
    expect(uso.ventas).toBe(2);
    expect(uso.quedanVentas).toBe(3);
  });
});

describe("reglas v2 · Modo Pyme", () => {
  it("rechaza datos de inicio de actividades inválidos", () => {
    const pyme = crearServicioPyme(crearRepositorioVendedoresMemoria(), { ahora: () => HOY });
    expect(codigoDe(() => pyme.solicitarPyme(VENDEDORA, datosPyme("12345678-0")))).toBe("DATOS_PYME_INVALIDOS");
    expect(codigoDe(() => pyme.solicitarPyme(VENDEDORA, { ...datosPyme(), fechaInicioActividades: "2027-01-01" }))).toBe("DATOS_PYME_INVALIDOS");
    expect(codigoDe(() => pyme.solicitarPyme(VENDEDORA, { ...datosPyme(), giro: " " }))).toBe("DATOS_PYME_INVALIDOS");
  });

  it("no se puede verificar sin los pasos previos", () => {
    const pyme = crearServicioPyme(crearRepositorioVendedoresMemoria(), { ahora: () => HOY });
    expect(codigoDe(() => pyme.verificarIdentidad(VENDEDORA))).toBe("VERIFICACION_PENDIENTE");
    expect(codigoDe(() => pyme.revisarCumplimiento(VENDEDORA))).toBe("VERIFICACION_PENDIENTE");
    pyme.solicitarPyme(VENDEDORA, datosPyme());
    expect(codigoDe(() => pyme.verificarIdentidad(VENDEDORA))).toBe("VERIFICACION_PENDIENTE");
  });

  it("Pyme al día: vende sin techo y no tiene anticipo de IVA", () => {
    const repo = crearRepositorioVendedoresMemoria();
    const pyme = crearServicioPyme(repo, { ahora: () => HOY });
    pyme.solicitarPyme(VENDEDORA, datosPyme());
    expect(pyme.revisarCumplimiento(VENDEDORA).cumplimiento).toMatchObject({ estado: "AL_DIA", semestre: "2026-S2", metodo: "simulado" });
    expect(pyme.verificarIdentidad(VENDEDORA).nivel).toBe("PYME");
    expect(codigoDe(() => pyme.verificarIdentidad(VENDEDORA))).toBe("YA_ES_PYME");
    const muchas = Array.from({ length: 8 }, () => orden("PAID_OUT"));
    expect(codigoDe(() => pyme.revisarVenta(orden("CREATED"), muchas))).toBeUndefined();
    expect(pyme.resumenVentas(VENDEDORA, muchas).ventas.every((v) => !v.anticipoIvaPendiente)).toBe(true);
  });

  it("Pyme no al día: vende, pero sus ventas quedan con anticipo de IVA pendiente", () => {
    const pyme = crearServicioPyme(crearRepositorioVendedoresMemoria(), { ahora: () => HOY });
    const nicolas = NICOLAS_NO_AL_DIA.rut;
    pyme.solicitarPyme(nicolas, datosPyme(nicolas));
    expect(pyme.revisarCumplimiento(nicolas).cumplimiento?.estado).toBe("NO_AL_DIA");
    pyme.verificarIdentidad(nicolas);
    const venta = orden("PAID_OUT", 20_000, nicolas.replace(/[.-]/g, ""), new Date(HOY.getTime() + 1000).toISOString());
    const r = pyme.resumenVentas(nicolas, [venta]);
    expect(r.ventas[0].anticipoIvaPendiente).toBe(true);
  });
});

describe("utilidades v2", () => {
  it("SII simulado y semestres", () => {
    expect(consultarSituacionSimulada(VENDEDORA).estado).toBe("AL_DIA");
    expect(consultarSituacionSimulada(NICOLAS_NO_AL_DIA.rut).estado).toBe("NO_AL_DIA");
    expect(semestreDe(new Date("2026-03-01T12:00:00Z"))).toBe("2026-S1");
  });

  it("el CSV de ventas no permite fórmulas ni rompe columnas", () => {
    expect(celdaSegura("=HYPERLINK(1)")).toBe("'=HYPERLINK(1)");
    expect(celdaSegura("bici; aro 29")).toBe("bici  aro 29");
    const pyme = crearServicioPyme(crearRepositorioVendedoresMemoria(), { ahora: () => HOY });
    const csv = ventasACsv(pyme.resumenVentas(VENDEDORA, [orden("PAID_OUT")]));
    expect(csv.split("\r\n")[0]).toBe("codigo;titulo;estado;monto_clp;comision_clp;neto_clp;creada_en;anticipo_iva_pendiente");
  });
});
