import type { NextRequest } from "next/server";
import { responderExcepcion, responderOk } from "@/lib/escudo/ordenes/http";
import { crearRepositorioArchivo } from "@/lib/escudo/ordenes/repositorio";
import { servicioAntifraudeApp } from "@/lib/escudo/v2/app";
import { exigirV2, limitarPorIp } from "@/lib/escudo/v2/http";
import { codigoDesdeTexto } from "@/lib/escudo/v2/riesgo";

// GET /api/escudo/v2/verificar?texto=<link o código>[&frase=] → ¿el link es real? (público, sin claves)
export async function GET(req: NextRequest) {
  try {
    exigirV2();
    limitarPorIp(req);
    const q = req.nextUrl.searchParams;
    const codigo = codigoDesdeTexto(q.get("texto") ?? "");
    const orden = codigo ? crearRepositorioArchivo().obtener(codigo) : undefined;
    return responderOk(servicioAntifraudeApp().verificar(orden, q.get("frase") ?? undefined));
  } catch (e) {
    return responderExcepcion(e);
  }
}
