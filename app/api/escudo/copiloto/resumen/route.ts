import type { NextRequest } from "next/server";
import { responderExcepcion, responderOk } from "@/lib/escudo/ordenes/http";
import { paqueteCopiloto } from "@/lib/escudo/copiloto/datos";
import { servicioPymeApp } from "@/lib/escudo/v2/app";
import { exigirV2, limitarPorIp, ordenesGuardadas, vendedorDelLink } from "@/lib/escudo/v2/http";

// GET /api/escudo/copiloto/resumen?codigo=&k= → PaqueteCopiloto (Rol A, Renato)
// Solo con el link del VENDEDOR. La respuesta lleva números y estados: nunca RUT, nombres ni cuentas.
export async function GET(req: NextRequest) {
  try {
    exigirV2();
    limitarPorIp(req);
    const q = req.nextUrl.searchParams;
    const rut = await vendedorDelLink(q.get("codigo"), q.get("k"));
    const perfil = servicioPymeApp().perfilDe(rut);
    return responderOk(paqueteCopiloto(perfil, ordenesGuardadas()));
  } catch (e) {
    return responderExcepcion(e);
  }
}
