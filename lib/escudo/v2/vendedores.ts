// Repositorio de vendedores de la versión 2 (nivel, declaración, Modo Pyme, cumplimiento).
// Guarda en .data/vendedores.json, aparte de las órdenes (no cambia .data/escudo.json).
// Funciones SINCRÓNICAS, igual que lib/escudo/ordenes/repositorio.ts: nadie se mete entre leer y escribir.

import fs from "node:fs";
import path from "node:path";
import type { PerfilVendedor } from "../contratos-v2";

interface Datos {
  vendedores: Record<string, PerfilVendedor>;
}

export interface RepositorioVendedores {
  obtener(rut: string): PerfilVendedor | undefined;
  guardar(perfil: PerfilVendedor): PerfilVendedor;
  listar(): PerfilVendedor[];
}

export const ARCHIVO_VENDEDORES = path.join(process.cwd(), ".data", "vendedores.json");

export function crearRepositorioVendedores(archivo: string = ARCHIVO_VENDEDORES): RepositorioVendedores {
  function leer(): Datos {
    if (!fs.existsSync(/*turbopackIgnore: true*/ archivo)) return { vendedores: {} };
    const texto = fs.readFileSync(/*turbopackIgnore: true*/ archivo, "utf8");
    if (!texto.trim()) return { vendedores: {} };
    return JSON.parse(texto) as Datos;
  }

  function escribir(datos: Datos): void {
    fs.mkdirSync(path.dirname(archivo), { recursive: true });
    const temporal = `${archivo}.tmp`;
    fs.writeFileSync(temporal, JSON.stringify(datos, null, 2), "utf8");
    fs.renameSync(temporal, archivo);
  }

  return {
    obtener(rut) {
      return leer().vendedores[rut];
    },
    guardar(perfil) {
      const datos = leer();
      const guardado = { ...perfil, actualizadoEn: new Date().toISOString() };
      datos.vendedores[perfil.rut] = guardado;
      escribir(datos);
      return guardado;
    },
    listar() {
      return Object.values(leer().vendedores);
    },
  };
}

/** Repositorio en memoria, para pruebas. */
export function crearRepositorioVendedoresMemoria(): RepositorioVendedores {
  const datos: Record<string, PerfilVendedor> = {};
  return {
    obtener: (rut) => datos[rut],
    guardar(perfil) {
      datos[perfil.rut] = { ...perfil, actualizadoEn: new Date().toISOString() };
      return datos[perfil.rut];
    },
    listar: () => Object.values(datos),
  };
}
