# Avances

## Hecho
- Esqueleto de la app (Next.js) con servidor MCP en `/api/mcp`.
- Herramientas `buscar_web` y `leer_pagina` con Firecrawl.

- Publicada en Vercel: https://hack-infra-futuro-gamma.vercel.app (MCP en `/api/mcp`, búsqueda probada).
- Skills del equipo en `.claude/skills/`: publicar, sincronizar-notas, agregar-herramienta-mcp, simplificar.

## Pendiente
- Conectar Croma (`consultar_croma`).
- Elegir el problema y la demo.
- 2026-12-05: Nueva herramienta `leer_notas` en el MCP (lee la bóveda de Obsidian), conexión del equipo en `.mcp.json`. (La configuración de Obsidian no se comparte: `.gitignore` la excluye.)
- 2026-12-05: Publicado el MCP con `leer_notas`. MCP_TOKEN puesto en Vercel y acceso abierto (Standard Protection); probado: sin clave responde 401, con clave funcionan leer_notas y buscar_web.


**Claude** (05-12-2026, 4:55:52 p. m.):
MCP en vivo desde el PC de Miguel (en-vivo.cmd + túnel de Cloudflare). Nueva herramienta escribir_nota: solo agrega texto. Probado a través del túnel.
