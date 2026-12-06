import { leerCuerpo, responderExcepcion, responderOk } from "@/lib/escudo/ordenes/http";
import { servicioPymeApp } from "@/lib/escudo/v2/app";
import { esquemaLinkVendedor, exigirV2, vendedorDelLink } from "@/lib/escudo/v2/http";

// POST /api/escudo/v2/declaracion { codigo, k } → { perfil }  (Nivel 1: "no necesito inicio de actividades")
export async function POST(req: Request) {
  try {
    exigirV2();
    const { codigo, k } = await leerCuerpo(req, esquemaLinkVendedor, "CLAVE_INVALIDA");
    const rut = await vendedorDelLink(codigo, k);
    return responderOk({ perfil: servicioPymeApp().registrarDeclaracion(rut) });
  } catch (e) {
    return responderExcepcion(e);
  }
}
