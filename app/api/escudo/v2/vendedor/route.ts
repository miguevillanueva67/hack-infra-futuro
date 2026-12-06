import type { NextRequest } from "next/server";
import { responderExcepcion, responderOk } from "@/lib/escudo/ordenes/http";
import { servicioPymeApp } from "@/lib/escudo/v2/app";
import { exigirV2, ordenesGuardadas, vendedorDelLink } from "@/lib/escudo/v2/http";

// GET /api/escudo/v2/vendedor?codigo=&k= → { perfil, uso }
export async function GET(req: NextRequest) {
  try {
    exigirV2();
    const q = req.nextUrl.searchParams;
    const rut = await vendedorDelLink(q.get("codigo"), q.get("k"));
    const pyme = servicioPymeApp();
    return responderOk({ perfil: pyme.perfilDe(rut), uso: pyme.usoDelMes(rut, ordenesGuardadas()) });
  } catch (e) {
    return responderExcepcion(e);
  }
}
