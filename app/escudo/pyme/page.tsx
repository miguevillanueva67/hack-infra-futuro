// Versión 2 · Asistente "Pasar a Modo Pyme" (/escudo/pyme?codigo=&k=).
// Con el interruptor apagado no existe (404). El link se lee dentro de <Suspense>, como pide Next.js 16.
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { AsistentePyme } from "@/components/escudo/v2/AsistentePyme";
import { Cargando } from "@/components/escudo/ui";
import { v2Activa } from "@/lib/escudo/v2/interruptor";

type Props = PageProps<"/escudo/pyme">;

async function Contenido({ searchParams }: Props) {
  const { codigo, k } = await searchParams;
  return <AsistentePyme codigo={typeof codigo === "string" ? codigo : ""} k={typeof k === "string" ? k : ""} />;
}

export default function PaginaPyme(props: Props) {
  if (!v2Activa()) notFound();
  return (
    <Suspense fallback={<Cargando />}>
      <Contenido {...props} />
    </Suspense>
  );
}
