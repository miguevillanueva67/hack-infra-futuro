import { describe, expect, it } from "vitest";
import { calcularMontos, type EstadoOrden, type Orden } from "../contratos";
import type { EventoFraude } from "../contratos-v2";
import { calcularDv } from "../rut";
import { bloqueoQr, codigoDesdeTexto, dominioAjeno, enmascararRut, evaluarRiesgo, fraseSeguridad, nombreCorto, urlPagoPermitida } from "./riesgo";

const rut = (c: string) => c + calcularDv(c);
const COMPRADOR = rut("15432876");
const VENDEDOR = rut("18765432");
const OTRO = rut("16111222");
const AHORA = new Date("2026-12-06T12:00:00Z");
const hace = (min: number) => new Date(AHORA.getTime() - min * 60_000).toISOString();

let n = 0;
function orden(estado: EstadoOrden, o: Partial<Orden> = {}): Orden {
  n++;
  return {
    codigo: `ESC-R${String(n).padStart(5, "0")}`, titulo: "Cosa", montoClp: 20_000, ...calcularMontos(20_000),
    compradorRut: COMPRADOR, compradorEmail: "c@ejemplo.cl", vendedorRut: VENDEDOR, estado,
    claveCompradorHash: "x", claveVendedorHash: "y", creadaEn: hace(5), actualizadaEn: hace(5), historial: [], ...o,
  };
}
const evento = (tipo: EventoFraude["tipo"], ruts: string[], min = 10): EventoFraude => ({ tipo, codigo: "ESC-X", ruts, en: hace(min) });

describe("puntaje de riesgo", () => {
  it("una venta normal es riesgo bajo", () => {
    expect(evaluarRiesgo(orden("CREATED"), [], [], AHORA).nivel).toBe("BAJO");
  });

  it("órdenes sin pagar no inflan el riesgo (crear órdenes falsas no sirve)", () => {
    const falsas = Array.from({ length: 20 }, () => orden("CREATED"));
    expect(evaluarRiesgo(orden("CREATED"), falsas, [], AHORA).nivel).toBe("BAJO");
  });

  it("demo Modo Pyme: 6 compras pagadas entre las mismas personas solo dan un aviso (medio), nunca alto", () => {
    const pagadas = Array.from({ length: 6 }, () => orden("PAID_OUT"));
    expect(evaluarRiesgo(orden("CREATED"), pagadas, [], AHORA).nivel).toBe("MEDIO");
  });

  it("ráfaga de 8 compras pagadas del mismo comprador en 1 hora → alto", () => {
    const rafaga = Array.from({ length: 7 }, (_, i) => orden("FUNDED_ESCROW", { vendedorRut: rut(String(20000000 + i)) }));
    const r = evaluarRiesgo(orden("CREATED"), rafaga, [], AHORA);
    expect(r.nivel).toBe("ALTO");
    expect(r.motivos[0]).toContain("Ráfaga");
  });

  it("vendedor nuevo con monto alto y ciclo comprador↔vendedor suman", () => {
    expect(evaluarRiesgo(orden("CREATED", { montoClp: 600_000 }), [], [], AHORA).nivel).toBe("MEDIO");
    const alReves = orden("PAID_OUT", { compradorRut: VENDEDOR, vendedorRut: COMPRADOR });
    expect(evaluarRiesgo(orden("CREATED", { montoClp: 600_000 }), [alReves], [], AHORA).nivel).toBe("ALTO");
  });

  it("triangulación: 1 reporte avisa; 2 compradores distintos → alto", () => {
    const uno = [evento("NO_ES_LA_PERSONA", [COMPRADOR, VENDEDOR])];
    expect(evaluarRiesgo(orden("CREATED", { compradorRut: OTRO }), [], uno, AHORA).nivel).toBe("MEDIO");
    const dos = [...uno, evento("NO_ES_LA_PERSONA", [rut("17000000"), VENDEDOR])];
    expect(evaluarRiesgo(orden("CREATED", { compradorRut: OTRO }), [], dos, AHORA).nivel).toBe("ALTO");
  });

  it("intento de cuenta mula reciente y QR equivocados suman", () => {
    const ev = [evento("PAGADOR_DISTINTO", [COMPRADOR, OTRO]), ...Array.from({ length: 3 }, () => evento("QR_INVALIDO", [VENDEDOR]))];
    expect(evaluarRiesgo(orden("CREATED"), [], ev, AHORA).nivel).toBe("ALTO");
    expect(evaluarRiesgo(orden("CREATED"), [], [evento("PAGADOR_DISTINTO", [COMPRADOR], 60 * 30)], AHORA).nivel).toBe("BAJO");
  });
});

describe("utilidades antifraude", () => {
  it("bloquea el QR con 5 fallos en 15 minutos", () => {
    expect(bloqueoQr([hace(1), hace(2), hace(3), hace(4)], AHORA)).toBeNull();
    expect(bloqueoQr([hace(1), hace(2), hace(3), hace(4), hace(5)], AHORA)).not.toBeNull();
    expect(bloqueoQr([hace(20), hace(21), hace(22), hace(23), hace(1)], AHORA)).toBeNull();
  });

  it("frase estable, distinta por orden y por secreto", () => {
    const f = fraseSeguridad("secreto", "ESC-ABC123");
    expect(f).toMatch(/^[A-Z]+-[A-Z]+-\d{2}$/);
    expect(fraseSeguridad("secreto", "esc-abc123")).toBe(f);
    expect(fraseSeguridad("otro", "ESC-ABC123")).not.toBe(f);
  });

  it("enmascara RUT y nombre, y saca el código de un link", () => {
    expect(enmascararRut("18765432-7")).toBe("••.•••.432-7");
    expect(nombreCorto("Vicente Vendedor Soto")).toBe("Vicente V.");
    expect(codigoDesdeTexto("http://localhost:3000/escudo/v/esc-ab12cd?k=xyz")).toBe("ESC-AB12CD");
    expect(codigoDesdeTexto("hola")).toBeNull();
  });

  it("detecta links de otro sitio aunque traigan un código real", () => {
    const propios = ["localhost:3000", "escudo.cl"];
    // Nuestros links, o solo el código: sin aviso.
    expect(dominioAjeno("ESC-AB12CD", propios)).toBeNull();
    expect(dominioAjeno("http://localhost:3000/escudo/v/ESC-AB12CD?k=xyz", propios)).toBeNull();
    expect(dominioAjeno("localhost:3000/escudo/c/ESC-AB12CD", propios)).toBeNull();
    expect(dominioAjeno("Hola, paga aquí: https://ESCUDO.cl/escudo/c/ESC-AB12CD", propios)).toBeNull();
    expect(dominioAjeno("te pago 50.000 por la bici", propios)).toBeNull();
    // Otro sitio con un código real.
    expect(dominioAjeno("https://escudo-pagos.xyz/escudo/v/ESC-AB12CD", propios)).toBe("escudo-pagos.xyz");
    expect(dominioAjeno("escudo-pagos.xyz/escudo/v/ESC-AB12CD", propios)).toBe("escudo-pagos.xyz");
    // Trucos: subdominio parecido, otro puerto, usuario@ y un link aparte del código.
    expect(dominioAjeno("https://escudo.cl.evil.com/escudo/v/ESC-AB12CD", propios)).toBe("escudo.cl.evil.com");
    expect(dominioAjeno("http://localhost:3001/escudo/v/ESC-AB12CD", propios)).toBe("localhost:3001");
    expect(dominioAjeno("https://escudo.cl@evil.com/escudo/v/ESC-AB12CD", propios)).toBe("evil.com");
    expect(dominioAjeno("ESC-AB12CD paga en https://evil.com/pago", propios)).toBe("evil.com");
  });

  it("el botón de pago solo abre Payku o el simulador propio", () => {
    const app = "http://localhost:3000";
    expect(urlPagoPermitida("https://des.payku.cl/gateway/pago?x=1", app)).toBe(true);
    expect(urlPagoPermitida("http://localhost:3000/escudo/simulador/pago/abc", app)).toBe(true);
    expect(urlPagoPermitida("https://des.payku.cl.evil.com/x", app)).toBe(false);
    expect(urlPagoPermitida("//evil.com/escudo/simulador/x", app)).toBe(false);
    expect(urlPagoPermitida("http://des.payku.cl/x", app)).toBe(false);
    expect(urlPagoPermitida("http://localhost:3000/otra", app)).toBe(false);
  });
});

describe("devoluciones en el puntaje", () => {
  it("2 compras anuladas en 7 días avisan; 3 o más frenan", () => {
    const dos = [evento("DEVOLUCION", [COMPRADOR, VENDEDOR]), evento("DEVOLUCION", [COMPRADOR, OTRO])];
    expect(evaluarRiesgo(orden("CREATED"), [], dos, AHORA).nivel).toBe("MEDIO");
    const cuatro = [...dos, ...dos];
    expect(evaluarRiesgo(orden("CREATED"), [], cuatro, AHORA).nivel).toBe("ALTO");
    expect(evaluarRiesgo(orden("CREATED"), [], [evento("DEVOLUCION", [COMPRADOR, VENDEDOR], 60 * 24 * 8)], AHORA).nivel).toBe("BAJO");
  });
});
