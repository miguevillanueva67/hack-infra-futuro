"use client";

// Pantalla 3 · El comprador paga y, cuando tiene el producto, muestra su QR.

import { useEffect, useState } from "react";
import { escudo } from "@/lib/escudo/cliente";
import { formatoClp, mensajeDeError } from "@/lib/escudo/cliente/mensajes";
import { useOrden } from "@/lib/escudo/cliente/useOrden";
import { formatearRut, rutEsValido } from "@/lib/escudo/rut";
import { Pasos } from "./Pasos";
import { QrCodigo } from "./QrCodigo";
import { ResumenOrden } from "./ResumenOrden";
import { Aviso, Boton, Campo, Cargando, Tarjeta, Titulo, claseEntrada } from "./ui";
import { ConfirmarIdentidad, PanelSeguridad, pagoPermitido, useSeguridadV2 } from "./v2/SeguridadOrden";

function useCuentaRegresiva(hasta?: string) {
  const [ahora, setAhora] = useState(() => Date.now());
  useEffect(() => {
    if (!hasta) return;
    const tic = () => setAhora(Date.now());
    const primero = setTimeout(tic, 0);
    const id = setInterval(tic, 1000);
    return () => {
      clearTimeout(primero);
      clearInterval(id);
    };
  }, [hasta]);
  if (!hasta) return null;
  return Math.max(0, Math.floor((Date.parse(hasta) - ahora) / 1000));
}

/** Checkout del cliente falso (solo en modo prueba): imita Payku y deja probar el ataque de cuenta mula. */
function PagoFalso({ codigo, rutComprador, alPagar }: { codigo: string; rutComprador: string; alPagar: () => void }) {
  const [rut, setRut] = useState(formatearRut(rutComprador));
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  return (
    <Tarjeta className="space-y-3 ring-2 ring-amber-300">
      <p className="text-sm font-semibold text-amber-800">Simulador de Payku (modo prueba): no se mueve dinero real</p>
      <Campo etiqueta="RUT de quien paga" ayuda="Prueba con otro RUT para ver cómo se bloquea una cuenta mula.">
        <input className={claseEntrada} value={rut} onChange={(e) => setRut(e.target.value)} />
      </Campo>
      {error && <Aviso tipo="error">{error}</Aviso>}
      <Boton
        cargando={cargando}
        disabled={!rutEsValido(rut)}
        onClick={async () => {
          setCargando(true);
          setError(null);
          try {
            await escudo.pagarFalso?.(codigo, rut);
            alPagar();
          } catch (e) {
            setError(mensajeDeError(e).texto);
          } finally {
            setCargando(false);
          }
        }}
      >
        Pagar en el simulador
      </Boton>
    </Tarjeta>
  );
}

export function VistaComprador({ codigo, k }: { codigo: string; k: string }) {
  const { orden, rol, error, pagadorDistinto, setOrden, sincronizar } = useOrden(codigo, k);
  const [qr, setQr] = useState<{ token: string; expiraEn: string } | null>(null);
  const [accion, setAccion] = useState<string | null>(null);
  const [aviso, setAviso] = useState<{ tipo: "error" | "info"; texto: string } | null>(null);
  const [verPagoFalso, setVerPagoFalso] = useState(false);
  const [confirmarDevolucion, setConfirmarDevolucion] = useState(false);
  const segundos = useCuentaRegresiva(qr?.expiraEn);
  const seguridad = useSeguridadV2(codigo, k, orden?.estado); // v2: null con el interruptor apagado

  if (!k) return <Aviso tipo="error" titulo="Falta la clave del link">Abre el link completo que guardaste al crear la compra.</Aviso>;
  if (error && !orden) return <Aviso tipo="error">{error}</Aviso>;
  if (!orden) return <Cargando />;
  if (rol === "vendedor") {
    return <Aviso tipo="alerta">Este es el link del vendedor. El comprador tiene su propio link.</Aviso>;
  }

  async function hacer(nombre: string, fn: () => Promise<void>) {
    setAccion(nombre);
    setAviso(null);
    try {
      await fn();
    } catch (e) {
      setAviso({ tipo: "error", texto: mensajeDeError(e).texto });
    } finally {
      setAccion(null);
    }
  }

  const pagar = () => {
    if (!orden.urlPago) return;
    if (!pagoPermitido(orden.urlPago)) {
      setAviso({ tipo: "error", texto: "Este link de pago no es de Payku. No pagues y avísanos." });
      return;
    }
    if (orden.urlPago.startsWith("falso:")) setVerPagoFalso(true);
    else window.location.assign(orden.urlPago);
  };

  const yaPague = () =>
    hacer("yaPague", async () => {
      const avanzo = await sincronizar();
      if (!avanzo) setAviso({ tipo: "info", texto: "Todavía no vemos tu pago. Si ya pagaste, espera unos segundos: revisamos solos." });
    });

  const generarQr = () =>
    hacer("qr", async () => {
      setQr(await escudo.generarQr(codigo, k));
    });

  const devolver = () =>
    hacer("devolver", async () => {
      setOrden((await escudo.devolver(codigo, k)).orden);
      setQr(null);
      setConfirmarDevolucion(false);
    });

  const anular = () =>
    hacer("anular", async () => {
      if (!window.confirm("¿Seguro que quieres anular esta compra?")) return;
      setOrden((await escudo.cancelar(codigo, k)).orden);
    });

  const e = orden.estado;
  const qrVencido = qr && segundos === 0;

  return (
    <>
      <Pasos estado={e} />
      <ResumenOrden orden={orden} />
      <PanelSeguridad seguridad={seguridad} rol="comprador" />

      {e === "CREATED" && (
        <Tarjeta className="space-y-3">
          <Titulo sub="Cuando acepte y registre su cuenta, podrás pagar.">Esperando al vendedor</Titulo>
          <Boton variante="peligro" cargando={accion === "anular"} onClick={anular}>
            Anular compra
          </Boton>
        </Tarjeta>
      )}

      {(e === "SELLER_ACCEPTED" || e === "PAYMENT_PENDING") && (
        <>
          <Tarjeta className="space-y-3">
            {orden.creadaPor === "vendedor" ? (
              <>
                <Titulo sub="Revisa que el producto y el precio sean los que acordaron antes de pagar.">
                  {seguridad?.identidad?.vendedorNombre ? `${seguridad.identidad.vendedorNombre} te propone esta venta` : "Te proponen esta venta"}
                </Titulo>
                <Aviso tipo="info" titulo={`¿Tu RUT es ${formatearRut(orden.compradorRut)}?`}>
                  Solo ese RUT puede pagar este cobro. Si no es el tuyo, no pagues: pídele al vendedor un link nuevo. Tu plata queda retenida
                  hasta que tengas el producto y muestres tu QR.
                </Aviso>
              </>
            ) : (
              <Titulo sub={`Solo tu RUT (${formatearRut(orden.compradorRut)}) puede pagar este cobro.`}>El vendedor aceptó</Titulo>
            )}
            {orden.cuentaVendedorResumen && (
              <p className="text-sm text-slate-600">La plata irá a: {orden.cuentaVendedorResumen}</p>
            )}
            {pagadorDistinto && (
              <Aviso tipo="error" titulo="Pago bloqueado">
                Este pago lo hizo otro RUT; la plata no se liberará. Paga tú con tu propia cuenta.
              </Aviso>
            )}
            <Boton onClick={pagar} disabled={!orden.urlPago}>
              Pagar protegido · {formatoClp(orden.montoClp)}
            </Boton>
            <Boton variante="secundario" cargando={accion === "yaPague"} onClick={yaPague}>
              Ya pagué
            </Boton>
            <button type="button" onClick={anular} className="w-full py-1 text-sm text-red-700 underline">
              {orden.creadaPor === "vendedor" ? "No es lo acordado: anular" : "Anular compra"}
            </button>
          </Tarjeta>
          {verPagoFalso && (
            <PagoFalso
              codigo={codigo}
              rutComprador={orden.compradorRut}
              alPagar={() => {
                setVerPagoFalso(false);
                void sincronizar();
              }}
            />
          )}
        </>
      )}

      {e === "FUNDED_ESCROW" && (
        <Tarjeta className="space-y-4">
          <Aviso tipo="info" titulo="Tu plata está retenida">
            Muestra este QR solo cuando tengas el producto en la mano.
          </Aviso>
          <ConfirmarIdentidad codigo={codigo} k={k} identidad={seguridad?.identidad}>
          {!qr || qrVencido ? (
            <>
              {qrVencido && <Aviso tipo="alerta">El QR expiró. Genera otro.</Aviso>}
              <Boton cargando={accion === "qr"} onClick={generarQr}>
                {qrVencido ? "Generar otro QR" : "Ya tengo el producto: mostrar QR"}
              </Boton>
            </>
          ) : (
            <>
              <QrCodigo token={qr.token} />
              {segundos !== null && (
                <p className="text-center text-sm text-slate-600">
                  Vence en {Math.floor(segundos / 60)}:{String(segundos % 60).padStart(2, "0")}
                </p>
              )}
              <Boton variante="secundario" cargando={accion === "qr"} onClick={generarQr}>
                Generar otro QR
              </Boton>
            </>
          )}
          </ConfirmarIdentidad>
        </Tarjeta>
      )}

      {e === "FUNDED_ESCROW" && (
        <Tarjeta className="space-y-3">
          {!confirmarDevolucion ? (
            <>
              <p className="font-semibold text-slate-900">¿No se juntaron o te arrepentiste?</p>
              <p className="text-sm text-slate-600">
                Mientras no muestres tu QR, puedes anular la compra y recuperar el 100 % de tu plata. Le avisaremos al vendedor.
              </p>
              <Boton variante="peligro" onClick={() => setConfirmarDevolucion(true)}>
                Anular y recuperar mi plata
              </Boton>
            </>
          ) : (
            <>
              <Aviso tipo="alerta" titulo="¿Seguro que quieres anular?">
                Hazlo solo si <b>no tienes el producto</b>. Te devolvemos {formatoClp(orden.montoClp)} y el vendedor verá que anulaste.
                Anular después de recibir el producto es una estafa y queda registrado.
              </Aviso>
              <Boton variante="peligro" cargando={accion === "devolver"} onClick={devolver}>
                Sí, anular y devolverme {formatoClp(orden.montoClp)}
              </Boton>
              <Boton variante="secundario" onClick={() => setConfirmarDevolucion(false)}>
                No, volver
              </Boton>
            </>
          )}
        </Tarjeta>
      )}

      {e === "REFUND_PENDING" && (
        <Tarjeta>
          <Cargando texto="Compra anulada. Devolviendo tu plata…" />
          <Boton variante="secundario" cargando={accion === "devolver"} onClick={devolver}>
            Reintentar la devolución
          </Boton>
        </Tarjeta>
      )}

      {e === "REFUNDED" && (
        <Aviso tipo="ok" titulo="Compra anulada: tu plata volvió">
          Te devolvimos {formatoClp(orden.montoClp)}, sin comisión. Le avisamos al vendedor que no entregue el producto.
        </Aviso>
      )}

      {(e === "QR_VERIFIED" || e === "ESCROW_RELEASED") && (
        <Tarjeta>
          <Cargando texto="QR confirmado. Depositando al vendedor…" />
        </Tarjeta>
      )}

      {e === "PAYOUT_FAILED" && (
        <Aviso tipo="alerta" titulo="El depósito al vendedor se está reintentando">
          Tu entrega quedó confirmada. Nunca se paga dos veces.
        </Aviso>
      )}

      {e === "PAID_OUT" && (
        <Aviso tipo="ok" titulo="Entrega confirmada">
          El vendedor recibió su pago. ¡Gracias por comprar protegido!
        </Aviso>
      )}

      {aviso && <Aviso tipo={aviso.tipo}>{aviso.texto}</Aviso>}
    </>
  );
}
