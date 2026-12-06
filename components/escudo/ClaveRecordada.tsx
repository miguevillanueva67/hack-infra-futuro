"use client";

// Recuerda la clave del link (?k=) en este navegador, por código de orden.
// Al volver del pago (simulador o Payku) la dirección llega sin ?k=, porque el
// servidor no guarda la clave: aquí la recuperamos para no perder la compra.

import { useEffect, useSyncExternalStore } from "react";
import { Cargando } from "./ui";
import { VistaComprador } from "./VistaComprador";

const llave = (codigo: string) => `escudo:clave:${codigo}`;
const sinSuscripcion = () => () => {};

export function CompradorConClaveRecordada({ codigo, k }: { codigo: string; k: string }) {
  // En el servidor no hay localStorage: "undefined" significa "todavía no sé".
  const guardada = useSyncExternalStore(
    sinSuscripcion,
    () => window.localStorage.getItem(llave(codigo)),
    () => undefined,
  );

  useEffect(() => {
    if (k) window.localStorage.setItem(llave(codigo), k);
  }, [codigo, k]);

  if (k) return <VistaComprador codigo={codigo} k={k} />;
  if (guardada === undefined) return <Cargando />;
  return <VistaComprador codigo={codigo} k={guardada ?? ""} />;
}
