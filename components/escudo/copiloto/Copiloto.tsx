"use client";

// Copiloto Pyme · pantalla completa. ÚNICO lugar donde se elige el cliente:
// cliente real y BotonVoz de Clemente conectados (integración).

import { useEffect, useState } from "react";
import type { ClienteCopiloto, PaqueteCopiloto } from "@/lib/escudo/copiloto/contratos";
import { clienteCopilotoReal } from "@/lib/escudo/copiloto/cliente";
import { Aviso, BotonEnlace, Cargando, Tarjeta, Titulo } from "../ui";
import { CalendarioTributario } from "./CalendarioTributario";
import { BotonEscuchar, BotonVoz } from "./BotonVoz";
import { Chat } from "./Chat";
import { ResumenSemanal } from "./ResumenSemanal";
import { RutaFormalizacion } from "./RutaFormalizacion";

const cliente: ClienteCopiloto = clienteCopilotoReal;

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

  const volver = `/escudo/ventas?codigo=${encodeURIComponent(codigo)}&k=${encodeURIComponent(k)}`;

  return (
    <div className="space-y-4">
      <Tarjeta>
        <Titulo sub="Te explico qué te toca, cuánto y cuándo, en palabras simples.">🧭 Tu copiloto Pyme</Titulo>
        <p className="text-sm text-slate-500">Periodo {paquete.resumen.periodo}. Solo leo y explico: no muevo plata ni cambio nada.</p>
      </Tarjeta>
      <Chat cliente={cliente} codigo={codigo} k={k} botonVoz={(alTranscribir) => <BotonVoz alTranscribir={alTranscribir} />} />
      <RutaFormalizacion ruta={paquete.ruta} />
      <CalendarioTributario calendario={paquete.calendario} resumen={paquete.resumen} />
      <ResumenSemanal resumen={paquete.resumen} botonVoz={(texto) => <BotonEscuchar texto={texto} etiqueta="🔊 Escuchar resumen" />} />
      <BotonEnlace href={volver} variante="secundario">
        Volver a Mis ventas
      </BotonEnlace>
    </div>
  );
}
