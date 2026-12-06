import type { NextRequest } from "next/server";
import { responderExcepcion, responderOk } from "@/lib/escudo/ordenes/http";
import { ENCABEZADO_CLAVE, exigirClavePlataforma, exigirV2, ordenesGuardadas, responderCsv, vendedoresGuardados } from "@/lib/escudo/v2/http";
import { informeAnual, informeAnualACsv } from "@/lib/escudo/v2/informes";

// GET /api/escudo/v2/plataforma/informe-anual?anio=2026[&formato=csv]  (encabezado x-clave-plataforma)
export async function GET(req: NextRequest) {
  try {
    exigirV2();
    exigirClavePlataforma(req.headers.get(ENCABEZADO_CLAVE));
    const q = req.nextUrl.searchParams;
    const anio = Number(q.get("anio")) || new Date().getFullYear();
    const filas = informeAnual(anio, vendedoresGuardados(), ordenesGuardadas());
    return q.get("formato") === "csv" ? responderCsv(informeAnualACsv(filas), `informe-anual-${anio}.csv`) : responderOk({ anio, filas });
  } catch (e) {
    return responderExcepcion(e);
  }
}
