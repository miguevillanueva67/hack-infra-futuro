# Proyecto: Gobierno listo para agentes (Hack Infra Futuro 2026)

@AGENTS.md

## Quiénes somos
Equipo de hasta 4 estudiantes de Ingeniería Comercial (UAI). **No programamos**: construimos con Claude Code.
Hackatón presencial de 24 h, sábado 5 y domingo 6 de diciembre de 2026, en la UDD. Track: "Gobierno listo para agentes".

## Cómo trabajar con nosotros
- Responde en español neutro y simple. Explica cada paso sin jerga.
- Da los pasos y comandos exactos. Nunca asumas que sabemos programar.
- Prioridad número uno: que **la demo funcione**. Mejor algo simple que funcione que algo grande roto.
- Si un error no se resuelve en 20 minutos, propón una versión más simple.
- Antes de empezar, lee `notas/` (es nuestra bóveda de Obsidian): ahí están la idea, las decisiones y los avances.
- Cuando terminemos algo importante, actualiza `notas/Avances.md` y `notas/Decisiones.md`.

## Qué hay en el proyecto
- `app/api/mcp/route.ts`: nuestro servidor MCP. Herramientas: `buscar_web`, `leer_pagina` (Firecrawl) y `consultar_croma` (pendiente).
- `app/page.tsx`: página principal.
- `lib/firecrawl.ts`: conexión con Firecrawl.
- `notas/`: bóveda de Obsidian compartida por GitHub.

## Claves (secretos)
- Van en `.env.local` (copiar desde `.env.example`). Ese archivo **nunca** se sube a GitHub.
- Vercel está apagado (desde 2026-12-06). Trabajamos solo con GitHub.
- `MCP_TOKEN` es la contraseña del MCP. Los agentes se conectan con `.../api/mcp?clave=<MCP_TOKEN>`. No la escribas en notas ni en el código.
- Nunca escribas una clave en el código, en `notas/` ni en un commit.

## Comandos
- `npm install`: instalar dependencias (una vez).
- `npm run dev`: ver la app en http://localhost:3000 (el MCP queda en http://localhost:3000/api/mcp).
- `npm run build`: comprobar que todo compila antes de publicar.
- Guardar y compartir: `git push` a `main` (ver la skill `publicar`). Ya no se publica en Vercel: la demo se muestra en local con `npm run dev`.
