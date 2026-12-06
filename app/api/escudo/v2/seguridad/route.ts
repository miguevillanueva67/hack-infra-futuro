import type { NextRequest } from "next/server";
import { responderExcepcion, responderOk } from "@/lib/escudo/ordenes/http";
import { describirModoPago } from "@/lib/escudo/pagos";
import { servicioAntifraudeApp } from "@/lib/escudo/v2/app";
import { exigirV2, ordenDelLink, ordenesGuardadas } from "@/lib/escudo/v2/http";

const ABIERTAS = ["CREATED", "SELLER_ACCEPTED", "PAYMENT_PENDING"];

// GET /api/escudo/v2/seguridad?codigo=&k= → frase de seguridad, nivel de riesgo y (comprador) identidad para la entrega
export async function GET(req: NextRequest) {
  try {
    exigirV2();
    const q = req.nextUrl.searchParams;
    const { orden, rol } = await ordenDelLink(q.get("codigo"), q.get("k"));
    const af = servicioAntifraudeApp();
    return responderOk({
      frase: af.frase(orden.codigo),
      riesgo: ABIERTAS.includes(orden.estado) ? af.evaluar(orden, ordenesGuardadas()).nivel : "BAJO",
      modoPago: describirModoPago(),
      identidad: rol === "comprador" && orden.cuentaVendedor ? af.identidadEntrega(orden) : undefined,
    });
  } catch (e) {
    return responderExcepcion(e);
  }
}
