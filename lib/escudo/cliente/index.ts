// Punto de entrada del cliente: las pantallas importan `escudo` desde aquí.
// Con NEXT_PUBLIC_ESCUDO_FALSO=1 en .env.local se usa el cliente falso (sin servidor).
// Al integrar con el Rol 2, el orquestador apaga esa variable y se usa la API real.

import { clienteFalso } from "./falso";
import { clienteReal } from "./api";
import type { ClienteEscudo } from "./tipos";

export const usaClienteFalso = process.env.NEXT_PUBLIC_ESCUDO_FALSO === "1";

export const escudo: ClienteEscudo = usaClienteFalso ? clienteFalso : clienteReal;

export { ErrorCliente } from "./tipos";
export type { ClienteEscudo, DatosCrearOrden } from "./tipos";
