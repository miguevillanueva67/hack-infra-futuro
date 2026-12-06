// =============================================================================
// CONTRATOS COMPARTIDOS DEL ESCUDO DE PAGO PROTEGIDO
// -----------------------------------------------------------------------------
// Este archivo es el "acuerdo" entre los 4 roles. Cada rol construye su parte
// cumpliendo estas formas, sin esperar a los demás.
//
// SOLO EL ORQUESTADOR LO EDITA. Si tu rol necesita un cambio, escríbelo en
// plan/estado/rol-N.md, sección "Necesito del orquestador".
// =============================================================================

// ---------- Datos básicos ----------

/** RUT normalizado: sin puntos ni guion, DV en mayúscula. Ej: "123456785", "11111111K". Ver lib/escudo/rut.ts */
export type Rut = string;

/** Fecha y hora en formato ISO 8601 (new Date().toISOString()). */
export type FechaIso = string;

// ---------- Reglas de negocio (constantes) ----------

export const REGLAS = {
  /** Comisión de la plataforma sobre el monto de la orden. */
  COMISION_PORCENTAJE: 2.5,
  /** Monto mínimo y máximo de una orden, en pesos. */
  MONTO_MINIMO_CLP: 1_000,
  MONTO_MAXIMO_CLP: 2_000_000,
  /** Techo del nivel "venta ocasional" (C2C) por vendedor en el mes calendario. Al superarlo se pide pasar a Modo Pyme. */
  LIMITE_C2C_VENTAS_MES: 5,
  LIMITE_C2C_MONTO_MES_CLP: 1_000_000,
  /** Minutos de vida del QR de entrega. */
  QR_MINUTOS: 15,
  /** Horas que tiene el vendedor para aceptar antes de que la orden expire. */
  HORAS_PARA_ACEPTAR: 48,
} as const;

/** Comisión y neto del vendedor para un monto. Redondeo hacia arriba de la comisión (a favor de la plataforma, sin decimales). */
export function calcularMontos(montoClp: number): { comisionClp: number; netoVendedorClp: number } {
  const comisionClp = Math.ceil((montoClp * REGLAS.COMISION_PORCENTAJE) / 100);
  return { comisionClp, netoVendedorClp: montoClp - comisionClp };
}

// ---------- Máquina de estados de la orden ----------

export const ESTADOS = [
  "CREATED", // el comprador creó la orden
  "SELLER_ACCEPTED", // el vendedor aceptó y registró su cuenta
  "PAYMENT_PENDING", // se creó el cobro en Payku; falta que el comprador pague
  "FUNDED_ESCROW", // el comprador pagó; la plata está retenida
  "QR_VERIFIED", // el vendedor escaneó un QR válido (candado contra doble liberación)
  "ESCROW_RELEASED", // Payku liberó la retención
  "PAID_OUT", // la plata llegó a la cuenta del vendedor (final feliz)
  "PAYOUT_FAILED", // falló el depósito al vendedor; se puede reintentar sin pagar dos veces
  "REJECTED_BY_SELLER", // el vendedor rechazó
  "EXPIRED", // nadie actuó a tiempo
  "CANCELLED", // se anuló antes de pagar
  "REFUND_PENDING", // el comprador anuló con la plata retenida; se le está devolviendo (candado contra liberar)
  "REFUNDED", // la plata volvió al comprador (final)
] as const;

export type EstadoOrden = (typeof ESTADOS)[number];

/** Transiciones permitidas. Cualquier otra debe fallar con ESTADO_INVALIDO. */
export const TRANSICIONES: Record<EstadoOrden, readonly EstadoOrden[]> = {
  CREATED: ["SELLER_ACCEPTED", "REJECTED_BY_SELLER", "EXPIRED", "CANCELLED"],
  SELLER_ACCEPTED: ["PAYMENT_PENDING", "EXPIRED", "CANCELLED"],
  PAYMENT_PENDING: ["FUNDED_ESCROW", "EXPIRED", "CANCELLED"],
  FUNDED_ESCROW: ["QR_VERIFIED", "REFUND_PENDING"],
  QR_VERIFIED: ["ESCROW_RELEASED"],
  ESCROW_RELEASED: ["PAID_OUT", "PAYOUT_FAILED"],
  PAYOUT_FAILED: ["PAID_OUT"],
  PAID_OUT: [],
  REJECTED_BY_SELLER: [],
  EXPIRED: [],
  CANCELLED: [],
  REFUND_PENDING: ["REFUNDED"],
  REFUNDED: [],
};

export function puedeTransicionar(de: EstadoOrden, a: EstadoOrden): boolean {
  return TRANSICIONES[de].includes(a);
}

// ---------- Entidades ----------

export type Nivel = "C2C_OCASIONAL" | "PYME";

/** 1 = corriente, 2 = vista / CuentaRUT, 3 = ahorro (códigos de Payku). */
export type TipoCuenta = 1 | 2 | 3;

export interface CuentaBancaria {
  titular: string;
  /** Debe ser igual al RUT del vendedor (regla anti cuenta mula). */
  rut: Rut;
  /** Código SBIF del banco, ej. "012" (BancoEstado). Validar contra la lista de bancos. */
  codigoBanco: string;
  tipo: TipoCuenta;
  /** Solo dígitos, máximo 12 (regla de BancoEstado). Nunca un número de tarjeta. */
  numero: string;
}

export interface EventoOrden {
  estado: EstadoOrden;
  en: FechaIso;
  nota?: string;
}

/** Orden completa, tal como se guarda. Nunca se envía entera al navegador (ver OrdenPublica). */
export interface Orden {
  codigo: string; // ej. "ESC-7K2M9Q"
  titulo: string; // ej. "Bici aro 29 usada"
  montoClp: number;
  comisionClp: number;
  netoVendedorClp: number;
  compradorRut: Rut;
  compradorEmail: string;
  vendedorRut: Rut;
  vendedorEmail?: string;
  cuentaVendedor?: CuentaBancaria;
  estado: EstadoOrden;
  /** Las claves de los links se guardan solo como hash SHA-256. */
  claveCompradorHash: string;
  claveVendedorHash: string;
  qrTokenHash?: string;
  qrExpiraEn?: FechaIso;
  pagoId?: string; // id del cobro en Payku (o en el simulador)
  urlPago?: string;
  payoutId?: string;
  creadaEn: FechaIso;
  actualizadaEn: FechaIso;
  liberadaEn?: FechaIso;
  devolucionId?: string; // id de la devolución al comprador (Payku o simulador)
  devueltaEn?: FechaIso;
  /** Quién armó la orden. Sin valor = el comprador (como en la versión 1). */
  creadaPor?: RolEnOrden;
  /**
   * Solo si la armó el vendedor: hash del código de reclamo de un solo uso que va en el link del comprador.
   * El vendedor NUNCA recibe la clave del comprador (si la tuviera, generaría el QR y cobraría sin entregar).
   * Al reclamar se crea la clave del comprador y este campo se borra.
   */
  reclamoHash?: string;
  historial: EventoOrden[];
}

/** Lo que sí puede ver el navegador. La cuenta del vendedor va enmascarada. */
export interface OrdenPublica {
  codigo: string;
  titulo: string;
  montoClp: number;
  comisionClp: number;
  netoVendedorClp: number;
  compradorRut: Rut;
  vendedorRut: Rut;
  estado: EstadoOrden;
  urlPago?: string;
  /** Ej. "BancoEstado · CuentaRUT ····5432" */
  cuentaVendedorResumen?: string;
  qrExpiraEn?: FechaIso;
  creadaEn: FechaIso;
  liberadaEn?: FechaIso;
  devueltaEn?: FechaIso;
  /** "vendedor" = el vendedor propuso la venta y el comprador debe revisarla antes de pagar. */
  creadaPor?: RolEnOrden;
  /** Solo en órdenes que armó el vendedor: true cuando el comprador ya abrió (reclamó) su link. */
  compradorAbrioLink?: boolean;
  historial: EventoOrden[];
}

export type RolEnOrden = "comprador" | "vendedor";

export interface Comprobante {
  codigoOrden: string;
  netoVendedorClp: number;
  comisionClp: number;
  payoutId: string;
  cuentaVendedorResumen: string;
  fecha: FechaIso;
}

// ---------- Errores ----------

export const CODIGOS_ERROR = {
  RUT_INVALIDO: 400,
  MISMO_RUT: 400, // comprador y vendedor no pueden ser la misma persona
  MONTO_INVALIDO: 400,
  CUENTA_NO_COINCIDE: 400, // la cuenta no está a nombre del RUT del vendedor
  CUENTA_INVALIDA: 400,
  LIMITE_C2C: 409, // superó el techo de venta ocasional: debe pasar a Modo Pyme
  ESTADO_INVALIDO: 409,
  CLAVE_INVALIDA: 403, // el link no corresponde a esta orden o rol
  QR_INVALIDO: 400,
  QR_EXPIRADO: 410,
  PAGADOR_DISTINTO: 409, // pagó un RUT distinto al comprador (cuenta mula)
  NO_EXISTE: 404,
  PROVEEDOR_FALLO: 502, // Payku (o el simulador) respondió con error
  // --- Versión 2 (Modo Pyme y cumplimiento SII). Solo se usan con NEXT_PUBLIC_ESCUDO_V2=1. ---
  DECLARACION_REQUERIDA: 400, // venta ocasional sin la declaración de "no necesito inicio de actividades"
  DATOS_PYME_INVALIDOS: 400, // datos de inicio de actividades incompletos o no válidos
  YA_ES_PYME: 409,
  VERIFICACION_PENDIENTE: 409, // falta un paso previo del Modo Pyme
  V2_APAGADA: 404, // la versión 2 no está activa
  RIESGO_ALTO: 409, // v2 antifraude: operación con señales de fraude
  DEMASIADOS_INTENTOS: 429, // v2 antifraude: muchos QR equivocados
} as const;

export type CodigoError = keyof typeof CODIGOS_ERROR;

export class ErrorEscudo extends Error {
  // En desarrollo (recarga en caliente) puede haber dos copias de esta clase; así un ErrorEscudo de la
  // copia vieja se sigue reconociendo y no se disfraza de "error inesperado".
  static [Symbol.hasInstance](valor: unknown): boolean {
    return valor instanceof Error && valor.name === "ErrorEscudo" && typeof (valor as { codigo?: unknown }).codigo === "string";
  }
  constructor(
    public readonly codigo: CodigoError,
    mensaje: string,
  ) {
    super(mensaje);
    this.name = "ErrorEscudo";
  }
  get http(): number {
    return CODIGOS_ERROR[this.codigo];
  }
}

// ---------- ROL 1 · Pagos: proveedor de pagos (Payku real o simulado) ----------
// Implementación en lib/escudo/pagos/index.ts → export function obtenerProveedorPagos(): ProveedorPagos
// El modo lo decide la variable ESCUDO_PAYKU_MODO ("simulado" | "sandbox").

export type ModoPagos = "simulado" | "sandbox";

export interface ProveedorPagos {
  readonly modo: ModoPagos;
  /** Crea un cobro que SOLO puede pagar `pagadorRut` (payer_rut de Payku). */
  crearCobro(p: {
    orden: string;
    asunto: string;
    montoClp: number;
    email: string;
    pagadorRut: Rut;
    urlRetorno: string;
    urlNotificacion?: string;
  }): Promise<{ pagoId: string; urlPago: string }>;
  /** Consulta el estado real del cobro (se usa en vez del webhook, porque la demo corre en local). */
  consultarCobro(pagoId: string): Promise<{ estado: "pendiente" | "pagado" | "rechazado"; pagadorRut?: Rut }>;
  /** Libera la retención (escrow) de uno o más cobros. */
  liberarRetencion(pagoIds: string[]): Promise<void>;
  /** Deposita al vendedor. Debe ser idempotente por `orden`: llamar dos veces con la misma orden no paga dos veces. */
  pagarAVendedor(p: {
    orden: string;
    montoClp: number;
    email: string;
    asunto: string;
    cuenta: CuentaBancaria;
  }): Promise<{ payoutId: string }>;
  listarBancos(): Promise<{ codigo: string; nombre: string }[]>;
  /**
   * Devuelve al comprador el cobro retenido (el comprador anuló antes de la entrega).
   * Debe ser idempotente por `orden`: llamar dos veces nunca devuelve dos veces.
   * Opcional: si el proveedor no lo tiene, la devolución falla con PROVEEDOR_FALLO.
   */
  devolverCobro?(p: { orden: string; pagoId: string; montoClp: number; pagadorRut: Rut }): Promise<{ devolucionId: string }>;
}
// Los errores del proveedor se lanzan como ErrorEscudo("PROVEEDOR_FALLO", ...).

// ---------- ROL 2 · Órdenes: servicio con las reglas del negocio ----------
// Implementación en lib/escudo/ordenes/servicio.ts → export const servicioOrdenes: ServicioOrdenes
// Las claves (claveComprador / claveVendedor) viajan en el link como ?k=...

export interface ServicioOrdenes {
  crear(e: {
    titulo: string;
    montoClp: number;
    compradorRut: string; // se acepta con puntos y guion; se normaliza
    compradorEmail: string;
    vendedorRut: string;
  }): Promise<{ orden: OrdenPublica; claveComprador: string; claveVendedor: string }>;

  /**
   * El VENDEDOR arma la venta (link de venta): con las mismas revisiones que `aceptar` (cuenta a su RUT,
   * banco, límite del mes o Modo Pyme, riesgo). La orden nace en SELLER_ACCEPTED y con el cobro creado
   * (PAYMENT_PENDING), amarrado al RUT del comprador. Si el cobro falla, la orden queda CANCELLED.
   * Devuelve un código de reclamo (NO la clave del comprador): el comprador lo canjea con `reclamar`.
   * Con `declara`, guarda la declaración de venta ocasional después de validar la cuenta y el banco.
   */
  crearComoVendedor(e: {
    titulo: string;
    montoClp: number;
    compradorRut: string;
    compradorEmail: string;
    vendedorRut: string;
    vendedorEmail: string;
    cuenta: CuentaBancaria;
    declara?: boolean;
  }): Promise<{ orden: OrdenPublica; codigoReclamo: string; claveVendedor: string }>;

  /** El comprador abre el link del vendedor: canjea el código de reclamo (una sola vez) por su clave. */
  reclamar(codigo: string, codigoReclamo: string): Promise<{ orden: OrdenPublica; claveComprador: string }>;

  /** Devuelve la orden y qué rol tiene quien trae esa clave. Lanza CLAVE_INVALIDA si no calza. */
  obtener(codigo: string, clave: string): Promise<{ orden: OrdenPublica; rol: RolEnOrden }>;

  /** Vendedor acepta: valida cuenta (rut == vendedorRut), revisa límite C2C, crea el cobro con pagadorRut = compradorRut. */
  aceptar(
    codigo: string,
    claveVendedor: string,
    e: { vendedorEmail: string; cuenta: CuentaBancaria },
  ): Promise<{ orden: OrdenPublica }>;

  rechazar(codigo: string, claveVendedor: string): Promise<{ orden: OrdenPublica }>;

  /** Pregunta al proveedor si ya se pagó. Si pagó otro RUT → PAGADOR_DISTINTO y la orden no avanza. */
  sincronizarPago(codigo: string): Promise<{ orden: OrdenPublica }>;

  /** Solo el comprador y solo en FUNDED_ESCROW. Genera un token nuevo (el anterior deja de servir). */
  generarQr(codigo: string, claveComprador: string): Promise<{ token: string; expiraEn: FechaIso }>;

  /** Solo el vendedor. Valida el token y ejecuta liberar retención → pagar al vendedor, sin pagar nunca dos veces. */
  liberar(codigo: string, claveVendedor: string, token: string): Promise<{ orden: OrdenPublica; comprobante: Comprobante }>;

  cancelar(codigo: string, clave: string): Promise<{ orden: OrdenPublica }>;

  /** Solo el comprador y solo con la plata retenida (FUNDED_ESCROW): anula y le devuelve el 100 %. Nunca a la vez que liberar. */
  devolver(codigo: string, claveComprador: string): Promise<{ orden: OrdenPublica }>;
}

// ---------- API HTTP (Rol 2 la implementa, Rol 3 la consume) ----------
// Todas las respuestas tienen esta forma:

export type RespuestaApi<T> = { ok: true; data: T } | { ok: false; error: { codigo: CodigoError; mensaje: string } };

/**
 * Rutas (todas bajo /api/escudo):
 *
 * POST /api/escudo/ordenes                          body: Parameters<ServicioOrdenes["crear"]>[0]
 *      → { orden, claveComprador, claveVendedor, linkComprador, linkVendedor }
 * POST /api/escudo/ordenes/venta                    body: Parameters<ServicioOrdenes["crearComoVendedor"]>[0]
 *      → RespuestaCrearVenta   (el vendedor arma el link de venta; el del comprador lleva ?r=codigoReclamo)
 * POST /api/escudo/ordenes/[codigo]/reclamar         body: { r } → { orden, claveComprador }
 * GET  /api/escudo/ordenes/[codigo]?k=CLAVE          → { orden, rol }
 * POST /api/escudo/ordenes/[codigo]/aceptar          body: { k, vendedorEmail, cuenta } → { orden }
 * POST /api/escudo/ordenes/[codigo]/rechazar         body: { k } → { orden }
 * POST /api/escudo/ordenes/[codigo]/sincronizar      body: {} → { orden }
 * POST /api/escudo/ordenes/[codigo]/qr               body: { k } → { token, expiraEn }
 * POST /api/escudo/ordenes/[codigo]/liberar          body: { k, token } → { orden, comprobante }
 * POST /api/escudo/ordenes/[codigo]/cancelar         body: { k } → { orden }
 * POST /api/escudo/ordenes/[codigo]/devolver         body: { k } → { orden }   (comprador, con la plata retenida)
 * GET  /api/escudo/bancos                            → { codigo, nombre }[]
 *
 * Simulador de Payku (Rol 1), solo cuando ESCUDO_PAYKU_MODO=simulado:
 * Página  /escudo/simulador/pago/[pagoId]            checkout falso: pide el RUT de quien paga
 * POST /api/escudo/simulador/pagar                   body: { pagoId, pagadorRut } → { estado }
 */
export interface RespuestaCrearOrden {
  orden: OrdenPublica;
  claveComprador: string;
  claveVendedor: string;
  linkComprador: string; // /escudo/c/[codigo]?k=claveComprador
  linkVendedor: string; // /escudo/v/[codigo]?k=claveVendedor
}

/** Lo que recibe el vendedor al armar el link de venta: nunca la clave del comprador. */
export interface RespuestaCrearVenta {
  orden: OrdenPublica;
  claveVendedor: string;
  linkComprador: string; // /escudo/c/[codigo]?r=codigoReclamo
  linkVendedor: string; // /escudo/v/[codigo]?k=claveVendedor
}

/** Páginas (Rol 3): */
export const PAGINAS = {
  crear: "/escudo",
  comprador: (codigo: string, k: string) => `/escudo/c/${codigo}?k=${encodeURIComponent(k)}`,
  compradorReclamo: (codigo: string, r: string) => `/escudo/c/${codigo}?r=${encodeURIComponent(r)}`,
  vendedor: (codigo: string, k: string) => `/escudo/v/${codigo}?k=${encodeURIComponent(k)}`,
} as const;
