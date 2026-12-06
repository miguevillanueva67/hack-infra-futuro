"use client";

// Recuerda la clave del link (?k=) en este navegador, por código de orden.
// Al volver del pago (simulador o Payku) la dirección llega sin ?k=, porque el
// servidor no guarda la clave: aquí la recuperamos para no perder la compra.

import { useEffect, useState, useSyncExternalStore } from "react";
import { escudo } from "@/lib/escudo/cliente";
import { mensajeDeError } from "@/lib/escudo/cliente/mensajes";
import { Aviso, Boton, Cargando, Tarjeta, Titulo } from "./ui";
import { VistaComprador } from "./VistaComprador";

const llave = (codigo: string) => `escudo:clave:${codigo}`;
const sinSuscripcion = () => () => {};

/**
 * Link que mandó el vendedor (?r=): el comprador lo abre con un botón y recién ahí nace su clave,
 * que queda solo en este navegador. El código sirve una sola vez.
 */
function AbrirLinkDelVendedor({ codigo, r, alAbrir }: { codigo: string; r: string; alAbrir: (k: string) => void }) {
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  return (
    <Tarjeta className="space-y-4">
      <Titulo sub="Un vendedor te propone una compra protegida. Al abrirla, este link queda amarrado a este teléfono o computador.">
        Abrir mi compra
      </Titulo>
      <Aviso tipo="info" titulo="Paga solo desde la página del Escudo">
        Nunca pagues desde un link de pago que te manden por chat: así nadie puede cobrar sin entregarte el producto.
      </Aviso>
      {error && <Aviso tipo="error">{error}</Aviso>}
      <Boton
        cargando={cargando}
        onClick={async () => {
          setCargando(true);
          setError(null);
          try {
            alAbrir((await escudo.reclamar(codigo, r)).claveComprador);
          } catch (e) {
            setError(mensajeDeError(e).texto);
          } finally {
            setCargando(false);
          }
        }}
      >
        Abrir la compra
      </Boton>
    </Tarjeta>
  );
}

export function CompradorConClaveRecordada({ codigo, k, r = "" }: { codigo: string; k: string; r?: string }) {
  const [abierta, setAbierta] = useState("");
  // En el servidor no hay localStorage: "undefined" significa "todavía no sé".
  const guardada = useSyncExternalStore(
    sinSuscripcion,
    () => window.localStorage.getItem(llave(codigo)),
    () => undefined,
  );

  useEffect(() => {
    if (k) window.localStorage.setItem(llave(codigo), k);
  }, [codigo, k]);

  const clave = k || abierta;
  if (clave) return <VistaComprador codigo={codigo} k={clave} />;
  if (guardada === undefined) return <Cargando />;
  // Si este navegador ya abrió el link del vendedor, se usa la clave guardada (el código ya no sirve).
  if (r && !guardada) {
    return (
      <AbrirLinkDelVendedor
        codigo={codigo}
        r={r}
        alAbrir={(nueva) => {
          window.localStorage.setItem(llave(codigo), nueva);
          // La dirección pasa a llevar la clave: así se puede guardar como favorito.
          window.history.replaceState(null, "", `/escudo/c/${codigo}?k=${encodeURIComponent(nueva)}`);
          setAbierta(nueva);
        }}
      />
    );
  }
  return <VistaComprador codigo={codigo} k={guardada ?? ""} />;
}
