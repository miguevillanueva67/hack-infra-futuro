import { leerCuerpo, responderExcepcion, responderOk } from "@/lib/escudo/ordenes/http";
import { ErrorEscudo } from "@/lib/escudo/contratos";
import { servicioAntifraudeApp } from "@/lib/escudo/v2/app";
import { esquemaLinkVendedor, exigirV2, ordenDelLink } from "@/lib/escudo/v2/http";

// POST /api/escudo/v2/entrega/no-es { codigo, k } → el comprador avisa que quien entrega NO es el vendedor
export async function POST(req: Request) {
  try {
    exigirV2();
    const { codigo, k } = await leerCuerpo(req, esquemaLinkVendedor, "CLAVE_INVALIDA");
    const { orden, rol } = await ordenDelLink(codigo, k);
    if (rol !== "comprador") throw new ErrorEscudo("CLAVE_INVALIDA", "Esta acción es solo para el comprador.");
    servicioAntifraudeApp().noEsLaPersona(orden);
    return responderOk({ registrado: true });
  } catch (e) {
    return responderExcepcion(e);
  }
}
