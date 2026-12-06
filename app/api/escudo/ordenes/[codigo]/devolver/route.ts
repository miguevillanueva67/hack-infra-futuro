import { esquemaClave, leerCuerpo, responderExcepcion, responderOk } from "@/lib/escudo/ordenes/http";
import { servicioOrdenes } from "@/lib/escudo/ordenes/servicio";

// POST /api/escudo/ordenes/[codigo]/devolver  body: { k } → { orden }
// Solo el comprador, con la plata retenida: anula la compra y le devuelve el 100 %.
export async function POST(req: Request, ctx: RouteContext<"/api/escudo/ordenes/[codigo]/devolver">) {
  try {
    const { codigo } = await ctx.params;
    const { k } = await leerCuerpo(req, esquemaClave, "CLAVE_INVALIDA");
    return responderOk(await servicioOrdenes.devolver(codigo, k));
  } catch (e) {
    return responderExcepcion(e);
  }
}
