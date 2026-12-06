// Interruptor de la versión 2. Desde el 2026-12-06 la v2 es la versión de la app:
// siempre está encendida y ya no depende de NEXT_PUBLIC_ESCUDO_V2.
// (Se deja la función para no tocar todos los lugares que la consultan.)

export function v2Activa(): boolean {
  return true;
}
