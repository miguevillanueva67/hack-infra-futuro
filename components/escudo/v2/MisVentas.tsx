"use client";

// Versión 2 · "Mis ventas": conciliación del mes del vendedor, con descarga en CSV.

import { useEffect, useState } from "react";
import type { EstadoOrden } from "@/lib/escudo/contratos";
import type { ResumenVentas } from "@/lib/escudo/contratos-v2";
import { escudoV2 } from "@/lib/escudo/cliente/v2";
import { formatoClp, formatoFecha, mensajeDeError } from "@/lib/escudo/cliente/mensajes";
import { Aviso, BotonEnlace, Cargando, Fila, Tarjeta, Titulo } from "../ui";

const ESTADOS: Record<EstadoOrden, string> = {
  CREATED: "Por aceptar",
  SELLER_ACCEPTED: "Aceptada",
  PAYMENT_PENDING: "Esperando pago",
  FUNDED_ESCROW: "Pagada y retenida",
  QR_VERIFIED: "Entregada",
  ESCROW_RELEASED: "Depositando",
  PAID_OUT: "Depositada",
  PAYOUT_FAILED: "Reintentando depósito",
  REJECTED_BY_SELLER: "Rechazada",
  EXPIRED: "Vencida",
  CANCELLED: "Cancelada",
  REFUND_PENDING: "Devolviendo al comprador",
  REFUNDED: "Anulada: devuelta al comprador",
};

export function MisVentas({ codigo, k }: { codigo: string; k: string }) {
  const [r, setR] = useState<ResumenVentas | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!codigo || !k) return;
    escudoV2
      .ventas(codigo, k)
      .then(setR)
      .catch((e) => setError(mensajeDeError(e).texto));
  }, [codigo, k]);

  if (!codigo || !k) return <Aviso tipo="error" titulo="Falta el link">Abre esta página desde tu link de vendedor.</Aviso>;
  if (!r) return error ? <Aviso tipo="error">{error}</Aviso> : <Cargando />;

  const esPyme = r.nivel === "PYME";
  const volver = `/escudo/v/${encodeURIComponent(codigo)}?k=${encodeURIComponent(k)}`;
  const conAnticipo = r.ventas.filter((v) => v.anticipoIvaPendiente).length;

  const dato = (etiqueta: string, valor: string | number, nota?: string) => (
    <div className="rounded-2xl bg-white/12 p-4 ring-1 ring-white/20">
      <p className="text-xs font-semibold uppercase tracking-wide text-indigo-100">{etiqueta}</p>
      <p className="mt-1 text-2xl font-bold tracking-tight text-white">{valor}</p>
      {nota && <p className="mt-0.5 text-xs text-indigo-100">{nota}</p>}
    </div>
  );

  return (
    <div className="space-y-5">
      <section className="aparecer rounded-3xl bg-gradient-to-br from-indigo-700 to-violet-700 p-6 text-white shadow-xl shadow-indigo-900/20 md:p-8">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="text-3xl font-bold tracking-tight md:text-4xl">Mis ventas</h1>
            <p className="mt-2 text-indigo-100">{esPyme ? "🏪 Modo Pyme" : "Venta ocasional"} · Periodo {r.periodo}</p>
          </div>
          <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-semibold ring-1 ring-white/25">Depositadas este mes</span>
        </div>
        <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-4">
          {dato("Ventas", r.totales.ventas)}
          {dato("Monto", formatoClp(r.totales.montoClp))}
          {dato("Comisión", formatoClp(r.totales.comisionClp))}
          {dato("Recibiste", formatoClp(r.totales.netoVendedorClp))}
        </div>
      </section>

      <div className="grid items-start gap-5 lg:grid-cols-[1.4fr_1fr]">
        <Tarjeta className="space-y-2">
          <p className="text-sm font-semibold text-slate-500">Órdenes del mes</p>
          {r.ventas.length === 0 && <p className="text-slate-600">Aún no tienes ventas este mes.</p>}
          <ul className="divide-y divide-slate-100">
            {r.ventas.map((v) => (
              <li key={v.codigo} className="py-3">
                <div className="flex justify-between gap-2">
                  <span className="font-medium text-slate-900">{v.titulo}</span>
                  <span className="font-semibold text-slate-900">{formatoClp(v.montoClp)}</span>
                </div>
                <div className="flex justify-between gap-2 text-sm text-slate-500">
                  <span>
                    {v.codigo} · {formatoFecha(v.creadaEn)}
                  </span>
                  <span className="shrink-0">{ESTADOS[v.estado as EstadoOrden] ?? v.estado}</span>
                </div>
                {v.anticipoIvaPendiente && <span className="mt-1 inline-block rounded-full bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-800">Anticipo de IVA pendiente</span>}
              </li>
            ))}
          </ul>
        </Tarjeta>

        <div className="space-y-5">
          <Tarjeta className="space-y-1">
            <p className="pb-1 text-sm font-semibold text-slate-500">Tu situación</p>
            <Fila etiqueta="Nivel" valor={esPyme ? "🏪 Modo Pyme" : "Venta ocasional"} />
            {esPyme ? (
              r.cumplimiento && (
                <Fila
                  etiqueta="Situación tributaria"
                  valor={`${r.cumplimiento.estado === "AL_DIA" ? "Al día" : "No al día"} · ${r.cumplimiento.semestre}`}
                />
              )
            ) : (
              <>
                <Fila etiqueta="Declaración" valor={r.declaracionNoObligado ? formatoFecha(r.declaracionNoObligado.aceptadaEn) : "Pendiente"} />
                <Fila etiqueta="Uso del mes" valor={`${r.uso.ventas} de ${r.uso.limiteVentas} ventas`} />
                <Fila etiqueta="Monto del mes" valor={`${formatoClp(r.uso.montoClp)} de ${formatoClp(r.uso.limiteMontoClp)}`} />
              </>
            )}
          </Tarjeta>

          {conAnticipo > 0 && (
            <Aviso tipo="alerta" titulo="Anticipo de IVA pendiente">
              {conAnticipo === 1 ? "1 venta tiene" : `${conAnticipo} ventas tienen`} anticipo de IVA pendiente porque tu situación con el SII no está al día.
            </Aviso>
          )}

          <BotonEnlace href={`/escudo/copiloto?codigo=${encodeURIComponent(codigo)}&k=${encodeURIComponent(k)}`}>🧭 Hablar con mi copiloto</BotonEnlace>
          <BotonEnlace href={escudoV2.urlCsv(codigo, k)} download variante="secundario">
            Descargar CSV
          </BotonEnlace>
          <BotonEnlace href={volver} variante="secundario">
            Volver a la venta
          </BotonEnlace>
        </div>
      </div>
    </div>
  );
}
