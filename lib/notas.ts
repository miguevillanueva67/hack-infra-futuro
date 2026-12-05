import { readdir, readFile } from "node:fs/promises";
import path from "node:path";

// Lee la bóveda de Obsidian del equipo (carpeta notas/). Solo lectura.
const carpeta = path.join(process.cwd(), "notas");

export async function listarNotas(): Promise<string[]> {
  const archivos = await readdir(carpeta);
  return archivos.filter((a) => a.endsWith(".md")).map((a) => a.slice(0, -3));
}

// Devuelve null si la nota no existe. Solo acepta nombres que estén en la lista.
export async function leerNota(nombre: string): Promise<string | null> {
  const buscada = nombre.replace(/\.md$/i, "").normalize("NFC").toLowerCase();
  const real = (await listarNotas()).find((n) => n.normalize("NFC").toLowerCase() === buscada);
  return real ? readFile(path.join(carpeta, `${real}.md`), "utf8") : null;
}
