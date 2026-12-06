// Checkout falso de Payku (modo simulado). Nunca se mueve dinero real.
import { Suspense } from "react";
import { formatearRut } from "@/lib/escudo/rut";
import { modoPagos } from "@/lib/escudo/pagos";
import { obtenerCobroSimulado, volverSeguro } from "@/lib/escudo/pagos/simulado";
import { FormularioPago } from "./FormularioPago";

const pesos = (n: number) => `$${n.toLocaleString("es-CL")}`;

type Props = {
  params: Promise<{ pagoId: string }>;
  searchParams: Promise<{ [clave: string]: string | string[] | undefined }>;
};

export default function PaginaPagoSimulado(props: Props) {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-sm flex-col gap-5 bg-white p-5 text-gray-900">
      <div className="rounded-lg border-2 border-amber-400 bg-amber-50 p-3 text-center text-sm font-semibold text-amber-900">
        Simulador de Payku: no se mueve dinero real
      </div>
      <Suspense fallback={<p className="text-center text-sm text-gray-500">Cargando cobro…</p>}>
        <DetalleCobro {...props} />
      </Suspense>
    </main>
  );
}

async function DetalleCobro({ params, searchParams }: Props) {
  const { pagoId } = await params;
  const { volver } = await searchParams;
  const cobro = modoPagos() === "simulado" ? obtenerCobroSimulado(pagoId) : undefined;
  const regreso = volverSeguro(typeof volver === "string" ? volver : undefined) ?? cobro?.urlRetorno;

  return (
    <>
      {!cobro ? (
        <p className="rounded-lg border p-4 text-center">Este cobro no existe o el simulador está apagado.</p>
      ) : (
        <>
          <section className="rounded-xl border p-4 shadow-sm">
            <p className="text-sm text-gray-500">Pago protegido</p>
            <h1 className="text-xl font-bold">{cobro.asunto}</h1>
            <p className="mt-2 text-3xl font-bold">{pesos(cobro.montoClp)}</p>
            <p className="mt-1 text-xs text-gray-500">Orden {cobro.orden}</p>
          </section>

          <p className="text-sm text-gray-600">
            Este cobro solo lo puede pagar el RUT <strong>{formatearRut(cobro.pagadorPermitido)}</strong>.
          </p>

          <FormularioPago
            pagoId={cobro.pagoId}
            estadoInicial={cobro.estado}
            pagadorPermitido={formatearRut(cobro.pagadorPermitido)}
            volver={regreso && volverSeguro(regreso) ? regreso : undefined}
          />
        </>
      )}
    </>
  );
}
