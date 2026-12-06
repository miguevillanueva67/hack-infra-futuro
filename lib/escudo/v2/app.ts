// Instancias de la versión 2 que usa la app (vendedores en .data/vendedores.json).
// Se guardan en globalThis para que el modo desarrollo de Next.js no las duplique.

import { crearRepositorioAntifraude, crearServicioAntifraude, type ServicioAntifraude } from "./antifraude";
import { crearServicioPyme, type ServicioPyme } from "./pyme";
import { crearRepositorioVendedores } from "./vendedores";

const global = globalThis as unknown as { __escudoPyme?: ServicioPyme; __escudoAntifraude?: ServicioAntifraude };

export function servicioPymeApp(): ServicioPyme {
  return (global.__escudoPyme ??= crearServicioPyme(crearRepositorioVendedores()));
}

export function servicioAntifraudeApp(): ServicioAntifraude {
  return (global.__escudoAntifraude ??= crearServicioAntifraude(crearRepositorioAntifraude()));
}
