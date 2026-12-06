"use client";

import { useState } from "react";

type Estado = "pendiente" | "pagado" | "rechazado";

export function FormularioPago(props: { pagoId: string; estadoInicial: Estado; pagadorPermitido: string; volver?: string }) {
  const [rut, setRut] = useState("");
  const [estado, setEstado] = useState<Estado>(props.estadoInicial);
  const [mensaje, setMensaje] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  async function pagar(e: React.FormEvent) {
    e.preventDefault();
    setEnviando(true);
    setMensaje(null);
    try {
      const r = await fetch("/api/escudo/simulador/pagar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pagoId: props.pagoId, pagadorRut: rut }),
      });
      const json = await r.json();
      if (!json.ok) {
        setMensaje(json.error?.mensaje ?? "No se pudo pagar.");
        return;
      }
      setEstado(json.data.estado);
      if (json.data.estado === "pagado" && props.volver) {
        setTimeout(() => window.location.assign(props.volver!), 1200);
      }
    } catch {
      setMensaje("No se pudo conectar con el simulador.");
    } finally {
      setEnviando(false);
    }
  }

  if (estado === "pagado") {
    return (
      <div className="rounded-xl border-2 border-green-500 bg-green-50 p-4 text-center">
        <p className="text-lg font-bold text-green-800">Pago aprobado ✓</p>
        <p className="text-sm text-green-800">La plata queda retenida hasta la entrega.</p>
        {props.volver && (
          <a className="mt-3 inline-block font-semibold text-green-900 underline" href={props.volver}>
            Volver a la orden
          </a>
        )}
      </div>
    );
  }

  return (
    <form onSubmit={pagar} className="flex flex-col gap-3">
      {estado === "rechazado" && (
        <div className="rounded-xl border-2 border-red-500 bg-red-50 p-3 text-sm text-red-800">
          <p className="font-bold">Pago bloqueado</p>
          <p>Este cobro solo lo puede pagar el RUT {props.pagadorPermitido}.</p>
        </div>
      )}
      <label className="flex flex-col gap-1 text-sm font-medium">
        RUT de quien paga
        <input
          className="rounded-lg border px-3 py-3 text-base"
          placeholder="12.345.678-5"
          value={rut}
          onChange={(e) => setRut(e.target.value)}
          inputMode="text"
          autoComplete="off"
          required
        />
      </label>
      {mensaje && <p className="text-sm text-red-700">{mensaje}</p>}
      <button
        type="submit"
        disabled={enviando}
        className="rounded-lg bg-blue-600 py-3 text-base font-semibold text-white disabled:opacity-60"
      >
        {enviando ? "Pagando…" : "Pagar (simulado)"}
      </button>
    </form>
  );
}
