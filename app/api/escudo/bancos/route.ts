import { responderExcepcion, responderOk } from "@/lib/escudo/ordenes/http";
import { obtenerProveedorPagos } from "@/lib/escudo/pagos";

// GET /api/escudo/bancos → { codigo, nombre }[]
// La lista viene del proveedor de pagos (simulador o Payku sandbox), la misma que valida "aceptar".
export async function GET() {
  try {
    return responderOk(await obtenerProveedorPagos().listarBancos());
  } catch (e) {
    return responderExcepcion(e);
  }
}
