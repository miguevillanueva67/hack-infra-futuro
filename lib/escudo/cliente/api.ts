// Cliente REAL: llama a la API del Escudo (Rol 2) según el contrato de lib/escudo/contratos.ts.

import type { RespuestaApi } from "@/lib/escudo/contratos";
import { ErrorCliente, type ClienteEscudo } from "./tipos";

async function pedir<T>(ruta: string, opciones?: { metodo?: "GET" | "POST"; cuerpo?: unknown }): Promise<T> {
  let res: Response;
  try {
    res = await fetch(ruta, {
      method: opciones?.metodo ?? "GET",
      headers: opciones?.cuerpo !== undefined ? { "Content-Type": "application/json" } : undefined,
      body: opciones?.cuerpo !== undefined ? JSON.stringify(opciones.cuerpo) : undefined,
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

const base = "/api/escudo";
const orden = (codigo: string) => `${base}/ordenes/${encodeURIComponent(codigo)}`;

export const clienteReal: ClienteEscudo = {
  falso: false,
  crearOrden: (e) => pedir(`${base}/ordenes`, { metodo: "POST", cuerpo: e }),
  crearVenta: (e) => pedir(`${base}/ordenes/venta`, { metodo: "POST", cuerpo: e }),
  reclamar: (codigo, r) => pedir(`${orden(codigo)}/reclamar`, { metodo: "POST", cuerpo: { r } }),
  obtenerOrden: (codigo, k) => pedir(`${orden(codigo)}?k=${encodeURIComponent(k)}`),
  aceptar: (codigo, k, e) => pedir(`${orden(codigo)}/aceptar`, { metodo: "POST", cuerpo: { k, ...e } }),
  rechazar: (codigo, k) => pedir(`${orden(codigo)}/rechazar`, { metodo: "POST", cuerpo: { k } }),
  sincronizar: (codigo) => pedir(`${orden(codigo)}/sincronizar`, { metodo: "POST", cuerpo: {} }),
  generarQr: (codigo, k) => pedir(`${orden(codigo)}/qr`, { metodo: "POST", cuerpo: { k } }),
  liberar: (codigo, k, token) => pedir(`${orden(codigo)}/liberar`, { metodo: "POST", cuerpo: { k, token } }),
  cancelar: (codigo, k) => pedir(`${orden(codigo)}/cancelar`, { metodo: "POST", cuerpo: { k } }),
  devolver: (codigo, k) => pedir(`${orden(codigo)}/devolver`, { metodo: "POST", cuerpo: { k } }),
  listarBancos: () => pedir(`${base}/bancos`),
};
