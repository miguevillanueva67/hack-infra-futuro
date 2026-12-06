// Versión 2 · Verificador de links, compartido por la página /escudo/verificar y el MCP (herramienta verificar_link).
// Nunca devuelve la frase de seguridad, ni claves, ni RUT completos.

import type { Verificacion } from "../contratos-v2";
import { crearRepositorioArchivo } from "../ordenes/repositorio";
import { servicioAntifraudeApp } from "./app";
import { consejoVerificacion, type Veredicto } from "./consejos";
import { codigoDesdeTexto, dominioAjeno } from "./riesgo";

export type { Veredicto } from "./consejos";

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

/** Veredicto en una palabra y un consejo simple, para que un agente (bot, asistente de voz) lo diga tal cual. */
export function resumirParaAgente(v: ResultadoVerificacion): { veredicto: Veredicto; consejo: string } {
  const { veredicto, consejo } = consejoVerificacion(v);
  return { veredicto, consejo };
}
