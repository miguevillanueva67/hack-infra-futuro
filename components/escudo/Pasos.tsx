// Barra que muestra en qué paso va la orden:
// crear → aceptada → pagada y retenida → entregada → depositada.

import type { EstadoOrden } from "@/lib/escudo/contratos";

const PASOS = ["Creada", "Aceptada", "Pagada y retenida", "Entregada", "Depositada"];

function pasoDe(estado: EstadoOrden): number {
  switch (estado) {
    case "CREATED":
      return 0;
    case "SELLER_ACCEPTED":
    case "PAYMENT_PENDING":
      return 1;
    case "FUNDED_ESCROW":
      return 2;
    case "QR_VERIFIED":
    case "ESCROW_RELEASED":
    case "PAYOUT_FAILED":
      return 3;
    case "PAID_OUT":
      return 4;
    default:
      return -1;
  }
}

const FINALES: Partial<Record<EstadoOrden, string>> = {
  REJECTED_BY_SELLER: "El vendedor rechazó la orden",
  EXPIRED: "La orden expiró",
  CANCELLED: "La orden fue anulada",
  REFUND_PENDING: "Compra anulada · devolviendo la plata al comprador",
  REFUNDED: "Compra anulada · la plata volvió al comprador",
};

export function Pasos({ estado }: { estado: EstadoOrden }) {
  const final = FINALES[estado];
  if (final) {
    return <div className="rounded-xl bg-slate-200 px-4 py-3 text-center font-semibold text-slate-700">{final}</div>;
  }
  const actual = pasoDe(estado);
  return (
    <ol className="flex items-start" aria-label="Avance de la compra">
      {PASOS.map((nombre, i) => {
        const hecho = i < actual || estado === "PAID_OUT";
        const ahora = i === actual && estado !== "PAID_OUT";
        return (
          <li key={nombre} className="flex flex-1 flex-col items-center text-center" aria-current={ahora ? "step" : undefined}>
            <div className="flex w-full items-center">
              <span className={`h-0.5 flex-1 ${i === 0 ? "invisible" : i <= actual ? "bg-indigo-600" : "bg-slate-300"}`} />
              <span
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-bold ${
                  hecho ? "bg-indigo-600 text-white" : ahora ? "bg-white text-indigo-700 ring-2 ring-indigo-600" : "bg-slate-200 text-slate-500"
                }`}
              >
                {hecho ? "✓" : i + 1}
              </span>
              <span className={`h-0.5 flex-1 ${i === PASOS.length - 1 ? "invisible" : i < actual ? "bg-indigo-600" : "bg-slate-300"}`} />
            </div>
            <span className={`mt-1 text-[11px] leading-tight ${ahora ? "font-semibold text-indigo-800" : "text-slate-600"}`}>{nombre}</span>
          </li>
        );
      })}
    </ol>
  );
}
