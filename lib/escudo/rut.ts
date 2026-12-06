// Utilidades de RUT chileno (módulo 11). Las comparte todo el equipo: solo el orquestador las edita.

/** Quita puntos, guion y espacios; DV en mayúscula. "12.345.678-5" → "123456785". */
export function normalizarRut(entrada: string): string {
  return entrada.replace(/[.\-\s]/g, "").toUpperCase();
}

/** Calcula el dígito verificador de la parte numérica. */
export function calcularDv(cuerpo: string): string {
  let suma = 0;
  let factor = 2;
  for (let i = cuerpo.length - 1; i >= 0; i--) {
    suma += Number(cuerpo[i]) * factor;
    factor = factor === 7 ? 2 : factor + 1;
  }
  const resto = 11 - (suma % 11);
  if (resto === 11) return "0";
  if (resto === 10) return "K";
  return String(resto);
}

/** true si el RUT (con o sin formato) tiene un dígito verificador correcto. */
export function rutEsValido(entrada: string): boolean {
  const rut = normalizarRut(entrada);
  if (!/^\d{7,8}[0-9K]$/.test(rut)) return false;
  return calcularDv(rut.slice(0, -1)) === rut.slice(-1);
}

/** "123456785" → "12.345.678-5" */
export function formatearRut(entrada: string): string {
  const rut = normalizarRut(entrada);
  const cuerpo = rut.slice(0, -1).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return `${cuerpo}-${rut.slice(-1)}`;
}
