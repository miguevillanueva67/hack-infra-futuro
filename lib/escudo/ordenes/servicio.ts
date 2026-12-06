// Servicio de órdenes del Escudo (Rol 2): todas las reglas del negocio.
// Cumple ServicioOrdenes de lib/escudo/contratos.ts.

import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import {
  REGLAS,
  ErrorEscudo,
  calcularMontos,
  type Comprobante,
  type CuentaBancaria,
  type EstadoOrden,
  type Orden,
  type OrdenPublica,
  type ProveedorPagos,
  type RolEnOrden,
  type ServicioOrdenes,
} from "../contratos";
import { normalizarRut, rutEsValido } from "../rut";
import { nombreBanco } from "./bancos";
import { obtenerProveedorPagos } from "../pagos";
import { crearRepositorioArchivo, type RepositorioOrdenes } from "./repositorio";
import { v2Activa } from "../v2/interruptor";
import { servicioAntifraudeApp, servicioPymeApp } from "../v2/app";

// ---------- Utilidades ----------

/** Letras y números sin los que se confunden (0/O, 1/I/L), para códigos que se pueden escribir a mano. */
const ALFABETO = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";

function textoAleatorio(largo: number): string {
  const bytes = randomBytes(largo);
  let s = "";
  for (let i = 0; i < largo; i++) s += ALFABETO[bytes[i] % ALFABETO.length];
  return s;
}

export function hash(texto: string): string {
  return createHash("sha256").update(texto, "utf8").digest("hex");
}

function hashCalza(texto: string, hashGuardado: string | undefined): boolean {
  if (!hashGuardado) return false;
  const a = Buffer.from(hash(texto), "hex");
  const b = Buffer.from(hashGuardado, "hex");
  return a.length === b.length && timingSafeEqual(a, b);
}

/** El vendedor puede escribir el código del QR con guiones, espacios o minúsculas. */
export function normalizarToken(token: string): string {
  return token.replace(/[\s-]/g, "").toUpperCase();
}

const TIPOS_CUENTA: Record<number, string> = { 1: "Cuenta Corriente", 2: "Cuenta Vista", 3: "Cuenta de Ahorro" };

export function resumirCuenta(cuenta: CuentaBancaria): string {
  const tipo = cuenta.codigoBanco.replace(/^0+/, "") === "12" && cuenta.tipo === 2 ? "CuentaRUT" : TIPOS_CUENTA[cuenta.tipo];
  return `${nombreBanco(cuenta.codigoBanco)} · ${tipo} ····${cuenta.numero.slice(-4)}`;
}

export function aPublica(o: Orden): OrdenPublica {
  return {
    codigo: o.codigo,
    titulo: o.titulo,
    montoClp: o.montoClp,
    comisionClp: o.comisionClp,
    netoVendedorClp: o.netoVendedorClp,
    compradorRut: o.compradorRut,
    vendedorRut: o.vendedorRut,
    estado: o.estado,
    urlPago: o.urlPago,
    cuentaVendedorResumen: o.cuentaVendedor ? resumirCuenta(o.cuentaVendedor) : undefined,
    qrExpiraEn: o.qrExpiraEn,
    creadaEn: o.creadaEn,
    liberadaEn: o.liberadaEn,
    devueltaEn: o.devueltaEn,
    creadaPor: o.creadaPor,
    compradorAbrioLink: o.creadaPor === "vendedor" ? !o.reclamoHash : undefined,
    historial: o.historial,
  };
}

/** Estados que cuentan como venta "activa o pagada" para el límite C2C. */
const ESTADOS_QUE_CUENTAN: readonly EstadoOrden[] = [
  "SELLER_ACCEPTED",
  "PAYMENT_PENDING",
  "FUNDED_ESCROW",
  "QR_VERIFIED",
  "ESCROW_RELEASED",
  "PAID_OUT",
  "PAYOUT_FAILED",
];

function mismoMes(a: Date, b: Date): boolean {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth();
}

// ---------- Servicio ----------

export interface OpcionesServicio {
  /** Dirección de la app, para la URL de retorno del pago. */
  urlBase?: string;
  /** Reloj inyectable (para probar expiraciones). */
  ahora?: () => Date;
  /**
   * Versión 2 (Modo Pyme): revisión del vendedor al aceptar. Si viene, REEMPLAZA a la revisión
   * del techo C2C de la versión 1; si no viene, todo funciona igual que en la versión 1.
   * Debe ser sincrónica y lanzar ErrorEscudo si el vendedor no puede vender.
   */
  revisarVendedor?: (orden: Orden, ordenes: Orden[]) => void;
  /** Versión 2 (antifraude): señales e intentos. Si no viene, todo funciona igual que en la versión 1. */
  antifraude?: GanchosAntifraude;
  /** Versión 2: guarda la declaración de venta ocasional del vendedor (link de venta con `declara`). */
  declararVentaOcasional?: (rut: string) => void;
}

/** Enganches del antifraude v2 (lib/escudo/v2/antifraude.ts). Todos sincrónicos. */
export interface GanchosAntifraude {
  claveInvalida(codigo: string): void;
  pagadorDistinto(orden: Orden): void;
  exigirSinBloqueo(codigo: string): void;
  falloQr(orden: Orden): void;
  revisarRiesgo(orden: Orden, ordenes: Orden[]): void;
  /** El comprador anuló con la plata retenida (se registra para el puntaje de riesgo). */
  devolucion?(orden: Orden): void;
}

export function crearServicioOrdenes(
  proveedor: ProveedorPagos,
  repo: RepositorioOrdenes,
  opciones: OpcionesServicio = {},
): ServicioOrdenes {
  const urlBase = opciones.urlBase ?? "http://localhost:3000";
  const ahora = opciones.ahora ?? (() => new Date());

  /** Candado en memoria: operaciones con plata en curso, por código de orden (un solo proceso). */
  const enCurso = new Set<string>();

  function tomarCandado(codigo: string): void {
    if (enCurso.has(codigo)) {
      throw new ErrorEscudo("ESTADO_INVALIDO", "Ya hay una operación en curso para esta orden.");
    }
    enCurso.add(codigo);
  }

  function exigirOrden(codigo: string): Orden {
    const orden = repo.obtener(codigo);
    if (!orden) throw new ErrorEscudo("NO_EXISTE", "La orden no existe.");
    return orden;
  }

  function rolDe(orden: Orden, clave: string): RolEnOrden {
    if (hashCalza(clave, orden.claveCompradorHash)) return "comprador";
    if (hashCalza(clave, orden.claveVendedorHash)) return "vendedor";
    opciones.antifraude?.claveInvalida(orden.codigo);
    throw new ErrorEscudo("CLAVE_INVALIDA", "El link no corresponde a esta orden.");
  }

  function exigirRol(orden: Orden, clave: string, rol: RolEnOrden): void {
    if (rolDe(orden, clave) !== rol) {
      throw new ErrorEscudo("CLAVE_INVALIDA", `Esta acción es solo para el ${rol}.`);
    }
  }

  /** Si nadie aceptó a tiempo, la orden pasa a EXPIRED. Devuelve la orden al día. */
  function revisarExpiracion(orden: Orden): Orden {
    if (orden.estado !== "CREATED") return orden;
    const limite = new Date(orden.creadaEn).getTime() + REGLAS.HORAS_PARA_ACEPTAR * 3_600_000;
    if (ahora().getTime() <= limite) return orden;
    return repo.transicionar(orden.codigo, "CREATED", "EXPIRED", {}, "El vendedor no aceptó a tiempo");
  }

  function validarCuenta(orden: Orden, cuenta: CuentaBancaria): CuentaBancaria {
    const rut = normalizarRut(cuenta.rut ?? "");
    if (!rutEsValido(rut)) throw new ErrorEscudo("RUT_INVALIDO", "El RUT de la cuenta no es válido.");
    if (rut !== orden.vendedorRut) {
      throw new ErrorEscudo(
        "CUENTA_NO_COINCIDE",
        "La cuenta debe estar a nombre del mismo RUT del vendedor. No se puede depositar a un tercero.",
      );
    }
    const numero = String(cuenta.numero ?? "").trim();
    if (!/^\d{1,12}$/.test(numero)) {
      throw new ErrorEscudo("CUENTA_INVALIDA", "El número de cuenta debe tener solo dígitos (máximo 12).");
    }
    if (![1, 2, 3].includes(cuenta.tipo)) throw new ErrorEscudo("CUENTA_INVALIDA", "Tipo de cuenta no válido.");
    const titular = String(cuenta.titular ?? "").trim();
    if (!titular) throw new ErrorEscudo("CUENTA_INVALIDA", "Falta el nombre del titular.");
    return { titular, rut, codigoBanco: String(cuenta.codigoBanco), tipo: cuenta.tipo, numero };
  }

  /** Techo de venta ocasional: cuenta las ventas activas o pagadas del vendedor en el mes. */
  function revisarLimiteC2C(orden: Orden): void {
    const hoy = ahora();
    const delMes = repo
      .listar()
      .filter(
        (o) =>
          o.codigo !== orden.codigo &&
          o.vendedorRut === orden.vendedorRut &&
          ESTADOS_QUE_CUENTAN.includes(o.estado) &&
          mismoMes(new Date(o.creadaEn), hoy),
      );
    const montoMes = delMes.reduce((suma, o) => suma + o.montoClp, 0);
    if (delMes.length >= REGLAS.LIMITE_C2C_VENTAS_MES || montoMes + orden.montoClp > REGLAS.LIMITE_C2C_MONTO_MES_CLP) {
      throw new ErrorEscudo("LIMITE_C2C", "Superaste el límite de venta ocasional: pasa a Modo Pyme");
    }
  }

  async function crearCobro(orden: Orden): Promise<Orden> {
    let cobro: { pagoId: string; urlPago: string };
    try {
      cobro = await proveedor.crearCobro({
        orden: orden.codigo,
        asunto: `Venta protegida: ${orden.titulo}`,
        montoClp: orden.montoClp,
        email: orden.compradorEmail,
        pagadorRut: orden.compradorRut, // payer_rut: solo el comprador puede pagar
        // La clave del comprador no se guarda: la pantalla del comprador la recuerda en el navegador.
        urlRetorno: `${urlBase}/escudo/c/${orden.codigo}`,
      });
    } catch (e) {
      throw aErrorProveedor(e);
    }
    // Trazabilidad: el id del cobro en el proveedor queda en el historial.
    return repo.transicionar(orden.codigo, "SELLER_ACCEPTED", "PAYMENT_PENDING", cobro, `Cobro creado (${proveedor.modo === "sandbox" ? "Payku sandbox" : "simulador"}): ${cobro.pagoId}`);
  }

  function comprobanteDe(o: Orden): Comprobante {
    return {
      codigoOrden: o.codigo,
      netoVendedorClp: o.netoVendedorClp,
      comisionClp: o.comisionClp,
      payoutId: o.payoutId ?? "",
      cuentaVendedorResumen: o.cuentaVendedor ? resumirCuenta(o.cuentaVendedor) : "",
      fecha: o.liberadaEn ?? o.actualizadaEn,
    };
  }

  /** Arma una orden nueva (CREATED) con sus claves, sin guardarla. Revisa RUT y monto. */
  function armarOrden(e: Parameters<ServicioOrdenes["crear"]>[0]): { orden: Orden; claveComprador: string; claveVendedor: string } {
    const compradorRut = normalizarRut(String(e.compradorRut ?? ""));
    const vendedorRut = normalizarRut(String(e.vendedorRut ?? ""));
    if (!rutEsValido(compradorRut)) throw new ErrorEscudo("RUT_INVALIDO", "El RUT del comprador no es válido.");
    if (!rutEsValido(vendedorRut)) throw new ErrorEscudo("RUT_INVALIDO", "El RUT del vendedor no es válido.");
    if (compradorRut === vendedorRut) {
      throw new ErrorEscudo("MISMO_RUT", "El comprador y el vendedor no pueden ser la misma persona.");
    }
    const monto = e.montoClp;
    if (!Number.isInteger(monto) || monto < REGLAS.MONTO_MINIMO_CLP || monto > REGLAS.MONTO_MAXIMO_CLP) {
      throw new ErrorEscudo(
        "MONTO_INVALIDO",
        `El monto debe ser un número entero entre $${REGLAS.MONTO_MINIMO_CLP.toLocaleString("es-CL")} y $${REGLAS.MONTO_MAXIMO_CLP.toLocaleString("es-CL")}.`,
      );
    }

    const claveComprador = randomBytes(24).toString("base64url");
    const claveVendedor = randomBytes(24).toString("base64url");
    let codigo = `ESC-${textoAleatorio(6)}`;
    while (repo.obtener(codigo)) codigo = `ESC-${textoAleatorio(6)}`;

    const en = ahora().toISOString();
    const orden: Orden = {
      codigo,
      titulo: String(e.titulo ?? "").trim().slice(0, 80),
      montoClp: monto,
      ...calcularMontos(monto),
      compradorRut,
      compradorEmail: String(e.compradorEmail ?? "").trim(),
      vendedorRut,
      estado: "CREATED",
      claveCompradorHash: hash(claveComprador),
      claveVendedorHash: hash(claveVendedor),
      creadaEn: en,
      actualizadaEn: en,
      historial: [{ estado: "CREATED", en }],
    };
    return { orden, claveComprador, claveVendedor };
  }

  /** El banco tiene que estar en la lista del proveedor. */
  async function exigirBanco(cuenta: CuentaBancaria): Promise<void> {
    let bancos: { codigo: string }[];
    try {
      bancos = await proveedor.listarBancos();
    } catch (err) {
      throw aErrorProveedor(err);
    }
    // Payku sandbox usa códigos de 4 dígitos ("0012") y el simulador de 3 ("012"): se comparan rellenando con ceros.
    if (!bancos.some((b) => b.codigo.padStart(4, "0") === cuenta.codigoBanco.padStart(4, "0"))) {
      throw new ErrorEscudo("CUENTA_INVALIDA", "El banco no está en la lista de bancos.");
    }
  }

  /** Límite del mes (o Modo Pyme) y riesgo. Sincrónico: no debe haber un await entre esto y guardar. */
  function revisarAntesDeVender(orden: Orden): void {
    const ordenes = repo.listar();
    if (opciones.revisarVendedor) opciones.revisarVendedor(orden, ordenes);
    else revisarLimiteC2C(orden);
    opciones.antifraude?.revisarRiesgo(orden, ordenes);
  }

  return {
    async crear(e) {
      const { orden, claveComprador, claveVendedor } = armarOrden(e);
      repo.insertar(orden);
      return { orden: aPublica(orden), claveComprador, claveVendedor };
    },

    async crearComoVendedor(e) {
      const armada = armarOrden(e);
      const cuenta = validarCuenta(armada.orden, e.cuenta);
      await exigirBanco(cuenta);
      // Recién con la cuenta a su RUT y el banco válidos se guarda la declaración (si la marcó).
      if (e.declara) opciones.declararVentaOcasional?.(armada.orden.vendedorRut);

      // El vendedor NO recibe la clave del comprador: la clave guardada es de un valor que nadie conoce,
      // y el comprador obtiene la suya al canjear el código de reclamo de su link (una sola vez).
      const codigoReclamo = randomBytes(24).toString("base64url");

      // Nace aceptada por el vendedor (él mismo la propone). Las revisiones son las mismas que en aceptar.
      const en = armada.orden.creadaEn;
      const orden: Orden = {
        ...armada.orden,
        estado: "SELLER_ACCEPTED",
        creadaPor: "vendedor",
        cuentaVendedor: cuenta,
        vendedorEmail: String(e.vendedorEmail ?? "").trim(),
        claveCompradorHash: hash(randomBytes(24).toString("base64url")),
        reclamoHash: hash(codigoReclamo),
        historial: [
          { estado: "CREATED", en, nota: "El vendedor armó el link de venta" },
          { estado: "SELLER_ACCEPTED", en },
        ],
      };
      revisarAntesDeVender(orden);
      repo.insertar(orden);

      try {
        const conCobro = await crearCobro(orden);
        return { orden: aPublica(conCobro), codigoReclamo, claveVendedor: armada.claveVendedor };
      } catch (err) {
        // Sin cobro, el vendedor nunca recibió sus links: la orden se anula para que no quede colgando.
        try {
          repo.transicionar(orden.codigo, "SELLER_ACCEPTED", "CANCELLED", {}, "No se pudo crear el cobro");
        } catch {
          /* si ya cambió de estado, se deja como está */
        }
        throw err;
      }
    },

    async reclamar(codigo, codigoReclamo) {
      const orden = exigirOrden(codigo);
      // Todo sincrónico: dos reclamos al mismo tiempo no pueden ganar los dos.
      if (!orden.reclamoHash) {
        throw new ErrorEscudo("CLAVE_INVALIDA", "Este link ya se abrió en otro equipo. Si no fuiste tú, no pagues y avísale al vendedor.");
      }
      if (!hashCalza(String(codigoReclamo ?? ""), orden.reclamoHash)) {
        opciones.antifraude?.claveInvalida(codigo);
        throw new ErrorEscudo("CLAVE_INVALIDA", "El link no corresponde a esta orden.");
      }
      const claveComprador = randomBytes(24).toString("base64url");
      const actual = repo.actualizar(codigo, { claveCompradorHash: hash(claveComprador), reclamoHash: undefined });
      return { orden: aPublica(actual), claveComprador };
    },

    async obtener(codigo, clave) {
      const orden = exigirOrden(codigo);
      const rol = rolDe(orden, clave);
      const publica = aPublica(revisarExpiracion(orden));
      // El link de pago es solo para el comprador: así el vendedor no puede mandarlo por fuera del Escudo.
      if (rol === "vendedor") delete publica.urlPago;
      return { orden: publica, rol };
    },

    async aceptar(codigo, claveVendedor, e) {
      let orden = exigirOrden(codigo);
      exigirRol(orden, claveVendedor, "vendedor");
      orden = revisarExpiracion(orden);

      // Reintento: el vendedor ya aceptó pero falló la creación del cobro.
      if (orden.estado === "SELLER_ACCEPTED" && !orden.pagoId) {
        tomarCandado(codigo);
        try {
          return { orden: aPublica(await crearCobro(orden)) };
        } finally {
          enCurso.delete(codigo);
        }
      }
      if (orden.estado !== "CREATED") {
        throw new ErrorEscudo("ESTADO_INVALIDO", `La orden está en ${orden.estado}; ya no se puede aceptar.`);
      }

      const cuenta = validarCuenta(orden, e.cuenta);
      await exigirBanco(cuenta);

      // Desde aquí, sincrónico: revisar el límite y aceptar sin que otra petición se meta en medio.
      tomarCandado(codigo);
      try {
        revisarAntesDeVender(orden);
        orden = repo.transicionar(codigo, "CREATED", "SELLER_ACCEPTED", {
          cuentaVendedor: cuenta,
          vendedorEmail: String(e.vendedorEmail ?? "").trim(),
        });
        return { orden: aPublica(await crearCobro(orden)) };
      } finally {
        enCurso.delete(codigo);
      }
    },

    async rechazar(codigo, claveVendedor) {
      const orden = exigirOrden(codigo);
      exigirRol(orden, claveVendedor, "vendedor");
      const al_dia = revisarExpiracion(orden);
      return { orden: aPublica(repo.transicionar(codigo, al_dia.estado, "REJECTED_BY_SELLER")) };
    },

    async sincronizarPago(codigo) {
      const orden = exigirOrden(codigo);
      if (orden.estado !== "PAYMENT_PENDING" || !orden.pagoId) return { orden: aPublica(orden) };

      let cobro: Awaited<ReturnType<ProveedorPagos["consultarCobro"]>>;
      try {
        cobro = await proveedor.consultarCobro(orden.pagoId);
      } catch (e) {
        throw aErrorProveedor(e);
      }
      // Primero el pagador, con cualquier estado: el proveedor rechaza el pago de otro RUT,
      // pero la pantalla igual tiene que mostrar el aviso de cuenta mula.
      if (cobro.pagadorRut && normalizarRut(cobro.pagadorRut) !== orden.compradorRut) {
        opciones.antifraude?.pagadorDistinto(orden);
        throw new ErrorEscudo(
          "PAGADOR_DISTINTO",
          "El pago vino de un RUT distinto al del comprador (posible cuenta mula). La orden no avanza.",
        );
      }
      if (cobro.estado !== "pagado") return { orden: aPublica(exigirOrden(codigo)) };
      try {
        const nueva = repo.transicionar(codigo, "PAYMENT_PENDING", "FUNDED_ESCROW", {}, "Pago retenido por el proveedor");
        return { orden: aPublica(nueva) };
      } catch (e) {
        // Otra consulta simultánea ya la pasó a FUNDED_ESCROW: no es un error.
        if (e instanceof ErrorEscudo && e.codigo === "ESTADO_INVALIDO") return { orden: aPublica(exigirOrden(codigo)) };
        throw e;
      }
    },

    async generarQr(codigo, claveComprador) {
      const orden = exigirOrden(codigo);
      exigirRol(orden, claveComprador, "comprador");
      if (orden.estado !== "FUNDED_ESCROW") {
        throw new ErrorEscudo("ESTADO_INVALIDO", "El QR solo se genera cuando el pago está retenido.");
      }
      const token = textoAleatorio(8);
      const expiraEn = new Date(ahora().getTime() + REGLAS.QR_MINUTOS * 60_000).toISOString();
      repo.actualizar(codigo, { qrTokenHash: hash(token), qrExpiraEn: expiraEn });
      return { token, expiraEn };
    },

    async liberar(codigo, claveVendedor, token) {
      let orden = exigirOrden(codigo);
      exigirRol(orden, claveVendedor, "vendedor");

      // Candado 1 (memoria): una sola liberación a la vez por orden.
      tomarCandado(codigo);
      try {
        if (orden.estado === "FUNDED_ESCROW") {
          opciones.antifraude?.exigirSinBloqueo(codigo);
          if (!hashCalza(normalizarToken(String(token ?? "")), orden.qrTokenHash)) {
            opciones.antifraude?.falloQr(orden);
            throw new ErrorEscudo("QR_INVALIDO", "El código QR no corresponde a esta orden.");
          }
          if (!orden.qrExpiraEn || ahora().getTime() > new Date(orden.qrExpiraEn).getTime()) {
            throw new ErrorEscudo("QR_EXPIRADO", "El QR expiró. Pídele al comprador que genere uno nuevo.");
          }
          // Candado 2 (archivo, sincrónico): primero se marca QR_VERIFIED. Un segundo intento falla aquí.
          orden = repo.transicionar(codigo, "FUNDED_ESCROW", "QR_VERIFIED", { qrTokenHash: undefined }, "QR validado en la entrega");
        } else if (orden.estado === "REFUND_PENDING" || orden.estado === "REFUNDED") {
          throw new ErrorEscudo("ESTADO_INVALIDO", "El comprador anuló la compra y recupera su plata: no entregues el producto.");
        } else if (!["QR_VERIFIED", "ESCROW_RELEASED", "PAYOUT_FAILED"].includes(orden.estado)) {
          // Sólo se puede continuar una liberación que quedó a medias.
          throw new ErrorEscudo("ESTADO_INVALIDO", `La orden está en ${orden.estado}; no se puede liberar.`);
        }

        if (orden.estado === "QR_VERIFIED") {
          try {
            await proveedor.liberarRetencion([orden.pagoId!]);
          } catch (e) {
            throw aErrorProveedor(e); // queda en QR_VERIFIED; se puede reintentar
          }
          orden = repo.transicionar(codigo, "QR_VERIFIED", "ESCROW_RELEASED", {}, `Retención liberada del cobro ${orden.pagoId}`);
        }

        const cuenta = orden.cuentaVendedor!;
        let payoutId: string;
        try {
          ({ payoutId } = await proveedor.pagarAVendedor({
            orden: orden.codigo, // idempotencia: la misma orden nunca se paga dos veces
            montoClp: orden.netoVendedorClp,
            email: orden.vendedorEmail ?? "",
            asunto: `Liquidación venta protegida ${orden.codigo}`,
            cuenta,
          }));
        } catch (e) {
          if (orden.estado === "ESCROW_RELEASED") {
            repo.transicionar(codigo, "ESCROW_RELEASED", "PAYOUT_FAILED", {}, "Falló el depósito; se puede reintentar");
          }
          throw aErrorProveedor(e);
        }
        orden = repo.transicionar(codigo, orden.estado, "PAID_OUT", { payoutId, liberadaEn: ahora().toISOString() }, `Depósito al vendedor: ${payoutId}`);
        return { orden: aPublica(orden), comprobante: comprobanteDe(orden) };
      } finally {
        enCurso.delete(codigo);
      }
    },

    async cancelar(codigo, clave) {
      let orden = exigirOrden(codigo);
      rolDe(orden, clave);
      orden = revisarExpiracion(orden);
      if (orden.estado === "PAYMENT_PENDING" && orden.pagoId) {
        // No anular si el comprador ya pagó: primero hay que reconocer el pago.
        const cobro = await proveedor.consultarCobro(orden.pagoId).catch((e) => {
          throw aErrorProveedor(e);
        });
        if (cobro.estado === "pagado") {
          throw new ErrorEscudo("ESTADO_INVALIDO", "El pago ya se hizo; no se puede anular desde aquí.");
        }
      }
      return { orden: aPublica(repo.transicionar(codigo, orden.estado, "CANCELLED")) };
    },

    async devolver(codigo, claveComprador) {
      let orden = exigirOrden(codigo);
      exigirRol(orden, claveComprador, "comprador");

      // Sin devoluciones en este modo de pagos: no se toca la orden (sigue retenida y el vendedor puede cobrar con el QR).
      if (!proveedor.devolverCobro) {
        throw new ErrorEscudo("PROVEEDOR_FALLO", "Este modo de pagos todavía no permite anular con devolución. La plata sigue retenida.");
      }

      // Mismo candado en memoria que liberar: nunca se devuelve y se libera a la vez.
      tomarCandado(codigo);
      try {
        if (orden.estado === "FUNDED_ESCROW") {
          // Candado en archivo: desde aquí el QR ya no sirve (liberar exige FUNDED_ESCROW).
          orden = repo.transicionar(
            codigo,
            "FUNDED_ESCROW",
            "REFUND_PENDING",
            { qrTokenHash: undefined, qrExpiraEn: undefined },
            "El comprador anuló la compra antes de la entrega",
          );
        } else if (orden.estado !== "REFUND_PENDING") {
          // REFUND_PENDING: una devolución que quedó a medias se puede reintentar.
          throw new ErrorEscudo(
            "ESTADO_INVALIDO",
            ["QR_VERIFIED", "ESCROW_RELEASED", "PAID_OUT", "PAYOUT_FAILED"].includes(orden.estado)
              ? "La entrega ya se confirmó con el QR; ya no se puede anular."
              : "Solo se puede anular con devolución cuando la plata está retenida.",
          );
        }

        // Señal antifraude (una vez por orden; también en un reintento). Si falla, la devolución sigue igual.
        try {
          opciones.antifraude?.devolucion?.(orden);
        } catch {
          /* la plata del comprador es más importante que la señal */
        }
        let devolucionId: string;
        try {
          ({ devolucionId } = await proveedor.devolverCobro({
            orden: orden.codigo, // idempotencia: la misma orden nunca se devuelve dos veces
            pagoId: orden.pagoId!,
            montoClp: orden.montoClp, // 100 %: sin comisión, porque no hubo venta
            pagadorRut: orden.compradorRut,
          }));
        } catch (e) {
          throw aErrorProveedor(e); // queda en REFUND_PENDING; se puede reintentar
        }
        orden = repo.transicionar(
          codigo,
          "REFUND_PENDING",
          "REFUNDED",
          { devolucionId, devueltaEn: ahora().toISOString() },
          `Devolución al comprador: ${devolucionId}`,
        );
        return { orden: aPublica(orden) };
      } finally {
        enCurso.delete(codigo);
      }
    },
  };
}

function aErrorProveedor(e: unknown): ErrorEscudo {
  if (e instanceof ErrorEscudo) return e;
  return new ErrorEscudo("PROVEEDOR_FALLO", "El proveedor de pagos no respondió bien. Intenta de nuevo.");
}

// ---------- Instancia que usa la app ----------

const URL_BASE = process.env.ESCUDO_URL_BASE || "http://localhost:3000";

// Se guarda en globalThis para que el modo desarrollo de Next.js (que recarga módulos) no la duplique.
const global = globalThis as unknown as { __escudoServicio?: ServicioOrdenes; __escudoServicioVersion?: number };

function crearServicioDeLaApp(): ServicioOrdenes {
  // Proveedor del Rol 1: simulador o Payku sandbox, según ESCUDO_PAYKU_MODO.
  const proveedor = obtenerProveedorPagos();
  // Versión 2: solo con NEXT_PUBLIC_ESCUDO_V2=1 se revisa la declaración y el Modo Pyme al aceptar.
  const revisarVendedor = v2Activa()
    ? (orden: Orden, ordenes: Orden[]) => servicioPymeApp().revisarVenta(orden, ordenes)
    : undefined;
  // Versión 2: antifraude (señales, intentos de QR y puntaje de riesgo al aceptar).
  const antifraude = v2Activa() ? servicioAntifraudeApp() : undefined;
  const declararVentaOcasional = v2Activa() ? (rut: string) => void servicioPymeApp().registrarDeclaracion(rut) : undefined;
  return crearServicioOrdenes(proveedor, crearRepositorioArchivo(), { urlBase: URL_BASE, revisarVendedor, antifraude, declararVentaOcasional });
}

// En desarrollo el servicio se guarda entre recargas. Si cambia su forma (por ejemplo, un método nuevo),
// sube este número: así la copia vieja guardada se reemplaza y no falla con "no es una función".
const VERSION_SERVICIO = 3;
if (global.__escudoServicioVersion !== VERSION_SERVICIO) {
  global.__escudoServicio = crearServicioDeLaApp();
  global.__escudoServicioVersion = VERSION_SERVICIO;
}
export const servicioOrdenes: ServicioOrdenes = (global.__escudoServicio ??= crearServicioDeLaApp());
