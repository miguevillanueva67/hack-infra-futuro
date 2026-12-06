// Versión 2 · "Mis ventas" del vendedor (/escudo/ventas?codigo=&k=).
// Con el interruptor apagado no existe (404). El link se lee dentro de <Suspense>, como pide Next.js 16.
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { MarcaAncha } from "@/components/escudo/Contenedor";
import { MisVentas } from "@/components/escudo/v2/MisVentas";
import { Cargando } from "@/components/escudo/ui";
import { v2Activa } from "@/lib/escudo/v2/interruptor";

type Props = PageProps<"/escudo/ventas">;

async function Contenido({ searchParams }: Props) {
  const { codigo, k } = await searchParams;
  return <MisVentas codigo={typeof codigo === "string" ? codigo : ""} k={typeof k === "string" ? k : ""} />;
}

export default function PaginaVentas(props: Props) {
  if (!v2Activa()) notFound();
  return (
    <>
      <MarcaAncha />
      <Suspense fallback={<Cargando />}>
      <Contenido {...props} />
      </Suspense>
    </>
  );
}
