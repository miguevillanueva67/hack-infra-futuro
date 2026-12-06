// Informes de la plataforma al SII (art. 68 inc. 12 del Código Tributario, Res. Ex. SII 168/2025).
// Formato de DEMO: no se envía nada al SII. Funciones puras: reciben vendedores y órdenes.

import type { Orden } from "../contratos";
import type { FilaInformeAnual, FilaUsuario, PerfilVendedor } from "../contratos-v2";
import { normalizarRut } from "../rut";

/** Informe anual: quienes declararon no requerir inicio de actividades, con operaciones pagadas y monto del año. */
export function informeAnual(año: number, vendedores: PerfilVendedor[], ordenes: Orden[]): FilaInformeAnual[] {
  return vendedores
    .filter((v) => v.declaracionNoObligado)
    .map((v) => {
      const delAño = ordenes.filter(
        (o) => o.vendedorRut === v.rut && o.estado === "PAID_OUT" && new Date(o.creadaEn).getFullYear() === año,
      );
      return { rut: v.rut, operaciones: delAño.length, montoClp: delAño.reduce((s, o) => s + o.montoClp, 0) };
    })
    .sort((a, b) => a.rut.localeCompare(b.rut));
}

/** Nómina semestral: todos los vendedores con relación vigente, para que el SII revise su cumplimiento. */
export function nominaSemestral(vendedores: PerfilVendedor[]): { rut: string; dv: string }[] {
  return vendedores
    .map((v) => normalizarRut(v.rut))
    .sort()
    .map((r) => ({ rut: r.slice(0, -1), dv: r.slice(-1) }));
}

/** Usuarios registrados con su nivel (las plataformas deben comunicarlos). */
export function usuariosRegistrados(vendedores: PerfilVendedor[]): FilaUsuario[] {
  return vendedores
    .map((v) => ({ rut: v.rut, nivel: v.nivel, declaro: !!v.declaracionNoObligado, cumplimiento: v.cumplimiento?.estado }))
    .sort((a, b) => a.rut.localeCompare(b.rut));
}

const csv = (filas: string[][]) => filas.map((f) => f.join(";")).join("\r\n") + "\r\n";
const partes = (rut: string) => {
  const r = normalizarRut(rut);
  return [r.slice(0, -1), r.slice(-1)];
};

export function informeAnualACsv(filas: FilaInformeAnual[]): string {
  return csv([["RUT", "DV", "OPERACIONES", "MONTO_CLP"], ...filas.map((f) => [...partes(f.rut), String(f.operaciones), String(f.montoClp)])]);
}

export function nominaACsv(filas: { rut: string; dv: string }[]): string {
  return csv([["RUT", "DV"], ...filas.map((f) => [f.rut, f.dv])]);
}

export function usuariosACsv(filas: FilaUsuario[]): string {
  return csv([
    ["RUT", "DV", "NIVEL", "DECLARO_NO_OBLIGADO", "CUMPLIMIENTO"],
    ...filas.map((f) => [...partes(f.rut), f.nivel, f.declaro ? "si" : "no", f.cumplimiento ?? ""]),
  ]);
}
