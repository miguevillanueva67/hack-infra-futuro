// Piezas visuales comunes del Escudo: tarjetas, botones, campos y avisos.
// Tamaño celular, letras grandes, colores índigo-violeta y bordes suaves.

import type { ReactNode } from "react";

export function Tarjeta({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <section className={`aparecer rounded-3xl bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04),0_8px_24px_-12px_rgba(79,70,229,0.18)] ring-1 ring-slate-200/70 ${className}`}>
      {children}
    </section>
  );
}

export function Titulo({ children, sub }: { children: ReactNode; sub?: ReactNode }) {
  return (
    <div className="mb-4">
      <h1 className="text-[28px] font-bold leading-tight tracking-tight text-slate-900">{children}</h1>
      {sub && <p className="mt-1.5 text-base leading-relaxed text-slate-600">{sub}</p>}
    </div>
  );
}

type Variante = "primario" | "secundario" | "peligro" | "whatsapp";

const ESTILOS: Record<Variante, string> = {
  primario:
    "bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-lg shadow-indigo-600/25 hover:from-indigo-700 hover:to-violet-700 disabled:from-indigo-300 disabled:to-violet-300 disabled:shadow-none",
  secundario: "bg-white text-slate-800 ring-1 ring-slate-300 hover:bg-slate-50 disabled:text-slate-400",
  peligro: "bg-white text-red-700 ring-1 ring-red-300 hover:bg-red-50 disabled:text-red-300",
  whatsapp: "bg-[#25D366] text-white shadow-lg shadow-green-600/25 hover:bg-[#1ebe5b]",
};

const BASE = "w-full rounded-2xl px-4 py-3.5 text-lg font-semibold transition active:scale-[0.98] disabled:active:scale-100";

export function Boton({
  children,
  variante = "primario",
  cargando = false,
  className = "",
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { variante?: Variante; cargando?: boolean }) {
  return (
    <button {...props} disabled={props.disabled || cargando} className={`${BASE} disabled:cursor-not-allowed ${ESTILOS[variante]} ${className}`}>
      {cargando ? (
        <span className="inline-flex items-center gap-2">
          <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" aria-hidden />
          Un momento…
        </span>
      ) : (
        children
      )}
    </button>
  );
}

export function BotonEnlace({
  children,
  variante = "primario",
  ...props
}: React.AnchorHTMLAttributes<HTMLAnchorElement> & { variante?: Variante }) {
  return (
    <a {...props} className={`block text-center ${BASE} ${ESTILOS[variante]}`}>
      {children}
    </a>
  );
}

export function Campo({
  etiqueta,
  ayuda,
  error,
  children,
}: {
  etiqueta: string;
  ayuda?: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-semibold text-slate-700">{etiqueta}</span>
      {children}
      {ayuda && !error && <span className="mt-1.5 block text-sm text-slate-500">{ayuda}</span>}
      {error && <span className="mt-1.5 block text-sm font-medium text-red-600">{error}</span>}
    </label>
  );
}

export const claseEntrada =
  "w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-lg text-slate-900 placeholder:text-slate-400 transition focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-indigo-100 disabled:bg-slate-100 disabled:text-slate-500";

type TipoAviso = "error" | "ok" | "info" | "alerta";

const AVISOS: Record<TipoAviso, string> = {
  error: "bg-red-50 text-red-900 ring-red-200",
  ok: "bg-emerald-50 text-emerald-900 ring-emerald-200",
  info: "bg-indigo-50 text-indigo-950 ring-indigo-200",
  alerta: "bg-amber-50 text-amber-950 ring-amber-200",
};

const ICONO_FONDO: Record<TipoAviso, string> = {
  error: "bg-red-100",
  ok: "bg-emerald-100",
  info: "bg-indigo-100",
  alerta: "bg-amber-100",
};

const ICONOS: Record<TipoAviso, string> = { error: "⛔", ok: "✅", info: "🔒", alerta: "⚠️" };

export function Aviso({ tipo = "info", titulo, children }: { tipo?: TipoAviso; titulo?: string; children?: ReactNode }) {
  return (
    <div role={tipo === "error" ? "alert" : "status"} className={`aparecer rounded-2xl p-4 text-base ring-1 ${AVISOS[tipo]}`}>
      <div className="flex gap-3">
        <span aria-hidden className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-base ${ICONO_FONDO[tipo]}`}>
          {ICONOS[tipo]}
        </span>
        <div className="min-w-0 flex-1 pt-0.5">
          {titulo && <p className="font-semibold">{titulo}</p>}
          {children && <div className={titulo ? "mt-1 leading-relaxed" : "leading-relaxed"}>{children}</div>}
        </div>
      </div>
    </div>
  );
}

export function Fila({ etiqueta, valor, fuerte = false }: { etiqueta: string; valor: ReactNode; fuerte?: boolean }) {
  return (
    <div className="flex items-baseline justify-between gap-3 py-1.5">
      <span className="text-slate-500">{etiqueta}</span>
      <span className={`text-right ${fuerte ? "text-xl font-bold tracking-tight text-slate-900" : "font-medium text-slate-800"}`}>{valor}</span>
    </div>
  );
}

export function Cargando({ texto = "Cargando…" }: { texto?: string }) {
  return (
    <div className="flex items-center justify-center gap-3 py-10 text-slate-600">
      <span className="h-5 w-5 animate-spin rounded-full border-2 border-slate-300 border-t-indigo-600" />
      {texto}
    </div>
  );
}
