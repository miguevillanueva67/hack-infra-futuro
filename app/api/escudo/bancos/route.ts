import { responderExcepcion, responderOk } from "@/lib/escudo/ordenes/http";
import { BANCOS } from "@/lib/escudo/ordenes/bancos";

// GET /api/escudo/bancos → { codigo, nombre }[]
// TODO integración: usar obtenerProveedorPagos().listarBancos() del Rol 1 (en sandbox viene de Payku).
export async function GET() {
  try {
    return responderOk(BANCOS.map((b) => ({ ...b })));
  } catch (e) {
    return responderExcepcion(e);
  }
}
