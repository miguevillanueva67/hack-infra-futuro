// Pantallas 2 y 4 · Vista del vendedor: aceptar, esperar el pago, escanear el QR y cobrar.
// El código y la clave (?k=) se leen dentro de <Suspense>, como pide esta versión de Next.js.
import { Suspense } from "react";
import { VistaVendedor } from "@/components/escudo/VistaVendedor";
import { Cargando } from "@/components/escudo/ui";

type Props = PageProps<"/escudo/v/[codigo]">;

async function Contenido({ params, searchParams }: Props) {
  const { codigo } = await params;
  const { k } = await searchParams;
  return <VistaVendedor codigo={codigo} k={typeof k === "string" ? k : ""} />;
}

export default function PaginaVendedor(props: Props) {
  return (
    <Suspense fallback={<Cargando />}>
      <Contenido {...props} />
    </Suspense>
  );
}
