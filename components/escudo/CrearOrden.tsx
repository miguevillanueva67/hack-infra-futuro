"use client";

// Pantalla 1 · El comprador crea el link protegido y lo manda por WhatsApp.

import { useState } from "react";
import { REGLAS, calcularMontos, type RespuestaCrearOrden } from "@/lib/escudo/contratos";
import { formatearRut, normalizarRut, rutEsValido } from "@/lib/escudo/rut";
import { escudo } from "@/lib/escudo/cliente";
import { formatoClp, mensajeDeError } from "@/lib/escudo/cliente/mensajes";
import { Aviso, Boton, BotonEnlace, Campo, Tarjeta, Titulo, claseEntrada } from "./ui";

function linkCompleto(link: string): string {
  if (/^https?:\/\//.test(link)) return link;
  return `${window.location.origin}${link.startsWith("/") ? "" : "/"}${link}`;
}

function errorRut(valor: string, tocado: boolean): string | undefined {
  if (!tocado || !valor.trim()) return undefined;
  return rutEsValido(valor) ? undefined : "RUT no válido. Revisa el dígito verificador.";
}

export function CrearOrden() {
  const [titulo, setTitulo] = useState("");
  const [monto, setMonto] = useState("");
  const [compradorRut, setCompradorRut] = useState("");
  const [compradorEmail, setCompradorEmail] = useState("");
  const [vendedorRut, setVendedorRut] = useState("");
  const [tocados, setTocados] = useState<Record<string, boolean>>({});
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [creada, setCreada] = useState<(RespuestaCrearOrden & { vendedorUrl: string; compradorUrl: string }) | null>(null);
  const [copiado, setCopiado] = useState(false);

  const montoNum = Number(monto.replace(/\D/g, "")) || 0;
  const montoValido = montoNum >= REGLAS.MONTO_MINIMO_CLP && montoNum <= REGLAS.MONTO_MAXIMO_CLP;
  const mismoRut =
    rutEsValido(compradorRut) && rutEsValido(vendedorRut) && normalizarRut(compradorRut) === normalizarRut(vendedorRut);
  const listo =
    titulo.trim() && montoValido && rutEsValido(compradorRut) && rutEsValido(vendedorRut) && !mismoRut && /\S+@\S+\.\S+/.test(compradorEmail);

  const tocar = (campo: string) => setTocados((t) => ({ ...t, [campo]: true }));

  async function crear(e: React.FormEvent) {
    e.preventDefault();
    setTocados({ titulo: true, monto: true, compradorRut: true, compradorEmail: true, vendedorRut: true });
    if (!listo) return;
    setEnviando(true);
    setError(null);
    try {
      const r = await escudo.crearOrden({
        titulo: titulo.trim(),
        montoClp: montoNum,
        compradorRut,
        compradorEmail: compradorEmail.trim(),
        vendedorRut,
      });
      setCreada({ ...r, vendedorUrl: linkCompleto(r.linkVendedor), compradorUrl: linkCompleto(r.linkComprador) });
    } catch (err) {
      setError(mensajeDeError(err).texto);
    } finally {
      setEnviando(false);
    }
  }

  if (creada) {
    const mensaje = `Te pago, pero protegido 🔒 Acepta aquí: ${creada.vendedorUrl}`;
    const whatsapp = `https://wa.me/?text=${encodeURIComponent(mensaje)}`;
    return (
      <>
        <Titulo sub={`${creada.orden.titulo} · ${formatoClp(creada.orden.montoClp)}`}>¡Tu link protegido está listo!</Titulo>
        <Tarjeta className="space-y-3">
          <p className="text-base text-slate-700">Mándale este link al vendedor. Cuando acepte, podrás pagar y la plata quedará retenida.</p>
          <BotonEnlace href={whatsapp} target="_blank" rel="noopener noreferrer" variante="whatsapp">
            Enviar por WhatsApp
          </BotonEnlace>
          <div className="rounded-xl bg-slate-50 p-3 text-sm break-all text-slate-700 ring-1 ring-slate-200">{creada.vendedorUrl}</div>
          <Boton
            variante="secundario"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(mensaje);
                setCopiado(true);
                setTimeout(() => setCopiado(false), 2000);
              } catch {
                setCopiado(false);
              }
            }}
          >
            {copiado ? "¡Copiado!" : "Copiar mensaje"}
          </Boton>
        </Tarjeta>
        <Tarjeta className="space-y-3">
          <p className="font-semibold text-slate-900">Guarda este link para seguir tu compra</p>
          <p className="text-sm text-slate-600">Es solo tuyo: ahí pagas y ves tu QR de entrega. No lo compartas.</p>
          <BotonEnlace href={creada.compradorUrl}>Ir a mi compra</BotonEnlace>
        </Tarjeta>
      </>
    );
  }

  const { comisionClp, netoVendedorClp } = calcularMontos(montoNum);

  return (
    <>
      <Titulo sub="Compras algo por WhatsApp o Instagram y te juntas en persona. Paga protegido: la plata queda retenida hasta que tengas el producto.">
        Te pago, pero protegido
      </Titulo>
      <form onSubmit={crear} noValidate>
        <Tarjeta className="space-y-4">
          <Campo etiqueta="¿Qué compras?" error={tocados.titulo && !titulo.trim() ? "Escribe qué compras." : undefined}>
            <input
              className={claseEntrada}
              value={titulo}
              maxLength={60}
              placeholder="Ej: Bici aro 29 usada"
              onChange={(e) => setTitulo(e.target.value)}
              onBlur={() => tocar("titulo")}
            />
          </Campo>
          <Campo
            etiqueta="Monto"
            error={
              tocados.monto && !montoValido
                ? `Entre ${formatoClp(REGLAS.MONTO_MINIMO_CLP)} y ${formatoClp(REGLAS.MONTO_MAXIMO_CLP)}.`
                : undefined
            }
            ayuda={montoValido ? `El vendedor recibe ${formatoClp(netoVendedorClp)} (comisión ${formatoClp(comisionClp)}).` : undefined}
          >
            <input
              className={claseEntrada}
              inputMode="numeric"
              value={montoNum ? formatoClp(montoNum) : ""}
              placeholder="$150.000"
              onChange={(e) => setMonto(e.target.value)}
              onBlur={() => tocar("monto")}
            />
          </Campo>
          <Campo etiqueta="Tu RUT" ayuda="Solo tú podrás pagar este cobro." error={errorRut(compradorRut, !!tocados.compradorRut)}>
            <input
              className={claseEntrada}
              value={compradorRut}
              placeholder="12.345.678-5"
              autoComplete="off"
              onChange={(e) => setCompradorRut(e.target.value)}
              onBlur={() => {
                tocar("compradorRut");
                if (rutEsValido(compradorRut)) setCompradorRut(formatearRut(compradorRut));
              }}
            />
          </Campo>
          <Campo
            etiqueta="Tu correo"
            error={tocados.compradorEmail && !/\S+@\S+\.\S+/.test(compradorEmail) ? "Escribe un correo válido." : undefined}
          >
            <input
              className={claseEntrada}
              type="email"
              inputMode="email"
              value={compradorEmail}
              placeholder="tu@correo.cl"
              onChange={(e) => setCompradorEmail(e.target.value)}
              onBlur={() => tocar("compradorEmail")}
            />
          </Campo>
          <Campo
            etiqueta="RUT del vendedor"
            ayuda="La plata solo podrá llegar a una cuenta a nombre de este RUT."
            error={mismoRut ? "El vendedor no puede ser tú mismo." : errorRut(vendedorRut, !!tocados.vendedorRut)}
          >
            <input
              className={claseEntrada}
              value={vendedorRut}
              placeholder="9.876.543-3"
              autoComplete="off"
              onChange={(e) => setVendedorRut(e.target.value)}
              onBlur={() => {
                tocar("vendedorRut");
                if (rutEsValido(vendedorRut)) setVendedorRut(formatearRut(vendedorRut));
              }}
            />
          </Campo>
          {error && <Aviso tipo="error">{error}</Aviso>}
          <Boton type="submit" cargando={enviando}>
            Crear link protegido
          </Boton>
        </Tarjeta>
      </form>
      <section className="aparecer rounded-3xl bg-white/70 p-5 ring-1 ring-slate-200/70">
        <p className="mb-3 text-sm font-semibold uppercase tracking-wide text-indigo-700">Cómo funciona</p>
        <ol className="space-y-3">
          {[
            ["1", "Pagas y la plata queda retenida", "El vendedor ve que pagaste, pero todavía no la recibe."],
            ["2", "Te juntas y revisas el producto", "Si no llega o no es lo acordado, la plata sigue retenida."],
            ["3", "Muestras tu QR y se libera", "El vendedor lo escanea y recibe su plata."],
          ].map(([n, titulo, texto]) => (
            <li key={n} className="flex gap-3">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-indigo-600 to-violet-600 text-sm font-bold text-white">
                {n}
              </span>
              <div>
                <p className="font-semibold text-slate-900">{titulo}</p>
                <p className="text-sm text-slate-600">{texto}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>
      <ul className="grid grid-cols-1 gap-2 text-sm text-slate-700">
        <li className="flex items-center gap-2 rounded-2xl bg-white px-3 py-2.5 ring-1 ring-slate-200/70">
          <span aria-hidden>🔒</span> Solo tu RUT puede pagar: nada de cuentas mula.
        </li>
        <li className="flex items-center gap-2 rounded-2xl bg-white px-3 py-2.5 ring-1 ring-slate-200/70">
          <span aria-hidden>🏦</span> La plata solo llega a una cuenta del mismo RUT del vendedor.
        </li>
        <li className="flex items-center gap-2 rounded-2xl bg-white px-3 py-2.5 ring-1 ring-slate-200/70">
          <span aria-hidden>🛡️</span> Frase de seguridad y verificador contra links falsos.
        </li>
      </ul>
    </>
  );
}
