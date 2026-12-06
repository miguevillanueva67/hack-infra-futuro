import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { usaClienteFalso } from "@/lib/escudo/cliente";
import { LogoEscudo } from "@/components/escudo/Logo";
import { Contenedor } from "@/components/escudo/Contenedor";

export const metadata: Metadata = {
  title: "Escudo de Pago Protegido",
  description: "Paga protegido en compraventas por WhatsApp e Instagram. La plata queda retenida hasta la entrega.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#4f46e5",
};

export default function EscudoLayout({ children }: LayoutProps<"/escudo">) {
  return (
    <div className="relative flex min-h-full flex-1 justify-center bg-slate-50 text-slate-900">
      {/* Fondo de marca (igual que la portada): barra de color con brillos suaves. */}
      <div aria-hidden className="absolute inset-x-0 top-0 h-[84px] overflow-hidden rounded-b-[28px] bg-gradient-to-br from-indigo-700 via-indigo-600 to-violet-600 shadow-lg shadow-indigo-900/15">
        <div className="absolute -right-10 -top-16 h-40 w-40 rounded-full bg-white/10 blur-2xl" />
        <div className="absolute -left-10 top-6 h-32 w-32 rounded-full bg-fuchsia-400/20 blur-2xl" />
      </div>
      <Contenedor>
        <header className="mb-8 flex items-center justify-between">
          <Link href="/inicio" className="flex items-center gap-2.5 text-lg font-bold tracking-tight text-white">
            <LogoEscudo />
            Escudo de Pago
          </Link>
          <div className="flex items-center gap-2">
            {usaClienteFalso && (
              <span className="rounded-full bg-amber-300 px-2 py-0.5 text-xs font-semibold text-amber-950">Modo prueba</span>
            )}
            <Link
              href="/escudo"
              className="hidden rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-white ring-1 ring-white/30 transition hover:bg-white/25 sm:inline"
            >
              Hacer un pago
            </Link>
            <Link
              href="/escudo/verificar"
              className="rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-white ring-1 ring-white/30 transition hover:bg-white/25"
            >
              Verificar link
            </Link>
          </div>
        </header>
        <main className="flex flex-1 flex-col gap-4">{children}</main>
        <footer className="mt-10 space-y-1 text-center text-xs text-slate-500">
          <p>🔒 Pagos procesados y retenidos por Payku. Nosotros no guardamos tu plata.</p>
          <p className="text-slate-400">Demo Hack Infra Futuro 2026 · plata simulada y datos ficticios</p>
        </footer>
      </Contenedor>
    </div>
  );
}
