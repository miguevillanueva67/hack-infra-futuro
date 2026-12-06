"use client";

// Versión 2 en la pantalla "¿Aceptas la venta?": declaración del Nivel 1 y uso del mes.
// Solo se muestra con NEXT_PUBLIC_ESCUDO_V2=1. Con el interruptor apagado, useVendedorV2 no pide nada.

import { useEffect, useState } from "react";
import { PAGINAS_V2, TEXTO_DECLARACION, type RespuestaVendedor } from "@/lib/escudo/contratos-v2";
import { escudoV2 } from "@/lib/escudo/cliente/v2";
import { formatoClp } from "@/lib/escudo/cliente/mensajes";
import { v2Activa } from "@/lib/escudo/v2/interruptor";
import { BotonEnlace } from "../ui";

/** Perfil y uso del mes del vendedor (null si la v2 está apagada o aún no carga). */
export function useVendedorV2(codigo: string, k: string): RespuestaVendedor | null {
  const [datos, setDatos] = useState<RespuestaVendedor | null>(null);
  useEffect(() => {
    if (!v2Activa()) return;
    let vivo = true;
    escudoV2
      .vendedor(codigo, k)
      .then((d) => vivo && setDatos(d))
      .catch(() => undefined);
    return () => {
      vivo = false;
    };
  }, [codigo, k]);
  return datos;
}

/** ¿Hay que marcar la declaración antes de aceptar? (con la v2 activa, salvo Pyme o ya declarada). */
export function necesitaDeclaracion(datos: RespuestaVendedor | null): boolean {
  if (!v2Activa()) return false;
  return !(datos?.perfil.nivel === "PYME" || datos?.perfil.declaracionNoObligado);
}

export function PanelVendedorV2({
  codigo,
  k,
  datos,
  declara,
  setDeclara,
}: {
  codigo: string;
  k: string;
  datos: RespuestaVendedor | null;
  declara: boolean;
  setDeclara: (v: boolean) => void;
}) {
  if (!v2Activa()) return null;
  const esPyme = datos?.perfil.nivel === "PYME";
  const uso = datos?.uso;

  return (
    <div className="space-y-3 rounded-xl bg-slate-50 p-3 ring-1 ring-slate-200">
      {esPyme ? (
        <p className="text-base font-semibold text-emerald-800">🏪 Modo Pyme · sin límite de ventas</p>
      ) : (
        uso && (
          <p className="text-base text-slate-800">
            Te quedan <b>{uso.quedanVentas}</b> ventas ocasionales este mes{" "}
            <span className="text-slate-500">
              (llevas {uso.ventas} de {uso.limiteVentas}, {formatoClp(uso.montoClp)} de {formatoClp(uso.limiteMontoClp)}).
            </span>
          </p>
        )
      )}
      {necesitaDeclaracion(datos) && (
        <label className="flex items-start gap-3 text-sm text-slate-700">
          <input type="checkbox" className="mt-1 h-5 w-5 shrink-0" checked={declara} onChange={(e) => setDeclara(e.target.checked)} />
          <span>{TEXTO_DECLARACION}</span>
        </label>
      )}
      {!esPyme && (
        <a href={PAGINAS_V2.pyme(codigo, k)} className="block text-sm text-indigo-700 underline">
          ¿Vendes seguido o tienes un negocio? Pasa a Modo Pyme
        </a>
      )}
    </div>
  );
}

/** Botón "Pasar a Modo Pyme" para el aviso de límite superado. */
export function BotonPasarAPyme({ codigo, k }: { codigo: string; k: string }) {
  if (!v2Activa()) return null;
  return (
    <div className="mt-3">
      <BotonEnlace href={PAGINAS_V2.pyme(codigo, k)}>Pasar a Modo Pyme</BotonEnlace>
    </div>
  );
}

/** Enlace "Mis ventas" bajo el comprobante. */
export function EnlaceMisVentas({ codigo, k }: { codigo: string; k: string }) {
  if (!v2Activa()) return null;
  return (
    <BotonEnlace href={PAGINAS_V2.ventas(codigo, k)} variante="secundario">
      📊 Mis ventas del mes
    </BotonEnlace>
  );
}
