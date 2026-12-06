import Link from "next/link";
import { LogoEscudo } from "@/components/escudo/Logo";

const PASOS = [
  ["💸", "Pagas protegido", "La plata queda retenida en Payku, no en manos del vendedor."],
  ["🤝", "Te juntas y revisas", "Ves el producto en persona antes de soltar un peso."],
  ["📱", "Muestras tu QR", "El vendedor lo escanea y recibe su plata."],
];

const ESCUDOS = [
  "Solo tu RUT puede pagar (sin cuentas mula)",
  "La plata llega solo a una cuenta del vendedor",
  "Frase de seguridad contra links falsos",
  "Modo Pyme con cumplimiento SII",
];

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <section className="relative overflow-hidden rounded-b-[40px] bg-gradient-to-br from-indigo-600 via-indigo-600 to-violet-600 px-6 pb-14 pt-8 text-white">
        <div aria-hidden className="absolute -right-16 -top-16 h-56 w-56 rounded-full bg-white/10 blur-2xl" />
        <div aria-hidden className="absolute -bottom-20 -left-10 h-56 w-56 rounded-full bg-violet-400/30 blur-2xl" />
        <div className="relative mx-auto max-w-md">
          <div className="flex items-center gap-2.5 text-lg font-bold">
            <LogoEscudo />
            Escudo de Pago
          </div>
          <h1 className="mt-10 text-4xl font-bold leading-[1.1] tracking-tight">Te pago, pero protegido.</h1>
          <p className="mt-4 text-lg leading-relaxed text-indigo-100">
            Compras por WhatsApp o Instagram y te juntas en persona. La plata queda retenida hasta que tengas el producto en la mano.
          </p>
          <Link
            href="/escudo"
            className="mt-8 block rounded-2xl bg-white px-4 py-4 text-center text-lg font-semibold text-indigo-700 shadow-xl shadow-indigo-900/20 transition hover:bg-indigo-50 active:scale-[0.98]"
          >
            Crear un pago protegido
          </Link>
          <Link href="/escudo/verificar" className="mt-3 block text-center text-sm font-medium text-indigo-100 underline-offset-4 hover:underline">
            ¿Te mandaron un link? Verifícalo aquí
          </Link>
        </div>
      </section>

      <main className="relative mx-auto -mt-8 w-full max-w-md flex-1 space-y-4 px-4 pb-10">
        <section className="rounded-3xl bg-white p-5 shadow-[0_8px_24px_-12px_rgba(79,70,229,0.25)] ring-1 ring-slate-200/70">
          <p className="mb-4 text-sm font-semibold uppercase tracking-wide text-indigo-700">Así funciona</p>
          <ol className="space-y-4">
            {PASOS.map(([icono, titulo, texto]) => (
              <li key={titulo} className="flex gap-3">
                <span aria-hidden className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-indigo-50 text-xl">
                  {icono}
                </span>
                <div>
                  <p className="font-semibold text-slate-900">{titulo}</p>
                  <p className="text-sm leading-relaxed text-slate-600">{texto}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section className="rounded-3xl bg-white p-5 ring-1 ring-slate-200/70">
          <p className="mb-3 text-sm font-semibold uppercase tracking-wide text-indigo-700">Protegido contra estafas</p>
          <ul className="space-y-2.5">
            {ESCUDOS.map((t) => (
              <li key={t} className="flex items-start gap-2.5 text-slate-700">
                <span aria-hidden className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-xs text-emerald-700">
                  ✓
                </span>
                {t}
              </li>
            ))}
          </ul>
        </section>

        <p className="pt-2 text-center text-xs text-slate-400">
          Opera sobre Payku · Demo de Hack Infra Futuro 2026 · plata simulada y datos ficticios
        </p>
      </main>
    </div>
  );
}
