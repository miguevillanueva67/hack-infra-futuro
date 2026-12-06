"use client";

// Versión 2 · Antifraude en las pantallas de la orden: frase de seguridad, aviso antiestafa,
// aviso de riesgo y confirmación de identidad antes del QR (contra la triangulación).
// Con NEXT_PUBLIC_ESCUDO_V2 apagado no se pide nada y no se muestra nada (ConfirmarIdentidad muestra el QR directo).

import { useEffect, useState, type ReactNode } from "react";
import type { IdentidadEntrega, NivelRiesgo } from "@/lib/escudo/contratos-v2";
import type { EstadoOrden } from "@/lib/escudo/contratos";
import { escudoV2 } from "@/lib/escudo/cliente/v2";
import { mensajeDeError } from "@/lib/escudo/cliente/mensajes";
import { v2Activa } from "@/lib/escudo/v2/interruptor";
import { urlPagoPermitida } from "@/lib/escudo/v2/riesgo";
import { Aviso, Boton } from "../ui";

type Seguridad = { frase: string; riesgo: NivelRiesgo; modoPago?: { cobro: string; retencion: string }; identidad?: IdentidadEntrega };

/** Frase, riesgo e identidad de la orden. Se vuelve a pedir cuando cambia el estado. */
export function useSeguridadV2(codigo: string, k: string, estado?: EstadoOrden): Seguridad | null {
  const [datos, setDatos] = useState<Seguridad | null>(null);
  useEffect(() => {
    if (!v2Activa() || !estado) return;
    let vivo = true;
    escudoV2
      .seguridad(codigo, k)
      .then((d) => vivo && setDatos(d))
      .catch(() => undefined);
    return () => {
      vivo = false;
    };
  }, [codigo, k, estado]);
  return datos;
}

/** ¿Se puede abrir este link de pago? (sin la v2, siempre sí, como en la versión 1). */
export function pagoPermitido(url: string): boolean {
  if (!v2Activa()) return true;
  return urlPagoPermitida(url, window.location.origin);
}

export function PanelSeguridad({ seguridad, rol }: { seguridad: Seguridad | null; rol: "comprador" | "vendedor" }) {
  if (!v2Activa() || !seguridad) return null;
  return (
    <div className="space-y-3">
      <div className="rounded-xl bg-indigo-50 p-3 ring-1 ring-indigo-200">
        <p className="text-sm text-indigo-900">Frase de seguridad de esta compra</p>
        <p className="font-mono text-xl font-bold tracking-wider text-indigo-950">{seguridad.frase}</p>
        <p className="mt-1 text-xs text-indigo-800">
          {rol === "vendedor" ? "El comprador" : "El vendedor"} ve la misma frase en su link. Si alguien te muestra otra, el link es falso.{" "}
          <a href="/escudo/verificar" className="underline">
            Verificar un link
          </a>
        </p>
      </div>
      {seguridad.modoPago && (
        <p className="text-center text-xs text-slate-500">
          Cobro: <b>{seguridad.modoPago.cobro}</b> · Retención: <b>{seguridad.modoPago.retencion}</b> · Sin dinero real
        </p>
      )}
      {rol === "vendedor" && (
        <Aviso tipo="alerta" titulo="Ojo con las estafas">
          El Escudo nunca te pide tu clave del banco ni que pagues algo para recibir tu plata. El único estado real del pago es el de esta
          página: no confíes en pantallazos ni comprobantes.
        </Aviso>
      )}
      {seguridad.riesgo === "MEDIO" && (
        <Aviso tipo="alerta" titulo="Operación con señales de precaución">
          Detectamos algo inusual en esta compra. Revisa bien a la otra persona antes de seguir.
        </Aviso>
      )}
    </div>
  );
}

/**
 * Antes de mostrar el QR: "¿La persona que tienes enfrente es el vendedor?".
 * Sí → muestra el QR (children). No → no muestra el QR y lo reporta.
 */
export function ConfirmarIdentidad({ codigo, k, identidad, children }: { codigo: string; k: string; identidad?: IdentidadEntrega; children: ReactNode }) {
  const [respuesta, setRespuesta] = useState<"si" | "no" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [cargando, setCargando] = useState(false);

  if (!v2Activa() || !identidad || respuesta === "si") return <>{children}</>;

  if (respuesta === "no") {
    return (
      <Aviso tipo="error" titulo="No muestres el QR">
        Tu plata sigue retenida y nadie la puede cobrar sin tu QR. Avisamos al equipo del Escudo. Si fue un error, puedes volver atrás.
        <div className="mt-3">
          <Boton variante="secundario" onClick={() => setRespuesta(null)}>
            Volver atrás
          </Boton>
        </div>
      </Aviso>
    );
  }

  return (
    <div className="space-y-3 rounded-xl bg-amber-50 p-4 ring-1 ring-amber-200">
      <p className="font-semibold text-amber-950">Antes de mostrar el QR</p>
      <p className="text-amber-950">
        El vendedor es <b>{identidad.vendedorNombre}</b>, RUT terminado en <b>{identidad.vendedorRutFinal}</b>. ¿Es la persona que tienes
        enfrente? Pídele su carnet.
      </p>
      {error && <Aviso tipo="error">{error}</Aviso>}
      <Boton onClick={() => setRespuesta("si")}>Sí, es el vendedor</Boton>
      <Boton
        variante="peligro"
        cargando={cargando}
        onClick={async () => {
          setCargando(true);
          setError(null);
          try {
            await escudoV2.noEsLaPersona(codigo, k);
            setRespuesta("no");
          } catch (e) {
            setError(mensajeDeError(e).texto);
          } finally {
            setCargando(false);
          }
        }}
      >
        No, es otra persona
      </Boton>
    </div>
  );
}
