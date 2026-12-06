import { responderExcepcion, responderOk } from "@/lib/escudo/ordenes/http";
import { obtenerProveedorPagos } from "@/lib/escudo/pagos";

// GET /api/escudo/bancos → { codigo, nombre }[]
// La lista viene del proveedor de pagos (simulador o Payku sandbox), la misma que valida "aceptar".
export async function GET() {
  try {
    const bancos = await obtenerProveedorPagos().listarBancos();
    // Payku a veces repite un código de banco (ej. 0056): dejamos el primero para que cada código sea único.
    const vistos = new Set<string>();
    return responderOk(bancos.filter((b) => !vistos.has(b.codigo) && vistos.add(b.codigo)));
  } catch (e) {
    return responderExcepcion(e);
  }
}
