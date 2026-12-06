// Versión 2 · Verificador de links, compartido por la página /escudo/verificar y el MCP (herramienta verificar_link).
// Nunca devuelve la frase de seguridad, ni claves, ni RUT completos.

import type { Verificacion } from "../contratos-v2";
import { crearRepositorioArchivo } from "../ordenes/repositorio";
import { servicioAntifraudeApp } from "./app";
import { codigoDesdeTexto, dominioAjeno } from "./riesgo";

export type ResultadoVerificacion = Verificacion & { fraseCoincide?: boolean };

/** Nuestros dominios: el de ESCUDO_URL_BASE (el de los links que se mandan) y los que se agreguen (ej. el de la página). */
export function hostsPropios(extra: (string | null | undefined)[] = []): string[] {
  const hosts = [...extra];
  try {
    hosts.push(new URL(process.env.ESCUDO_URL_BASE || "http://localhost:3000").host);
  } catch {
    /* ESCUDO_URL_BASE mal escrita: se usan solo los extra */
  }
  return hosts.filter((h): h is string => Boolean(h)).map((h) => h.toLowerCase());
}

/** ¿Es real este link o código? Si el link es de otro sitio, se avisa y no se dan más datos de la compra. */
export function verificarTexto(texto: string, frase: string | undefined, hosts: string[]): ResultadoVerificacion {
  const codigo = codigoDesdeTexto(texto);
  const orden = codigo ? crearRepositorioArchivo().obtener(codigo) : undefined;
  const ajeno = dominioAjeno(texto, hosts);
  if (ajeno) return { existe: Boolean(orden), dominioAjeno: ajeno };
  return servicioAntifraudeApp().verificar(orden, frase);
}

export type Veredicto = "LINK_DE_OTRO_SITIO" | "NO_EXISTE" | "REAL_PLATA_RETENIDA" | "REAL_SIN_PLATA_RETENIDA";

/** Veredicto en una palabra y un consejo simple, para que un agente (bot, asistente de voz) lo diga tal cual. */
export function resumirParaAgente(v: ResultadoVerificacion): { veredicto: Veredicto; consejo: string } {
  if (v.dominioAjeno) {
    return {
      veredicto: "LINK_DE_OTRO_SITIO",
      consejo: `Este link no es del Escudo de Pago: es del sitio ${v.dominioAjeno}. No lo abras, no pagues ni entregues nada.${
        v.existe ? " El código sí es de una compra real: entra solo desde el link original del Escudo." : ""
      }`,
    };
  }
  if (!v.existe) {
    return { veredicto: "NO_EXISTE", consejo: "No existe ninguna compra protegida con ese código. No pagues ni entregues nada: puede ser una estafa." };
  }
  const frase =
    v.fraseCoincide === false ? " Ojo: la frase de seguridad NO coincide; desconfía." : v.fraseCoincide === true ? " La frase de seguridad coincide." : "";
  if (v.pagoRetenido) {
    return { veredicto: "REAL_PLATA_RETENIDA", consejo: `Link real y la plata está retenida. El vendedor puede entregar y pedir el QR al comprador.${frase}` };
  }
  return {
    veredicto: "REAL_SIN_PLATA_RETENIDA",
    consejo: `Link real, pero la plata NO está retenida. No entregues nada todavía, aunque te muestren un comprobante.${frase}`,
  };
}
