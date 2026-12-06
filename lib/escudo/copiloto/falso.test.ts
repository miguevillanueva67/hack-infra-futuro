// Paso 0 del Copiloto Pyme: el cliente falso cumple el contrato y no lleva datos personales.
import { describe, expect, it } from "vitest";
import { AVISO_ORIENTACION, ORDEN_RUTA, PREGUNTAS_EJEMPLO, TASA_IVA } from "./contratos";
import { PAQUETE_EJEMPLO, clienteCopilotoFalso } from "./falso";

describe("copiloto: cliente falso", () => {
  it("cada pregunta de ejemplo tiene respuesta con el aviso de orientación", async () => {
    for (const q of PREGUNTAS_EJEMPLO) {
      const r = await clienteCopilotoFalso.chat("ESC-X", "k", [{ rol: "vendedor", texto: q.texto }]);
      expect(r.texto.length).toBeGreaterThan(10);
      expect(r.aviso).toBe(AVISO_ORIENTACION);
      expect(r.origen).toBe("PREPARADA");
    }
  });

  it("el paquete de ejemplo no trae RUT, correos ni cuentas", () => {
    const texto = JSON.stringify(PAQUETE_EJEMPLO);
    expect(texto).not.toMatch(/\d{1,2}\.?\d{3}\.?\d{3}-[\dkK]/);
    expect(texto).not.toMatch(/@/);
    expect(texto).not.toMatch(/"\w*(rut|email|correo|cuenta|titular)":/i);
  });

  it("los números del ejemplo cuadran (IVA, techo y ruta en orden)", () => {
    const r = PAQUETE_EJEMPLO.resumen;
    expect(r.ivaEstimadoClp).toBe(Math.round((r.mes.montoClp * TASA_IVA * 100) / 119));
    expect(r.techo!.quedaMontoClp).toBe(r.techo!.limiteMontoClp - r.mes.montoClp);
    expect(PAQUETE_EJEMPLO.ruta.map((p) => p.id)).toEqual(ORDEN_RUTA);
  });

  it("sin clave de voz, usa la voz del navegador", async () => {
    expect(await clienteCopilotoFalso.voz("hola")).toEqual({ modo: "NAVEGADOR" });
  });
});
