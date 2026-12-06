import type { NextRequest } from "next/server";
import { responderExcepcion, responderOk } from "@/lib/escudo/ordenes/http";
import { ENCABEZADO_CLAVE, exigirClavePlataforma, exigirV2, responderCsv, vendedoresGuardados } from "@/lib/escudo/v2/http";
import { nominaACsv, nominaSemestral } from "@/lib/escudo/v2/informes";
import { semestreDe } from "@/lib/escudo/v2/sii-simulado";

// GET /api/escudo/v2/plataforma/nomina[?formato=csv]  (encabezado x-clave-plataforma)
export async function GET(req: NextRequest) {
  try {
    exigirV2();
    exigirClavePlataforma(req.headers.get(ENCABEZADO_CLAVE));
    const semestre = semestreDe(new Date());
    const filas = nominaSemestral(vendedoresGuardados());
    return req.nextUrl.searchParams.get("formato") === "csv"
      ? responderCsv(nominaACsv(filas), `nomina-${semestre}.csv`)
      : responderOk({ semestre, filas });
  } catch (e) {
    return responderExcepcion(e);
  }
}
