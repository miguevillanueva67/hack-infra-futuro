// POST /api/escudo/simulador/pagar   body: { pagoId, pagadorRut } → { estado }
// Solo existe en modo simulado. Nunca mueve dinero real.
import { ErrorEscudo, type RespuestaApi } from "@/lib/escudo/contratos";
import { modoPagos } from "@/lib/escudo/pagos";
import { pagarCobroSimulado, type EstadoCobro } from "@/lib/escudo/pagos/simulado";

type Datos = { estado: EstadoCobro };

export async function POST(request: Request) {
  try {
    if (modoPagos() !== "simulado") {
      throw new ErrorEscudo("NO_EXISTE", "El simulador de Payku solo funciona con ESCUDO_PAYKU_MODO=simulado.");
    }
    const cuerpo = (await request.json().catch(() => ({}))) as { pagoId?: unknown; pagadorRut?: unknown };
    if (typeof cuerpo.pagoId !== "string" || typeof cuerpo.pagadorRut !== "string") {
      throw new ErrorEscudo("RUT_INVALIDO", "Faltan pagoId o pagadorRut.");
    }
    const cobro = pagarCobroSimulado(cuerpo.pagoId, cuerpo.pagadorRut);
    return Response.json({ ok: true, data: { estado: cobro.estado } } satisfies RespuestaApi<Datos>);
  } catch (e) {
    const error = e instanceof ErrorEscudo ? e : new ErrorEscudo("PROVEEDOR_FALLO", "Error inesperado en el simulador.");
    return Response.json({ ok: false, error: { codigo: error.codigo, mensaje: error.message } } satisfies RespuestaApi<Datos>, {
      status: error.http,
    });
  }
}
