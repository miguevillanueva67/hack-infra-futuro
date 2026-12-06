"use client";

// Versión 2 · Panel de la plataforma: informe anual, nómina semestral y usuarios registrados.
// La clave queda solo en la memoria de esta pestaña y viaja en el encabezado x-clave-plataforma.

import { useState } from "react";
import type { FilaInformeAnual, FilaUsuario } from "@/lib/escudo/contratos-v2";
import type { RespuestaApi } from "@/lib/escudo/contratos";
import { formatoClp } from "@/lib/escudo/cliente/mensajes";
import { formatearRut } from "@/lib/escudo/rut";
import { Aviso, Boton, Campo, Fila, Tarjeta, Titulo, claseEntrada } from "../ui";

const base = "/api/escudo/v2/plataforma";
const NIVELES = { C2C_OCASIONAL: "Ocasional", PYME: "Pyme" } as const;

interface Datos {
  anio: number;
  informe: FilaInformeAnual[];
  semestre: string;
  nomina: { rut: string; dv: string }[];
  usuarios: FilaUsuario[];
}

async function pedir<T>(ruta: string, clave: string): Promise<T> {
  const res = await fetch(ruta, { headers: { "x-clave-plataforma": clave }, cache: "no-store" });
  const json = (await res.json()) as RespuestaApi<T>;
  if (!json.ok) throw new Error(json.error.codigo);
  return json.data;
}

export function PanelPlataforma() {
  const [clave, setClave] = useState("");
  const [datos, setDatos] = useState<Datos | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [cargando, setCargando] = useState(false);

  async function entrar(e: React.FormEvent) {
    e.preventDefault();
    setCargando(true);
    setError(null);
    const anio = new Date().getFullYear();
    try {
      const [a, n, u] = await Promise.all([
        pedir<{ anio: number; filas: FilaInformeAnual[] }>(`${base}/informe-anual?anio=${anio}`, clave),
        pedir<{ semestre: string; filas: { rut: string; dv: string }[] }>(`${base}/nomina`, clave),
        pedir<{ filas: FilaUsuario[] }>(`${base}/usuarios`, clave),
      ]);
      setDatos({ anio: a.anio, informe: a.filas, semestre: n.semestre, nomina: n.filas, usuarios: u.filas });
    } catch (err) {
      setDatos(null);
      setError(err instanceof Error && err.message === "CLAVE_INVALIDA" ? "Acceso solo para la plataforma." : "No pudimos cargar los informes.");
    } finally {
      setCargando(false);
    }
  }

  async function descargar(ruta: string, nombre: string) {
    const res = await fetch(ruta, { headers: { "x-clave-plataforma": clave }, cache: "no-store" });
    if (!res.ok) return setError("No pudimos descargar el archivo.");
    const url = URL.createObjectURL(await res.blob());
    const a = document.createElement("a");
    a.href = url;
    a.download = nombre;
    a.click();
    URL.revokeObjectURL(url);
  }

  if (!datos) {
    return (
      <form onSubmit={entrar} className="space-y-4">
        <Tarjeta className="space-y-4">
          <Titulo sub="Solo para el equipo de la plataforma.">Informes para el SII</Titulo>
          <Campo etiqueta="Clave de la plataforma">
            <input className={claseEntrada} type="password" autoComplete="off" value={clave} onChange={(e) => setClave(e.target.value)} />
          </Campo>
          <Boton type="submit" disabled={!clave} cargando={cargando}>
            Entrar
          </Boton>
        </Tarjeta>
        {error && <Aviso tipo="error">{error}</Aviso>}
      </form>
    );
  }

  return (
    <div className="space-y-4">
      <Aviso tipo="info" titulo="Informe para el SII según el art. 68 del Código Tributario (formato de demo)">
        No se envía nada al SII: son los archivos que la plataforma debe preparar.
      </Aviso>

      <Tarjeta className="space-y-2">
        <Titulo sub="Vendedores que declararon no requerir inicio de actividades: operaciones y monto del año.">Informe anual {datos.anio}</Titulo>
        {datos.informe.length === 0 && <p className="text-slate-600">Sin vendedores con declaración.</p>}
        {datos.informe.map((f) => (
          <Fila key={f.rut} etiqueta={formatearRut(f.rut)} valor={`${f.operaciones} op. · ${formatoClp(f.montoClp)}`} />
        ))}
        <Boton variante="secundario" onClick={() => descargar(`${base}/informe-anual?anio=${datos.anio}&formato=csv`, `informe-anual-${datos.anio}.csv`)}>
          Descargar CSV
        </Boton>
      </Tarjeta>

      <Tarjeta className="space-y-2">
        <Titulo sub="Vendedores con relación vigente, para que el SII revise su cumplimiento (enero y julio).">Nómina {datos.semestre}</Titulo>
        <p className="text-slate-700">{datos.nomina.length} vendedores · formato RUT;DV</p>
        <Boton variante="secundario" onClick={() => descargar(`${base}/nomina?formato=csv`, `nomina-${datos.semestre}.csv`)}>
          Descargar CSV
        </Boton>
      </Tarjeta>

      <Tarjeta className="space-y-2">
        <Titulo sub="Lista de usuarios vendedores con su nivel.">Usuarios registrados</Titulo>
        {datos.usuarios.map((u) => (
          <Fila
            key={u.rut}
            etiqueta={formatearRut(u.rut)}
            valor={`${NIVELES[u.nivel]}${u.declaro ? " · declaró" : ""}${u.cumplimiento ? ` · ${u.cumplimiento === "AL_DIA" ? "al día" : "no al día"}` : ""}`}
          />
        ))}
        <Boton variante="secundario" onClick={() => descargar(`${base}/usuarios?formato=csv`, "usuarios-registrados.csv")}>
          Descargar CSV
        </Boton>
      </Tarjeta>
    </div>
  );
}
