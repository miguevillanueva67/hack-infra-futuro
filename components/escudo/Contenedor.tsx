"use client";

// Ancho del contenido de /escudo: angosto (celular) para el flujo de pago; ancho para el copiloto y "Mis ventas".
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

const ANCHAS = ["/escudo/copiloto", "/escudo/ventas"];

export function Contenedor({ children }: { children: ReactNode }) {
  const ruta = usePathname() ?? "";
  const ancho = ANCHAS.some((r) => ruta.startsWith(r));
  return <div className={`relative flex w-full flex-col px-4 pb-10 pt-5 ${ancho ? "max-w-5xl" : "max-w-[440px]"}`}>{children}</div>;
}
