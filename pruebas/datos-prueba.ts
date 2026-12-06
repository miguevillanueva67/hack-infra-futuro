// Personas FICTICIAS para pruebas y para la demo (Rol 4).
// Los RUT son válidos solo en su forma (dígito verificador correcto) y podrían coincidir
// con alguien real por casualidad: nunca presentarlos como datos de una persona.
import type { CuentaBancaria } from "@/lib/escudo/contratos";
import { calcularDv, formatearRut } from "@/lib/escudo/rut";

/** Arma un RUT ficticio válido a partir de su número, con puntos y guion. */
function rutFicticio(cuerpo: string): string {
  return formatearRut(cuerpo + calcularDv(cuerpo));
}

export interface PersonaFicticia {
  nombre: string;
  rut: string;
  email: string;
  cuenta: CuentaBancaria;
}

function persona(nombre: string, cuerpo: string, email: string, numeroCuenta: string): PersonaFicticia {
  const rut = rutFicticio(cuerpo);
  return {
    nombre,
    rut,
    email,
    // BancoEstado (012), CuentaRUT (tipo 2). Cuentas inventadas.
    cuenta: { titular: nombre, rut, codigoBanco: "012", tipo: 2, numero: numeroCuenta },
  };
}

/** Quien compra y crea el link. */
export const COMPRADORA = persona("Camila Compradora", "15432876", "camila@ejemplo.cl", "11223344");
/** Quien vende la bici. */
export const VENDEDOR = persona("Vicente Vendedor", "18765432", "vicente@ejemplo.cl", "55667788");
/** Intenta pagar o cobrar con su RUT (cuenta mula). */
export const ESTAFADOR = persona("Esteban Estafador", "16111222", "esteban@ejemplo.cl", "99887766");
/** Vende muchas veces al mes: debe pasar a "Modo Pyme". */
export const VENDEDORA_HABITUAL = persona("Valentina Habitual", "13579246", "valentina@ejemplo.cl", "44332211");

/** Lo que se vende en la demo. */
export const PRODUCTO_DEMO = { titulo: "Bicicleta aro 29 usada", montoClp: 150_000 } as const;
