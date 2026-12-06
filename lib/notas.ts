import { appendFile, readdir, readFile } from "node:fs/promises";
import path from "node:path";

// Lee la bóveda de Obsidian del equipo (carpeta notas/).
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

// Agrega texto al final de una nota que ya existe (nunca borra ni reemplaza).
// Devuelve el nombre de la nota, o null si no existe.
export async function agregarANota(nombre: string, texto: string, autor: string): Promise<string | null> {
  const buscada = nombre.replace(/\.md$/i, "").normalize("NFC").toLowerCase();
  const real = (await listarNotas()).find((n) => n.normalize("NFC").toLowerCase() === buscada);
  if (!real) return null;
  const fecha = new Date().toLocaleString("es-CL", { timeZone: "America/Santiago" });
  await appendFile(path.join(carpeta, `${real}.md`), `\n\n**${autor}** (${fecha}):\n${texto.trim()}\n`, "utf8");
  return real;
}
