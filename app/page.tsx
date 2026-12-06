// Portada: qué es el Escudo, crear cuenta y los dos caminos (pagar o asesorarte).
import Link from "next/link";
import { Marco } from "@/components/escudo/inicio/Marco";

const CAMINOS = [
  { icono: "🛡️", titulo: "Pagar protegido", texto: "Compras por WhatsApp o Instagram. La plata queda retenida hasta que tengas el producto en la mano." },
  { icono: "🧭", titulo: "Asesorarte con tu copiloto", texto: "Un chat con IA que mira tus ventas reales y te explica IVA, fechas y pasos con el SII. También por voz." },
];

const PILARES = [
  ["🔒", "Plata retenida", "Nadie recibe nada hasta que escanea el QR de entrega."],
  ["🧾", "Cumplimiento SII", "Modo Pyme con revisión tributaria simulada."],
  ["🤖", "Listo para agentes", "Todo disponible por MCP para asistentes de IA."],
];

export default function Portada() {
  return (
    <Marco
      accion={
        <Link href="/cuenta" className="rounded-full bg-white/15 px-4 py-1.5 text-sm font-semibold text-white ring-1 ring-white/30 transition hover:bg-white/25">
          Crear cuenta
        </Link>
      }
    >
      <section className="grid items-center gap-10 pb-14 pt-14 text-white lg:grid-cols-[1.1fr_0.9fr] md:pt-20">
        <div>
          <p className="mb-4 inline-block rounded-full bg-white/15 px-3 py-1 text-xs font-semibold uppercase tracking-wider ring-1 ring-white/25">
            Gobierno listo para agentes · Fintech
          </p>
          <h1 className="text-4xl font-bold leading-[1.05] tracking-tight md:text-6xl lg:text-6xl">Te pago, pero protegido.</h1>
          <p className="mt-5 max-w-xl text-lg leading-relaxed text-indigo-100">
            Compra y vende entre personas sin miedo a las estafas. Y si vendes seguido, tu copiloto te dice qué te toca con el SII, cuánto y cuándo.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/cuenta"
              className="rounded-2xl bg-white px-6 py-4 text-center text-lg font-semibold text-indigo-700 shadow-xl shadow-indigo-950/25 transition hover:bg-indigo-50 active:scale-[0.98]"
            >
              Crear mi cuenta
            </Link>
            <Link
              href="/inicio"
              className="rounded-2xl bg-white/10 px-6 py-4 text-center text-lg font-semibold text-white ring-1 ring-white/30 transition hover:bg-white/20 active:scale-[0.98]"
            >
              Probar la demo
            </Link>
          </div>
        </div>

        <div className="min-w-0 space-y-3">
          {CAMINOS.map((c) => (
            <div key={c.titulo} className="rounded-3xl bg-white/95 p-5 text-slate-900 shadow-2xl shadow-indigo-950/20 ring-1 ring-white/60 backdrop-blur">
              <div className="flex items-start gap-4">
                <span aria-hidden className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-indigo-50 text-2xl">
                  {c.icono}
                </span>
                <div>
                  <p className="text-lg font-bold">{c.titulo}</p>
                  <p className="mt-1 text-sm leading-relaxed text-slate-600">{c.texto}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-3">
        {PILARES.map(([icono, titulo, texto]) => (
          <div key={titulo} className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200/70">
            <span aria-hidden className="text-2xl">{icono}</span>
            <p className="mt-2 font-semibold text-slate-900">{titulo}</p>
            <p className="mt-1 text-sm leading-relaxed text-slate-600">{texto}</p>
          </div>
        ))}
      </section>
    </Marco>
  );
}
