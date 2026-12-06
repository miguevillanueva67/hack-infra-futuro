import { leerCuerpo, responderExcepcion, responderOk } from "@/lib/escudo/ordenes/http";
import { servicioPymeApp } from "@/lib/escudo/v2/app";
import { esquemaSolicitarPyme, exigirV2, vendedorDelLink } from "@/lib/escudo/v2/http";

// POST /api/escudo/v2/pyme/solicitar { codigo, k, datos } → { perfil }  (inicio de actividades; NO se consulta al SII)
export async function POST(req: Request) {
  try {
    exigirV2();
    const { codigo, k, datos } = await leerCuerpo(req, esquemaSolicitarPyme, "DATOS_PYME_INVALIDOS");
    const rut = await vendedorDelLink(codigo, k);
    return responderOk({ perfil: servicioPymeApp().solicitarPyme(rut, datos) });
  } catch (e) {
    return responderExcepcion(e);
  }
}
