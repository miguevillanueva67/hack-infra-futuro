// Copiloto Pyme (/escudo/copiloto?codigo=&k=). El link se lee dentro de <Suspense>, como pide Next.js 16.
import { Suspense } from "react";
import { MarcaAncha } from "@/components/escudo/Contenedor";
import { Copiloto } from "@/components/escudo/copiloto/Copiloto";
import { Cargando } from "@/components/escudo/ui";

type Props = PageProps<"/escudo/copiloto">;

async function Contenido({ searchParams }: Props) {
  const { codigo, k } = await searchParams;
  return <Copiloto codigo={typeof codigo === "string" ? codigo : ""} k={typeof k === "string" ? k : ""} />;
}

export default function PaginaCopiloto(props: Props) {
  return (
    <>
      <MarcaAncha />
      <Suspense fallback={<Cargando />}>
      <Contenido {...props} />
      </Suspense>
    </>
  );
}
