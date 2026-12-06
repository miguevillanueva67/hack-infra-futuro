import { createMcpHandler } from "mcp-handler";
import { z } from "zod";
import { getFirecrawl } from "@/lib/firecrawl";
import { agregarANota, leerNota, listarNotas } from "@/lib/notas";
import { hostsPropios, resumirParaAgente, verificarTexto } from "@/lib/escudo/v2/verificar-link";

// Servidor MCP del equipo. Cualquier agente (Claude, ElevenLabs, etc.)
// se conecta a https://<tu-app>.vercel.app/api/mcp y puede usar estas herramientas.
const handler = createMcpHandler(
  (server) => {
    // Herramienta 1: buscar en la web con Firecrawl
    server.registerTool(
      "buscar_web",
      {
        title: "Buscar en la web",
        description:
          "Busca páginas en internet (por ejemplo sitios .gob.cl) y devuelve título, enlace y resumen.",
        inputSchema: z.object({
          consulta: z.string().describe("Qué buscar, por ejemplo 'subsidios vivienda site:gob.cl'"),
          limite: z.number().int().min(1).max(10).default(5),
        }),
      },
      async ({ consulta, limite }) => {
        const resultado = await getFirecrawl().search(consulta, { limit: limite });
        const paginas = (resultado.web ?? []).map((r) =>
          "url" in r ? { titulo: r.title, url: r.url, resumen: r.description } : r,
        );
        return { content: [{ type: "text", text: JSON.stringify(paginas, null, 2) }] };
      },
    );

    // Herramienta 2: leer una página y devolverla como texto
    server.registerTool(
      "leer_pagina",
      {
        title: "Leer página",
        description: "Lee una página web y devuelve su contenido como texto (markdown).",
        inputSchema: z.object({
          url: z.string().url().describe("Dirección de la página a leer"),
        }),
      },
      async ({ url }) => {
        const doc = await getFirecrawl().scrape(url, { formats: ["markdown"] });
        const texto = (doc.markdown ?? "").slice(0, 20000);
        return { content: [{ type: "text", text: texto || "La página no devolvió texto." }] };
      },
    );

    // Herramienta 3: Croma (datos de gobierno). PENDIENTE: completar en el hackatón
    // cuando tengamos la documentación y la clave de Croma.
    server.registerTool(
      "consultar_croma",
      {
        title: "Consultar datos de gobierno (Croma)",
        description: "Consulta datos de gobierno a través de la API de Croma. (Aún no conectada.)",
        inputSchema: z.object({
          pregunta: z.string().describe("Qué dato de gobierno se necesita"),
        }),
      },
      async ({ pregunta }) => {
        if (!process.env.CROMA_API_KEY) {
          return {
            content: [
              {
                type: "text",
                text: `Croma aún no está conectada. Pregunta recibida: "${pregunta}". Usa buscar_web mientras tanto.`,
              },
            ],
          };
        }
        // TODO: llamar a la API de Croma aquí.
        return { content: [{ type: "text", text: "Pendiente de implementar." }] };
      },
    );

    // Herramienta 4: leer las notas del equipo (bóveda de Obsidian)
    server.registerTool(
      "leer_notas",
      {
        title: "Leer notas del equipo",
        description:
          "Lee las notas compartidas del equipo (idea, decisiones, avances, pitch). Sin 'nota' devuelve la lista de notas.",
        inputSchema: z.object({
          nota: z.string().optional().describe("Nombre de la nota, por ejemplo 'Avances'"),
        }),
      },
      async ({ nota }) => {
        const contenido = nota ? await leerNota(nota) : null;
        const texto = contenido ?? `Notas disponibles: ${(await listarNotas()).join(", ")}`;
        return { content: [{ type: "text", text: texto }] };
      },
    );

    // Herramienta extra: ¿es real este link del Escudo de Pago? Mismo verificador que /escudo/verificar.
    // Nunca devuelve la frase de seguridad, ni claves, ni RUT completos.
    server.registerTool(
      "verificar_link",
      {
        title: "Verificar un link del Escudo de Pago",
        description:
          "Revisa si un link o código de compra protegida del Escudo de Pago (ESC-XXXXXX) es real, si es de nuestro sitio y si la plata está retenida. " +
          "Úsala cuando alguien reciba un link de pago, un comprobante o un 'ya te pagué' y quiera saber si puede entregar. " +
          "Devuelve un veredicto (LINK_DE_OTRO_SITIO, NO_EXISTE, REAL_ESPERANDO_PAGO, REAL_PLATA_RETENIDA, REAL_ENTREGADA, REAL_CERRADA) y un consejo para decirle a la persona.",
        inputSchema: z.object({
          texto: z.string().min(1).max(2000).describe("El link o el código que mandaron, por ejemplo 'https://…/escudo/v/ESC-AB12CD' o 'ESC-AB12CD'"),
        }),
      },
      async ({ texto }) => {
        // Sin frase de seguridad a propósito: aquí no hay límite por IP y alguien podría adivinarla probando.
        const v = verificarTexto(texto, undefined, hostsPropios());
        const datos = v.dominioAjeno || !v.existe
          ? {}
          : { codigo: v.codigo, compra: v.titulo, montoClp: v.montoClp, estado: v.estado, comprador: v.compradorRut, vendedor: v.vendedorRut };
        const respuesta = { ...resumirParaAgente(v), ...datos };
        return { content: [{ type: "text", text: JSON.stringify(respuesta, null, 2) }] };
      },
    );

    // Herramienta 5: agregar texto a una nota. Solo existe cuando el MCP corre en el
    // computador del equipo (en Vercel no se pueden escribir archivos) y tiene clave.
    if (!process.env.VERCEL && process.env.MCP_TOKEN) {
      server.registerTool(
        "escribir_nota",
        {
          title: "Agregar a una nota del equipo",
          description:
            "Agrega texto al final de una nota existente (por ejemplo 'Avances' o 'Ideas'). No borra ni reemplaza nada.",
          inputSchema: z.object({
            nota: z.string().describe("Nombre de una nota existente, por ejemplo 'Avances'"),
            texto: z.string().min(1).max(5000).describe("Texto a agregar, en markdown"),
            autor: z.string().min(1).max(40).describe("Nombre de quien escribe"),
          }),
        },
        async ({ nota, texto, autor }) => {
          const real = await agregarANota(nota, texto, autor);
          const respuesta = real
            ? `Agregado a la nota "${real}".`
            : `No existe esa nota. Notas disponibles: ${(await listarNotas()).join(", ")}`;
          return { content: [{ type: "text", text: respuesta }], isError: !real };
        },
      );
    }
  },
  { serverInfo:{ name: "gobierno-para-agentes", version: "0.1.0" } },
);

// Contraseña simple: si MCP_TOKEN está definida en Vercel, el MCP solo responde
// a quien la envíe como "Authorization: Bearer <clave>" o como ?clave=<clave> en la URL.
async function conClave(req: Request): Promise<Response> {
  const clave = process.env.MCP_TOKEN;
  if (clave) {
    const url = new URL(req.url);
    const enviada =
      req.headers.get("authorization")?.replace(/^Bearer\s+/i, "") ?? url.searchParams.get("clave");
    if (enviada !== clave) {
      return new Response("No autorizado: falta la clave del MCP.", { status: 401 });
    }
  }
  return handler(req);
}

export { conClave as GET, conClave as POST };
