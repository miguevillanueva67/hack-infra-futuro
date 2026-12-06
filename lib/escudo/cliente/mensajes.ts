// Mensajes en palabras simples para cada error del contrato.

import type { CodigoError, EstadoOrden } from "@/lib/escudo/contratos";
import { ErrorCliente } from "./tipos";

const MENSAJES: Record<CodigoError | "RED", string> = {
  RUT_INVALIDO: "Ese RUT no es válido. Revisa el número y el dígito verificador.",
  MISMO_RUT: "El comprador y el vendedor no pueden ser la misma persona.",
  MONTO_INVALIDO: "Revisa el monto: está fuera de los límites permitidos.",
  CUENTA_NO_COINCIDE: "La cuenta debe estar a nombre de tu mismo RUT. Así nadie puede desviar la plata a un tercero.",
  CUENTA_INVALIDA: "Revisa los datos de la cuenta: número solo con dígitos (máximo 12) y un banco de la lista.",
  LIMITE_C2C: "Superaste el límite de venta ocasional. Para seguir vendiendo, pasa a Modo Pyme.",
  ESTADO_INVALIDO: "Esta acción ya no se puede hacer: la orden cambió de estado.",
  CLAVE_INVALIDA: "Este link no corresponde a la orden. Pide el link correcto.",
  QR_INVALIDO: "Ese código no corresponde a esta compra. Revísalo con el comprador.",
  QR_EXPIRADO: "El QR expiró. Pide al comprador que genere uno nuevo.",
  PAGADOR_DISTINTO: "Este pago lo hizo otro RUT; la plata no se liberará.",
  NO_EXISTE: "No encontramos esta orden. Revisa que el link esté completo.",
  PROVEEDOR_FALLO: "Payku no respondió. Espera un momento e inténtalo otra vez.",
  RED: "No pudimos conectarnos. Revisa tu internet e inténtalo otra vez.",
  // Versión 2
  DECLARACION_REQUERIDA: "Para vender en modo ocasional, marca la declaración de que vendes algo tuyo y usado de vez en cuando.",
  DATOS_PYME_INVALIDOS: "Revisa los datos de tu inicio de actividades: RUT válido, giro y una fecha que no sea futura.",
  YA_ES_PYME: "Ya estás en Modo Pyme.",
  VERIFICACION_PENDIENTE: "Te falta un paso anterior del Modo Pyme.",
  V2_APAGADA: "Esta función no está activa.",
  RIESGO_ALTO: "Detectamos señales de posible fraude en esta operación y la frenamos para protegerte. Si es un error, contáctanos.",
  DEMASIADOS_INTENTOS: "Hubo demasiados códigos equivocados. Por seguridad, espera 15 minutos y pide al comprador un QR nuevo.",
};

export function mensajeDeError(e: unknown): { codigo: string; texto: string } {
  if (e instanceof ErrorCliente) return { codigo: e.codigo, texto: MENSAJES[e.codigo] ?? e.message };
  return { codigo: "DESCONOCIDO", texto: "Algo salió mal. Inténtalo otra vez." };
}

export function codigoDeError(e: unknown): string | undefined {
  return e instanceof ErrorCliente ? e.codigo : undefined;
}

export const ESTADOS_FINALES: EstadoOrden[] = ["PAID_OUT", "REJECTED_BY_SELLER", "EXPIRED", "CANCELLED", "REFUNDED"];

export function formatoClp(monto: number): string {
  return "$" + Math.round(monto).toLocaleString("es-CL");
}

export function formatoFecha(iso?: string): string {
  if (!iso) return "";
  return new Date(iso).toLocaleString("es-CL", { dateStyle: "medium", timeStyle: "short" });
}
