import type { NextRequest } from "next/server";
import { responderExcepcion } from "@/lib/escudo/ordenes/http";
import { servicioPymeApp } from "@/lib/escudo/v2/app";
import { exigirV2, ordenesGuardadas, responderCsv, vendedorDelLink } from "@/lib/escudo/v2/http";
import { ventasACsv } from "@/lib/escudo/v2/pyme";

// GET /api/escudo/v2/ventas/csv?codigo=&k= → archivo CSV con "Mis ventas" del mes
export async function GET(req: NextRequest) {
  try {
    exigirV2();
    const q = req.nextUrl.searchParams;
    const rut = await vendedorDelLink(q.get("codigo"), q.get("k"));
    const resumen = servicioPymeApp().resumenVentas(rut, ordenesGuardadas());
    return responderCsv(ventasACsv(resumen), `mis-ventas-${resumen.periodo}.csv`);
  } catch (e) {
    return responderExcepcion(e);
  }
}
