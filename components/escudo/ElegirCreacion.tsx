"use client";

// Pantalla 1 · ¿Compras o vendes? Cualquiera de los dos puede armar el link protegido.
// "/escudo#vendo" abre directo la pestaña del vendedor.

import { useEffect, useState } from "react";
import { CrearOrden } from "./CrearOrden";
import { CrearVenta } from "./CrearVenta";

type Lado = "compro" | "vendo";

export function ElegirCreacion() {
  const [lado, setLado] = useState<Lado>("compro");

  useEffect(() => {
    const leer = () => setLado(window.location.hash === "#vendo" ? "vendo" : "compro");
    leer();
    window.addEventListener("hashchange", leer);
    return () => window.removeEventListener("hashchange", leer);
  }, []);

  function elegir(l: Lado) {
    setLado(l);
    window.history.replaceState(null, "", l === "vendo" ? "#vendo" : window.location.pathname);
  }

  const clase = (activo: boolean) =>
    `flex-1 rounded-xl py-2.5 text-sm font-semibold transition ${activo ? "bg-white text-indigo-800 shadow ring-1 ring-slate-200" : "text-slate-600 hover:text-slate-900"}`;

  return (
    <>
      <div role="tablist" aria-label="¿Compras o vendes?" className="flex gap-1 rounded-2xl bg-slate-100 p-1">
        <button type="button" role="tab" aria-selected={lado === "compro"} className={clase(lado === "compro")} onClick={() => elegir("compro")}>
          Compro
        </button>
        <button type="button" role="tab" aria-selected={lado === "vendo"} className={clase(lado === "vendo")} onClick={() => elegir("vendo")}>
          Vendo
        </button>
      </div>
      {lado === "vendo" ? <CrearVenta /> : <CrearOrden />}
    </>
  );
}
