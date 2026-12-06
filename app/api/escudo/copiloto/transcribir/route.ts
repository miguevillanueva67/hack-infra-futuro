import { responderError, responderOk } from "@/lib/escudo/ordenes/http";
import { MAX_BYTES_AUDIO, claveDelPedido, configDesdeEntorno, limiteVoz, vozATexto } from "@/lib/escudo/copiloto/voz";

// GET  /api/escudo/copiloto/transcribir → { modo: "ELEVENLABS" | "NAVEGADOR" } (¿hay dictado con ElevenLabs?)
// POST /api/escudo/copiloto/transcribir (form-data con "audio") → { texto }
//   sin clave, si ElevenLabs falla o si se pasó el límite: { modo: "NAVEGADOR" } (se usa el dictado del navegador).
// El audio se manda directo a ElevenLabs y nunca se guarda en el servidor.
export async function GET() {
  return responderOk({ modo: configDesdeEntorno() ? "ELEVENLABS" : "NAVEGADOR" });
}

export async function POST(req: Request) {
  const navegador = () => responderOk({ modo: "NAVEGADOR" as const });
  const cfg = configDesdeEntorno();
  if (!cfg) return navegador();

  let audio: FormDataEntryValue | null = null;
  try {
    audio = (await req.formData()).get("audio");
  } catch {
    audio = null;
  }
  if (!(audio instanceof Blob) || audio.size === 0) {
    return responderError("ESTADO_INVALIDO", 'Falta el audio (campo "audio").', 400);
  }
  if (audio.size > MAX_BYTES_AUDIO) {
    return responderError("ESTADO_INVALIDO", "El audio es muy largo: pregunta en menos de 30 segundos.", 400);
  }
  if (!limiteVoz(claveDelPedido(req))) return navegador();

  try {
    const texto = await vozATexto(audio, cfg);
    return responderOk({ texto });
  } catch (e) {
    console.error("[copiloto/transcribir] ElevenLabs falló:", e instanceof Error ? e.message : typeof e);
    return navegador();
  }
}
