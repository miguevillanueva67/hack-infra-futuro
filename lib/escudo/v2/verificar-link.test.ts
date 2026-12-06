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

  it("no existe, real con plata retenida y real sin plata", () => {
    expect(resumirParaAgente({ existe: false }).veredicto).toBe("NO_EXISTE");
    expect(resumirParaAgente({ existe: true, pagoRetenido: true }).veredicto).toBe("REAL_PLATA_RETENIDA");
    const sin = resumirParaAgente({ existe: true, pagoRetenido: false, fraseCoincide: false });
    expect(sin.veredicto).toBe("REAL_SIN_PLATA_RETENIDA");
    expect(sin.consejo).toContain("NO coincide");
  });
});
