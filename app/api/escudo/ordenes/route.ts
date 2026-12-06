import { PAGINAS, type RespuestaCrearOrden } from "@/lib/escudo/contratos";
import { esquemaCrear, leerCuerpo, responderExcepcion, responderOk } from "@/lib/escudo/ordenes/http";
import { servicioOrdenes } from "@/lib/escudo/ordenes/servicio";

// POST /api/escudo/ordenes → el comprador crea la orden protegida.
export async function POST(req: Request) {
  try {
    const cuerpo = await leerCuerpo(req, esquemaCrear, "RUT_INVALIDO");
    const r = await servicioOrdenes.crear(cuerpo);
    const base = process.env.ESCUDO_URL_BASE || new URL(req.url).origin;
    const data: RespuestaCrearOrden = {
      ...r,
      linkComprador: base + PAGINAS.comprador(r.orden.codigo, r.claveComprador),
      linkVendedor: base + PAGINAS.vendedor(r.orden.codigo, r.claveVendedor),
    };
    return responderOk(data, 201);
  } catch (e) {
    return responderExcepcion(e);
  }
}
