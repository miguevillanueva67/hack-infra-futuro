import type { NextRequest } from "next/server";
import { z } from "zod";
import { ErrorEscudo } from "@/lib/escudo/contratos";
import { LIMITES_COPILOTO, type PaqueteCopiloto } from "@/lib/escudo/copiloto/contratos";
import { PAQUETE_EJEMPLO } from "@/lib/escudo/copiloto/falso";
import { crearLimitador, responderCopiloto } from "@/lib/escudo/copiloto/mistral";
import { leerCuerpo, responderExcepcion, responderOk } from "@/lib/escudo/ordenes/http";
import { exigirV2, limitarPorIp, vendedorDelLink } from "@/lib/escudo/v2/http";

// POST /api/escudo/copiloto/chat  { codigo, k, mensajes } → RespuestaCopiloto (Rol B, Miguel)
// Solo con el link del VENDEDOR. A Mistral viajan números y estados; nunca RUT, nombres ni cuentas.

const esquemaChat = z.object({
  codigo: z.string().min(1, "falta el código"),
  k: z.string().min(1, "falta la clave del link"),
  mensajes: z
    .array(
      z.object({
        rol: z.enum(["vendedor", "copiloto"]),
        // Los textos largos se recortan en el cerebro; aquí solo se frena lo exagerado.
        texto: z.string().max(LIMITES_COPILOTO.maxCaracteres * 4, "el mensaje es demasiado largo"),
      }),
    )
    .min(1, "escribe una pregunta")
    .max(100),
});

const limitador = crearLimitador();

/**
 * El paquete con los números del vendedor.
 * INTEGRACIÓN (José): cuando entre la rama de Renato, cambiar esta función por:
 *   paqueteCopiloto(servicioPymeApp().perfilDe(rut), ordenesGuardadas())
 * (de "@/lib/escudo/copiloto/datos", "@/lib/escudo/v2/app" y "@/lib/escudo/v2/http").
 */
function paqueteDelVendedor(rut: string): PaqueteCopiloto {
  void rut;
  return structuredClone(PAQUETE_EJEMPLO);
}

export async function POST(req: NextRequest) {
  try {
    exigirV2();
    limitarPorIp(req);
    const cuerpo = await leerCuerpo(req, esquemaChat, "ESTADO_INVALIDO");
    const rut = await vendedorDelLink(cuerpo.codigo, cuerpo.k);
    if (!limitador.permitir(cuerpo.codigo)) {
      throw new ErrorEscudo("DEMASIADOS_INTENTOS", "Le hiciste muchas preguntas seguidas al copiloto. Espera un minuto.");
    }
    const respuesta = await responderCopiloto(cuerpo.mensajes, paqueteDelVendedor(rut));
    return responderOk(respuesta);
  } catch (e) {
    return responderExcepcion(e);
  }
}
