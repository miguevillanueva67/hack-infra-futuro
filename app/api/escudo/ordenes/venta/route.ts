import { PAGINAS, type RespuestaCrearVenta } from "@/lib/escudo/contratos";
import { esquemaVenta, leerCuerpo, responderExcepcion, responderOk } from "@/lib/escudo/ordenes/http";
import { servicioOrdenes } from "@/lib/escudo/ordenes/servicio";
import { limitarPorIp } from "@/lib/escudo/v2/http";

// POST /api/escudo/ordenes/venta → el VENDEDOR arma el link de venta y se lo manda al comprador.
// Nace aceptada y con el cobro creado. El link del comprador lleva un código de reclamo de un solo uso,
// nunca la clave del comprador (con ella el vendedor podría generar el QR y cobrar sin entregar).
export async function POST(req: Request) {
  try {
    limitarPorIp(req, 10, "venta"); // freno a crear muchas órdenes con RUT ajenos (contador propio de esta ruta)
    const cuerpo = await leerCuerpo(req, esquemaVenta, "RUT_INVALIDO");
    const r = await servicioOrdenes.crearComoVendedor(cuerpo);
    const base = process.env.ESCUDO_URL_BASE || new URL(req.url).origin;
    const data: RespuestaCrearVenta = {
      orden: r.orden,
      claveVendedor: r.claveVendedor,
      linkComprador: base + PAGINAS.compradorReclamo(r.orden.codigo, r.codigoReclamo),
      linkVendedor: base + PAGINAS.vendedor(r.orden.codigo, r.claveVendedor),
    };
    return responderOk(data, 201);
  } catch (e) {
    return responderExcepcion(e);
  }
}
