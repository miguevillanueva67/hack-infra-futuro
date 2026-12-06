import { afterEach, describe, expect, it, vi } from "vitest";
import { LIMITES_COPILOTO, type ResumenPyme } from "./contratos";
import { PAQUETE_EJEMPLO } from "./falso";
import {
  MODELO_VOZ_POR_DEFECTO,
  VOZ_POR_DEFECTO,
  configDesdeEntorno,
  crearLimitador,
  linkWhatsApp,
  prepararTextoVoz,
  quitarDatosPersonales,
  textoAVoz,
  textoResumenSemanal,
  vozATexto,
} from "./voz";
import { POST as postVoz } from "@/app/api/escudo/copiloto/voz/route";
import { GET as getTranscribir, POST as postTranscribir } from "@/app/api/escudo/copiloto/transcribir/route";

const base = PAQUETE_EJEMPLO.resumen;
const con = (cambios: Partial<ResumenPyme>): ResumenPyme => ({ ...structuredClone(base), ...cambios });

/** fetch falso que no gasta créditos y guarda lo que se le pidió. */
function fetchFalso(respuesta: () => Response) {
  const llamadas: { url: string; init: RequestInit }[] = [];
  const f = (async (url: string | URL | Request, init?: RequestInit) => {
    llamadas.push({ url: String(url), init: init ?? {} });
    return respuesta();
  }) as typeof fetch;
  return { f, llamadas };
}

const mp3 = () => new Response(new Uint8Array([0x49, 0x44, 0x33, 1, 2, 3]), { headers: { "Content-Type": "audio/mpeg" } });

describe("textoResumenSemanal", () => {
  it("vendedor ocasional cerca del techo: ventas de la semana, lo que queda y el IVA", () => {
    const t = textoResumenSemanal(base);
    expect(t).toContain("Esta semana vendiste $238.000 en 2 ventas");
    expect(t).toContain("te queda 1 venta o $286.000 antes del techo");
    expect(t).toContain("IVA estimado del mes es $114.000");
    expect(t).toContain("orientación");
  });

  it("semana sin ventas", () => {
    expect(textoResumenSemanal(con({ semana: { ventas: 0, montoClp: 0, netoClp: 0 } }))).toContain("no tuviste ventas");
  });

  it("vendedor Pyme: no tiene techo y avisa el anticipo de IVA pendiente", () => {
    const t = textoResumenSemanal(con({ nivel: "PYME", techo: null, ventasConAnticipoIva: 2 }));
    expect(t).toContain("no tienes techo");
    expect(t).toContain("2 ventas tienen anticipo de IVA pendiente");
  });

  it("llegó al techo: le dice que pase a Modo Pyme", () => {
    const t = textoResumenSemanal(con({ techo: { limiteVentas: 5, limiteMontoClp: 1_000_000, quedanVentas: 0, quedaMontoClp: 0 } }));
    expect(t).toContain("Ya llegaste al techo");
  });

  it("nunca incluye un RUT", () => {
    expect(textoResumenSemanal(base)).not.toMatch(/\d{7,8}-[\dkK]/);
  });
});

describe("prepararTextoVoz", () => {
  it("borra RUT, correos y links antes de mandar a ElevenLabs", () => {
    const t = prepararTextoVoz("Hola 12.345.678-5 y 9876543-K, escribe a camila@correo.cl o mira https://sii.cl/x. Listo.");
    expect(t).not.toMatch(/12\.345\.678-5|9876543-K|camila@|https:/);
    expect(t).toContain("Listo.");
    expect(quitarDatosPersonales("rut 11111111-1")).not.toContain("11111111-1");
  });

  it("no confunde montos con RUT y los lee como pesos", () => {
    expect(prepararTextoVoz("Vendiste $1.000.000 y $238.000.")).toBe("Vendiste 1.000.000 pesos y 238.000 pesos.");
  });

  it("quita emojis y respeta el máximo de caracteres", () => {
    expect(prepararTextoVoz("🔊 Hola **pyme**")).toBe("Hola pyme");
    const largo = "Una frase corta. ".repeat(100);
    expect(prepararTextoVoz(largo).length).toBeLessThanOrEqual(LIMITES_COPILOTO.maxCaracteresVoz);
  });
});

describe("linkWhatsApp", () => {
  it("arma el link con el texto codificado", () => {
    expect(linkWhatsApp("Vendí $5.000 & más")).toBe("https://wa.me/?text=Vend%C3%AD%20%245.000%20%26%20m%C3%A1s");
  });
});

describe("configDesdeEntorno", () => {
  it("sin clave → null (modo navegador)", () => {
    expect(configDesdeEntorno({})).toBeNull();
    expect(configDesdeEntorno({ ELEVENLABS_API_KEY: "  " })).toBeNull();
  });
  it("con clave → la usa, con voz opcional", () => {
    expect(configDesdeEntorno({ ELEVENLABS_API_KEY: "clave-falsa", ELEVENLABS_VOZ_ID: "otra" })).toEqual({
      apiKey: "clave-falsa",
      vozId: "otra",
      modelo: undefined,
    });
  });
});

describe("ElevenLabs (con un fetch falso)", () => {
  it("textoAVoz llama al endpoint correcto con la clave en el encabezado", async () => {
    const { f, llamadas } = fetchFalso(mp3);
    const audio = await textoAVoz("Hola", { apiKey: "clave-falsa", fetch: f });
    expect(audio.byteLength).toBe(6);
    expect(llamadas[0].url).toContain(`/v1/text-to-speech/${VOZ_POR_DEFECTO}`);
    expect((llamadas[0].init.headers as Record<string, string>)["xi-api-key"]).toBe("clave-falsa");
    const cuerpo = JSON.parse(String(llamadas[0].init.body));
    expect(cuerpo).toMatchObject({ text: "Hola", model_id: MODELO_VOZ_POR_DEFECTO });
  });

  it("textoAVoz lanza error si ElevenLabs falla", async () => {
    const { f } = fetchFalso(() => new Response("no", { status: 401 }));
    await expect(textoAVoz("Hola", { apiKey: "x", fetch: f })).rejects.toThrow("401");
  });

  it("vozATexto manda el audio en español y devuelve el texto", async () => {
    const { f, llamadas } = fetchFalso(() => Response.json({ text: " ¿Cuánto IVA me toca? " }));
    const texto = await vozATexto(new Blob([new Uint8Array(2000)]), { apiKey: "x", fetch: f });
    expect(texto).toBe("¿Cuánto IVA me toca?");
    const form = llamadas[0].init.body as FormData;
    expect(form.get("model_id")).toBe("scribe_v2");
    expect(form.get("language_code")).toBe("spa");
    expect(form.get("file")).toBeInstanceOf(Blob);
  });
});

describe("crearLimitador", () => {
  it("deja pasar hasta el máximo por minuto y luego vuelve a abrir", () => {
    let ahora = 0;
    const pasa = crearLimitador(2, 60_000, () => ahora);
    expect([pasa("a"), pasa("a"), pasa("a"), pasa("b")]).toEqual([true, true, false, true]);
    ahora = 61_000;
    expect(pasa("a")).toBe(true);
  });
});

describe("rutas de la API", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  const pedirVozApi = (texto: unknown, ip = "1.1.1.1") =>
    postVoz(
      new Request("http://localhost/api/escudo/copiloto/voz", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-forwarded-for": ip },
        body: JSON.stringify({ texto }),
      }),
    );

  it("voz sin clave → modo NAVEGADOR", async () => {
    vi.stubEnv("ELEVENLABS_API_KEY", "");
    const res = await pedirVozApi("Hola");
    expect(await res.json()).toEqual({ ok: true, data: { modo: "NAVEGADOR" } });
  });

  it("voz sin texto → error 400", async () => {
    const res = await pedirVozApi("");
    expect(res.status).toBe(400);
  });

  it("voz con clave → devuelve el MP3 sin guardarlo y sin datos personales hacia ElevenLabs", async () => {
    vi.stubEnv("ELEVENLABS_API_KEY", "clave-falsa");
    const { f, llamadas } = fetchFalso(mp3);
    vi.stubGlobal("fetch", f);
    const res = await pedirVozApi("Tu RUT 12.345.678-5: vendiste $50.000", "2.2.2.2");
    expect(res.headers.get("Content-Type")).toBe("audio/mpeg");
    expect(res.headers.get("Cache-Control")).toBe("no-store");
    expect((await res.arrayBuffer()).byteLength).toBe(6);
    expect(String(llamadas[0].init.body)).not.toContain("12.345.678-5");
  });

  it("voz con clave pero ElevenLabs falla → modo NAVEGADOR (la demo no se cae)", async () => {
    vi.stubEnv("ELEVENLABS_API_KEY", "clave-falsa");
    vi.stubGlobal("fetch", fetchFalso(() => new Response("caído", { status: 500 })).f);
    vi.spyOn(console, "error").mockImplementation(() => {});
    const res = await pedirVozApi("Hola", "3.3.3.3");
    expect(await res.json()).toEqual({ ok: true, data: { modo: "NAVEGADOR" } });
  });

  it("transcribir: GET dice si hay ElevenLabs", async () => {
    vi.stubEnv("ELEVENLABS_API_KEY", "");
    expect(await (await getTranscribir()).json()).toEqual({ ok: true, data: { modo: "NAVEGADOR" } });
    vi.stubEnv("ELEVENLABS_API_KEY", "clave-falsa");
    expect(await (await getTranscribir()).json()).toEqual({ ok: true, data: { modo: "ELEVENLABS" } });
  });

  it("transcribir con clave → devuelve el texto", async () => {
    vi.stubEnv("ELEVENLABS_API_KEY", "clave-falsa");
    vi.stubGlobal("fetch", fetchFalso(() => Response.json({ text: "¿Cuál es mi siguiente paso?" })).f);
    const form = new FormData();
    form.append("audio", new Blob([new Uint8Array(3000)], { type: "audio/webm" }), "a.webm");
    const res = await postTranscribir(
      new Request("http://localhost/api/escudo/copiloto/transcribir", { method: "POST", body: form, headers: { "x-forwarded-for": "4.4.4.4" } }),
    );
    expect(await res.json()).toEqual({ ok: true, data: { texto: "¿Cuál es mi siguiente paso?" } });
  });

  it("transcribir sin clave → modo NAVEGADOR", async () => {
    vi.stubEnv("ELEVENLABS_API_KEY", "");
    const res = await postTranscribir(new Request("http://localhost/x", { method: "POST", body: new FormData() }));
    expect(await res.json()).toEqual({ ok: true, data: { modo: "NAVEGADOR" } });
  });
});
