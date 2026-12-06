"use client";

// Escáner de QR con la cámara (html5-qrcode). Si la cámara no funciona,
// el vendedor siempre puede escribir el código a mano (Plan B), en la pantalla que lo usa.

import { useEffect, useRef, useState } from "react";

const ID = "escudo-escaner-qr";

export function EscanerQr({ alLeer, alCerrar }: { alLeer: (texto: string) => void; alCerrar: () => void }) {
  const [error, setError] = useState<string | null>(null);
  const alLeerRef = useRef(alLeer);
  useEffect(() => {
    alLeerRef.current = alLeer;
  }, [alLeer]);

  useEffect(() => {
    let detener: (() => Promise<void>) | null = null;
    let cancelado = false;
    let leido = false;

    (async () => {
      try {
        const { Html5Qrcode } = await import("html5-qrcode");
        if (cancelado) return;
        const lector = new Html5Qrcode(ID, { verbose: false });
        await lector.start(
          { facingMode: "environment" },
          { fps: 10, qrbox: { width: 220, height: 220 } },
          (texto) => {
            if (leido) return;
            leido = true;
            alLeerRef.current(texto.trim());
          },
          () => {},
        );
        detener = async () => {
          try {
            if (lector.isScanning) await lector.stop();
            lector.clear();
          } catch {
            // nada: la cámara ya estaba apagada
          }
        };
        if (cancelado) await detener();
      } catch {
        if (!cancelado) setError("No pudimos abrir la cámara. Escribe el código que te dicta el comprador.");
      }
    })();

    return () => {
      cancelado = true;
      void detener?.();
    };
  }, []);

  return (
    <div className="space-y-3">
      <div id={ID} className="min-h-[240px] overflow-hidden rounded-xl bg-slate-900" />
      {error && <p className="text-base font-medium text-red-700">{error}</p>}
      <button type="button" onClick={alCerrar} className="w-full rounded-xl py-2 text-base font-medium text-slate-600 underline">
        Cerrar cámara
      </button>
    </div>
  );
}
