import { esquemaLiberar, leerCuerpo, responderExcepcion, responderOk } from "@/lib/escudo/ordenes/http";
import { servicioOrdenes } from "@/lib/escudo/ordenes/servicio";

// POST /api/escudo/ordenes/[codigo]/liberar  body: { k, token } → { orden, comprobante }
export async function POST(req: Request, ctx: RouteContext<"/api/escudo/ordenes/[codigo]/liberar">) {
  try {
    const { codigo } = await ctx.params;
    const { k, token } = await leerCuerpo(req, esquemaLiberar, "QR_INVALIDO");
    return responderOk(await servicioOrdenes.liberar(codigo, k, token));
  } catch (e) {
    return responderExcepcion(e);
  }
}
