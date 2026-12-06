import { responderExcepcion, responderOk } from "@/lib/escudo/ordenes/http";
import { servicioOrdenes } from "@/lib/escudo/ordenes/servicio";

// POST /api/escudo/ordenes/[codigo]/sincronizar  body: {} → { orden }
// Reemplaza al webhook de Payku: pregunta al proveedor si el comprador ya pagó.
export async function POST(_req: Request, ctx: RouteContext<"/api/escudo/ordenes/[codigo]/sincronizar">) {
  try {
    const { codigo } = await ctx.params;
    return responderOk(await servicioOrdenes.sincronizarPago(codigo));
  } catch (e) {
    return responderExcepcion(e);
  }
}
