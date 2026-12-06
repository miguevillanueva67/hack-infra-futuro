// Cliente de Payku SANDBOX (des.payku.cl). Nunca producción ni dinero real.
// Basado en la documentación oficial de Payku Chile (OpenAPI v2.1.01, docs.payku.com), resumida en DOCS-PAYKU.md.
// Ojo: Payku a veces responde HTTP 200 con { status: "failed" }: siempre revisamos el cuerpo.
import { createHmac } from "node:crypto";
import { ErrorEscudo, type ProveedorPagos } from "../contratos";
import { normalizarRut } from "../rut";

export interface ConfigPayku {
  baseUrl: string;
  tokenPublico: string;
  tokenPrivado: string;
  /** Medio de pago que soporta payer_rut: 19 = Fintoc, 26 = Floid, 4 = Etpay. */
  medioPago: number;
  fetch: typeof fetch;
}

export function configDesdeEntorno(): ConfigPayku {
  const baseUrl = (process.env.PAYKU_BASE_URL || "https://des.payku.cl").replace(/\/+$/, "");
  if (new URL(baseUrl).hostname !== "des.payku.cl") {
    // Candado: esta app solo puede hablar con el sandbox (producción es app.payku.cl).
    throw new ErrorEscudo("PROVEEDOR_FALLO", "Configuración bloqueada: solo se permite el sandbox de Payku (des.payku.cl).");
  }
  return {
    baseUrl,
    tokenPublico: process.env.PAYKU_PUBLIC_TOKEN || "",
    tokenPrivado: process.env.PAYKU_PRIVATE_TOKEN || "",
    medioPago: Number(process.env.PAYKU_MEDIO_PAGO || 19),
    fetch: globalThis.fetch,
  };
}

/**
 * Firma "Sign" de Payku: ruta codificada como URL + "&" + parámetros ordenados por nombre
 * en formato clave=valor (se omiten los que son objetos o listas), con HMAC-SHA256 y el token privado.
 */
export function firmar(ruta: string, datos: Record<string, unknown>, tokenPrivado: string): string {
  const ordenados: Record<string, string> = {};
  for (const clave of Object.keys(datos).sort()) {
    const valor = datos[clave];
    if (valor !== null && typeof valor === "object") continue;
    if (valor === undefined) continue;
    ordenados[clave] = String(valor);
  }
  const texto = `${encodeURIComponent(ruta)}&${new URLSearchParams(ordenados).toString()}`;
  return createHmac("sha256", tokenPrivado).update(texto).digest("hex");
}

/** Payku usa códigos de banco de 4 dígitos ("0012"); nosotros aceptamos también "012". */
export function codigoBancoPayku(codigo: string): string {
  return codigo.padStart(4, "0");
}

/** Estados de un cobro en Payku: register, pending, success, rejected, refunded partial, refunded. */
export function traducirEstado(estado: unknown): "pendiente" | "pagado" | "rechazado" {
  const e = String(estado ?? "").toLowerCase();
  if (e === "success") return "pagado";
  if (["rejected", "refunded", "refunded partial", "failed"].includes(e)) return "rechazado";
  return "pendiente"; // register, pending
}

export function crearProveedorPayku(config: ConfigPayku = configDesdeEntorno()): ProveedorPagos {
  async function llamar(metodo: "GET" | "POST", ruta: string, cuerpo?: unknown, conFirma = false): Promise<Record<string, unknown>> {
    if (!config.tokenPublico) {
      throw new ErrorEscudo("PROVEEDOR_FALLO", "Falta PAYKU_PUBLIC_TOKEN en .env.local (modo sandbox).");
    }
    const texto = cuerpo === undefined ? undefined : JSON.stringify(cuerpo);
    const headers: Record<string, string> = {
      Authorization: `Bearer ${config.tokenPublico}`,
      Accept: "application/json",
    };
    if (texto !== undefined) headers["Content-Type"] = "application/json";
    if (conFirma) {
      if (!config.tokenPrivado) throw new ErrorEscudo("PROVEEDOR_FALLO", "Falta PAYKU_PRIVATE_TOKEN en .env.local.");
      headers.Sign = firmar(ruta.split("?")[0], (cuerpo ?? {}) as Record<string, unknown>, config.tokenPrivado);
    }
    let respuesta: Response;
    try {
      respuesta = await config.fetch(`${config.baseUrl}${ruta}`, { method: metodo, headers, body: texto });
    } catch {
      throw new ErrorEscudo("PROVEEDOR_FALLO", `No se pudo conectar con Payku (${metodo} ${ruta}).`);
    }
    let datos: unknown = {};
    try {
      datos = await respuesta.json();
    } catch {
      // Payku respondió algo que no es JSON
    }
    const objeto = (datos && typeof datos === "object" ? datos : {}) as Record<string, unknown>;
    if (!respuesta.ok || objeto.status === "failed") {
      // Nunca incluimos claves ni headers en el mensaje; sí el error que explica Payku
      const detalle = typeof objeto.message_error === "string" ? `: ${objeto.message_error.slice(0, 200)}` : "";
      throw new ErrorEscudo("PROVEEDOR_FALLO", `Payku respondió ${respuesta.status} en ${metodo} ${ruta}${detalle}.`);
    }
    return objeto;
  }

  return {
    modo: "sandbox",

    async crearCobro(p) {
      const r = await llamar("POST", "/api/transaction", {
        email: p.email,
        order: p.orden,
        subject: p.asunto,
        amount: p.montoClp,
        currency: "CLP",
        payment: config.medioPago,
        urlreturn: p.urlRetorno,
        ...(p.urlNotificacion ? { urlnotify: p.urlNotificacion } : {}),
        // payer_rut va dentro de additional_parameters y es obligatorio con Fintoc (19), Floid (26) y Etpay (4)
        additional_parameters: { order_ext: p.orden, payer_rut: normalizarRut(p.pagadorRut) },
      });
      const pagoId = r.id;
      const urlPago = r.url;
      if (!pagoId || !urlPago) throw new ErrorEscudo("PROVEEDOR_FALLO", "Payku no devolvió id o url del cobro.");
      return { pagoId: String(pagoId), urlPago: String(urlPago) };
    },

    async consultarCobro(pagoId) {
      const r = await llamar("GET", `/api/transaction/${encodeURIComponent(pagoId)}`);
      const estado = traducirEstado(r.status);
      // Payku entrega el RUT de quien pagó en payment.additional_parameters.identificador (cuando el medio lo informa)
      const pago = r.payment as { additional_parameters?: Record<string, unknown> } | undefined;
      const rut = pago?.additional_parameters?.identificador;
      return typeof rut === "string" && rut ? { estado, pagadorRut: normalizarRut(rut) } : { estado };
    },

    async liberarRetencion(pagoIds) {
      // Solo funciona en cuentas "escrow" autorizadas por Payku. Nuestra cuenta sandbox NO lo es
      // (probado 2026-12-06: "your account is not escrow"). Plan B del rol: no hacer nada y seguir;
      // en sandbox el cobro se liquida solo y el pago al vendedor sale del wallet.
      let r: Record<string, unknown>;
      try {
        r = await llamar("POST", "/api/escrow", { transactions: pagoIds });
      } catch (e) {
        if (e instanceof ErrorEscudo && /not escrow/i.test(e.message)) {
          console.warn("[escudo/pagos] La cuenta Payku sandbox no tiene escrow: liberarRetencion no hace nada.");
          return;
        }
        throw e;
      }
      const lista = Array.isArray(r.transactions) ? (r.transactions as { status?: string }[]) : [];
      if (lista.some((t) => t.status === "not found")) {
        throw new ErrorEscudo("PROVEEDOR_FALLO", "Payku no encontró el cobro para liberar la retención.");
      }
    },

    async pagarAVendedor(p) {
      // Idempotencia: el "order" del payout es fijo por orden (PAYOUT-<orden>), así Payku
      // puede rechazar un duplicado. Rol 2 además guarda payoutId y nunca llama dos veces.
      const r = await llamar(
        "POST",
        "/api/wallet/payout",
        {
          amount: p.montoClp,
          currency: "CLP",
          order: `PAYOUT-${p.orden}`,
          subject: p.asunto,
          email: p.email,
          accountbank_name: p.cuenta.titular,
          accountbank_rut: normalizarRut(p.cuenta.rut),
          accountbank_sbif: codigoBancoPayku(p.cuenta.codigoBanco),
          accountbank_type: String(p.cuenta.tipo),
          accountbank_num: p.cuenta.numero,
        },
        true,
      );
      const payoutId = r.identifier_payout;
      if (!payoutId) throw new ErrorEscudo("PROVEEDOR_FALLO", "Payku no devolvió el id del pago al vendedor.");
      return { payoutId: String(payoutId) };
    },

    async listarBancos() {
      const r = await llamar("GET", "/api/banks?currency=clp");
      const lista = (Array.isArray(r.banks) ? r.banks : []) as { code?: string; name?: string }[];
      return lista.map((b) => ({ codigo: String(b.code ?? ""), nombre: String(b.name ?? "") }));
    },
  };
}
