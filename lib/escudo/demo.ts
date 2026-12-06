// Cuenta de demostración. NO hay cuentas reales: el nombre y el correo viven solo en el navegador
// (localStorage) y nunca viajan al servidor. La cuenta usa al vendedor ficticio "Camila" del
// script `npm run demo:sembrar`, para que el copiloto muestre ventas de ejemplo.

export const DEMO_VENDEDOR = { codigo: "ESC-DEMO01", k: "demo-camila-2026" } as const;

export interface CuentaDemo {
  nombre: string;
  correo: string;
}

const LLAVE = "escudo-cuenta-demo";

export function leerCuenta(): CuentaDemo | null {
  try {
    const t = window.localStorage.getItem(LLAVE);
    if (!t) return null;
    const c = JSON.parse(t) as Partial<CuentaDemo>;
    return typeof c.nombre === "string" && c.nombre ? { nombre: c.nombre, correo: String(c.correo ?? "") } : null;
  } catch {
    return null;
  }
}

export function guardarCuenta(c: CuentaDemo): void {
  try {
    window.localStorage.setItem(LLAVE, JSON.stringify(c));
  } catch {
    /* sin almacenamiento: seguimos igual */
  }
}

export function borrarCuenta(): void {
  try {
    window.localStorage.removeItem(LLAVE);
  } catch {
    /* nada */
  }
}

export const urlCopiloto = () => `/escudo/copiloto?codigo=${DEMO_VENDEDOR.codigo}&k=${DEMO_VENDEDOR.k}`;
export const urlMisVentas = () => `/escudo/ventas?codigo=${DEMO_VENDEDOR.codigo}&k=${DEMO_VENDEDOR.k}`;
