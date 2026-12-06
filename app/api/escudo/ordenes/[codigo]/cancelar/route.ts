import { esquemaClave, leerCuerpo, responderExcepcion, responderOk } from "@/lib/escudo/ordenes/http";
import { servicioOrdenes } from "@/lib/escudo/ordenes/servicio";

// POST /api/escudo/ordenes/[codigo]/cancelar  body: { k } → { orden }
export async function POST(req: Request, ctx: RouteContext<"/api/escudo/ordenes/[codigo]/cancelar">) {
  try {
    const { codigo } = await ctx.params;
    const { k } = await leerCuerpo(req, esquemaClave, "CLAVE_INVALIDA");
    return responderOk(await servicioOrdenes.cancelar(codigo, k));
  } catch (e) {
    return responderExcepcion(e);
  }
}
