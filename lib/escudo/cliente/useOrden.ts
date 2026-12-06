"use client";

// Hook que carga una orden y la mantiene al día consultando cada 3 segundos.
// Mientras la orden espera el pago, pregunta con `sincronizar` (así detecta el pago
// y el ataque PAGADOR_DISTINTO). En los demás estados no finales, vuelve a pedir la orden.

import { useCallback, useEffect, useRef, useState } from "react";
import type { OrdenPublica, RolEnOrden } from "@/lib/escudo/contratos";
import { escudo } from "./index";
import { ESTADOS_FINALES, codigoDeError, mensajeDeError } from "./mensajes";

const CADA_MS = 3000;

export function useOrden(codigo: string, k: string) {
  const [orden, setOrden] = useState<OrdenPublica | null>(null);
  const [rol, setRol] = useState<RolEnOrden | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pagadorDistinto, setPagadorDistinto] = useState(false);
  const ordenRef = useRef<OrdenPublica | null>(null);

  const aplicar = useCallback((o: OrdenPublica) => {
    ordenRef.current = o;
    setOrden(o);
  }, []);

  const recargar = useCallback(async () => {
    try {
      const r = await escudo.obtenerOrden(codigo, k);
      aplicar(r.orden);
      setRol(r.rol);
      setError(null);
    } catch (e) {
      setError(mensajeDeError(e).texto);
    }
  }, [codigo, k, aplicar]);

  /** Pregunta si ya se pagó. Devuelve true si la orden avanzó. */
  const sincronizar = useCallback(async () => {
    try {
      const r = await escudo.sincronizar(codigo);
      aplicar(r.orden);
      setPagadorDistinto(false);
      return r.orden.estado !== "PAYMENT_PENDING";
    } catch (e) {
      if (codigoDeError(e) === "PAGADOR_DISTINTO") setPagadorDistinto(true);
      return false;
    }
  }, [codigo, aplicar]);

  useEffect(() => {
    // Primera carga (asíncrona: el estado se actualiza cuando llega la respuesta).
    const primera = setTimeout(recargar, 0);
    const id = setInterval(() => {
      const o = ordenRef.current;
      if (!o || ESTADOS_FINALES.includes(o.estado)) return;
      if (o.estado === "PAYMENT_PENDING") void sincronizar();
      else void recargar();
    }, CADA_MS);
    return () => {
      clearTimeout(primera);
      clearInterval(id);
    };
  }, [recargar, sincronizar]);

  return { orden, rol, error, pagadorDistinto, setOrden: aplicar, recargar, sincronizar };
}
