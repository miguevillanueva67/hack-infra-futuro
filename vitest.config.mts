import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

// Pruebas automáticas: `npm test`. Cada rol escribe sus pruebas junto a su código (archivo.test.ts).
export default defineConfig({
  resolve: { alias: { "@": fileURLToPath(new URL(".", import.meta.url)) } },
  test: { environment: "node", include: ["**/*.test.ts"], exclude: ["node_modules/**", ".next/**"] },
});
