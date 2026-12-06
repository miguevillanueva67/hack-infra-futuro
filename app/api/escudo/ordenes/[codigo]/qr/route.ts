import { esquemaClave, leerCuerpo, responderExcepcion, responderOk } from "@/lib/escudo/ordenes/http";
import { servicioOrdenes } from "@/lib/escudo/ordenes/servicio";

// POST /api/escudo/ordenes/[codigo]/qr  body: { k } → { token, expiraEn }
export async function POST(req: Request, ctx: RouteContext<"/api/escudo/ordenes/[codigo]/qr">) {
  try {
    const { codigo } = await ctx.params;
    const { k } = await leerCuerpo(req, esquemaClave, "CLAVE_INVALIDA");
    return responderOk(await servicioOrdenes.generarQr(codigo, k));
  } catch (e) {
    return responderExcepcion(e);
  }
}
