// Forma común del "cliente" que usan las pantallas para hablar con la API del Escudo.
// Hay dos versiones con esta misma forma:
//   - api.ts   → llama a la API real (/api/escudo/...), la que construye el Rol 2.
//   - falso.ts → imita la API en el navegador (para trabajar sin el Rol 2).
// Cuál se usa lo decide index.ts con NEXT_PUBLIC_ESCUDO_FALSO=1.

import type {
  CodigoError,
  Comprobante,
  CuentaBancaria,
  FechaIso,
  OrdenPublica,
  RespuestaCrearOrden,
  RespuestaCrearVenta,
  RolEnOrden,
} from "@/lib/escudo/contratos";

export interface DatosCrearOrden {
  titulo: string;
  montoClp: number;
  compradorRut: string;
  compradorEmail: string;
  vendedorRut: string;
}

/** El vendedor arma el link de venta (POST /api/escudo/ordenes/venta). */
export interface DatosCrearVenta extends DatosCrearOrden {
  vendedorEmail: string;
  cuenta: CuentaBancaria;
  /** Venta ocasional: acepta la declaración de "no necesito inicio de actividades". */
  declara?: boolean;
}

export interface ClienteEscudo {
  readonly falso: boolean;
  crearOrden(e: DatosCrearOrden): Promise<RespuestaCrearOrden>;
  crearVenta(e: DatosCrearVenta): Promise<RespuestaCrearVenta>;
  /** El comprador abre el link del vendedor (?r=): canjea el código, una sola vez, por su clave. */
  reclamar(codigo: string, r: string): Promise<{ orden: OrdenPublica; claveComprador: string }>;
  obtenerOrden(codigo: string, k: string): Promise<{ orden: OrdenPublica; rol: RolEnOrden }>;
  aceptar(codigo: string, k: string, e: { vendedorEmail: string; cuenta: CuentaBancaria }): Promise<{ orden: OrdenPublica }>;
  rechazar(codigo: string, k: string): Promise<{ orden: OrdenPublica }>;
  sincronizar(codigo: string): Promise<{ orden: OrdenPublica }>;
  generarQr(codigo: string, k: string): Promise<{ token: string; expiraEn: FechaIso }>;
  liberar(codigo: string, k: string, token: string): Promise<{ orden: OrdenPublica; comprobante: Comprobante }>;
  cancelar(codigo: string, k: string): Promise<{ orden: OrdenPublica }>;
  /** Comprador con la plata retenida: anula y recupera el 100 %. */
  devolver(codigo: string, k: string): Promise<{ orden: OrdenPublica }>;
  listarBancos(): Promise<{ codigo: string; nombre: string }[]>;
  /** Solo el cliente falso: simula que alguien paga el cobro con un RUT. */
  pagarFalso?(codigo: string, pagadorRut: string): Promise<void>;
}

/** Error que entienden las pantallas: trae el código del contrato y un mensaje. */
export class ErrorCliente extends Error {
  constructor(
    public readonly codigo: CodigoError | "RED",
    mensaje: string,
  ) {
    super(mensaje);
    this.name = "ErrorCliente";
  }
}
