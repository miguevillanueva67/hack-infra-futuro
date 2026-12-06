// Ayudas para la API HTTP del Escudo (Rol 2): respuestas con la forma del contrato.

import { z } from "zod";
import { ErrorEscudo, type CodigoError, type RespuestaApi } from "../contratos";

export function responderOk<T>(data: T, status = 200): Response {
  const cuerpo: RespuestaApi<T> = { ok: true, data };
  return Response.json(cuerpo, { status });
}

export function responderError(codigo: CodigoError, mensaje: string, status: number): Response {
  const cuerpo: RespuestaApi<never> = { ok: false, error: { codigo, mensaje } };
  return Response.json(cuerpo, { status });
}

/** Convierte cualquier error en la respuesta del contrato. Nunca muestra detalles internos ni datos personales. */
export function responderExcepcion(e: unknown): Response {
  if (e instanceof ErrorEscudo) return responderError(e.codigo, e.message, e.http);
  console.error("[escudo] error inesperado:", e instanceof Error ? e.name : typeof e);
  return responderError("PROVEEDOR_FALLO", "Ocurrió un error inesperado. Intenta de nuevo.", 500);
}

/** Qué código de error usar según el campo que vino mal. */
const CODIGO_POR_CAMPO: Record<string, CodigoError> = {
  montoClp: "MONTO_INVALIDO",
  compradorRut: "RUT_INVALIDO",
  vendedorRut: "RUT_INVALIDO",
  cuenta: "CUENTA_INVALIDA",
  k: "CLAVE_INVALIDA",
  token: "QR_INVALIDO",
};

/**
 * Lee y valida el cuerpo JSON. Si no calza, lanza un ErrorEscudo con el código más cercano al campo.
 * `codigoGeneral` se usa para campos sin código propio (título, email).
 */
export async function leerCuerpo<T extends z.ZodType>(
  req: Request,
  esquema: T,
  codigoGeneral: CodigoError,
): Promise<z.infer<T>> {
  let json: unknown;
  try {
    json = await req.json();
  } catch {
    json = {};
  }
  const r = esquema.safeParse(json);
  if (r.success) return r.data;
  const problema = r.error.issues[0];
  const campo = String(problema?.path[0] ?? "");
  const codigo = CODIGO_POR_CAMPO[campo] ?? codigoGeneral;
  throw new ErrorEscudo(codigo, `Revisa el dato "${problema?.path.join(".") || "cuerpo"}": ${problema?.message ?? "no es válido"}.`);
}

// ---------- Esquemas ----------

export const esquemaCrear = z.object({
  titulo: z.string().trim().min(1, "escribe qué se vende").max(80),
  montoClp: z.number().int(),
  compradorRut: z.string().min(3),
  compradorEmail: z.email("correo no válido"),
  vendedorRut: z.string().min(3),
});

export const esquemaClave = z.object({ k: z.string().min(1, "falta la clave del link") });

export const esquemaCuenta = z.object({
  titular: z.string().trim().min(1, "falta el titular").max(100),
  rut: z.string().min(3),
  codigoBanco: z.string().min(1),
  tipo: z.union([z.literal(1), z.literal(2), z.literal(3)]),
  numero: z.string().regex(/^\d{1,12}$/, "solo dígitos, máximo 12"),
});

export const esquemaAceptar = esquemaClave.extend({
  vendedorEmail: z.email("correo no válido"),
  cuenta: esquemaCuenta,
});

export const esquemaLiberar = esquemaClave.extend({ token: z.string().min(1, "falta el código del QR").max(40) });

/** El vendedor arma el link de venta: datos de la venta, su correo, su cuenta y (opcional) la declaración de venta ocasional. */
export const esquemaVenta = esquemaCrear.extend({
  vendedorEmail: z.email("correo no válido"),
  cuenta: esquemaCuenta,
  declara: z.boolean().optional(),
});
