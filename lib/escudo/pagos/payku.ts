// Cliente de Payku SANDBOX (des.payku.cl). Nunca producción ni dinero real.
// Endpoints tomados de docs/Especificacion_Proyecto_Para_Claude.pdf (sección 6).
// Lo marcado "POR CONFIRMAR" hay que validarlo con la documentación que entregue Payku en el evento.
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
  if (baseUrl.includes("api.payku.cl")) {
    // Candado: esta app solo puede hablar con el sandbox.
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

/** Firma del módulo Wallet/Payout. POR CONFIRMAR: asumimos HMAC-SHA256 (hex) del cuerpo JSON con el token privado. */
export function firmar(cuerpo: string, tokenPrivado: string): string {
  return createHmac("sha256", tokenPrivado).update(cuerpo).digest("hex");
}

/** Traduce los estados de Payku a los nuestros. POR CONFIRMAR los nombres exactos. */
export function traducirEstado(estado: unknown): "pendiente" | "pagado" | "rechazado" {
  const e = String(estado ?? "").toLowerCase();
  if (["success", "paid", "pagado", "approved", "aprobado", "completed"].includes(e)) return "pagado";
  if (["failed", "rejected", "rechazado", "cancelled", "canceled", "expired", "error"].includes(e)) return "rechazado";
  return "pendiente";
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
      headers.Sign = firmar(texto ?? "", config.tokenPrivado);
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
    if (!respuesta.ok) {
      // Nunca incluimos claves ni headers en el mensaje
      throw new ErrorEscudo("PROVEEDOR_FALLO", `Payku respondió ${respuesta.status} en ${metodo} ${ruta}.`);
    }
    return (datos && typeof datos === "object" ? datos : {}) as Record<string, unknown>;
  }

  return {
    modo: "sandbox",

    async crearCobro(p) {
      const r = await llamar("POST", "/api/transaction", {
        email: p.email,
        order: p.orden,
        subject: p.asunto,
        amount: p.montoClp,
        payment: config.medioPago,
        payer_rut: normalizarRut(p.pagadorRut),
        urlreturn: p.urlRetorno,
        ...(p.urlNotificacion ? { urlnotify: p.urlNotificacion } : {}),
      });
      const pagoId = r.id ?? r.transaction_id;
      const urlPago = r.url ?? r.payment_url;
      if (!pagoId || !urlPago) throw new ErrorEscudo("PROVEEDOR_FALLO", "Payku no devolvió id o url del cobro.");
      return { pagoId: String(pagoId), urlPago: String(urlPago) };
    },

    async consultarCobro(pagoId) {
      // POR CONFIRMAR: endpoint de estado.
      const r = await llamar("GET", `/api/transaction/${encodeURIComponent(pagoId)}`);
      const estado = traducirEstado(r.status ?? r.estado);
      const rut = r.payer_rut ?? (r.payment as Record<string, unknown> | undefined)?.payer_rut;
      return rut ? { estado, pagadorRut: normalizarRut(String(rut)) } : { estado };
    },

    async liberarRetencion(pagoIds) {
      await llamar("POST", "/api/escrow", { transactions: pagoIds });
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
          accountbank_sbif: p.cuenta.codigoBanco,
          accountbank_type: p.cuenta.tipo,
          accountbank_num: p.cuenta.numero,
        },
        true,
      );
      const payoutId = r.id ?? r.payout_id;
      if (!payoutId) throw new ErrorEscudo("PROVEEDOR_FALLO", "Payku no devolvió el id del pago al vendedor.");
      return { payoutId: String(payoutId) };
    },

    async listarBancos() {
      const r = await llamar("GET", "/api/banks?currency=clp");
      const lista = (Array.isArray(r) ? r : (r.data ?? r.banks ?? [])) as Record<string, unknown>[];
      return lista.map((b) => ({
        codigo: String(b.sbif ?? b.code ?? b.codigo ?? b.id ?? ""),
        nombre: String(b.name ?? b.nombre ?? ""),
      }));
    },
  };
}
