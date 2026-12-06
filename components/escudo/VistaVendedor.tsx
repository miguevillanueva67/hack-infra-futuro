"use client";

// Pantalla 2 · El vendedor acepta y registra su cuenta (estado CREATED).
// Pantalla 4 · El vendedor espera el pago, escanea el QR y cobra (PAYMENT_PENDING → PAID_OUT).

import { useEffect, useState } from "react";
import type { Comprobante, TipoCuenta } from "@/lib/escudo/contratos";
import { escudo } from "@/lib/escudo/cliente";
import { escudoV2 } from "@/lib/escudo/cliente/v2";
import { codigoDeError, formatoClp, formatoFecha, mensajeDeError } from "@/lib/escudo/cliente/mensajes";
import { useOrden } from "@/lib/escudo/cliente/useOrden";
import { formatearRut, rutEsValido } from "@/lib/escudo/rut";
import { EscanerQr } from "./EscanerQr";
import { Pasos } from "./Pasos";
import { ResumenOrden } from "./ResumenOrden";
import { Aviso, Boton, Campo, Cargando, Fila, Tarjeta, Titulo, claseEntrada } from "./ui";
import { BotonPasarAPyme, EnlaceMisVentas, PanelVendedorV2, necesitaDeclaracion, useVendedorV2 } from "./v2/PanelVendedorV2";
import { PanelSeguridad, useSeguridadV2 } from "./v2/SeguridadOrden";

const TIPOS: { valor: TipoCuenta; nombre: string }[] = [
  { valor: 2, nombre: "CuentaRUT / Vista" },
  { valor: 1, nombre: "Cuenta corriente" },
  { valor: 3, nombre: "Cuenta de ahorro" },
];

/** Pantalla 2: datos de la cuenta y botones Aceptar / Rechazar. */
function FormularioAceptar({
  codigo,
  k,
  vendedorRut,
  alTerminar,
}: {
  codigo: string;
  k: string;
  vendedorRut: string;
  alTerminar: (o: Awaited<ReturnType<typeof escudo.aceptar>>["orden"]) => void;
}) {
  const [bancos, setBancos] = useState<{ codigo: string; nombre: string }[]>([]);
  const [email, setEmail] = useState("");
  const [titular, setTitular] = useState("");
  const [rut, setRut] = useState(formatearRut(vendedorRut));
  const [rutLibre, setRutLibre] = useState(false);
  const [banco, setBanco] = useState("");
  const [tipo, setTipo] = useState<TipoCuenta>(2);
  const [numero, setNumero] = useState("");
  const [accion, setAccion] = useState<string | null>(null);
  const [error, setError] = useState<{ codigo: string; texto: string } | null>(null);
  const datosV2 = useVendedorV2(codigo, k); // v2: null con el interruptor apagado
  const [declara, setDeclara] = useState(false);
  const pideDeclaracion = necesitaDeclaracion(datosV2);

  useEffect(() => {
    escudo
      .listarBancos()
      .then(setBancos)
      .catch(() => setBancos([]));
  }, []);

  const numeroOk = /^\d{1,12}$/.test(numero);
  const listo = /\S+@\S+\.\S+/.test(email) && titular.trim() && rutEsValido(rut) && banco && numeroOk && (!pideDeclaracion || declara);

  async function aceptar(e: React.FormEvent) {
    e.preventDefault();
    if (!listo) return;
    setAccion("aceptar");
    setError(null);
    try {
      if (pideDeclaracion) await escudoV2.declarar(codigo, k); // v2: primero se guarda la declaración
      const r = await escudo.aceptar(codigo, k, {
        vendedorEmail: email.trim(),
        cuenta: { titular: titular.trim(), rut, codigoBanco: banco, tipo, numero },
      });
      alTerminar(r.orden);
    } catch (err) {
      setError(mensajeDeError(err));
    } finally {
      setAccion(null);
    }
  }

  async function rechazar() {
    if (!window.confirm("¿Seguro que quieres rechazar esta compra?")) return;
    setAccion("rechazar");
    setError(null);
    try {
      alTerminar((await escudo.rechazar(codigo, k)).orden);
    } catch (err) {
      setError(mensajeDeError(err));
    } finally {
      setAccion(null);
    }
  }

  return (
    <form onSubmit={aceptar} noValidate>
      <Tarjeta className="space-y-4">
        <Titulo sub="Te quieren pagar protegido. Registra la cuenta donde quieres recibir la plata. Sin selfie ni trámites.">
          ¿Aceptas la venta?
        </Titulo>
        <Campo etiqueta="Tu correo">
          <input className={claseEntrada} type="email" inputMode="email" value={email} placeholder="tu@correo.cl" onChange={(e) => setEmail(e.target.value)} />
        </Campo>
        <Campo etiqueta="Titular de la cuenta">
          <input className={claseEntrada} value={titular} placeholder="Tu nombre completo" onChange={(e) => setTitular(e.target.value)} />
        </Campo>
        <Campo
          etiqueta="RUT del titular"
          ayuda={rutLibre ? "Solo se acepta una cuenta a tu mismo RUT." : "La cuenta tiene que estar a tu nombre."}
          error={rut && !rutEsValido(rut) ? "RUT no válido." : undefined}
        >
          <input className={claseEntrada} value={rut} disabled={!rutLibre} onChange={(e) => setRut(e.target.value)} />
        </Campo>
        {!rutLibre && (
          <button type="button" onClick={() => setRutLibre(true)} className="-mt-2 text-sm text-slate-500 underline">
            La cuenta está a nombre de otra persona
          </button>
        )}
        <Campo etiqueta="Banco">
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
          error={numero && !numeroOk ? "Solo números, máximo 12 dígitos." : undefined}
        >
          <input className={claseEntrada} inputMode="numeric" value={numero} placeholder="98765432" onChange={(e) => setNumero(e.target.value.replace(/\s/g, ""))} />
        </Campo>
        <PanelVendedorV2 codigo={codigo} k={k} datos={datosV2} declara={declara} setDeclara={setDeclara} />
        {error && (
          <Aviso
            tipo={error.codigo === "LIMITE_C2C" ? "alerta" : "error"}
            titulo={error.codigo === "CUENTA_NO_COINCIDE" ? "Cuenta rechazada" : error.codigo === "LIMITE_C2C" ? "Pasa a Modo Pyme" : undefined}
          >
            {error.texto}
            {error.codigo === "LIMITE_C2C" && <BotonPasarAPyme codigo={codigo} k={k} />}
          </Aviso>
        )}
        <Boton type="submit" disabled={!listo} cargando={accion === "aceptar"}>
          Aceptar y recibir pago protegido
        </Boton>
        <Boton type="button" variante="peligro" cargando={accion === "rechazar"} onClick={rechazar}>
          Rechazar
        </Boton>
      </Tarjeta>
    </form>
  );
}

function VerComprobante({ c }: { c: Comprobante }) {
  return (
    <Tarjeta className="space-y-2">
      <Aviso tipo="ok" titulo="¡Pago depositado!">
        La plata va camino a tu cuenta.
      </Aviso>
      <div className="pt-2">
        <Fila etiqueta="Recibes" valor={formatoClp(c.netoVendedorClp)} fuerte />
        <Fila etiqueta="Comisión" valor={formatoClp(c.comisionClp)} />
        <Fila etiqueta="Cuenta" valor={c.cuentaVendedorResumen} />
        <Fila etiqueta="Fecha" valor={formatoFecha(c.fecha)} />
        {c.payoutId && <Fila etiqueta="Comprobante" valor={<span className="font-mono text-sm">{c.payoutId}</span>} />}
        <Fila etiqueta="Orden" valor={c.codigoOrden} />
      </div>
    </Tarjeta>
  );
}

const limpiarCodigo = (t: string) => t.replace(/\s/g, "");

export function VistaVendedor({ codigo, k }: { codigo: string; k: string }) {
  const { orden, rol, error, pagadorDistinto, setOrden, recargar } = useOrden(codigo, k);
  const [escaneando, setEscaneando] = useState(false);
  const [token, setToken] = useState("");
  const [liberando, setLiberando] = useState(false);
  const [aviso, setAviso] = useState<{ tipo: "error" | "alerta" | "ok"; titulo?: string; texto: string } | null>(null);
  const [comprobante, setComprobante] = useState<Comprobante | null>(null);
  const seguridad = useSeguridadV2(codigo, k, orden?.estado); // v2: null con el interruptor apagado

  if (!k) return <Aviso tipo="error" titulo="Falta la clave del link">Abre el link completo que te mandó el comprador.</Aviso>;
  if (error && !orden) return <Aviso tipo="error">{error}</Aviso>;
  if (!orden) return <Cargando />;
  if (rol === "comprador") {
    return <Aviso tipo="alerta">Este es tu link de comprador. Mándale al vendedor el link de vendedor.</Aviso>;
  }

  async function liberar(texto: string) {
    const t = limpiarCodigo(texto);
    if (!t) return;
    setEscaneando(false);
    setLiberando(true);
    setAviso(null);
    try {
      const r = await escudo.liberar(codigo, k, t);
      setOrden(r.orden);
      setComprobante(r.comprobante);
      setToken("");
    } catch (e) {
      const yaPagada = codigoDeError(e) === "ESTADO_INVALIDO" && orden?.estado === "PAID_OUT";
      if (yaPagada) {
        setAviso({ tipo: "alerta", titulo: "Este QR ya se usó", texto: "La orden ya fue pagada. No se pagó dos veces." });
      } else {
        setAviso({ tipo: "error", texto: mensajeDeError(e).texto });
      }
      void recargar(); // por si el comprador anuló: la pantalla cambia al tiro
    } finally {
      setLiberando(false);
    }
  }

  const e = orden.estado;
  const comprobanteVisible: Comprobante | null =
    comprobante ??
    (e === "PAID_OUT"
      ? {
          codigoOrden: orden.codigo,
          netoVendedorClp: orden.netoVendedorClp,
          comisionClp: orden.comisionClp,
          payoutId: "",
          cuentaVendedorResumen: orden.cuentaVendedorResumen ?? "",
          fecha: orden.liberadaEn ?? orden.historial.at(-1)?.en ?? "",
        }
      : null);

  const entradaCodigo = (
    <form
      className="space-y-3"
      onSubmit={(ev) => {
        ev.preventDefault();
        void liberar(token);
      }}
    >
      <Campo etiqueta="o escribe el código" ayuda="El comprador te lo dicta desde su pantalla.">
        <input
          className={`${claseEntrada} font-mono tracking-widest`}
          value={token}
          autoCapitalize="characters"
          autoComplete="off"
          placeholder="XXXX XXXX"
          onChange={(ev) => setToken(ev.target.value)}
        />
      </Campo>
      <Boton type="submit" variante={e === "PAID_OUT" ? "secundario" : "primario"} disabled={!limpiarCodigo(token)} cargando={liberando}>
        Confirmar entrega
      </Boton>
    </form>
  );

  return (
    <>
      <Pasos estado={e} />
      <ResumenOrden orden={orden} detalle={e === "CREATED"} />
      {(e === "REFUND_PENDING" || e === "REFUNDED") && (
        <Aviso tipo="error" titulo="El comprador anuló la compra">
          {e === "REFUNDED" ? "Su plata ya le fue devuelta." : "Le estamos devolviendo su plata."} <b>No entregues el producto.</b> Cada
          anulación queda registrada en el antifraude: quien anula seguido queda frenado.
        </Aviso>
      )}
      {e !== "PAID_OUT" && e !== "REFUND_PENDING" && e !== "REFUNDED" && <PanelSeguridad seguridad={seguridad} rol="vendedor" />}

      {e === "CREATED" && <FormularioAceptar codigo={codigo} k={k} vendedorRut={orden.vendedorRut} alTerminar={setOrden} />}

      {(e === "SELLER_ACCEPTED" || e === "PAYMENT_PENDING") && (
        <Tarjeta className="space-y-3">
          <Titulo sub={`Recibirás ${formatoClp(orden.netoVendedorClp)} en ${orden.cuentaVendedorResumen ?? "tu cuenta"}.`}>
            Esperando el pago del comprador
          </Titulo>
          <Cargando texto="Revisando cada 3 segundos…" />
          {pagadorDistinto && (
            <Aviso tipo="alerta" titulo="Intento de pago bloqueado">
              Alguien con otro RUT intentó pagar. Solo el comprador ({formatearRut(orden.compradorRut)}) puede hacerlo.
            </Aviso>
          )}
          {orden.creadaPor === "vendedor" && (
            <>
              <p className="text-sm text-slate-600">
                {orden.compradorAbrioLink
                  ? "El comprador ya abrió su link."
                  : "El comprador todavía no abre su link. No abras tú el link que le mandaste: es de un solo uso."}
              </p>
              <button
                type="button"
                className="w-full py-1 text-sm text-red-700 underline"
                onClick={async () => {
                  if (!window.confirm("¿Anular este link de venta? El comprador ya no podrá pagarlo.")) return;
                  setAviso(null);
                  try {
                    setOrden((await escudo.cancelar(codigo, k)).orden);
                  } catch (err) {
                    setAviso({ tipo: "error", texto: mensajeDeError(err).texto });
                  }
                }}
              >
                Anular link (me equivoqué o no me pagó)
              </button>
            </>
          )}
        </Tarjeta>
      )}

      {e === "FUNDED_ESCROW" && (
        <Tarjeta className="space-y-4">
          <Aviso tipo="ok" titulo="La plata está retenida y asegurada">
            Cuando el comprador revise el producto, escanea su QR y la plata te llega.
          </Aviso>
          <Aviso tipo="alerta" titulo="Escanea el QR antes de soltar el producto">
            Hasta que escanees su QR, el comprador puede anular y recuperar su plata. No entregues nada antes.
          </Aviso>
          {escaneando ? (
            <EscanerQr alLeer={(t) => void liberar(t)} alCerrar={() => setEscaneando(false)} />
          ) : (
            <Boton onClick={() => setEscaneando(true)} cargando={liberando}>
              📷 Escanear QR
            </Boton>
          )}
          {entradaCodigo}
        </Tarjeta>
      )}

      {(e === "QR_VERIFIED" || e === "ESCROW_RELEASED") && (
        <Tarjeta>
          <Cargando texto="QR confirmado. Depositando en tu cuenta…" />
        </Tarjeta>
      )}

      {e === "PAYOUT_FAILED" && (
        <Aviso tipo="alerta" titulo="El depósito se está reintentando">
          La entrega quedó confirmada. Reintentamos sin pagar dos veces.
        </Aviso>
      )}

      {comprobanteVisible && <VerComprobante c={comprobanteVisible} />}
      {comprobanteVisible && <EnlaceMisVentas codigo={codigo} k={k} />}

      {e === "PAID_OUT" && (
        <details className="rounded-2xl bg-white p-4 ring-1 ring-slate-200">
          <summary className="cursor-pointer text-sm text-slate-600">¿Te muestran el QR otra vez?</summary>
          <div className="mt-3">{entradaCodigo}</div>
        </details>
      )}

      {aviso && (
        <Aviso tipo={aviso.tipo} titulo={aviso.titulo}>
          {aviso.texto}
        </Aviso>
      )}
    </>
  );
}
