import type { OrdenPublica } from "@/lib/escudo/contratos";
import { formatoClp } from "@/lib/escudo/cliente/mensajes";
import { formatearRut } from "@/lib/escudo/rut";
import { Fila, Tarjeta } from "./ui";

/** Qué se compra, cuánto, la comisión y cuánto recibe el vendedor. */
export function ResumenOrden({ orden, detalle = false }: { orden: OrdenPublica; detalle?: boolean }) {
  return (
    <Tarjeta>
      <p className="text-sm text-slate-500">Orden {orden.codigo}</p>
      <p className="mb-2 text-xl font-bold text-slate-900">{orden.titulo}</p>
      <Fila etiqueta="Monto" valor={formatoClp(orden.montoClp)} fuerte />
      {detalle && (
        <>
          <Fila etiqueta="Comisión del servicio (2,5 %)" valor={`− ${formatoClp(orden.comisionClp)}`} />
          <div className="my-1 border-t border-slate-200" />
          <Fila etiqueta="Recibe el vendedor" valor={formatoClp(orden.netoVendedorClp)} fuerte />
          <Fila etiqueta="RUT comprador" valor={formatearRut(orden.compradorRut)} />
          <Fila etiqueta="RUT vendedor" valor={formatearRut(orden.vendedorRut)} />
        </>
      )}
    </Tarjeta>
  );
}
