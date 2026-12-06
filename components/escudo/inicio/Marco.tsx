// Marco de las páginas nuevas (portada, cuenta, inicio): ancho de escritorio, fondo suave y barra superior.
import Link from "next/link";
import type { ReactNode } from "react";
import { LogoEscudo } from "../Logo";

export function Marco({ children, accion }: { children: ReactNode; accion?: ReactNode }) {
  return (
    <div className="relative min-h-screen overflow-hidden bg-slate-50 text-slate-900">
      <div aria-hidden className="absolute inset-x-0 top-0 h-[560px] sm:h-[440px] bg-gradient-to-br from-indigo-700 via-indigo-600 to-violet-600" />
      <div aria-hidden className="absolute -right-24 -top-24 h-80 w-80 rounded-full bg-white/10 blur-3xl" />
      <div aria-hidden className="absolute left-[-6rem] top-48 h-72 w-72 rounded-full bg-fuchsia-400/20 blur-3xl" />
      <div className="relative mx-auto flex min-h-screen w-full max-w-5xl flex-col px-5 pb-10 pt-6">
        <header className="flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5 text-lg font-bold tracking-tight text-white">
            <LogoEscudo />
            Escudo de Pago
          </Link>
          {accion}
        </header>
        {children}
        <footer className="mt-auto pt-12 text-center text-xs text-slate-500">
          Opera sobre Payku · Demo Hack Infra Futuro 2026 · plata simulada y datos ficticios
        </footer>
      </div>
    </div>
  );
}
