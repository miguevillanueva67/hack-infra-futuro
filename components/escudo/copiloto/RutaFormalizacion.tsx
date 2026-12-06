// Copiloto Pyme · ruta de formalización: 5 pasos con los ya hechos marcados.

import type { PasoRuta } from "@/lib/escudo/copiloto/contratos";
import { Tarjeta } from "../ui";

export function RutaFormalizacion({ ruta }: { ruta: PasoRuta[] }) {
  const hechos = ruta.filter((p) => p.hecho).length;
  const siguiente = ruta.find((p) => !p.hecho);
  return (
    <Tarjeta className="space-y-4">
      <div>
        <h2 className="text-xl font-bold text-slate-900">Tu ruta de formalización</h2>
        <p className="mt-1 text-sm text-slate-500">
          {hechos} de {ruta.length} pasos listos
        </p>
        <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100" role="progressbar" aria-valuenow={hechos} aria-valuemin={0} aria-valuemax={ruta.length}>
          <div className="h-full rounded-full bg-gradient-to-r from-indigo-600 to-violet-600 transition-all" style={{ width: `${(hechos / Math.max(ruta.length, 1)) * 100}%` }} />
        </div>
      </div>
      <ol className="space-y-3">
        {ruta.map((p, i) => {
          const esSiguiente = p.id === siguiente?.id;
          return (
            <li key={p.id} className={`flex gap-3 rounded-2xl p-3 ${esSiguiente ? "bg-indigo-50 ring-1 ring-indigo-200" : ""}`}>
              <span
                aria-hidden
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-bold ${p.hecho ? "bg-emerald-100 text-emerald-700" : esSiguiente ? "bg-indigo-600 text-white" : "bg-slate-100 text-slate-500"}`}
              >
                {p.hecho ? "✓" : i + 1}
              </span>
              <div className="min-w-0 flex-1">
                <p className="font-semibold text-slate-900">
                  {p.titulo} <span className="sr-only">{p.hecho ? "(hecho)" : "(pendiente)"}</span>
                </p>
                <p className="mt-0.5 text-sm leading-relaxed text-slate-600">{p.explicacion}</p>
                <a href={p.fuente.url} target="_blank" rel="noreferrer" className="mt-1 inline-block text-xs text-slate-500 underline decoration-slate-300 hover:text-indigo-700">
                  {p.fuente.nombre}
                </a>
              </div>
            </li>
          );
        })}
      </ol>
    </Tarjeta>
  );
}
