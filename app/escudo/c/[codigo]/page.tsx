// Pantalla 3 · Vista del comprador: pagar y mostrar el QR de entrega.
// El código y la clave (?k=) se leen dentro de <Suspense>, como pide esta versión de Next.js.
import { Suspense } from "react";
import { CompradorConClaveRecordada } from "@/components/escudo/ClaveRecordada";
import { Cargando } from "@/components/escudo/ui";

type Props = PageProps<"/escudo/c/[codigo]">;

async function Contenido({ params, searchParams }: Props) {
  const { codigo } = await params;
  const { k } = await searchParams;
  // Al volver del pago llega sin ?k=: ClaveRecordada la recupera de este navegador.
  return <CompradorConClaveRecordada codigo={codigo} k={typeof k === "string" ? k : ""} />;
}

export default function PaginaComprador(props: Props) {
  return (
    <Suspense fallback={<Cargando />}>
      <Contenido {...props} />
    </Suspense>
  );
}
