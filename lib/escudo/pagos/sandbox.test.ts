// PRUEBA REAL contra el sandbox de Payku (des.payku.cl). No corre con `npm test` normal.
// Para correrla (con las claves del sandbox ya pegadas en .env.local):
//   PowerShell:  $env:ESCUDO_PRUEBA_SANDBOX=1; npx vitest run lib/escudo/pagos/sandbox.test.ts
//   Mac/Linux:   ESCUDO_PRUEBA_SANDBOX=1 npx vitest run lib/escudo/pagos/sandbox.test.ts
import fs from "node:fs";
import { describe, expect, it } from "vitest";
import { crearProveedorPayku } from "./payku";

const activa = process.env.ESCUDO_PRUEBA_SANDBOX === "1";
if (activa && fs.existsSync(".env.local")) process.loadEnvFile(".env.local");

describe.skipIf(!activa)("Payku sandbox real", () => {
  it("lista bancos y crea un cobro chico con pagador fijo", async () => {
    const payku = crearProveedorPayku();
    const bancos = await payku.listarBancos();
    console.log(`Bancos en sandbox: ${bancos.length} (ej. ${bancos.slice(0, 3).map((b) => `${b.codigo} ${b.nombre}`).join(", ")})`);
    expect(bancos.length).toBeGreaterThan(0);

    const orden = `ESC-PRUEBA-${Date.now()}`;
    const cobro = await payku.crearCobro({
      orden,
      asunto: "Prueba sandbox Escudo (sin dinero real)",
      montoClp: 1000,
      email: "prueba@ejemplo.cl",
      pagadorRut: "11.111.111-1", // RUT de prueba que indica la documentación de Payku
      urlRetorno: `${process.env.ESCUDO_URL_BASE || "http://localhost:3000"}/escudo`,
    });
    console.log(`Cobro creado: ${cobro.pagoId}\nAbrir para pagar (sandbox): ${cobro.urlPago}`);
    expect(cobro.pagoId).toBeTruthy();

    const estado = await payku.consultarCobro(cobro.pagoId);
    console.log(`Estado del cobro: ${estado.estado}`);
    expect(estado.estado).toBe("pendiente");
  }, 30_000);
});
