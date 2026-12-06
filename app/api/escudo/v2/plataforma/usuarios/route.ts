import type { NextRequest } from "next/server";
import { responderExcepcion, responderOk } from "@/lib/escudo/ordenes/http";
import { ENCABEZADO_CLAVE, exigirClavePlataforma, exigirV2, responderCsv, vendedoresGuardados } from "@/lib/escudo/v2/http";
import { usuariosACsv, usuariosRegistrados } from "@/lib/escudo/v2/informes";

// GET /api/escudo/v2/plataforma/usuarios[?formato=csv]  (encabezado x-clave-plataforma)
export async function GET(req: NextRequest) {
  try {
    exigirV2();
    exigirClavePlataforma(req.headers.get(ENCABEZADO_CLAVE));
    const filas = usuariosRegistrados(vendedoresGuardados());
    return req.nextUrl.searchParams.get("formato") === "csv" ? responderCsv(usuariosACsv(filas), "usuarios-registrados.csv") : responderOk({ filas });
  } catch (e) {
    return responderExcepcion(e);
  }
}
