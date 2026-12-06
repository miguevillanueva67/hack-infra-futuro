import type { NextRequest } from "next/server";
import { ErrorEscudo } from "@/lib/escudo/contratos";
import { responderExcepcion, responderOk } from "@/lib/escudo/ordenes/http";
import { servicioOrdenes } from "@/lib/escudo/ordenes/servicio";

// GET /api/escudo/ordenes/[codigo]?k=CLAVE → { orden, rol }
export async function GET(req: NextRequest, ctx: RouteContext<"/api/escudo/ordenes/[codigo]">) {
  try {
    const { codigo } = await ctx.params;
    const k = req.nextUrl.searchParams.get("k");
    if (!k) throw new ErrorEscudo("CLAVE_INVALIDA", "Falta la clave del link.");
    return responderOk(await servicioOrdenes.obtener(codigo, k));
  } catch (e) {
    return responderExcepcion(e);
  }
}
