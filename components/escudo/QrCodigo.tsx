"use client";

// Dibuja el QR del token de entrega y muestra el código en texto (respaldo).
// Plan B: si el QR no se puede dibujar, queda el código en grande.

import QRCode from "qrcode";
import { useEffect, useState } from "react";

/** Separa el código en grupos de 4 para leerlo en voz alta. Al escribirlo, los espacios se ignoran. */
export function agruparCodigo(token: string): string {
  return token.replace(/(.{4})(?=.)/g, "$1 ");
}

export function QrCodigo({ token }: { token: string }) {
  const [imagen, setImagen] = useState<string | null>(null);
  const [fallo, setFallo] = useState(false);

  useEffect(() => {
    let vivo = true;
    QRCode.toDataURL(token, { width: 320, margin: 1, errorCorrectionLevel: "M" })
      .then((url) => vivo && setImagen(url))
      .catch(() => vivo && setFallo(true));
    return () => {
      vivo = false;
    };
  }, [token]);

  return (
    <div className="flex flex-col items-center gap-3">
      {imagen && !fallo ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={imagen} alt="QR de entrega" width={260} height={260} className="rounded-xl bg-white p-2 ring-1 ring-slate-200" />
      ) : !fallo ? (
        <div className="h-[260px] w-[260px] animate-pulse rounded-xl bg-slate-100" />
      ) : null}
      <div className="text-center">
        <p className="text-sm text-slate-600">o dicta este código</p>
        <p className={`font-mono font-bold tracking-widest text-slate-900 ${fallo ? "text-4xl" : "text-2xl"}`}>{agruparCodigo(token)}</p>
      </div>
    </div>
  );
}
