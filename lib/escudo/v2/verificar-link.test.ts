import { afterEach, describe, expect, it } from "vitest";
import { hostsPropios, resumirParaAgente } from "./verificar-link";

describe("verificador de links para agentes", () => {
  const original = process.env.ESCUDO_URL_BASE;
  afterEach(() => {
    process.env.ESCUDO_URL_BASE = original;
  });

  it("nuestros dominios: el de ESCUDO_URL_BASE más los extra", () => {
    process.env.ESCUDO_URL_BASE = "http://192.168.1.20:3000";
    expect(hostsPropios(["Localhost:3000", null])).toEqual(["localhost:3000", "192.168.1.20:3000"]);
  });

  it("link de otro sitio: lo dice primero, aunque el código exista", () => {
    const r = resumirParaAgente({ existe: true, dominioAjeno: "evil.com" });
    expect(r.veredicto).toBe("LINK_DE_OTRO_SITIO");
    expect(r.consejo).toContain("evil.com");
    expect(r.consejo).toContain("código sí es de una compra real");
    expect(resumirParaAgente({ existe: false, dominioAjeno: "evil.com" }).consejo).not.toContain("compra real");
  });

  it("un consejo por etapa, que sirve al comprador y al vendedor", () => {
    expect(resumirParaAgente({ existe: false }).veredicto).toBe("NO_EXISTE");
    const esperando = resumirParaAgente({ existe: true, fase: "ESPERANDO_PAGO" });
    expect(esperando.veredicto).toBe("REAL_ESPERANDO_PAGO");
    expect(esperando.consejo).toContain("Si eres el comprador");
    expect(esperando.consejo).toContain("Si eres el vendedor");
    expect(resumirParaAgente({ existe: true, fase: "PLATA_RETENIDA" }).veredicto).toBe("REAL_PLATA_RETENIDA");
    // Venta terminada: ya no dice "no entregues", dice que no hay nada más que hacer.
    const entregada = resumirParaAgente({ existe: true, fase: "ENTREGADA", pagoRetenido: false });
    expect(entregada.veredicto).toBe("REAL_ENTREGADA");
    expect(entregada.consejo).not.toContain("no entregues");
    // Devolución en curso: aunque la plata siga retenida, NO se debe entregar.
    const cerrada = resumirParaAgente({ existe: true, fase: "CERRADA", pagoRetenido: true, fraseCoincide: false });
    expect(cerrada.veredicto).toBe("REAL_CERRADA");
    expect(cerrada.consejo).toContain("No pagues ni entregues");
    expect(cerrada.consejo).toContain("NO coincide");
  });
});
