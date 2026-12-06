// Versión 2 · Informes de la plataforma al SII (/escudo/plataforma). Con el interruptor apagado no existe (404).
// La clave se escribe en la página y viaja en un encabezado: nunca en la dirección web.
import { notFound } from "next/navigation";
import { PanelPlataforma } from "@/components/escudo/v2/PanelPlataforma";
import { v2Activa } from "@/lib/escudo/v2/interruptor";

export default function PaginaPlataforma() {
  if (!v2Activa()) notFound();
  return <PanelPlataforma />;
}
