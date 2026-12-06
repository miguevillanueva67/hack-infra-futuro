import { describe, expect, it } from "vitest";
import { ErrorEscudo } from "./contratos";

describe("ErrorEscudo", () => {
  it("se reconoce con instanceof", () => {
    expect(new ErrorEscudo("CLAVE_INVALIDA", "x") instanceof ErrorEscudo).toBe(true);
  });

  it("se reconoce aunque venga de otra copia de la clase (recarga en caliente)", () => {
    class CopiaVieja extends Error {
      codigo = "LIMITE_C2C_EXCEDIDO";
      constructor(mensaje: string) {
        super(mensaje);
        this.name = "ErrorEscudo";
      }
    }
    expect(new CopiaVieja("llegaste al límite") instanceof ErrorEscudo).toBe(true);
  });

  it("no confunde un error cualquiera ni un valor que no es error", () => {
    const otro: unknown = "texto";
    expect(new Error("x") instanceof ErrorEscudo).toBe(false);
    expect(otro instanceof ErrorEscudo).toBe(false);
  });
});
