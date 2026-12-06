import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { crearRepositorioVendedores } from "./vendedores";

const carpetas: string[] = [];
function archivoTemporal() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "escudo-v2-"));
  carpetas.push(dir);
  return path.join(dir, "vendedores.json");
}

afterEach(() => {
  for (const d of carpetas.splice(0)) fs.rmSync(d, { recursive: true, force: true });
});

describe("repositorio de vendedores (v2)", () => {
  it("parte vacío, guarda y lee un perfil", () => {
    const repo = crearRepositorioVendedores(archivoTemporal());
    expect(repo.obtener("187654328")).toBeUndefined();
    const en = new Date().toISOString();
    repo.guardar({ rut: "187654328", nivel: "C2C_OCASIONAL", creadoEn: en, actualizadoEn: en });
    expect(repo.obtener("187654328")?.nivel).toBe("C2C_OCASIONAL");
    expect(repo.listar()).toHaveLength(1);
  });

  it("guarda en el archivo indicado y sobrevive a otra instancia", () => {
    const archivo = archivoTemporal();
    const en = new Date().toISOString();
    crearRepositorioVendedores(archivo).guardar({ rut: "135792464", nivel: "PYME", creadoEn: en, actualizadoEn: en });
    expect(crearRepositorioVendedores(archivo).obtener("135792464")?.nivel).toBe("PYME");
    expect(fs.existsSync(archivo)).toBe(true);
  });
});
