// Instancias de la versión 2 que usa la app (vendedores en .data/vendedores.json).
// Se guardan en globalThis para que el modo desarrollo de Next.js no las duplique.

import { crearRepositorioAntifraude, crearServicioAntifraude, type ServicioAntifraude } from "./antifraude";
import { crearServicioPyme, type ServicioPyme } from "./pyme";
import { crearRepositorioVendedores } from "./vendedores";

const global = globalThis as unknown as {
  __escudoPyme?: ServicioPyme;
  __escudoAntifraude?: ServicioAntifraude;
  __escudoAntifraudeVersion?: number;
};

// Si cambia la forma del antifraude (por ejemplo, un dato nuevo del verificador), sube este número:
// en desarrollo, la copia vieja guardada entre recargas se reemplaza. Súbelo junto con VERSION_SERVICIO
// (lib/escudo/ordenes/servicio.ts): el servicio de órdenes guarda el antifraude que había al crearse.
const VERSION_ANTIFRAUDE = 2;

export function servicioPymeApp(): ServicioPyme {
  return (global.__escudoPyme ??= crearServicioPyme(crearRepositorioVendedores()));
}

export function servicioAntifraudeApp(): ServicioAntifraude {
  if (global.__escudoAntifraudeVersion !== VERSION_ANTIFRAUDE) {
    global.__escudoAntifraude = crearServicioAntifraude(crearRepositorioAntifraude());
    global.__escudoAntifraudeVersion = VERSION_ANTIFRAUDE;
  }
  return (global.__escudoAntifraude ??= crearServicioAntifraude(crearRepositorioAntifraude()));
}
