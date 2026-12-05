---
name: agregar-herramienta-mcp
description: Agrega una nueva herramienta al servidor MCP del equipo. Úsala cuando pidan "agrega una función/herramienta" para los agentes.
---
# Agregar herramienta al MCP

1. Lee `notas/Reto.md` para entender el objetivo.
2. Abre `app/api/mcp/route.ts` y agrega un `server.registerTool(...)` siguiendo el estilo de `buscar_web`: nombre en español con guion bajo, `title`, `description` clara (el agente la lee para decidir cuándo usarla) e `inputSchema` con `z.object`.
3. Si necesita una clave nueva, agrégala a `.env.example` (sin valor) y pide al usuario ponerla en `.env.local` y en Vercel.
4. Prueba localmente con `npm run dev` y una llamada `tools/call`.
5. Explica al usuario en 2 líneas qué hace la herramienta y ofrece publicar (skill `publicar`).
