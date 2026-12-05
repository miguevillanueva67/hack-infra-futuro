import Firecrawl from "@mendable/firecrawl-js";

// Cliente de Firecrawl. La clave se lee desde .env.local (local) o desde Vercel (publicado).
export function getFirecrawl() {
  const apiKey = process.env.FIRECRAWL_API_KEY;
  if (!apiKey) {
    throw new Error("Falta FIRECRAWL_API_KEY. Agrégala en .env.local y en Vercel.");
  }
  return new Firecrawl({ apiKey });
}
