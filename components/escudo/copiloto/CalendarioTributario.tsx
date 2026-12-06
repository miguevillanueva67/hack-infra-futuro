// Copiloto Pyme · calendario tributario con el IVA estimado del mes.

import type { FechaTributaria, ResumenPyme } from "@/lib/escudo/copiloto/contratos";
import { formatoClp } from "@/lib/escudo/cliente/mensajes";
import { Fila, Tarjeta } from "../ui";

function cuando(dias: number) {
  if (dias <= 0) return "¡Es hoy!";
  if (dias === 1) return "Mañana";
  return `En ${dias} días`;
}

export function CalendarioTributario({ calendario, resumen }: { calendario: FechaTributaria[]; resumen: ResumenPyme }) {
  return (
    <Tarjeta className="space-y-4">
      <h2 className="text-xl font-bold text-slate-900">Calendario tributario</h2>
      <div>
        <Fila etiqueta="Vendido este mes" valor={formatoClp(resumen.mes.montoClp)} />
        <Fila etiqueta="IVA estimado (orientativo)" valor={formatoClp(resumen.ivaEstimadoClp)} fuerte />
      </div>
      {calendario.length === 0 && <p className="text-slate-600">No hay fechas próximas.</p>}
      <ul className="space-y-3">
        {calendario.map((f) => (
          <li key={f.fecha + f.titulo} className="rounded-2xl bg-slate-50 p-3 ring-1 ring-slate-200/70">
            <div className="flex items-start justify-between gap-2">
              <p className="font-semibold text-slate-900">{f.titulo}</p>
              <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold ${f.diasQueFaltan <= 5 ? "bg-amber-100 text-amber-800" : "bg-indigo-100 text-indigo-800"}`}>
                {cuando(f.diasQueFaltan)}
              </span>
            </div>
            <p className="text-sm text-slate-500">{f.fecha}</p>
            <p className="mt-1 text-sm leading-relaxed text-slate-600">{f.detalle}</p>
            <a href={f.fuente.url} target="_blank" rel="noreferrer" className="mt-1 inline-block text-xs text-slate-500 underline decoration-slate-300 hover:text-indigo-700">
              {f.fuente.nombre}
            </a>
          </li>
        ))}
      </ul>
    </Tarjeta>
  );
}
