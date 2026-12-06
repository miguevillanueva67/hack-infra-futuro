// Repositorio de órdenes del Escudo (Rol 2).
// Guarda todo en un archivo JSON (.data/escudo.json).
//
// IMPORTANTE: todas las funciones son SINCRÓNICAS (readFileSync / writeFileSync)
// y no hay ningún `await` entre leer y escribir. Como Node atiende una cosa a la
// vez, ninguna otra petición puede meterse en medio de una transición: este es
// nuestro candado contra el doble pago (equivale al SELECT ... FOR UPDATE de la spec).

import fs from "node:fs";
import path from "node:path";
import { ErrorEscudo, puedeTransicionar, type EstadoOrden, type Orden } from "../contratos";

interface Datos {
  ordenes: Record<string, Orden>;
}

export interface RepositorioOrdenes {
  obtener(codigo: string): Orden | undefined;
  listar(): Orden[];
  insertar(orden: Orden): void;
  /** Cambia campos sin cambiar el estado (ej. guardar el hash del QR). */
  actualizar(codigo: string, cambios: Partial<Orden>): Orden;
  /**
   * Pasa la orden de `de` a `a` en un solo paso sincrónico.
   * Falla con ESTADO_INVALIDO si el estado actual no es `de` o si la transición no está permitida.
   */
  transicionar(codigo: string, de: EstadoOrden, a: EstadoOrden, cambios?: Partial<Orden>, nota?: string): Orden;
}

export const ARCHIVO_POR_DEFECTO = path.join(process.cwd(), ".data", "escudo.json");

export function crearRepositorioArchivo(archivo: string = ARCHIVO_POR_DEFECTO): RepositorioOrdenes {
  function leer(): Datos {
    if (!fs.existsSync(/*turbopackIgnore: true*/ archivo)) return { ordenes: {} };
    const texto = fs.readFileSync(/*turbopackIgnore: true*/ archivo, "utf8");
    if (!texto.trim()) return { ordenes: {} };
    return JSON.parse(texto) as Datos;
  }

  function escribir(datos: Datos): void {
    fs.mkdirSync(path.dirname(archivo), { recursive: true });
    // Escribir a un archivo temporal y renombrar: si el proceso se corta, el JSON no queda a medias.
    const temporal = `${archivo}.tmp`;
    fs.writeFileSync(temporal, JSON.stringify(datos, null, 2), "utf8");
    fs.renameSync(temporal, archivo);
  }

  function exigir(datos: Datos, codigo: string): Orden {
    const orden = datos.ordenes[codigo];
    if (!orden) throw new ErrorEscudo("NO_EXISTE", "La orden no existe.");
    return orden;
  }

  return {
    obtener(codigo) {
      return leer().ordenes[codigo];
    },

    listar() {
      return Object.values(leer().ordenes);
    },

    insertar(orden) {
      const datos = leer();
      if (datos.ordenes[orden.codigo]) throw new Error(`Código repetido: ${orden.codigo}`);
      datos.ordenes[orden.codigo] = orden;
      escribir(datos);
    },

    actualizar(codigo, cambios) {
      const datos = leer();
      const orden = exigir(datos, codigo);
      const nueva: Orden = { ...orden, ...cambios, estado: orden.estado, actualizadaEn: new Date().toISOString() };
      datos.ordenes[codigo] = nueva;
      escribir(datos);
      return nueva;
    },

    transicionar(codigo, de, a, cambios = {}, nota) {
      const datos = leer();
      const orden = exigir(datos, codigo);
      if (orden.estado !== de || !puedeTransicionar(de, a)) {
        throw new ErrorEscudo("ESTADO_INVALIDO", `La orden está en ${orden.estado}; no se puede pasar a ${a}.`);
      }
      const en = new Date().toISOString();
      const nueva: Orden = {
        ...orden,
        ...cambios,
        estado: a,
        actualizadaEn: en,
        historial: [...orden.historial, nota ? { estado: a, en, nota } : { estado: a, en }],
      };
      datos.ordenes[codigo] = nueva;
      escribir(datos);
      return nueva;
    },
  };
}
