// Guarda datos del Rol 1 en un archivo JSON dentro de .data/ (sin base de datos).
// Lectura y escritura sincrónicas: en un solo proceso no hay carreras entre pedidos.
import fs from "node:fs";
import path from "node:path";

/** Carpeta de datos. En las pruebas se cambia con ESCUDO_DATA_DIR. */
export function carpetaDatos(): string {
  return process.env.ESCUDO_DATA_DIR || path.join(/*turbopackIgnore: true*/ process.cwd(), ".data");
}

export function leerJson<T>(archivo: string, vacio: () => T): T {
  const ruta = path.join(/*turbopackIgnore: true*/ carpetaDatos(), archivo);
  if (!fs.existsSync(/*turbopackIgnore: true*/ ruta)) return vacio();
  try {
    return JSON.parse(fs.readFileSync(/*turbopackIgnore: true*/ ruta, "utf8")) as T;
  } catch {
    return vacio();
  }
}

export function escribirJson(archivo: string, datos: unknown): void {
  const carpeta = carpetaDatos();
  fs.mkdirSync(/*turbopackIgnore: true*/ carpeta, { recursive: true });
  const ruta = path.join(/*turbopackIgnore: true*/ carpeta, archivo);
  const temporal = `${ruta}.tmp`;
  fs.writeFileSync(/*turbopackIgnore: true*/ temporal, JSON.stringify(datos, null, 2));
  fs.renameSync(/*turbopackIgnore: true*/ temporal, ruta); // reemplazo de una vez: nunca queda un archivo a medias
}
