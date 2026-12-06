"use client";

// Pantalla 1b · El VENDEDOR arma el link de venta y se lo manda al comprador.
// La orden nace aceptada y con el cobro creado: el comprador revisa la propuesta y paga.

import { useEffect, useState } from "react";
import { REGLAS, calcularMontos, type RespuestaCrearVenta, type TipoCuenta } from "@/lib/escudo/contratos";
import { TEXTO_DECLARACION } from "@/lib/escudo/contratos-v2";
import { formatearRut, normalizarRut, rutEsValido } from "@/lib/escudo/rut";
import { escudo } from "@/lib/escudo/cliente";
import { formatoClp, mensajeDeError } from "@/lib/escudo/cliente/mensajes";
import { Aviso, Boton, BotonEnlace, Campo, Tarjeta, Titulo, claseEntrada } from "./ui";

const TIPOS: { valor: TipoCuenta; nombre: string }[] = [
  { valor: 2, nombre: "CuentaRUT / Vista" },
  { valor: 1, nombre: "Cuenta corriente" },
  { valor: 3, nombre: "Cuenta de ahorro" },
];

const correoOk = (c: string) => /\S+@\S+\.\S+/.test(c);

function linkCompleto(link: string): string {
  if (/^https?:\/\//.test(link)) return link;
  return `${window.location.origin}${link.startsWith("/") ? "" : "/"}${link}`;
}

function errorRut(valor: string, tocado: boolean): string | undefined {
  if (!tocado || !valor.trim()) return undefined;
  return rutEsValido(valor) ? undefined : "RUT no válido. Revisa el dígito verificador.";
}

export function CrearVenta() {
  const [bancos, setBancos] = useState<{ codigo: string; nombre: string }[]>([]);
  const [titulo, setTitulo] = useState("");
  const [monto, setMonto] = useState("");
  const [compradorRut, setCompradorRut] = useState("");
  const [compradorEmail, setCompradorEmail] = useState("");
  const [vendedorRut, setVendedorRut] = useState("");
  const [vendedorEmail, setVendedorEmail] = useState("");
  const [titular, setTitular] = useState("");
  const [banco, setBanco] = useState("");
  const [tipo, setTipo] = useState<TipoCuenta>(2);
  const [numero, setNumero] = useState("");
  const [declara, setDeclara] = useState(false);
  const [tocados, setTocados] = useState<Record<string, boolean>>({});
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState<{ codigo: string; texto: string } | null>(null);
  const [creada, setCreada] = useState<(RespuestaCrearVenta & { vendedorUrl: string; compradorUrl: string }) | null>(null);
  const [copiado, setCopiado] = useState(false);

  useEffect(() => {
    escudo
      .listarBancos()
      .then(setBancos)
      .catch(() => setBancos([]));
  }, []);

  const montoNum = Number(monto.replace(/\D/g, "")) || 0;
  const montoValido = montoNum >= REGLAS.MONTO_MINIMO_CLP && montoNum <= REGLAS.MONTO_MAXIMO_CLP;
  const mismoRut =
    rutEsValido(compradorRut) && rutEsValido(vendedorRut) && normalizarRut(compradorRut) === normalizarRut(vendedorRut);
  const numeroOk = /^\d{1,12}$/.test(numero);
  const listo =
    titulo.trim() &&
    montoValido &&
    rutEsValido(compradorRut) &&
    correoOk(compradorEmail) &&
    rutEsValido(vendedorRut) &&
    !mismoRut &&
    correoOk(vendedorEmail) &&
    titular.trim() &&
    banco &&
    numeroOk;

  const tocar = (campo: string) => setTocados((t) => ({ ...t, [campo]: true }));

  async function crear(e: React.FormEvent) {
    e.preventDefault();
    setTocados({ titulo: true, monto: true, compradorRut: true, compradorEmail: true, vendedorRut: true, vendedorEmail: true, cuenta: true });
    if (!listo) return;
    setEnviando(true);
    setError(null);
    try {
      const r = await escudo.crearVenta({
        titulo: titulo.trim(),
        montoClp: montoNum,
        compradorRut,
        compradorEmail: compradorEmail.trim(),
        vendedorRut,
        vendedorEmail: vendedorEmail.trim(),
        // La cuenta siempre va a nombre del mismo RUT del vendedor (regla anti cuenta mula).
        cuenta: { titular: titular.trim(), rut: vendedorRut, codigoBanco: banco, tipo, numero },
        declara,
      });
      setCreada({ ...r, vendedorUrl: linkCompleto(r.linkVendedor), compradorUrl: linkCompleto(r.linkComprador) });
    } catch (err) {
      setError(mensajeDeError(err));
    } finally {
      setEnviando(false);
    }
  }

  if (creada) {
    const mensaje = `Te vendo protegido 🔒 ${creada.orden.titulo} por ${formatoClp(creada.orden.montoClp)}. Revisa y paga aquí: ${creada.compradorUrl}`;
    const whatsapp = `https://wa.me/?text=${encodeURIComponent(mensaje)}`;
    return (
      <>
        <Titulo sub={`${creada.orden.titulo} · ${formatoClp(creada.orden.montoClp)}`}>¡Tu link de venta está listo!</Titulo>
        <Tarjeta className="space-y-3">
          <p className="text-base text-slate-700">
            Mándale este link al comprador. Él revisa la venta y paga; la plata queda retenida hasta que te muestre su QR. No lo abras tú: sirve una sola vez y es para él.
          </p>
          <BotonEnlace href={whatsapp} target="_blank" rel="noopener noreferrer" variante="whatsapp">
            Enviar por WhatsApp
          </BotonEnlace>
          <div className="rounded-xl bg-slate-50 p-3 text-sm break-all text-slate-700 ring-1 ring-slate-200">{creada.compradorUrl}</div>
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
          <p className="font-semibold text-slate-900">Guarda este link para cobrar</p>
          <p className="text-sm text-slate-600">
            Es solo tuyo: ahí ves si ya pagó y escaneas su QR al entregar. Si lo pierdes, no podrás cobrar. No lo compartas.
          </p>
          <BotonEnlace href={creada.vendedorUrl}>Ir a mi venta</BotonEnlace>
        </Tarjeta>
      </>
    );
  }

  const { comisionClp, netoVendedorClp } = calcularMontos(montoNum);

  return (
    <>
      <Titulo sub="Vendes por WhatsApp o Instagram y te juntas en persona. Arma el link y el comprador paga protegido: la plata queda retenida hasta la entrega.">
        Te vendo, pero protegido
      </Titulo>
      <form onSubmit={crear} noValidate>
        <Tarjeta className="space-y-4">
          <Campo etiqueta="¿Qué vendes?" error={tocados.titulo && !titulo.trim() ? "Escribe qué vendes." : undefined}>
            <input className={claseEntrada} value={titulo} maxLength={60} placeholder="Ej: Bici aro 29 usada" onChange={(e) => setTitulo(e.target.value)} onBlur={() => tocar("titulo")} />
          </Campo>
          <Campo
            etiqueta="Precio"
            error={tocados.monto && !montoValido ? `Entre ${formatoClp(REGLAS.MONTO_MINIMO_CLP)} y ${formatoClp(REGLAS.MONTO_MAXIMO_CLP)}.` : undefined}
            ayuda={montoValido ? `Recibes ${formatoClp(netoVendedorClp)} (comisión ${formatoClp(comisionClp)}).` : undefined}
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

          <p className="pt-2 text-sm font-semibold uppercase tracking-wide text-indigo-700">El comprador</p>
          <Campo etiqueta="RUT del comprador" ayuda="Solo ese RUT podrá pagar. Pídeselo por chat." error={mismoRut ? "El comprador no puede ser tú mismo." : errorRut(compradorRut, !!tocados.compradorRut)}>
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
          <Campo etiqueta="Correo del comprador" ayuda="Para su comprobante de pago." error={tocados.compradorEmail && !correoOk(compradorEmail) ? "Escribe un correo válido." : undefined}>
            <input className={claseEntrada} type="email" inputMode="email" value={compradorEmail} placeholder="comprador@correo.cl" onChange={(e) => setCompradorEmail(e.target.value)} onBlur={() => tocar("compradorEmail")} />
          </Campo>

          <p className="pt-2 text-sm font-semibold uppercase tracking-wide text-indigo-700">Tú y tu cuenta</p>
          <Campo etiqueta="Tu RUT" ayuda="La plata solo puede llegar a una cuenta a tu mismo RUT." error={errorRut(vendedorRut, !!tocados.vendedorRut)}>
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
          <Campo etiqueta="Tu correo" error={tocados.vendedorEmail && !correoOk(vendedorEmail) ? "Escribe un correo válido." : undefined}>
            <input className={claseEntrada} type="email" inputMode="email" value={vendedorEmail} placeholder="tu@correo.cl" onChange={(e) => setVendedorEmail(e.target.value)} onBlur={() => tocar("vendedorEmail")} />
          </Campo>
          <Campo etiqueta="Titular de la cuenta" error={tocados.cuenta && !titular.trim() ? "Escribe tu nombre completo." : undefined}>
            <input className={claseEntrada} value={titular} placeholder="Tu nombre completo" onChange={(e) => setTitular(e.target.value)} />
          </Campo>
          <Campo etiqueta="Banco" error={tocados.cuenta && !banco ? "Elige tu banco." : undefined}>
            <select className={claseEntrada} value={banco} onChange={(e) => setBanco(e.target.value)}>
              <option value="">{bancos.length ? "Elige tu banco" : "Cargando bancos…"}</option>
              {bancos.map((b) => (
                <option key={b.codigo} value={b.codigo}>
                  {b.nombre}
                </option>
              ))}
            </select>
          </Campo>
          <Campo etiqueta="Tipo de cuenta">
            <select className={claseEntrada} value={tipo} onChange={(e) => setTipo(Number(e.target.value) as TipoCuenta)}>
              {TIPOS.map((t) => (
                <option key={t.valor} value={t.valor}>
                  {t.nombre}
                </option>
              ))}
            </select>
          </Campo>
          <Campo
            etiqueta="Número de cuenta"
            ayuda="Solo números, máximo 12. Nunca el número de tu tarjeta."
            error={(numero || tocados.cuenta) && !numeroOk ? "Solo números, máximo 12 dígitos." : undefined}
          >
            <input className={claseEntrada} inputMode="numeric" value={numero} placeholder="98765432" onChange={(e) => setNumero(e.target.value.replace(/\s/g, ""))} />
          </Campo>
          <label className="flex items-start gap-3 text-sm text-slate-700">
            <input type="checkbox" className="mt-1 h-5 w-5 shrink-0" checked={declara} onChange={(e) => setDeclara(e.target.checked)} />
            <span>
              {TEXTO_DECLARACION} <span className="text-slate-500">(Si ya estás en Modo Pyme, déjala sin marcar.)</span>
            </span>
          </label>

          {error && (
            <Aviso tipo={error.codigo === "LIMITE_C2C" ? "alerta" : "error"} titulo={error.codigo === "LIMITE_C2C" ? "Pasa a Modo Pyme" : undefined}>
              {error.texto}
            </Aviso>
          )}
          <Boton type="submit" cargando={enviando}>
            Crear link de venta
          </Boton>
        </Tarjeta>
      </form>
      <section className="aparecer rounded-3xl bg-white/70 p-5 ring-1 ring-slate-200/70">
        <p className="mb-3 text-sm font-semibold uppercase tracking-wide text-indigo-700">Cómo funciona</p>
        <ol className="space-y-3">
          {[
            ["1", "El comprador revisa y paga", "Ve el producto, el precio y a quién le compra. La plata queda retenida."],
            ["2", "Se juntan y él revisa el producto", "Tú ves en tu link que la plata ya está retenida."],
            ["3", "Escaneas su QR y entregas", "Primero escaneas, después sueltas el producto. La plata te llega."],
          ].map(([n, t, texto]) => (
            <li key={n} className="flex gap-3">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-indigo-600 to-violet-600 text-sm font-bold text-white">
                {n}
              </span>
              <div>
                <p className="font-semibold text-slate-900">{t}</p>
                <p className="text-sm text-slate-600">{texto}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>
    </>
  );
}
