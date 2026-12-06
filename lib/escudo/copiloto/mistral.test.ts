// Rol B (Miguel): el cerebro con un Mistral FALSO (no gasta créditos ni usa la clave real).
import { describe, expect, it, vi } from "vitest";
import { AVISO_ORIENTACION, FUENTES, type MensajeChat, type PaqueteCopiloto } from "./contratos";
import { PAQUETE_EJEMPLO } from "./falso";
import {
  URL_MISTRAL,
  crearLimitador,
  crearResponderMistral,
  historialSeguro,
  mensajesParaMistral,
  ocultarDatosPersonales,
  resultadoHerramienta,
  textoPlano,
  tieneDatosPersonales,
} from "./mistral";

const CLAVE_FALSA = "clave-de-prueba";

function respuestaJson(cuerpo: unknown, status = 200): Response {
  return new Response(JSON.stringify(cuerpo), { status, headers: { "Content-Type": "application/json" } });
}

/** Mistral falso: primero pide una herramienta, después contesta con texto. */
function mistralFalso(herramienta: string, textoFinal: string) {
  const cuerpos: Record<string, unknown>[] = [];
  const fn = vi.fn(async (url: string | URL | Request, init?: RequestInit) => {
    expect(String(url)).toBe(URL_MISTRAL);
    const cuerpo = JSON.parse(String(init?.body));
    cuerpos.push(cuerpo);
    if (cuerpos.length === 1) {
      return respuestaJson({
        choices: [
          {
            message: {
              role: "assistant",
              content: "",
              tool_calls: [{ id: "abc123XYZ", type: "function", function: { name: herramienta, arguments: "{}" } }],
            },
          },
        ],
      });
    }
    return respuestaJson({ choices: [{ message: { role: "assistant", content: textoFinal } }] });
  });
  return { fn: fn as unknown as typeof fetch, cuerpos, llamadas: fn };
}

const pregunta = (texto: string): MensajeChat[] => [{ rol: "vendedor", texto }];

describe("copiloto: cerebro con Mistral", () => {
  it("sin clave usa la respuesta preparada y no llama a Mistral", async () => {
    const fetchFalso = vi.fn();
    const responder = crearResponderMistral({ apiKey: "", fetch: fetchFalso as unknown as typeof fetch });
    const r = await responder(pregunta("¿Cuánto IVA me toca este mes?"), PAQUETE_EJEMPLO);
    expect(r.origen).toBe("PREPARADA");
    expect(r.texto).toContain("$114.000");
    expect(fetchFalso).not.toHaveBeenCalled();
  });

  it("con clave: la IA pide ver_iva, recibe los números y responde", async () => {
    const m = mistralFalso("ver_iva", "Este mes tu IVA estimado es de $114.000.");
    const responder = crearResponderMistral({ apiKey: CLAVE_FALSA, fetch: m.fn });
    const r = await responder(pregunta("¿Cuánto IVA me toca este mes?"), PAQUETE_EJEMPLO);

    expect(r).toEqual({
      texto: "Este mes tu IVA estimado es de $114.000.",
      fuentes: [FUENTES.sii],
      origen: "IA",
      aviso: AVISO_ORIENTACION,
    });
    expect(m.llamadas).toHaveBeenCalledTimes(2);
    const [primera, segunda] = m.cuerpos as { model: string; tools: unknown[]; messages: { role: string; content: string }[] }[];
    expect(primera.model).toBe("mistral-small-latest");
    expect(primera.tools).toHaveLength(4);
    expect(primera.messages[0].role).toBe("system");
    const resultado = segunda.messages.find((x) => x.role === "tool");
    expect(JSON.parse(resultado!.content).ivaEstimadoClp).toBe(114_000);
    // La clave va en el encabezado, nunca en el cuerpo.
    const init = m.llamadas.mock.calls[0][1] as RequestInit;
    expect((init.headers as Record<string, string>).Authorization).toBe(`Bearer ${CLAVE_FALSA}`);
    expect(String(init.body)).not.toContain(CLAVE_FALSA);
  });

  it("las fuentes salen de las herramientas usadas", async () => {
    const m = mistralFalso("ver_calendario", "Tu próxima fecha es el 20 de diciembre.");
    const r = await crearResponderMistral({ apiKey: CLAVE_FALSA, fetch: m.fn })(pregunta("¿Qué fechas tengo?"), PAQUETE_EJEMPLO);
    expect(r.fuentes.map((f) => f.url)).toEqual([FUENTES.sii.url, FUENTES.inicioActividades.url]);
  });

  it("si Mistral falla, responde con la preparada (la demo no se cae)", async () => {
    const caido = vi.fn(async () => respuestaJson({ message: "Unauthorized" }, 401)) as unknown as typeof fetch;
    const r = await crearResponderMistral({ apiKey: CLAVE_FALSA, fetch: caido })(pregunta("¿Qué pasa si paso el techo de ventas?"), PAQUETE_EJEMPLO);
    expect(r.origen).toBe("PREPARADA");
    expect(r.texto).toMatch(/techo/);

    const sinRed = vi.fn(async () => {
      throw new TypeError("fetch failed");
    }) as unknown as typeof fetch;
    const r2 = await crearResponderMistral({ apiKey: CLAVE_FALSA, fetch: sinRed })(pregunta("¿Cuál es mi siguiente paso?"), PAQUETE_EJEMPLO);
    expect(r2.origen).toBe("PREPARADA");
  });

  it("NO envía datos personales a Mistral (RUT, correo, cuenta, teléfono)", async () => {
    const m = mistralFalso("ver_resumen", "Llevas 4 ventas este mes.");
    // Un paquete "contaminado" con datos que no deberían estar: igual no viajan.
    const sucio = structuredClone(PAQUETE_EJEMPLO) as PaqueteCopiloto & { resumen: Record<string, unknown> };
    Object.assign(sucio.resumen, { rut: "12.345.678-5", email: "camila@ejemplo.cl", cuenta: "000123456789", nombre: "Camila Pérez" });
    const mensajes: MensajeChat[] = [
      { rol: "vendedor", texto: "Hola, soy Camila Pérez, mi RUT es 12.345.678-5 y mi correo camila@ejemplo.cl" },
      { rol: "copiloto", texto: "¡Hola! ¿En qué te ayudo?" },
      { rol: "vendedor", texto: "Mi cuenta es 000123456789, teléfono +56 9 8765 4321. ¿Cuánto vendí? RUT sin puntos 123456785" },
    ];
    await crearResponderMistral({ apiKey: CLAVE_FALSA, fetch: m.fn })(mensajes, sucio);

    const enviado = m.cuerpos.map((c) => JSON.stringify(c)).join("\n");
    // Nota: un nombre escrito a mano por el vendedor no se puede detectar con certeza; por eso la app
    // nunca le pasa a la IA nombres del sistema (el paquete no los tiene) y las instrucciones le piden no repetirlos.
    for (const dato of ["12.345.678-5", "123456785", "camila@ejemplo.cl", "000123456789", "8765 4321"]) {
      expect(enviado).not.toContain(dato);
    }
    // Lo que sí viaja del paquete son solo números y estados: ningún campo de nombre, RUT, correo ni cuenta.
    expect(enviado).not.toMatch(/"(rut|email|correo|cuenta|nombre|titular)"\s*:/i);
    expect(enviado).toContain("[dato oculto]");
  });

  it("ocultar y revisar datos personales no confunde fechas ni montos", () => {
    expect(ocultarDatosPersonales("el 2026-12-20 vendí $1.000.000")).toBe("el 2026-12-20 vendí $1.000.000");
    expect(tieneDatosPersonales("RUT 9.876.543-K")).toBe(true);
    expect(tieneDatosPersonales("714000 y 2026-12-20")).toBe(false);
    expect(historialSeguro([{ role: "tool", content: JSON.stringify(resultadoHerramienta("ver_calendario", PAQUETE_EJEMPLO)) }])).toBe(true);
    expect(historialSeguro([{ role: "user", content: "mi rut 11.111.111-1" }])).toBe(false);
  });

  it("la respuesta llega sin marcas de formato", () => {
    expect(textoPlano("Tu IVA es **$114.000**.\n\n\n- Ojo con el F29")).toBe("Tu IVA es $114.000.\n\nOjo con el F29");
  });

  it("solo manda los últimos 20 mensajes, recortados a 500 caracteres", () => {
    const muchos: MensajeChat[] = Array.from({ length: 30 }, (_, i) => ({ rol: i % 2 ? "copiloto" : "vendedor", texto: "x".repeat(900) }));
    const salida = mensajesParaMistral(muchos);
    expect(salida).toHaveLength(20);
    expect(salida.every((m) => m.content.length === 500)).toBe(true);
    expect(salida[0].role).toBe("user");
  });

  it("las herramientas devuelven solo números y estados", () => {
    for (const h of ["ver_resumen", "ver_iva", "ver_calendario", "ver_ruta"]) {
      const texto = JSON.stringify(resultadoHerramienta(h, PAQUETE_EJEMPLO));
      expect(tieneDatosPersonales(texto.replace(/\d{4}-\d{2}-\d{2}/g, ""))).toBe(false);
    }
    expect(resultadoHerramienta("borrar_todo", PAQUETE_EJEMPLO)).toEqual({ error: "Herramienta desconocida." });
  });
});

describe("copiloto: límite de mensajes por minuto", () => {
  it("deja 10 por minuto por link y luego frena", () => {
    let t = 0;
    const lim = crearLimitador(10, () => t);
    for (let i = 0; i < 10; i++) expect(lim.permitir("ESC-1")).toBe(true);
    expect(lim.permitir("ESC-1")).toBe(false);
    expect(lim.permitir("ESC-2")).toBe(true);
    t = 61_000;
    expect(lim.permitir("ESC-1")).toBe(true);
  });
});
