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

## Proyecto actual: Escudo de Pago Protegido ("plan renato")
Desde el 2026-12-06 construimos el **Escudo de Pago Protegido** (track 03, Fintech, con Payku), según `docs/Especificacion_Proyecto_Para_Claude.pdf`.
- Si alguien dice **"seguir plan renato"** (también como `/goal seguir plan renato`), usa la skill `seguir-plan-renato`: cada persona trabaja su rol en su rama `escudo/*`. Reparto: Miguel → Rol 1 Pagos, Renato → Rol 2 Órdenes, José → Rol 3 Pantallas; el orquestador hace el Rol 4 en `main`.
- El plan completo está en `plan/PLAN.md`; el acuerdo técnico, en `lib/escudo/contratos.ts`; lo que hace el computador orquestador, en `plan/ORQUESTADOR.md`.
- **En una rama `escudo/*` nunca se sube a `main`**: solo `git push origin <rama>`. Solo el computador orquestador integra y sube a `main`.
- Ayudantes en `.claude/agents/`: `lector` (Haiku, leer), `arquitecto` (Opus, razonar y revisar), `constructor` (Sonnet, construir), `probador` (Sonnet, probar).
- Nunca dinero real ni datos reales de personas: modo `simulado` o sandbox de Payku, con datos ficticios.

## Versión 2 en curso: Modo Pyme y cumplimiento SII ("plan v2")
En la rama `v2/nivel-2`, en esta misma carpeta. La trabaja José solo, como su propio orquestador, y queda en el pull request en borrador #1 hasta que él decida unirla.
- Si alguien dice **"seguir plan v2"** (también `/goal seguir plan v2`), usa la skill `seguir-plan-v2`. Plan en `plan-v2/PLAN.md`; avance en `plan-v2/estado.md`.
- Todo lo nuevo va detrás de `NEXT_PUBLIC_ESCUDO_V2=1`: apagado, la app es la versión 1. Nunca subir a `main` sin que José lo pida.
- Fase 2 (partes 8 y 9, aprobada el 2026-12-06): Payku sandbox real y antifraude (link falso, triangulación, operaciones sospechosas). Las claves de Payku las pega José en `.env.local`; Claude nunca las escribe ni las muestra.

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
- `npm test`: correr las pruebas automáticas (Vitest).
- Guardar y compartir: `git push` a `main` (ver la skill `publicar`). Ya no se publica en Vercel: la demo se muestra en local con `npm run dev`.
