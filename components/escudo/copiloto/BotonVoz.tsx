"use client";

// Copiloto Pyme · Rol C (Clemente): botones de voz.
//  - BotonVoz: mantener apretado, hablar y soltar → la pregunta se escribe en el chat.
//  - BotonEscuchar: lee en voz alta una respuesta o el resumen semanal.
//  - BotonWhatsApp: comparte un texto por WhatsApp.
// Con ELEVENLABS_API_KEY usa ElevenLabs; sin clave, la voz y el dictado del navegador (la demo no se cae).

import { useEffect, useRef, useState } from "react";
import { Boton, BotonEnlace } from "../ui";
import { hablarConNavegador, hayDictadoElevenLabs, linkWhatsApp, pedirTranscripcion, pedirVoz } from "@/lib/escudo/copiloto/voz";

// ───────────────────────── Dictado del navegador (tipos mínimos) ─────────────────────────

interface ReconocimientoVoz {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start(): void;
  stop(): void;
}
type ConstructorReconocimiento = new () => ReconocimientoVoz;

function reconocimientoDelNavegador(): ConstructorReconocimiento | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as { SpeechRecognition?: ConstructorReconocimiento; webkitSpeechRecognition?: ConstructorReconocimiento };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

function puedeGrabar(): boolean {
  return typeof window !== "undefined" && typeof MediaRecorder !== "undefined" && !!navigator.mediaDevices?.getUserMedia;
}

// ───────────────────────── BotonVoz: dictar la pregunta ─────────────────────────

type ModoDictado = "cargando" | "ELEVENLABS" | "NAVEGADOR" | "NINGUNO";
type EstadoDictado = "quieto" | "escuchando" | "transcribiendo";

/** Para el chat: `botonVoz={(alTranscribir) => <BotonVoz alTranscribir={alTranscribir} />}` */
export function BotonVoz({ alTranscribir }: { alTranscribir: (texto: string) => void }) {
  const [modo, setModo] = useState<ModoDictado>("cargando");
  const [estado, setEstado] = useState<EstadoDictado>("quieto");
  const [aviso, setAviso] = useState<string | null>(null);
  const grabadora = useRef<MediaRecorder | null>(null);
  const reconocimiento = useRef<ReconocimientoVoz | null>(null);
  /** true mientras el dedo (o la tecla) sigue apretado. */
  const apretado = useRef(false);

  useEffect(() => {
    let vivo = true;
    hayDictadoElevenLabs().then((eleven) => {
      if (!vivo) return;
      if (eleven && puedeGrabar()) setModo("ELEVENLABS");
      else if (reconocimientoDelNavegador()) setModo("NAVEGADOR");
      else setModo("NINGUNO");
    });
    return () => {
      vivo = false;
    };
  }, []);

  function entregar(texto: string) {
    const t = texto.trim();
    if (t) alTranscribir(t);
    else setAviso("No te escuché bien. Intenta de nuevo.");
  }

  async function empezar() {
    apretado.current = true;
    if (estado !== "quieto") return;
    setAviso(null);
    if (modo === "ELEVENLABS") {
      try {
        const flujo = await navigator.mediaDevices.getUserMedia({ audio: true });
        const g = new MediaRecorder(flujo);
        const trozos: Blob[] = [];
        g.ondataavailable = (e) => e.data.size > 0 && trozos.push(e.data);
        g.onstop = async () => {
          flujo.getTracks().forEach((t) => t.stop());
          const audio = new Blob(trozos, { type: g.mimeType || "audio/webm" });
          if (audio.size < 1000) {
            setEstado("quieto");
            setAviso("Mantén apretado el botón mientras hablas.");
            return;
          }
          setEstado("transcribiendo");
          const texto = await pedirTranscripcion(audio);
          setEstado("quieto");
          if (texto === null) {
            // ElevenLabs no respondió: la próxima vez usamos el dictado del navegador.
            if (reconocimientoDelNavegador()) setModo("NAVEGADOR");
            setAviso("No pude transcribir. Intenta de nuevo.");
          } else entregar(texto);
        };
        grabadora.current = g;
        g.start();
        setEstado("escuchando");
        // Si soltó mientras se pedía el micrófono, cortamos al tiro.
        if (!apretado.current) detener();
      } catch {
        setAviso("Permite el uso del micrófono para dictar.");
        setEstado("quieto");
      }
      return;
    }
    if (modo === "NAVEGADOR") {
      const R = reconocimientoDelNavegador();
      if (!R) return;
      const r = new R();
      r.lang = "es-CL";
      r.interimResults = false;
      r.maxAlternatives = 1;
      let oido = "";
      r.onresult = (e) => {
        oido = Array.from(e.results)
          .map((x) => x[0]?.transcript ?? "")
          .join(" ");
      };
      r.onerror = () => setAviso("No te escuché bien. Intenta de nuevo.");
      r.onend = () => {
        setEstado("quieto");
        reconocimiento.current = null;
        if (oido) entregar(oido);
      };
      reconocimiento.current = r;
      r.start();
      setEstado("escuchando");
    }
  }

  function detener() {
    if (grabadora.current?.state === "recording") grabadora.current.stop();
    grabadora.current = null;
    reconocimiento.current?.stop();
  }

  function soltar() {
    apretado.current = false;
    detener();
  }

  function esTeclaHablar(e: React.KeyboardEvent) {
    return e.key === " " || e.key === "Enter";
  }

  if (modo === "NINGUNO") return null;

  const escuchando = estado === "escuchando";
  const ocupado = modo === "cargando" || estado === "transcribiendo";
  const etiqueta = escuchando ? "Escuchando… suelta para enviar" : estado === "transcribiendo" ? "Escribiendo tu pregunta…" : "Mantén apretado para hablar";

  return (
    <div className="relative shrink-0">
      <button
        type="button"
        aria-label={etiqueta}
        title={etiqueta}
        disabled={ocupado}
        onPointerDown={(e) => {
          e.preventDefault();
          void empezar();
        }}
        onPointerUp={soltar}
        onPointerLeave={soltar}
        onPointerCancel={soltar}
        onContextMenu={(e) => e.preventDefault()}
        onKeyDown={(e) => {
          if (!esTeclaHablar(e) || e.repeat) return;
          e.preventDefault();
          void empezar();
        }}
        onKeyUp={(e) => {
          if (esTeclaHablar(e)) soltar();
        }}
        className={`grid h-14 w-14 touch-none select-none place-items-center rounded-2xl text-2xl transition active:scale-95 disabled:opacity-50 ${
          escuchando
            ? "animate-pulse bg-red-500 text-white shadow-lg shadow-red-500/30"
            : "bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-lg shadow-indigo-600/25"
        }`}
      >
        {estado === "transcribiendo" ? (
          <span className="h-5 w-5 animate-spin rounded-full border-2 border-current border-t-transparent" aria-hidden />
        ) : (
          <span aria-hidden>🎤</span>
        )}
      </button>
      {(aviso || escuchando) && (
        <p role="status" className="absolute right-0 top-full z-10 mt-1 w-48 rounded-xl bg-slate-900 px-3 py-2 text-xs text-white shadow-lg">
          {escuchando ? "Te escucho… suelta para enviar." : aviso}
        </p>
      )}
    </div>
  );
}

// ───────────────────────── BotonEscuchar: oír un texto ─────────────────────────

type EstadoEscuchar = "quieto" | "cargando" | "sonando";

/** Para el resumen: `botonVoz={(texto) => <BotonEscuchar texto={texto} etiqueta="🔊 Escuchar resumen" />}` */
export function BotonEscuchar({
  texto,
  etiqueta = "🔊 Escuchar",
  variante = "secundario",
}: {
  texto: string;
  etiqueta?: string;
  variante?: "primario" | "secundario";
}) {
  const [estado, setEstado] = useState<EstadoEscuchar>("quieto");
  const [deEleven, setDeEleven] = useState(false);
  const audio = useRef<HTMLAudioElement | null>(null);
  const url = useRef<string | null>(null);

  function limpiar() {
    audio.current?.pause();
    audio.current = null;
    if (url.current) URL.revokeObjectURL(url.current);
    url.current = null;
    if (typeof window !== "undefined" && "speechSynthesis" in window) window.speechSynthesis.cancel();
  }

  useEffect(() => limpiar, []);

  async function alternar() {
    if (estado !== "quieto") {
      limpiar();
      setEstado("quieto");
      return;
    }
    setEstado("cargando");
    const r = await pedirVoz(texto);
    if (r.modo === "AUDIO") {
      url.current = r.url;
      const a = new Audio(r.url);
      audio.current = a;
      a.onended = () => {
        limpiar();
        setEstado("quieto");
      };
      try {
        await a.play();
        setDeEleven(true);
        setEstado("sonando");
        return;
      } catch {
        limpiar();
      }
    }
    setDeEleven(false);
    const pudo = hablarConNavegador(texto, () => setEstado("quieto"));
    setEstado(pudo ? "sonando" : "quieto");
  }

  return (
    <div className="space-y-1">
      <Boton type="button" variante={variante} onClick={alternar} disabled={estado === "cargando"}>
        {estado === "cargando" ? "Preparando el audio…" : estado === "sonando" ? "⏹ Detener" : etiqueta}
      </Boton>
      {estado === "sonando" && (
        <p className="text-center text-xs text-slate-500">{deEleven ? "Voz generada con ElevenLabs" : "Voz del navegador"}</p>
      )}
    </div>
  );
}

// ───────────────────────── BotonWhatsApp: compartir ─────────────────────────

export function BotonWhatsApp({ texto, etiqueta = "Compartir por WhatsApp" }: { texto: string; etiqueta?: string }) {
  return (
    <BotonEnlace variante="whatsapp" href={linkWhatsApp(texto)} target="_blank" rel="noreferrer">
      {etiqueta}
    </BotonEnlace>
  );
}
