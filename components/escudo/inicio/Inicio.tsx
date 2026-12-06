"use client";

// Inicio de la cuenta: saluda y ofrece los dos caminos.
import Link from "next/link";
import { useEffect, useState } from "react";
import { borrarCuenta, leerCuenta, urlCopiloto, urlMisVentas, type CuentaDemo } from "@/lib/escudo/demo";

export function Inicio() {
  const [cuenta, setCuenta] = useState<CuentaDemo | null>(null);
  const [listo, setListo] = useState(false);

  useEffect(() => {
    setCuenta(leerCuenta());
    setListo(true);
  }, []);

  const nombre = cuenta?.nombre ?? "";

  return (
    <div className="mt-12 md:mt-16">
      <div className="mb-8 text-white">
        <h1 className="text-3xl font-bold tracking-tight md:text-5xl">{listo && nombre ? `Hola, ${nombre} 👋` : "Hola 👋"}</h1>
        <p className="mt-2 max-w-xl text-lg text-indigo-100">¿Qué quieres hacer hoy?</p>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        <Link href="/escudo" className="group rounded-3xl bg-white p-7 shadow-2xl shadow-indigo-950/15 ring-1 ring-slate-200/70 transition hover:-translate-y-0.5 hover:shadow-indigo-950/25">
          <span aria-hidden className="flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-3xl">🛡️</span>
          <h2 className="mt-5 text-2xl font-bold text-slate-900">Hacer un pago</h2>
          <p className="mt-2 leading-relaxed text-slate-600">
            Crea un link de pago protegido. La plata queda retenida en Payku hasta que recibes el producto y muestras tu QR.
          </p>
          <span className="mt-6 inline-flex items-center gap-1 font-semibold text-indigo-700 group-hover:gap-2">Crear pago protegido →</span>
        </Link>

        <Link href={urlCopiloto()} className="group rounded-3xl bg-white p-7 shadow-2xl shadow-indigo-950/15 ring-1 ring-slate-200/70 transition hover:-translate-y-0.5 hover:shadow-indigo-950/25">
          <span aria-hidden className="flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-50 text-3xl">🧭</span>
          <h2 className="mt-5 text-2xl font-bold text-slate-900">Asesorarme</h2>
          <p className="mt-2 leading-relaxed text-slate-600">
            Tu copiloto con IA conoce tus ventas y te explica el IVA, las fechas del SII y tu siguiente paso. Pregúntale por texto o por voz.
          </p>
          <span className="mt-6 inline-flex items-center gap-1 font-semibold text-violet-700 group-hover:gap-2">Hablar con mi copiloto →</span>
        </Link>
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-slate-600">
        <Link href="/escudo#vendo" className="font-medium text-indigo-700 underline-offset-4 hover:underline">Vendo algo: crear link de venta</Link>
        <Link href={urlMisVentas()} className="font-medium text-indigo-700 underline-offset-4 hover:underline">Ver mis ventas</Link>
        <Link href="/escudo/verificar" className="font-medium text-indigo-700 underline-offset-4 hover:underline">Verificar un link que me mandaron</Link>
        {cuenta && (
          <button
            type="button"
            onClick={() => {
              borrarCuenta();
              setCuenta(null);
            }}
            className="ml-auto text-slate-500 underline-offset-4 hover:underline"
          >
            Cerrar cuenta de demo
          </button>
        )}
      </div>
    </div>
  );
}
