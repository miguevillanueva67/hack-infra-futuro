"use client";

// Copiloto Pyme · resumen de la semana. El audio lo pone Clemente (BotonVoz); mientras, se lee con la voz del navegador.

import { useState, type ReactNode } from "react";
import type { ResumenPyme } from "@/lib/escudo/copiloto/contratos";
import { formatoClp } from "@/lib/escudo/cliente/mensajes";
import { Boton, BotonEnlace, Tarjeta } from "../ui";

/** Frase del resumen. Clemente tiene la definitiva (textoResumenSemanal en voz.ts); esta es la de las pantallas. */
export function fraseResumen(r: ResumenPyme): string {
  const ventas = `${r.semana.ventas} ${r.semana.ventas === 1 ? "venta" : "ventas"}`;
  const techo = r.techo ? ` Te quedan ${formatoClp(r.techo.quedaMontoClp)} antes del techo.` : "";
  return `Esta semana vendiste ${formatoClp(r.semana.montoClp)} en ${ventas}.${techo} Tu IVA estimado del mes es ${formatoClp(r.ivaEstimadoClp)}.`;
}

export function ResumenSemanal({ resumen, botonVoz }: { resumen: ResumenPyme; botonVoz?: (texto: string) => ReactNode }) {
  const [leyendo, setLeyendo] = useState(false);
  const frase = fraseResumen(resumen);

  function escuchar() {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const voz = new SpeechSynthesisUtterance(frase);
    voz.lang = "es-CL";
    voz.onend = () => setLeyendo(false);
    voz.onerror = () => setLeyendo(false);
    setLeyendo(true);
    window.speechSynthesis.speak(voz);
  }

  return (
    <Tarjeta className="space-y-4">
      <h2 className="text-xl font-bold text-slate-900">Resumen de la semana</h2>
      <p className="rounded-2xl bg-indigo-50 p-4 text-base leading-relaxed text-indigo-950 ring-1 ring-indigo-200">{frase}</p>
      {botonVoz ? (
        botonVoz(frase)
      ) : (
        <Boton variante="secundario" onClick={escuchar} disabled={leyendo}>
          {leyendo ? "Escuchando…" : "🔊 Escuchar resumen"}
        </Boton>
      )}
      <BotonEnlace variante="whatsapp" href={`https://wa.me/?text=${encodeURIComponent(frase)}`} target="_blank" rel="noreferrer">
        Compartir por WhatsApp
      </BotonEnlace>
    </Tarjeta>
  );
}
