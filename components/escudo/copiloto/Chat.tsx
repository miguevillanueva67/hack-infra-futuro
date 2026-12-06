"use client";

// Copiloto Pyme · chat con burbujas, 5 preguntas de un toque y la fuente bajo cada respuesta.

import { useRef, useEffect, useState, type ReactNode } from "react";
import {
  LIMITES_COPILOTO,
  PREGUNTAS_EJEMPLO,
  type ClienteCopiloto,
  type MensajeChat,
  type RespuestaCopiloto,
} from "@/lib/escudo/copiloto/contratos";
import { Boton, Tarjeta, claseEntrada } from "../ui";

interface Burbuja extends MensajeChat {
  respuesta?: RespuestaCopiloto;
}

export function Chat({
  cliente,
  codigo,
  k,
  botonVoz,
}: {
  cliente: ClienteCopiloto;
  codigo: string;
  k: string;
  /** Espacio para el BotonVoz de Clemente: recibe una función que escribe en el chat. */
  botonVoz?: (alTranscribir: (texto: string) => void) => ReactNode;
}) {
  const [burbujas, setBurbujas] = useState<Burbuja[]>([]);
  const [texto, setTexto] = useState("");
  const [pensando, setPensando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fin = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fin.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [burbujas, pensando]);

  async function preguntar(pregunta: string) {
    const limpia = pregunta.trim().slice(0, LIMITES_COPILOTO.maxCaracteres);
    if (!limpia || pensando) return;
    setError(null);
    setTexto("");
    const nuevas: Burbuja[] = [...burbujas, { rol: "vendedor", texto: limpia }];
    setBurbujas(nuevas);
    setPensando(true);
    try {
      const historial = nuevas.slice(-LIMITES_COPILOTO.maxMensajes).map(({ rol, texto }) => ({ rol, texto }));
      const respuesta = await cliente.chat(codigo, k, historial);
      setBurbujas([...nuevas, { rol: "copiloto", texto: respuesta.texto, respuesta }]);
    } catch {
      setError("No pude responder ahora. Intenta de nuevo en un momento.");
    } finally {
      setPensando(false);
    }
  }

  return (
    <Tarjeta className="space-y-4">
      <div>
        <h2 className="text-xl font-bold text-slate-900">Pregúntale a tu copiloto</h2>
        <p className="mt-1 text-sm text-slate-500">Responde con tus ventas reales del Escudo.</p>
      </div>

      <div className="flex flex-wrap gap-2">
        {PREGUNTAS_EJEMPLO.map((q) => (
          <button
            key={q.id}
            type="button"
            disabled={pensando}
            onClick={() => preguntar(q.texto)}
            className="rounded-full bg-indigo-50 px-3.5 py-2 text-left text-sm font-medium text-indigo-800 ring-1 ring-indigo-200 transition hover:bg-indigo-100 active:scale-[0.98] disabled:opacity-50"
          >
            {q.texto}
          </button>
        ))}
      </div>

      <div className="space-y-3 lg:max-h-[440px] lg:overflow-y-auto lg:pr-1" aria-live="polite">
        {burbujas.map((b, i) =>
          b.rol === "vendedor" ? (
            <div key={i} className="flex justify-end">
              <p className="max-w-[85%] rounded-2xl rounded-br-md bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-2.5 text-base text-white">{b.texto}</p>
            </div>
          ) : (
            <div key={i} className="max-w-[92%] space-y-1.5">
              <div className="rounded-2xl rounded-bl-md bg-slate-100 px-4 py-3 text-base leading-relaxed text-slate-900">
                {b.respuesta?.origen === "PREPARADA" && (
                  <span className="mb-1.5 inline-block rounded-full bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-800">respuesta preparada</span>
                )}
                <p>{b.texto}</p>
              </div>
              {b.respuesta && b.respuesta.fuentes.length > 0 && (
                <p className="px-1 text-xs text-slate-500">
                  Fuente:{" "}
                  {b.respuesta.fuentes.map((f, j) => (
                    <span key={f.url}>
                      {j > 0 && " · "}
                      <a href={f.url} target="_blank" rel="noreferrer" className="underline decoration-slate-300 hover:text-indigo-700">
                        {f.nombre}
                      </a>
                    </span>
                  ))}
                </p>
              )}
              {b.respuesta && <p className="px-1 text-xs text-slate-400">{b.respuesta.aviso}</p>}
            </div>
          ),
        )}
        {pensando && (
          <div className="flex items-center gap-2 px-1 text-sm text-slate-500">
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-slate-300 border-t-indigo-600" />
            Pensando…
          </div>
        )}
        {error && <p role="alert" className="text-sm font-medium text-red-600">{error}</p>}
        <div ref={fin} />
      </div>

      <form
        className="space-y-2"
        onSubmit={(e) => {
          e.preventDefault();
          preguntar(texto);
        }}
      >
        <div className="flex items-center gap-2">
          <input
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            maxLength={LIMITES_COPILOTO.maxCaracteres}
            placeholder="Escribe tu pregunta…"
            aria-label="Tu pregunta"
            className={claseEntrada}
            disabled={pensando}
          />
          {botonVoz?.((t) => preguntar(t))}
        </div>
        <Boton type="submit" disabled={!texto.trim() || pensando}>
          Preguntar
        </Boton>
      </form>
    </Tarjeta>
  );
}
