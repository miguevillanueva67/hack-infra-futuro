import type { NextRequest } from "next/server";
import { responderExcepcion, responderOk } from "@/lib/escudo/ordenes/http";
import { servicioPymeApp } from "@/lib/escudo/v2/app";
import { exigirV2, ordenesGuardadas, vendedorDelLink } from "@/lib/escudo/v2/http";

// GET /api/escudo/v2/ventas?codigo=&k= → ResumenVentas ("Mis ventas")
export async function GET(req: NextRequest) {
  try {
    exigirV2();
    const q = req.nextUrl.searchParams;
    const rut = await vendedorDelLink(q.get("codigo"), q.get("k"));
    return responderOk(servicioPymeApp().resumenVentas(rut, ordenesGuardadas()));
  } catch (e) {
    return responderExcepcion(e);
  }
}
