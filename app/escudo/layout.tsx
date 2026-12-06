import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { usaClienteFalso } from "@/lib/escudo/cliente";

export const metadata: Metadata = {
  title: "Escudo de Pago Protegido",
  description: "Paga protegido en compraventas por WhatsApp e Instagram. La plata queda retenida hasta la entrega.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#4338ca",
};

export default function EscudoLayout({ children }: LayoutProps<"/escudo">) {
  return (
    <div className="flex min-h-full flex-1 justify-center bg-slate-100 text-slate-900">
      <div className="flex w-full max-w-[420px] flex-col px-4 pb-10 pt-5">
        <header className="mb-5 flex items-center justify-between">
          <Link href="/escudo" className="flex items-center gap-2 text-lg font-bold text-indigo-800">
            <span aria-hidden className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-700 text-white">
              🛡️
            </span>
            Escudo de Pago
          </Link>
          {usaClienteFalso && (
            <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-800">Modo prueba</span>
          )}
        </header>
        <main className="flex flex-1 flex-col gap-4">{children}</main>
        <footer className="mt-8 text-center text-xs text-slate-500">
          Pagos procesados y retenidos por Payku. Nosotros no guardamos tu plata.
        </footer>
      </div>
    </div>
  );
}
