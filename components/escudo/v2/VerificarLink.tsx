"use client";

// Versión 2 · ¿Este link de pago protegido es real? Cualquiera pega el link o el código y lo revisa,
// sin claves. Sirve contra links falsos y contra "ya te pagué" con pantallazos.

import { useState } from "react";
import type { Verificacion } from "@/lib/escudo/contratos-v2";
import { escudoV2 } from "@/lib/escudo/cliente/v2";
import { consejoVerificacion } from "@/lib/escudo/v2/consejos";
import { formatoClp, mensajeDeError } from "@/lib/escudo/cliente/mensajes";
import { Aviso, Boton, Campo, Fila, Tarjeta, Titulo, claseEntrada } from "../ui";

export function VerificarLink() {
  const [texto, setTexto] = useState("");
  const [frase, setFrase] = useState("");
  const [r, setR] = useState<(Verificacion & { fraseCoincide?: boolean }) | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [cargando, setCargando] = useState(false);

  async function revisar(e: React.FormEvent) {
    e.preventDefault();
    setCargando(true);
    setError(null);
    setR(null);
    try {
      setR(await escudoV2.verificarLink(texto, frase || undefined));
    } catch (err) {
      setError(mensajeDeError(err).texto);
    } finally {
      setCargando(false);
    }
  }

  return (
    <div className="space-y-4">
      <form onSubmit={revisar}>
        <Tarjeta className="space-y-4">
          <Titulo sub="Pega el link que te mandaron o su código (ESC-…). Revisamos si es real y en qué estado está el pago.">
            Verificar un link
          </Titulo>
          <Campo etiqueta="Link o código">
            <input className={claseEntrada} value={texto} placeholder="ESC-ABC123" onChange={(e) => setTexto(e.target.value)} />
          </Campo>
          <Campo etiqueta="Frase de seguridad (opcional)" ayuda="La que te dio la otra persona. Te decimos si coincide.">
            <input className={claseEntrada} value={frase} placeholder="LORO-AZUL-42" onChange={(e) => setFrase(e.target.value)} />
          </Campo>
          <Boton type="submit" disabled={!texto.trim()} cargando={cargando}>
            Verificar
          </Boton>
        </Tarjeta>
      </form>

      {error && <Aviso tipo="error">{error}</Aviso>}

      {r?.dominioAjeno && (
        <Aviso tipo="error" titulo="Este link NO es del Escudo">
          El link es del sitio <b>{r.dominioAjeno}</b>, no de nuestra página. No lo abras, no pagues ni entregues nada: puede ser una
          estafa.
          {r.existe && " El código sí es de una compra real: entra solo desde el link original que te dio el Escudo."}
        </Aviso>
      )}

      {r && !r.dominioAjeno && !r.existe && (
        <Aviso tipo="error" titulo="Este link NO es del Escudo">
          No existe ninguna compra protegida con ese código. No pagues ni entregues nada: puede ser una estafa.
        </Aviso>
      )}

      {r?.existe && !r.dominioAjeno && (
        <Tarjeta className="space-y-2">
          {(() => {
            // La frase se muestra aparte, abajo.
            const c = consejoVerificacion({ ...r, fraseCoincide: undefined });
            return (
              <Aviso tipo={c.tono} titulo={c.titulo}>
                {c.consejo}
              </Aviso>
            );
          })()}
          {r.fraseCoincide === false && (
            <Aviso tipo="error" titulo="La frase no coincide">
              La frase que te dieron no es la de esta compra. Desconfía.
            </Aviso>
          )}
          {r.fraseCoincide === true && <Aviso tipo="ok">La frase de seguridad coincide.</Aviso>}
          <Fila etiqueta="Compra" valor={r.titulo} />
          <Fila etiqueta="Monto" valor={formatoClp(r.montoClp ?? 0)} />
          <Fila etiqueta="Estado" valor={r.estado} />
          <Fila etiqueta="Comprador" valor={r.compradorRut} />
          <Fila etiqueta="Vendedor" valor={r.vendedorRut} />
        </Tarjeta>
      )}
    </div>
  );
}
