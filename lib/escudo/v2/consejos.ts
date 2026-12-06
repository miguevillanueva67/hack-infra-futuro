// Versión 2 · Qué decirle a alguien que verificó un link: lo usan la página /escudo/verificar y el MCP.
// Sirve para los dos lados (comprador y vendedor), porque el verificador no sabe quién pregunta.
// Sin imports de servidor: se puede usar en el navegador.

import type { Verificacion } from "../contratos-v2";

export type Veredicto =
  | "LINK_DE_OTRO_SITIO"
  | "NO_EXISTE"
  | "REAL_ESPERANDO_PAGO"
  | "REAL_PLATA_RETENIDA"
  | "REAL_ENTREGADA"
  | "REAL_CERRADA";

export interface Consejo {
  veredicto: Veredicto;
  tono: "ok" | "alerta" | "error";
  titulo: string;
  consejo: string;
}

export function consejoVerificacion(v: Verificacion & { fraseCoincide?: boolean }): Consejo {
  if (v.dominioAjeno) {
    return {
      veredicto: "LINK_DE_OTRO_SITIO",
      tono: "error",
      titulo: "Este link NO es del Escudo",
      consejo: `Este link no es del Escudo de Pago: es del sitio ${v.dominioAjeno}. No lo abras, no pagues ni entregues nada.${
        v.existe ? " El código sí es de una compra real: entra solo desde el link original del Escudo." : ""
      }`,
    };
  }
  if (!v.existe) {
    return {
      veredicto: "NO_EXISTE",
      tono: "error",
      titulo: "Este link NO es del Escudo",
      consejo: "No existe ninguna compra protegida con ese código. No pagues ni entregues nada: puede ser una estafa.",
    };
  }
  const frase =
    v.fraseCoincide === false ? " Ojo: la frase de seguridad NO coincide; desconfía." : v.fraseCoincide === true ? " La frase de seguridad coincide." : "";
  switch (v.fase) {
    case "PLATA_RETENIDA":
      return {
        veredicto: "REAL_PLATA_RETENIDA",
        tono: "ok",
        titulo: "Link real: la plata está retenida",
        consejo: `La compra ya está pagada y la plata retenida. El vendedor puede entregar y pedir el QR al comprador; el comprador muestra su QR solo con el producto en la mano.${frase}`,
      };
    case "ENTREGADA":
      return {
        veredicto: "REAL_ENTREGADA",
        tono: "ok",
        titulo: "Link real: la entrega ya se confirmó",
        consejo: `El QR ya se escaneó: la plata va o ya llegó al vendedor. No hay que pagar ni entregar nada más por este link.${frase}`,
      };
    case "CERRADA":
      return {
        veredicto: "REAL_CERRADA",
        tono: "alerta",
        titulo: "Link real, pero la compra está cerrada",
        consejo: `Esta compra se anuló, se rechazó o venció. No pagues ni entregues nada por este link.${frase}`,
      };
    default:
      return {
        veredicto: "REAL_ESPERANDO_PAGO",
        tono: "alerta",
        titulo: "Link real: todavía no se paga",
        consejo: `Si eres el comprador, paga solo desde tu propio link: tu plata queda retenida hasta que muestres tu QR. Si eres el vendedor, no entregues nada todavía, aunque te muestren un comprobante.${frase}`,
      };
  }
}
