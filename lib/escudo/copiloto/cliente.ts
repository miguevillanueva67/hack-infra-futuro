// Copiloto Pyme · cliente REAL (integración). Llama a las rutas de la API del Escudo.
// Mismo formato de respuesta que el resto: { ok, data } o { ok:false, error }.

import type { RespuestaApi } from "../contratos";
import { ErrorCliente } from "../cliente/tipos";
import {
  RUTAS_COPILOTO,
  type ClienteCopiloto,
  type PaqueteCopiloto,
  type RespuestaCopiloto,
  type ResultadoVoz,
} from "./contratos";

async function pedir<T>(ruta: string, cuerpo?: unknown): Promise<T> {
  let res: Response;
  try {
    res = await fetch(ruta, {
      method: cuerpo === undefined ? "GET" : "POST",
      headers: cuerpo === undefined ? undefined : { "Content-Type": "application/json" },
      body: cuerpo === undefined ? undefined : JSON.stringify(cuerpo),
      cache: "no-store",
    });
  } catch {
    throw new ErrorCliente("RED", "No pudimos conectarnos. Revisa tu internet e inténtalo otra vez.");
  }
  let json: RespuestaApi<T>;
  try {
    json = (await res.json()) as RespuestaApi<T>;
  } catch {
    throw new ErrorCliente("RED", `El servidor respondió algo inesperado (código ${res.status}).`);
  }
  if (!json.ok) throw new ErrorCliente(json.error.codigo, json.error.mensaje);
  return json.data;
}

export const clienteCopilotoReal: ClienteCopiloto = {
  resumen: (codigo, k) =>
    pedir<PaqueteCopiloto>(`${RUTAS_COPILOTO.resumen}?codigo=${encodeURIComponent(codigo)}&k=${encodeURIComponent(k)}`),
  chat: (codigo, k, mensajes) => pedir<RespuestaCopiloto>(RUTAS_COPILOTO.chat, { codigo, k, mensajes }),
  async voz(texto): Promise<ResultadoVoz> {
    // El audio real lo reproduce BotonEscuchar; aquí solo se pide y se avisa el modo.
    const res = await fetch(RUTAS_COPILOTO.voz, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ texto }),
    });
    if ((res.headers.get("content-type") ?? "").includes("audio")) {
      return { modo: "AUDIO", url: URL.createObjectURL(await res.blob()) };
    }
    return { modo: "NAVEGADOR" };
  },
};
