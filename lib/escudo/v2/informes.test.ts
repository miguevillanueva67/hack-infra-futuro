import { describe, expect, it } from "vitest";
import { calcularMontos, type EstadoOrden, type Orden } from "../contratos";
import type { PerfilVendedor } from "../contratos-v2";
import { calcularDv } from "../rut";
import { informeAnual, informeAnualACsv, nominaACsv, nominaSemestral, usuariosACsv, usuariosRegistrados } from "./informes";

const rut = (cuerpo: string) => cuerpo + calcularDv(cuerpo);
const ANA = rut("13579246");
const BETO = rut("18765432");
const EN = "2026-06-01T12:00:00Z";

const vendedores: PerfilVendedor[] = [
  { rut: BETO, nivel: "PYME", creadoEn: EN, actualizadoEn: EN, cumplimiento: { estado: "AL_DIA", revisadoEn: EN, semestre: "2026-S1", metodo: "simulado" } },
  { rut: ANA, nivel: "C2C_OCASIONAL", creadoEn: EN, actualizadoEn: EN, declaracionNoObligado: { aceptadaEn: EN, texto: "x" } },
];

let n = 0;
function orden(vendedorRut: string, estado: EstadoOrden, montoClp: number, creadaEn = EN): Orden {
  n++;
  return {
    codigo: `ESC-I${n}`, titulo: "Cosa", montoClp, ...calcularMontos(montoClp), compradorRut: rut("15432876"), compradorEmail: "c@ejemplo.cl",
    vendedorRut, estado, claveCompradorHash: "x", claveVendedorHash: "y", creadaEn, actualizadaEn: creadaEn, historial: [],
  };
}

describe("informes de la plataforma", () => {
  const ordenes = [
    orden(ANA, "PAID_OUT", 20_000),
    orden(ANA, "PAID_OUT", 30_000),
    orden(ANA, "CANCELLED", 99_000),
    orden(ANA, "PAID_OUT", 5_000, "2025-12-31T12:00:00Z"),
    orden(BETO, "PAID_OUT", 70_000),
  ];

  it("informe anual: solo quienes declararon, con operaciones pagadas y monto del año", () => {
    expect(informeAnual(2026, vendedores, ordenes)).toEqual([{ rut: ANA, operaciones: 2, montoClp: 50_000 }]);
    expect(informeAnualACsv(informeAnual(2026, vendedores, ordenes))).toBe(`RUT;DV;OPERACIONES;MONTO_CLP\r\n13579246;${calcularDv("13579246")};2;50000\r\n`);
  });

  it("nómina semestral en CSV RUT;DV con todos los vendedores", () => {
    const nomina = nominaSemestral(vendedores);
    expect(nomina).toHaveLength(2);
    expect(nominaACsv(nomina).split("\r\n")[0]).toBe("RUT;DV");
    expect(nomina[0]).toEqual({ rut: "13579246", dv: calcularDv("13579246") });
  });

  it("usuarios registrados con su nivel", () => {
    const u = usuariosRegistrados(vendedores);
    expect(u.find((f) => f.rut === BETO)).toMatchObject({ nivel: "PYME", declaro: false, cumplimiento: "AL_DIA" });
    expect(usuariosACsv(u)).toContain("C2C_OCASIONAL;si;");
  });
});
