import { responderError, responderOk } from "@/lib/escudo/ordenes/http";
import { claveDelPedido, configDesdeEntorno, limiteVoz, prepararTextoVoz, textoAVoz } from "@/lib/escudo/copiloto/voz";

// POST /api/escudo/copiloto/voz { texto } →
//   con ELEVENLABS_API_KEY: el audio MP3 (audio/mpeg), sin guardarlo en el servidor.
//   sin clave, si ElevenLabs falla o si se pasó el límite: { ok: true, data: { modo: "NAVEGADOR" } }.
export async function POST(req: Request) {
  let texto: unknown;
  try {
    texto = ((await req.json()) as { texto?: unknown })?.texto;
  } catch {
    texto = undefined;
  }
  if (typeof texto !== "string" || !texto.trim()) {
    return responderError("ESTADO_INVALIDO", 'Falta el dato "texto" para convertirlo a voz.', 400);
  }

  const navegador = () => responderOk({ modo: "NAVEGADOR" as const });
  const cfg = configDesdeEntorno();
  const listo = prepararTextoVoz(texto);
  if (!cfg || !listo || !limiteVoz(claveDelPedido(req))) return navegador();

  try {
    const audio = await textoAVoz(listo, cfg);
    return new Response(audio, {
      headers: { "Content-Type": "audio/mpeg", "Cache-Control": "no-store" },
    });
  } catch (e) {
    console.error("[copiloto/voz] ElevenLabs falló:", e instanceof Error ? e.message : typeof e);
    return navegador();
  }
}
