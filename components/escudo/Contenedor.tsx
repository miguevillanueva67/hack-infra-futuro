// Ancho del contenido de /escudo: angosto (celular) para el flujo de pago; ancho cuando la página
// incluye la marca <MarcaAncha /> (copiloto y "Mis ventas"). Solo con estilos: no lee la ruta.
import type { ReactNode } from "react";

export function MarcaAncha() {
  return <span data-ancho="amplio" hidden />;
}

export function Contenedor({ children }: { children: ReactNode }) {
  return (
    <div className="relative flex w-full max-w-[460px] flex-col px-4 pb-10 pt-5 has-[[data-ancho=amplio]]:max-w-5xl md:pt-8">{children}</div>
  );
}
