// Piezas visuales comunes del Escudo: tarjetas, botones, campos y avisos.
// Tamaño celular, letras grandes, colores sobrios.

import type { ReactNode } from "react";

export function Tarjeta({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <section className={`rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200 ${className}`}>{children}</section>;
}

export function Titulo({ children, sub }: { children: ReactNode; sub?: ReactNode }) {
  return (
    <div className="mb-4">
      <h1 className="text-2xl font-bold leading-tight text-slate-900">{children}</h1>
      {sub && <p className="mt-1 text-base text-slate-600">{sub}</p>}
    </div>
  );
}

type Variante = "primario" | "secundario" | "peligro" | "whatsapp";

const ESTILOS: Record<Variante, string> = {
  primario: "bg-indigo-700 text-white hover:bg-indigo-800 disabled:bg-indigo-300",
  secundario: "bg-white text-slate-800 ring-1 ring-slate-300 hover:bg-slate-50 disabled:text-slate-400",
  peligro: "bg-white text-red-700 ring-1 ring-red-300 hover:bg-red-50 disabled:text-red-300",
  whatsapp: "bg-green-600 text-white hover:bg-green-700",
};

export function Boton({
  children,
  variante = "primario",
  cargando = false,
  className = "",
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { variante?: Variante; cargando?: boolean }) {
  return (
    <button
      {...props}
      disabled={props.disabled || cargando}
      className={`w-full rounded-xl px-4 py-3.5 text-lg font-semibold transition disabled:cursor-not-allowed ${ESTILOS[variante]} ${className}`}
    >
      {cargando ? "Un momento…" : children}
    </button>
  );
}

export function BotonEnlace({
  children,
  variante = "primario",
  ...props
}: React.AnchorHTMLAttributes<HTMLAnchorElement> & { variante?: Variante }) {
  return (
    <a {...props} className={`block w-full rounded-xl px-4 py-3.5 text-center text-lg font-semibold transition ${ESTILOS[variante]}`}>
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
      <span className="mb-1 block text-base font-medium text-slate-800">{etiqueta}</span>
      {children}
      {ayuda && !error && <span className="mt-1 block text-sm text-slate-500">{ayuda}</span>}
      {error && <span className="mt-1 block text-sm font-medium text-red-700">{error}</span>}
    </label>
  );
}

export const claseEntrada =
  "w-full rounded-xl border border-slate-300 bg-white px-3 py-3 text-lg text-slate-900 placeholder:text-slate-400 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-200 disabled:bg-slate-100 disabled:text-slate-500";

type TipoAviso = "error" | "ok" | "info" | "alerta";

const AVISOS: Record<TipoAviso, string> = {
  error: "bg-red-50 text-red-800 ring-red-200",
  ok: "bg-emerald-50 text-emerald-800 ring-emerald-200",
  info: "bg-indigo-50 text-indigo-900 ring-indigo-200",
  alerta: "bg-amber-50 text-amber-900 ring-amber-200",
};

const ICONOS: Record<TipoAviso, string> = { error: "⛔", ok: "✅", info: "🔒", alerta: "⚠️" };

export function Aviso({ tipo = "info", titulo, children }: { tipo?: TipoAviso; titulo?: string; children?: ReactNode }) {
  return (
    <div role={tipo === "error" ? "alert" : "status"} className={`rounded-xl p-4 text-base ring-1 ${AVISOS[tipo]}`}>
      <div className="flex gap-2">
        <span aria-hidden>{ICONOS[tipo]}</span>
        <div>
          {titulo && <p className="font-semibold">{titulo}</p>}
          {children && <div className={titulo ? "mt-1" : ""}>{children}</div>}
        </div>
      </div>
    </div>
  );
}

export function Fila({ etiqueta, valor, fuerte = false }: { etiqueta: string; valor: ReactNode; fuerte?: boolean }) {
  return (
    <div className="flex items-baseline justify-between gap-3 py-1.5">
      <span className="text-slate-600">{etiqueta}</span>
      <span className={`text-right ${fuerte ? "text-xl font-bold text-slate-900" : "font-medium text-slate-800"}`}>{valor}</span>
    </div>
  );
}

export function Cargando({ texto = "Cargando…" }: { texto?: string }) {
  return (
    <div className="flex items-center justify-center gap-3 py-10 text-slate-600">
      <span className="h-5 w-5 animate-spin rounded-full border-2 border-slate-300 border-t-indigo-700" />
      {texto}
    </div>
  );
}
