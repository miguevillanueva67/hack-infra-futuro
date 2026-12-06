import type { NextRequest } from "next/server";
import { responderExcepcion, responderOk } from "@/lib/escudo/ordenes/http";
import { servicioAntifraudeApp } from "@/lib/escudo/v2/app";
import { ENCABEZADO_CLAVE, exigirClavePlataforma, exigirV2 } from "@/lib/escudo/v2/http";

// GET /api/escudo/v2/plataforma/alertas  (encabezado x-clave-plataforma) → últimas señales de fraude
export async function GET(req: NextRequest) {
  try {
    exigirV2();
    exigirClavePlataforma(req.headers.get(ENCABEZADO_CLAVE));
    const eventos = servicioAntifraudeApp().eventos();
    const resumen: Record<string, number> = {};
    for (const e of eventos) resumen[e.tipo] = (resumen[e.tipo] ?? 0) + 1;
    return responderOk({ resumen, eventos: eventos.slice(-50).reverse() });
  } catch (e) {
    return responderExcepcion(e);
  }
}
