"use client";

// Copiloto Pyme · pantalla completa. ÚNICO lugar donde se elige el cliente:
// cliente real y BotonVoz de Clemente conectados (integración).

import { useEffect, useState } from "react";
import type { ClienteCopiloto, PaqueteCopiloto } from "@/lib/escudo/copiloto/contratos";
import { clienteCopilotoReal } from "@/lib/escudo/copiloto/cliente";
import { formatoClp } from "@/lib/escudo/cliente/mensajes";
import { Aviso, BotonEnlace, Cargando } from "../ui";
import { BotonEscuchar, BotonVoz } from "./BotonVoz";
import { CalendarioTributario } from "./CalendarioTributario";
import { Chat } from "./Chat";
import { ResumenSemanal } from "./ResumenSemanal";
import { RutaFormalizacion } from "./RutaFormalizacion";

const cliente: ClienteCopiloto = clienteCopilotoReal;

function Dato({ etiqueta, valor, nota }: { etiqueta: string; valor: string; nota?: string }) {
  return (
    <div className="rounded-2xl bg-white/12 p-4 ring-1 ring-white/20">
      <p className="text-xs font-semibold uppercase tracking-wide text-indigo-100">{etiqueta}</p>
      <p className="mt-1 text-2xl font-bold tracking-tight text-white">{valor}</p>
      {nota && <p className="mt-0.5 text-xs text-indigo-100">{nota}</p>}
    </div>
  );
}

export function Copiloto({ codigo, k }: { codigo: string; k: string }) {
  const [paquete, setPaquete] = useState<PaqueteCopiloto | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!codigo || !k) return;
    cliente
      .resumen(codigo, k)
      .then(setPaquete)
      .catch(() => setError(true));
  }, [codigo, k]);

  if (!codigo || !k) return <Aviso tipo="error" titulo="Falta el link">Abre esta página desde "Mis ventas".</Aviso>;
  if (error) return <Aviso tipo="error">No pude cargar tus datos. Vuelve a intentar.</Aviso>;
  if (!paquete) return <Cargando />;

  const r = paquete.resumen;
  const volver = `/escudo/ventas?codigo=${encodeURIComponent(codigo)}&k=${encodeURIComponent(k)}`;

  return (
    <div className="space-y-5">
      <section className="aparecer rounded-3xl bg-gradient-to-br from-indigo-700 to-violet-700 p-6 text-white shadow-xl shadow-indigo-900/20 md:p-8">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="text-3xl font-bold tracking-tight md:text-4xl">🧭 Tu copiloto Pyme</h1>
            <p className="mt-2 max-w-xl text-indigo-100">Te explico qué te toca, cuánto y cuándo, en palabras simples. Solo leo y explico: no muevo plata ni cambio nada.</p>
          </div>
          <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-semibold ring-1 ring-white/25">Periodo {r.periodo}</span>
        </div>
        <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-4">
          <Dato etiqueta="Vendido este mes" valor={formatoClp(r.mes.montoClp)} nota={`${r.mes.ventas} ${r.mes.ventas === 1 ? "venta" : "ventas"}`} />
          <Dato etiqueta="IVA estimado" valor={formatoClp(r.ivaEstimadoClp)} nota="orientativo" />
          <Dato etiqueta="Te quedan" valor={r.techo ? formatoClp(r.techo.quedaMontoClp) : "Sin techo"} nota={r.techo ? `y ${r.techo.quedanVentas} venta(s) este mes` : "eres Pyme"} />
          <Dato etiqueta="Esta semana" valor={formatoClp(r.semana.montoClp)} nota={`${r.semana.ventas} ${r.semana.ventas === 1 ? "venta" : "ventas"}`} />
        </div>
      </section>

      <div className="grid items-start gap-5 lg:grid-cols-[1.25fr_1fr]">
        <Chat cliente={cliente} codigo={codigo} k={k} botonVoz={(alTranscribir) => <BotonVoz alTranscribir={alTranscribir} />} />
        <div className="space-y-5">
          <RutaFormalizacion ruta={paquete.ruta} />
          <CalendarioTributario calendario={paquete.calendario} resumen={r} />
          <ResumenSemanal resumen={r} botonVoz={(texto) => <BotonEscuchar texto={texto} etiqueta="🔊 Escuchar resumen" />} />
        </div>
      </div>

      <div className="mx-auto w-full max-w-sm">
        <BotonEnlace href={volver} variante="secundario">
          Volver a Mis ventas
        </BotonEnlace>
      </div>
    </div>
  );
}
