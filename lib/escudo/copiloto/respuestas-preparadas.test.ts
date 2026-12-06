// Rol B (Miguel): respuestas preparadas (modo sin clave).
import { describe, expect, it } from "vitest";
import { AVISO_ORIENTACION, PREGUNTAS_EJEMPLO, type PaqueteCopiloto } from "./contratos";
import { PAQUETE_EJEMPLO } from "./falso";
import { detectarPregunta, respuestaPreparada, respuestaPreparadaPara } from "./respuestas-preparadas";

function pyme(alDia: boolean): PaqueteCopiloto {
  const p = structuredClone(PAQUETE_EJEMPLO);
  p.resumen.nivel = "PYME";
  p.resumen.techo = null;
  p.resumen.cumplimiento = alDia ? "AL_DIA" : "NO_AL_DIA";
  p.resumen.ventasConAnticipoIva = alDia ? 0 : 2;
  p.ruta = p.ruta.map((x) => ({ ...x, hecho: x.id !== "PRIMER_F29" }));
  return p;
}

const PAQUETES: Record<string, PaqueteCopiloto> = {
  ocasional: PAQUETE_EJEMPLO,
  pymeAlDia: pyme(true),
  pymeNoAlDia: pyme(false),
};

describe("copiloto: respuestas preparadas", () => {
  for (const [nombre, p] of Object.entries(PAQUETES)) {
    it(`las 5 preguntas de ejemplo tienen respuesta (${nombre})`, () => {
      for (const q of PREGUNTAS_EJEMPLO) {
        const r = respuestaPreparada([{ rol: "vendedor", texto: q.texto }], p);
        expect(r.origen).toBe("PREPARADA");
        expect(r.aviso).toBe(AVISO_ORIENTACION);
        expect(r.texto.length).toBeGreaterThan(20);
        expect(r.fuentes.length).toBeGreaterThan(0);
        expect(r.texto).not.toMatch(/undefined|NaN|null/);
      }
    });
  }

  it("usa los números reales del paquete", () => {
    const iva = respuestaPreparadaPara("iva", PAQUETE_EJEMPLO);
    expect(iva.texto).toContain("$714.000");
    expect(iva.texto).toContain("$114.000");
    expect(iva.texto).toMatch(/todavía no declaras/);
    const techo = respuestaPreparadaPara("techo", PAQUETE_EJEMPLO);
    expect(techo.texto).toContain("$286.000");
  });

  it("a una Pyme no al día le avisa del anticipo de IVA y no le habla de techo", () => {
    expect(respuestaPreparadaPara("iva", PAQUETES.pymeNoAlDia).texto).toMatch(/anticipo de IVA/);
    expect(respuestaPreparadaPara("techo", PAQUETES.pymeNoAlDia).texto).toMatch(/no tienes techo/);
  });

  it("el siguiente paso sale de la ruta", () => {
    expect(respuestaPreparadaPara("siguiente", PAQUETE_EJEMPLO).texto).toContain("Revisar tu situación en el SII");
    expect(respuestaPreparadaPara("siguiente", PAQUETES.pymeAlDia).texto).toContain("primer F29");
  });

  it("reconoce preguntas escritas con otras palabras", () => {
    expect(detectarPregunta("cuanto impuesto pago?")).toBe("iva");
    expect(detectarPregunta("¿Qué pasa si llego al límite?")).toBe("techo");
    expect(detectarPregunta("cuándo vence el F29")).toBe("fechas");
    expect(detectarPregunta("hola")).toBeNull();
  });

  it("si no entiende, ofrece las preguntas de ejemplo", () => {
    const r = respuestaPreparada([{ rol: "vendedor", texto: "hola" }], PAQUETE_EJEMPLO);
    expect(r.texto).toContain(PREGUNTAS_EJEMPLO[0].texto);
    expect(r.origen).toBe("PREPARADA");
  });
});
