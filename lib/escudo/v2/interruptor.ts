// Interruptor de la versión 2. Con NEXT_PUBLIC_ESCUDO_V2=1 en .env.local se activa;
// sin esa variable, la app se comporta exactamente como la versión 1.
// (NEXT_PUBLIC_ para que también lo lean las pantallas en el navegador.)

export function v2Activa(): boolean {
  return process.env.NEXT_PUBLIC_ESCUDO_V2 === "1";
}
