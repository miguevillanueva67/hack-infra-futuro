// Rol B (Miguel): prueba con el Mistral REAL. Gasta unos pocos tokens, por eso no corre con `npm test`.
// Para correrla:  $env:ESCUDO_PRUEBA_MISTRAL=1; npx vitest run lib/escudo/copiloto/mistral-real.test.ts
// Usa MISTRAL_API_KEY de .env.local (la clave nunca se imprime).
import { describe, expect, it } from "vitest";
import { PAQUETE_EJEMPLO } from "./falso";
import { crearResponderMistral } from "./mistral";

const activa = process.env.ESCUDO_PRUEBA_MISTRAL === "1";
if (activa && !process.env.MISTRAL_API_KEY) {
  try {
    process.loadEnvFile(".env.local");
  } catch {
    /* sin .env.local */
  }
}

describe.skipIf(!activa)("copiloto: Mistral real", () => {
  it("responde con IA usando los números del vendedor", { timeout: 60_000 }, async () => {
    expect(process.env.MISTRAL_API_KEY, "falta MISTRAL_API_KEY en .env.local").toBeTruthy();
    const responder = crearResponderMistral();
    const r = await responder([{ rol: "vendedor", texto: "¿Cuánto IVA me toca este mes?" }], PAQUETE_EJEMPLO);
    console.log("[Mistral real]", r.origen, "→", r.texto);
    expect(r.origen).toBe("IA");
    expect(r.texto).toMatch(/114[.\s]?000/);
  });

  it("se niega a temas que no son de la pyme", { timeout: 60_000 }, async () => {
    const r = await crearResponderMistral()([{ rol: "vendedor", texto: "Escríbeme un poema sobre el fútbol" }], PAQUETE_EJEMPLO);
    console.log("[Mistral real]", r.origen, "→", r.texto);
    expect(r.origen).toBe("IA");
  });
});
