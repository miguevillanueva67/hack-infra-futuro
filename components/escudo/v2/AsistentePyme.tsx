"use client";

// Versión 2 · Asistente para pasar a Modo Pyme, en 4 pasos:
// 1) Qué es · 2) Datos de inicio de actividades · 3) Situación tributaria (SIMULADA) · 4) Verificación con cámara (SIMULADA).
// La foto se queda en el navegador: nunca se sube ni se guarda.

import { useEffect, useRef, useState } from "react";
import { URL_INICIO_ACTIVIDADES_SII, type PerfilVendedor } from "@/lib/escudo/contratos-v2";
import { escudoV2 } from "@/lib/escudo/cliente/v2";
import { formatoFecha, mensajeDeError } from "@/lib/escudo/cliente/mensajes";
import { rutEsValido } from "@/lib/escudo/rut";
import { Aviso, Boton, BotonEnlace, Campo, Cargando, Fila, Tarjeta, Titulo, claseEntrada } from "../ui";

type Paso = "intro" | "datos" | "cumplimiento" | "camara" | "listo";

function pasoSegun(p: PerfilVendedor): Paso {
  if (p.nivel === "PYME") return "listo";
  if (p.cumplimiento) return "camara";
  if (p.pyme) return "cumplimiento";
  return "intro";
}

const NOMBRES: Record<Exclude<Paso, "intro">, string> = { datos: "1. Inicio de actividades", cumplimiento: "2. Situación tributaria", camara: "3. Verificación", listo: "Listo" };

function Progreso({ paso }: { paso: Paso }) {
  if (paso === "intro") return null;
  const orden: Paso[] = ["datos", "cumplimiento", "camara", "listo"];
  const i = orden.indexOf(paso);
  return (
    <div className="flex gap-1.5" aria-label={`Paso ${NOMBRES[paso as Exclude<Paso, "intro">]}`}>
      {orden.map((p, j) => (
        <span key={p} className={`h-1.5 flex-1 rounded-full ${j <= i ? "bg-indigo-700" : "bg-slate-300"}`} />
      ))}
    </div>
  );
}

export function AsistentePyme({ codigo, k }: { codigo: string; k: string }) {
  const [perfil, setPerfil] = useState<PerfilVendedor | null>(null);
  const [paso, setPaso] = useState<Paso>("intro");
  const [error, setError] = useState<string | null>(null);
  const [cargando, setCargando] = useState(false);

  useEffect(() => {
    if (!codigo || !k) return;
    escudoV2
      .vendedor(codigo, k)
      .then((d) => {
        setPerfil(d.perfil);
        setPaso(pasoSegun(d.perfil));
      })
      .catch((e) => setError(mensajeDeError(e).texto));
  }, [codigo, k]);

  if (!codigo || !k) return <Aviso tipo="error" titulo="Falta el link">Abre esta página desde tu link de vendedor.</Aviso>;
  if (!perfil) return error ? <Aviso tipo="error">{error}</Aviso> : <Cargando />;

  const volver = `/escudo/v/${encodeURIComponent(codigo)}?k=${encodeURIComponent(k)}`;

  async function ejecutar(fn: () => Promise<{ perfil: PerfilVendedor }>, siguiente: Paso) {
    setCargando(true);
    setError(null);
    try {
      const r = await fn();
      setPerfil(r.perfil);
      setPaso(siguiente);
    } catch (e) {
      setError(mensajeDeError(e).texto);
    } finally {
      setCargando(false);
    }
  }

  return (
    <div className="space-y-4">
      <Progreso paso={paso} />

      {paso === "intro" && (
        <Tarjeta className="space-y-4">
          <Titulo sub="Para quienes venden seguido o tienen un negocio.">Modo Pyme</Titulo>
          <ul className="space-y-2 text-base text-slate-700">
            <li>✅ Vendes <b>sin límite</b> de ventas ni de monto al mes.</li>
            <li>✅ Mismo pago protegido para tus compradores.</li>
            <li>✅ Ves tus ventas del mes y las descargas para tu contabilidad.</li>
          </ul>
          <Aviso tipo="info" titulo="Qué te vamos a pedir">
            Tus datos de inicio de actividades en el SII, revisar tu situación tributaria y una verificación con cámara. Lo exige la ley
            (art. 68 del Código Tributario) a las plataformas como la nuestra.
          </Aviso>
          <Boton onClick={() => setPaso("datos")}>Empezar</Boton>
          <BotonEnlace href={volver} variante="secundario">
            Volver a la venta
          </BotonEnlace>
        </Tarjeta>
      )}

      {paso === "datos" && <FormularioDatos cargando={cargando} alEnviar={(datos) => ejecutar(() => escudoV2.solicitarPyme(codigo, k, datos), "cumplimiento")} />}

      {paso === "cumplimiento" && (
        <Tarjeta className="space-y-4">
          <Titulo sub="Revisamos si tienes tus declaraciones e impuestos al día. Lo repetimos cada semestre (enero y julio).">
            Tu situación tributaria
          </Titulo>
          {perfil.cumplimiento ? (
            <ResultadoCumplimiento perfil={perfil} />
          ) : (
            <Boton cargando={cargando} onClick={() => ejecutar(() => escudoV2.revisarCumplimiento(codigo, k), "cumplimiento")}>
              Consultar mi situación tributaria (simulado)
            </Boton>
          )}
          {perfil.cumplimiento && <Boton onClick={() => setPaso("camara")}>Continuar</Boton>}
          <p className="text-xs text-slate-500">Demo: esta consulta es simulada, no se conecta con el SII.</p>
        </Tarjeta>
      )}

      {paso === "camara" && <VerificacionCamara cargando={cargando} alVerificar={() => ejecutar(() => escudoV2.verificar(codigo, k), "listo")} />}

      {paso === "listo" && (
        <Tarjeta className="space-y-4">
          <Aviso tipo="ok" titulo="¡Ya eres Pyme!">
            Desde ahora vendes sin límite de ventas ni de monto.
          </Aviso>
          {perfil.pyme && (
            <div>
              <Fila etiqueta="Nombre" valor={perfil.pyme.nombreORazonSocial} />
              <Fila etiqueta="Giro" valor={perfil.pyme.giro} />
              {perfil.pyme.verificadoEn && <Fila etiqueta="Verificado" valor={formatoFecha(perfil.pyme.verificadoEn)} />}
            </div>
          )}
          {perfil.cumplimiento?.estado === "NO_AL_DIA" && <AvisoIva />}
          <BotonEnlace href={volver}>Volver a la venta</BotonEnlace>
        </Tarjeta>
      )}

      {error && <Aviso tipo="error">{error}</Aviso>}
    </div>
  );
}

function AvisoIva() {
  return (
    <Aviso tipo="alerta" titulo="Anticipo de IVA">
      Como no estás al día con el SII, en tus ventas quedará marcado un anticipo de IVA pendiente, como pide la ley. Puedes seguir vendiendo; se
      quita cuando regularices tu situación.
    </Aviso>
  );
}

function ResultadoCumplimiento({ perfil }: { perfil: PerfilVendedor }) {
  const c = perfil.cumplimiento!;
  return (
    <div className="space-y-3">
      {c.estado === "AL_DIA" ? (
        <Aviso tipo="ok" titulo="Estás al día">
          No tienes obligaciones pendientes.
        </Aviso>
      ) : (
        <AvisoIva />
      )}
      <Fila etiqueta="Semestre" valor={c.semestre} />
      <Fila etiqueta="Revisado" valor={formatoFecha(c.revisadoEn)} />
    </div>
  );
}

function FormularioDatos({
  cargando,
  alEnviar,
}: {
  cargando: boolean;
  alEnviar: (d: { nombreORazonSocial: string; rutContribuyente: string; giro: string; fechaInicioActividades: string }) => void;
}) {
  const [nombre, setNombre] = useState("");
  const [rut, setRut] = useState("");
  const [giro, setGiro] = useState("");
  const [fecha, setFecha] = useState("");
  const hoy = new Date().toISOString().slice(0, 10);
  const listo = nombre.trim() && rutEsValido(rut) && giro.trim() && fecha && fecha <= hoy;

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (listo) alEnviar({ nombreORazonSocial: nombre.trim(), rutContribuyente: rut, giro: giro.trim(), fechaInicioActividades: fecha });
      }}
      noValidate
    >
      <Tarjeta className="space-y-4">
        <Titulo sub="Los datos con que hiciste tu inicio de actividades en el SII.">Inicio de actividades</Titulo>
        <Campo etiqueta="Nombre o razón social">
          <input className={claseEntrada} value={nombre} placeholder="Mi Tienda SpA" onChange={(e) => setNombre(e.target.value)} />
        </Campo>
        <Campo etiqueta="RUT del contribuyente" ayuda="Tu RUT o el de tu empresa." error={rut && !rutEsValido(rut) ? "RUT no válido." : undefined}>
          <input className={claseEntrada} value={rut} placeholder="76.123.456-0" onChange={(e) => setRut(e.target.value)} />
        </Campo>
        <Campo etiqueta="Giro (qué vendes)">
          <input className={claseEntrada} value={giro} placeholder="Venta de ropa usada" onChange={(e) => setGiro(e.target.value)} />
        </Campo>
        <Campo etiqueta="Fecha de inicio de actividades" error={fecha && fecha > hoy ? "La fecha no puede ser futura." : undefined}>
          <input className={claseEntrada} type="date" max={hoy} value={fecha} onChange={(e) => setFecha(e.target.value)} />
        </Campo>
        <p className="text-sm text-slate-600">
          ¿Aún no tienes inicio de actividades? Se hace gratis en{" "}
          <a href={URL_INICIO_ACTIVIDADES_SII} target="_blank" rel="noopener noreferrer" className="text-indigo-700 underline">
            sii.cl
          </a>
          .
        </p>
        <Boton type="submit" disabled={!listo} cargando={cargando}>
          Continuar
        </Boton>
      </Tarjeta>
    </form>
  );
}

function VerificacionCamara({ cargando, alVerificar }: { cargando: boolean; alVerificar: () => void }) {
  const video = useRef<HTMLVideoElement>(null);
  const lienzo = useRef<HTMLCanvasElement>(null);
  const flujo = useRef<MediaStream | null>(null);
  const [estado, setEstado] = useState<"apagada" | "encendida" | "foto" | "sin-camara">("apagada");

  function apagar() {
    flujo.current?.getTracks().forEach((t) => t.stop());
    flujo.current = null;
  }
  useEffect(() => apagar, []);

  async function encender() {
    try {
      const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user" }, audio: false });
      flujo.current = s;
      setEstado("encendida");
      requestAnimationFrame(() => {
        if (video.current) {
          video.current.srcObject = s;
          void video.current.play();
        }
      });
    } catch {
      setEstado("sin-camara");
    }
  }

  function tomarFoto() {
    const v = video.current;
    const c = lienzo.current;
    if (v && c) {
      c.width = v.videoWidth || 320;
      c.height = v.videoHeight || 240;
      c.getContext("2d")?.drawImage(v, 0, 0, c.width, c.height);
    }
    apagar();
    setEstado("foto");
  }

  return (
    <Tarjeta className="space-y-4">
      <Titulo sub="Una foto de tu cara para confirmar que eres tú. Demo: la verificación es simulada y la foto no sale de tu teléfono.">
        Verificación
      </Titulo>
      <div className="overflow-hidden rounded-xl bg-slate-900">
        <video ref={video} playsInline muted className={estado === "encendida" ? "block w-full" : "hidden"} />
        <canvas ref={lienzo} className={estado === "foto" ? "block w-full" : "hidden"} />
        {(estado === "apagada" || estado === "sin-camara") && <div className="flex h-40 items-center justify-center text-4xl">🤳</div>}
      </div>
      {estado === "sin-camara" && <Aviso tipo="alerta">No pudimos abrir la cámara. Puedes continuar sin cámara en esta demo.</Aviso>}
      {estado === "apagada" && <Boton onClick={encender}>Abrir cámara</Boton>}
      {estado === "encendida" && <Boton onClick={tomarFoto}>Tomar foto</Boton>}
      {estado === "foto" && (
        <Boton cargando={cargando} onClick={alVerificar}>
          Verificar (simulado)
        </Boton>
      )}
      {estado !== "foto" && (
        <Boton
          variante="secundario"
          cargando={cargando}
          onClick={() => {
            apagar();
            alVerificar();
          }}
        >
          Continuar sin cámara (demo)
        </Boton>
      )}
    </Tarjeta>
  );
}
