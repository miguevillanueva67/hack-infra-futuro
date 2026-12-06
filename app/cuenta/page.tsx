// Crear cuenta (demostración) → /inicio
import Link from "next/link";
import { FormCuenta } from "@/components/escudo/inicio/FormCuenta";
import { Marco } from "@/components/escudo/inicio/Marco";

export default function PaginaCuenta() {
  return (
    <Marco
      accion={
        <Link href="/inicio" className="rounded-full bg-white/15 px-4 py-1.5 text-sm font-semibold text-white ring-1 ring-white/30 transition hover:bg-white/25">
          Saltar
        </Link>
      }
    >
      <div className="mx-auto mt-14 w-full max-w-md">
        <div className="mb-6 text-white">
          <h1 className="text-3xl font-bold tracking-tight md:text-4xl">Crea tu cuenta</h1>
          <p className="mt-2 text-indigo-100">Te toma 10 segundos. Después eliges: pagar protegido o asesorarte.</p>
        </div>
        <div className="rounded-3xl bg-white p-6 shadow-2xl shadow-indigo-950/20 ring-1 ring-slate-200/70">
          <FormCuenta />
        </div>
      </div>
    </Marco>
  );
}
