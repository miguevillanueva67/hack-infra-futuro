// Ayudas para la API v2: interruptor, identificar al vendedor por su link y responder CSV.

import { timingSafeEqual } from "node:crypto";
import { z } from "zod";
import { ErrorEscudo, type Orden, type RolEnOrden } from "../contratos";
import { crearRepositorioArchivo } from "../ordenes/repositorio";
import { servicioOrdenes } from "../ordenes/servicio";
import type { PerfilVendedor } from "../contratos-v2";
import { v2Activa } from "./interruptor";
import { crearRepositorioVendedores } from "./vendedores";

/** Corta cualquier ruta v2 si el interruptor está apagado. */
export function exigirV2(): void {
  if (!v2Activa()) throw new ErrorEscudo("V2_APAGADA", "La versión 2 no está activa.");
}

/**
 * El vendedor se identifica con la clave de su link (codigo + k), igual que en la versión 1.
 * Devuelve su RUT. Si la clave es del comprador o no calza → CLAVE_INVALIDA.
 */
export async function vendedorDelLink(codigo: string | null, k: string | null): Promise<string> {
  if (!codigo || !k) throw new ErrorEscudo("CLAVE_INVALIDA", "Falta el código o la clave del link.");
  const { orden, rol } = await servicioOrdenes.obtener(codigo, k);
  if (rol !== "vendedor") throw new ErrorEscudo("CLAVE_INVALIDA", "Esta sección es solo para el vendedor.");
  return orden.vendedorRut;
}

/** La orden completa (con datos internos) de un link válido, y el rol de quien la abre. */
export async function ordenDelLink(codigo: string | null, k: string | null): Promise<{ orden: Orden; rol: RolEnOrden }> {
  if (!codigo || !k) throw new ErrorEscudo("CLAVE_INVALIDA", "Falta el código o la clave del link.");
  const { rol } = await servicioOrdenes.obtener(codigo, k);
  const orden = crearRepositorioArchivo().obtener(codigo);
  if (!orden) throw new ErrorEscudo("NO_EXISTE", "La orden no existe.");
  return { orden, rol };
}

/** Límite simple de consultas por IP (en memoria) para las rutas públicas. */
const consultasPorIp = new Map<string, number[]>();
export function limitarPorIp(req: Request, maximoPorMinuto = 30, cubeta = "general"): void {
  // Cada ruta puede tener su propio contador (cubeta): así el copiloto o el verificador no gastan el cupo de crear ventas.
  const ip = `${cubeta}:${(req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || req.headers.get("x-real-ip") || "local"}`;
  const ahora = Date.now();
  if (consultasPorIp.size > 10_000) consultasPorIp.clear();
  const recientes = (consultasPorIp.get(ip) ?? []).filter((t) => ahora - t < 60_000);
  if (recientes.length >= maximoPorMinuto) {
    throw new ErrorEscudo("DEMASIADOS_INTENTOS", "Demasiadas consultas seguidas. Espera un minuto.");
  }
  recientes.push(ahora);
  consultasPorIp.set(ip, recientes);
}

/** Todas las órdenes guardadas (para el uso del mes, "Mis ventas" e informes). */
export function ordenesGuardadas(): Orden[] {
  return crearRepositorioArchivo().listar();
}

/** Todos los vendedores registrados (para los informes de la plataforma). */
export function vendedoresGuardados(): PerfilVendedor[] {
  return crearRepositorioVendedores().listar();
}

/** Encabezado con la clave de la plataforma (va oculta en el encabezado, nunca en la dirección web). */
export const ENCABEZADO_CLAVE = "x-clave-plataforma";

/** Clave de la plataforma (ESCUDO_ADMIN_CLAVE). Sin variable configurada, nadie entra. */
export function exigirClavePlataforma(clave: string | null): void {
  const esperada = process.env.ESCUDO_ADMIN_CLAVE ?? "";
  const a = Buffer.from(clave ?? "", "utf8");
  const b = Buffer.from(esperada, "utf8");
  if (!esperada || a.length !== b.length || !timingSafeEqual(a, b)) {
    throw new ErrorEscudo("CLAVE_INVALIDA", "Acceso solo para la plataforma.");
  }
}

/** Respuesta CSV para descargar (con BOM para que Excel lea bien los acentos). */
export function responderCsv(texto: string, nombreArchivo: string): Response {
  return new Response("﻿" + texto, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${nombreArchivo}"`,
      "Cache-Control": "no-store",
    },
  });
}

// ---------- Esquemas ----------

export const esquemaLinkVendedor = z.object({
  codigo: z.string().min(1, "falta el código"),
  k: z.string().min(1, "falta la clave del link"),
});

export const esquemaSolicitarPyme = esquemaLinkVendedor.extend({
  datos: z.object({
    nombreORazonSocial: z.string().max(120),
    rutContribuyente: z.string().max(20),
    giro: z.string().max(120),
    fechaInicioActividades: z.string().max(10),
  }),
});
