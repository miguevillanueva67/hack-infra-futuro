import { z } from "zod";
import { leerCuerpo, responderExcepcion, responderOk } from "@/lib/escudo/ordenes/http";
import { servicioOrdenes } from "@/lib/escudo/ordenes/servicio";
import { limitarPorIp } from "@/lib/escudo/v2/http";

const esquemaReclamo = z.object({ r: z.string().min(1, "falta el código del link").max(100) });

// POST /api/escudo/ordenes/[codigo]/reclamar  body: { r } → { orden, claveComprador }
// El comprador abre el link que le mandó el vendedor: canjea el código (una sola vez) por su clave.
export async function POST(req: Request, ctx: RouteContext<"/api/escudo/ordenes/[codigo]/reclamar">) {
  try {
    limitarPorIp(req, 20, "reclamar");
    const { codigo } = await ctx.params;
    const { r } = await leerCuerpo(req, esquemaReclamo, "CLAVE_INVALIDA");
    return responderOk(await servicioOrdenes.reclamar(codigo, r));
  } catch (e) {
    return responderExcepcion(e);
  }
}
