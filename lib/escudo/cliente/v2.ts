// Cliente de la API v2 (Modo Pyme y declaración). Solo lo usan las pantallas cuando
// NEXT_PUBLIC_ESCUDO_V2=1. Mismo formato de respuesta que la v1: { ok, data } o { ok:false, error }.

import type { RespuestaApi } from "@/lib/escudo/contratos";
import type { DatosPyme, IdentidadEntrega, NivelRiesgo, PerfilVendedor, RespuestaVendedor, ResumenVentas, Verificacion } from "@/lib/escudo/contratos-v2";
import { ErrorCliente } from "./tipos";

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

const base = "/api/escudo/v2";
const q = (codigo: string, k: string) => `codigo=${encodeURIComponent(codigo)}&k=${encodeURIComponent(k)}`;

export const escudoV2 = {
  vendedor: (codigo: string, k: string) => pedir<RespuestaVendedor>(`${base}/vendedor?${q(codigo, k)}`),
  declarar: (codigo: string, k: string) => pedir<{ perfil: PerfilVendedor }>(`${base}/declaracion`, { codigo, k }),
  solicitarPyme: (codigo: string, k: string, datos: DatosPyme) =>
    pedir<{ perfil: PerfilVendedor }>(`${base}/pyme/solicitar`, { codigo, k, datos }),
  revisarCumplimiento: (codigo: string, k: string) => pedir<{ perfil: PerfilVendedor }>(`${base}/pyme/cumplimiento`, { codigo, k }),
  verificar: (codigo: string, k: string) => pedir<{ perfil: PerfilVendedor }>(`${base}/pyme/verificar`, { codigo, k }),
  ventas: (codigo: string, k: string) => pedir<ResumenVentas>(`${base}/ventas?${q(codigo, k)}`),
  urlCsv: (codigo: string, k: string) => `${base}/ventas/csv?${q(codigo, k)}`,
  // Antifraude
  seguridad: (codigo: string, k: string) =>
    pedir<{ frase: string; riesgo: NivelRiesgo; modoPago?: { cobro: string; retencion: string }; identidad?: IdentidadEntrega }>(`${base}/seguridad?${q(codigo, k)}`),
  noEsLaPersona: (codigo: string, k: string) => pedir<{ registrado: boolean }>(`${base}/entrega/no-es`, { codigo, k }),
  verificarLink: (texto: string, frase?: string) =>
    pedir<Verificacion & { fraseCoincide?: boolean }>(
      `${base}/verificar?texto=${encodeURIComponent(texto)}${frase ? `&frase=${encodeURIComponent(frase)}` : ""}`,
    ),
};
