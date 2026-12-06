import type { NextRequest } from "next/server";
import { responderExcepcion, responderOk } from "@/lib/escudo/ordenes/http";
import { exigirV2, limitarPorIp } from "@/lib/escudo/v2/http";
import { hostsPropios, verificarTexto } from "@/lib/escudo/v2/verificar-link";

// GET /api/escudo/v2/verificar?texto=<link o código>[&frase=] → ¿el link es real? (público, sin claves)
// Si el link es de otro sitio → { existe, dominioAjeno } sin más datos (posible phishing con un código real).
export async function GET(req: NextRequest) {
  try {
    exigirV2();
    limitarPorIp(req);
    const q = req.nextUrl.searchParams;
    return responderOk(verificarTexto(q.get("texto") ?? "", q.get("frase") ?? undefined, hostsPropios([req.nextUrl.host])));
  } catch (e) {
    return responderExcepcion(e);
  }
}
