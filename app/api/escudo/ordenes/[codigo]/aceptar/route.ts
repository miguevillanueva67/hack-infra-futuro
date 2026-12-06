import { esquemaAceptar, leerCuerpo, responderExcepcion, responderOk } from "@/lib/escudo/ordenes/http";
import { servicioOrdenes } from "@/lib/escudo/ordenes/servicio";

// POST /api/escudo/ordenes/[codigo]/aceptar  body: { k, vendedorEmail, cuenta } → { orden }
export async function POST(req: Request, ctx: RouteContext<"/api/escudo/ordenes/[codigo]/aceptar">) {
  try {
    const { codigo } = await ctx.params;
    const { k, vendedorEmail, cuenta } = await leerCuerpo(req, esquemaAceptar, "CUENTA_INVALIDA");
    return responderOk(await servicioOrdenes.aceptar(codigo, k, { vendedorEmail, cuenta }));
  } catch (e) {
    return responderExcepcion(e);
  }
}
