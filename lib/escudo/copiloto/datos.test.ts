// Copiloto Pyme · Rol A: pruebas de datos y cálculos (vendedores ficticios).
import { describe, expect, it } from "vitest";
import { calcularMontos, type EstadoOrden, type Orden } from "../contratos";
import type { PerfilVendedor } from "../contratos-v2";
import { calcularDv } from "../rut";
import { ORDEN_RUTA } from "./contratos";
import { calendario, ivaEstimado, ivaEstimadoDeVentas, paqueteCopiloto, resumenPyme, rutaFormalizacion } from "./datos";

const rut = (cuerpo: string) => cuerpo + calcularDv(cuerpo);
const VENDEDORA = rut("13579246");
const OTRO = rut("11222333");
const HOY = new Date(2026, 11, 6, 12, 0, 0); // 6 de diciembre de 2026, hora local
const EN = HOY.toISOString();

let n = 0;
function orden(estado: EstadoOrden, montoClp = 100_000, creadaEn = EN, vendedorRut = VENDEDORA): Orden {
  n++;
  return {
    codigo: `ESC-C${n}`,
    titulo: "Chaqueta usada",
    montoClp,
    ...calcularMontos(montoClp),
    compradorRut: rut("15432876"),
    compradorEmail: "comprador@ejemplo.cl",
    vendedorRut,
    estado,
    claveCompradorHash: "x",
    claveVendedorHash: "y",
    creadaEn,
    actualizadaEn: creadaEn,
    historial: [],
  };
}

const diasAtras = (d: number) => new Date(HOY.getTime() - d * 24 * 60 * 60 * 1000).toISOString();

const base = { rut: VENDEDORA, creadoEn: EN, actualizadoEn: EN };
const declaracion = { aceptadaEn: EN, texto: "Declaro que no estoy obligado..." };
const datosPyme = {
  nombreORazonSocial: "Valentina Ventas SpA",
  rutContribuyente: rut("76123456"),
  giro: "Venta de ropa usada",
  fechaInicioActividades: "2026-11-01",
  solicitadaEn: EN,
  verificadoEn: diasAtras(10),
  metodoVerificacion: "simulado" as const,
};

const OCASIONAL: PerfilVendedor = { ...base, nivel: "C2C_OCASIONAL", declaracionNoObligado: declaracion };
const OCASIONAL_SIN_DECLARAR: PerfilVendedor = { ...base, nivel: "C2C_OCASIONAL" };
const PYME_AL_DIA: PerfilVendedor = {
  ...base,
  nivel: "PYME",
  declaracionNoObligado: declaracion,
  pyme: datosPyme,
  cumplimiento: { estado: "AL_DIA", revisadoEn: EN, semestre: "2026-S2", metodo: "simulado" },
};
const PYME_NO_AL_DIA: PerfilVendedor = {
  ...PYME_AL_DIA,
  cumplimiento: { estado: "NO_AL_DIA", revisadoEn: EN, semestre: "2026-S2", metodo: "simulado" },
};

/** Busca en todo el paquete cualquier rastro de datos personales. */
function sinDatosPersonales(valor: unknown) {
  const texto = JSON.stringify(valor);
  for (const prohibido of [VENDEDORA, OTRO, datosPyme.rutContribuyente, datosPyme.nombreORazonSocial, "comprador@ejemplo.cl", rut("15432876"), "Chaqueta"]) {
    expect(texto).not.toContain(prohibido);
  }
  expect(texto).not.toMatch(/\d{7,8}-?[\dkK]\b/); // nada con forma de RUT
}

describe("copiloto · datos: IVA estimado", () => {
  it("el IVA incluido es bruto × 19/119, redondeado", () => {
    expect(ivaEstimado(714_000)).toBe(114_000);
    expect(ivaEstimado(119_000)).toBe(19_000);
    expect(ivaEstimado(10_000)).toBe(1_597);
    expect(ivaEstimado(0)).toBe(0);
    expect(ivaEstimado(-5)).toBe(0);
  });

  it("solo cuenta ventas pagadas", () => {
    expect(ivaEstimadoDeVentas([orden("PAID_OUT", 119_000), orden("FUNDED_ESCROW", 119_000), orden("REFUNDED", 119_000)])).toBe(19_000);
  });
});

describe("copiloto · datos: resumen", () => {
  it("vendedor ocasional: totales del mes y de la semana, techo y declaración", () => {
    const ordenes = [
      orden("PAID_OUT", 200_000),
      orden("PAID_OUT", 100_000, diasAtras(3)),
      orden("PAID_OUT", 50_000, diasAtras(5)), // 1 de diciembre: mes sí, semana sí
      orden("PAID_OUT", 80_000, diasAtras(10)), // 26 de noviembre: ni mes ni semana
      orden("FUNDED_ESCROW", 30_000), // cuenta para el techo, no está pagada aún
      orden("REFUNDED", 999_000), // anulada: no cuenta para nada
      orden("PAID_OUT", 500_000, EN, OTRO), // de otro vendedor
    ];
    const r = resumenPyme(OCASIONAL, ordenes, HOY);
    expect(r.periodo).toBe("2026-12");
    expect(r.nivel).toBe("C2C_OCASIONAL");
    expect(r.mes.ventas).toBe(3);
    expect(r.mes.montoClp).toBe(350_000);
    expect(r.mes.netoClp).toBe(r.mes.montoClp - r.mes.comisionClp);
    expect(r.semana).toMatchObject({ ventas: 3, montoClp: 350_000 });
    expect(r.techo).toEqual({ limiteVentas: 5, limiteMontoClp: 1_000_000, quedanVentas: 1, quedaMontoClp: 620_000 });
    expect(r.declaro).toBe(true);
    expect(r.cumplimiento).toBe("SIN_REVISAR");
    expect(r.ventasConAnticipoIva).toBe(0);
    expect(r.ivaEstimadoClp).toBe(ivaEstimado(350_000));
    sinDatosPersonales(r);
  });

  it("vendedor ocasional cerca del techo: le queda poco", () => {
    const ordenes = [orden("PAID_OUT", 300_000), orden("PAID_OUT", 300_000), orden("PAID_OUT", 300_000), orden("PAID_OUT", 50_000)];
    const r = resumenPyme(OCASIONAL, ordenes, HOY);
    expect(r.techo).toEqual({ limiteVentas: 5, limiteMontoClp: 1_000_000, quedanVentas: 1, quedaMontoClp: 50_000 });
  });

  it("techo pasado: nunca muestra números negativos", () => {
    const r = resumenPyme(OCASIONAL, [orden("PAID_OUT", 900_000), orden("PAID_OUT", 900_000)], HOY);
    expect(r.techo?.quedaMontoClp).toBe(0);
  });

  it("sin ventas: todo en cero", () => {
    const r = resumenPyme(OCASIONAL_SIN_DECLARAR, [], HOY);
    expect(r.mes).toEqual({ ventas: 0, montoClp: 0, comisionClp: 0, netoClp: 0 });
    expect(r.semana).toEqual({ ventas: 0, montoClp: 0, netoClp: 0 });
    expect(r.declaro).toBe(false);
    expect(r.ivaEstimadoClp).toBe(0);
  });

  it("Pyme al día: sin techo y sin anticipo de IVA", () => {
    const r = resumenPyme(PYME_AL_DIA, [orden("PAID_OUT", 1_500_000), orden("PAID_OUT", 400_000)], HOY);
    expect(r.nivel).toBe("PYME");
    expect(r.techo).toBeNull();
    expect(r.cumplimiento).toBe("AL_DIA");
    expect(r.ventasConAnticipoIva).toBe(0);
    expect(r.mes.montoClp).toBe(1_900_000);
    sinDatosPersonales(r);
  });

  it("Pyme no al día: cuenta las ventas con anticipo de IVA (no las anuladas)", () => {
    const ordenes = [orden("PAID_OUT", 100_000), orden("FUNDED_ESCROW", 100_000), orden("REFUNDED", 100_000), orden("PAID_OUT", 100_000, diasAtras(20))];
    const r = resumenPyme(PYME_NO_AL_DIA, ordenes, HOY);
    expect(r.cumplimiento).toBe("NO_AL_DIA");
    expect(r.ventasConAnticipoIva).toBe(2);
    sinDatosPersonales(r);
  });
});

describe("copiloto · datos: ruta de formalización", () => {
  const hechos = (p: PerfilVendedor) => rutaFormalizacion(p).map((x) => x.hecho);

  it("tiene los 5 pasos en el orden del contrato", () => {
    expect(rutaFormalizacion(OCASIONAL).map((x) => x.id)).toEqual([...ORDEN_RUTA]);
  });

  it("marca lo hecho según el vendedor", () => {
    expect(hechos(OCASIONAL_SIN_DECLARAR)).toEqual([false, false, false, false, false]);
    expect(hechos(OCASIONAL)).toEqual([true, false, false, false, false]);
    expect(hechos(PYME_NO_AL_DIA)).toEqual([true, false, true, false, false]);
    expect(hechos(PYME_AL_DIA)).toEqual([true, true, true, true, true]);
  });

  it("cada paso tiene explicación y fuente, sin datos personales", () => {
    for (const p of [OCASIONAL, PYME_AL_DIA, PYME_NO_AL_DIA]) {
      for (const paso of rutaFormalizacion(p)) {
        expect(paso.explicacion.length).toBeGreaterThan(10);
        expect(paso.fuente.url).toMatch(/^https:\/\//);
      }
      sinDatosPersonales(rutaFormalizacion(p));
    }
  });
});

describe("copiloto · datos: calendario", () => {
  it("ocasional el 6 de diciembre: F29 el 20 y el techo se reinicia el 1 de enero", () => {
    const c = calendario(HOY, OCASIONAL);
    expect(c.map((f) => [f.fecha, f.diasQueFaltan])).toEqual([
      ["2026-12-20", 14],
      ["2027-01-01", 26],
    ]);
    expect(c[0].titulo).toBe("F29 de noviembre");
  });

  it("después del 20, el F29 que viene es el del mes siguiente", () => {
    const c = calendario(new Date(2026, 11, 21, 9), OCASIONAL);
    expect(c.find((f) => f.titulo.startsWith("F29"))).toMatchObject({ fecha: "2027-01-20", titulo: "F29 de diciembre", diasQueFaltan: 30 });
    expect(c[0].fecha).toBe("2027-01-01"); // ordenado: primero el reinicio del techo
  });

  it("el mismo día 20 todavía avisa del F29 de hoy", () => {
    expect(calendario(new Date(2026, 11, 20, 23), OCASIONAL)[0]).toMatchObject({ fecha: "2026-12-20", diasQueFaltan: 0 });
  });

  it("Pyme: F29 y Operación Renta de abril, ordenados", () => {
    const c = calendario(HOY, PYME_AL_DIA);
    expect(c.map((f) => f.fecha)).toEqual(["2026-12-20", "2027-04-30"]);
    expect(c[1].titulo).toContain("Operación Renta 2027");
    expect(calendario(new Date(2026, 2, 1), PYME_AL_DIA)[1].fecha).toBe("2026-04-30");
  });

  it("todas las fechas son futuras o de hoy", () => {
    for (const f of [...calendario(HOY, OCASIONAL), ...calendario(HOY, PYME_AL_DIA)]) {
      expect(f.diasQueFaltan).toBeGreaterThanOrEqual(0);
    }
  });
});

describe("copiloto · datos: paquete completo", () => {
  it("junta resumen, ruta y calendario sin ningún dato personal", () => {
    for (const perfil of [OCASIONAL, OCASIONAL_SIN_DECLARAR, PYME_AL_DIA, PYME_NO_AL_DIA]) {
      const p = paqueteCopiloto(perfil, [orden("PAID_OUT", 120_000), orden("PAID_OUT", 90_000, EN, OTRO)], HOY);
      expect(p.ruta).toHaveLength(5);
      expect(p.calendario.length).toBeGreaterThan(0);
      expect(p.resumen.mes.montoClp).toBe(120_000);
      expect(Object.keys(p.resumen)).not.toContain("rut");
      sinDatosPersonales(p);
    }
  });
});
