// Versión 2 · Verificador público de links (/escudo/verificar). Con el interruptor apagado no existe (404).
import { notFound } from "next/navigation";
import { VerificarLink } from "@/components/escudo/v2/VerificarLink";
import { v2Activa } from "@/lib/escudo/v2/interruptor";

export default function PaginaVerificar() {
  if (!v2Activa()) notFound();
  return <VerificarLink />;
}
