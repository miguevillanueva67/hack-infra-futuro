import { describe, expect, it } from "vitest";
import { calcularDv, formatearRut, normalizarRut, rutEsValido } from "./rut";
import { calcularMontos, puedeTransicionar } from "./contratos";

describe("RUT", () => {
  it("normaliza", () => {
    expect(normalizarRut("12.345.678-5")).toBe("123456785");
    expect(normalizarRut("11.111.111-k")).toBe("11111111K");
  });
  it("calcula el dígito verificador", () => {
    expect(calcularDv("12345678")).toBe("5");
    expect(calcularDv("11111111")).toBe("1");
  });
  it("valida", () => {
    expect(rutEsValido("12.345.678-5")).toBe(true);
    expect(rutEsValido("22222222-2")).toBe(true);
    expect(rutEsValido("12.345.678-9")).toBe(false);
    expect(rutEsValido("abc")).toBe(false);
  });
  it("formatea", () => {
    expect(formatearRut("123456785")).toBe("12.345.678-5");
  });
});

describe("Contratos", () => {
  it("calcula comisión y neto", () => {
    expect(calcularMontos(150_000)).toEqual({ comisionClp: 3_750, netoVendedorClp: 146_250 });
  });
  it("respeta la máquina de estados", () => {
    expect(puedeTransicionar("FUNDED_ESCROW", "QR_VERIFIED")).toBe(true);
    expect(puedeTransicionar("PAID_OUT", "QR_VERIFIED")).toBe(false);
    expect(puedeTransicionar("CREATED", "PAID_OUT")).toBe(false);
  });
});
