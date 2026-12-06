# Decisiones

- 2026-12-04: Construimos un servidor MCP propio sobre Croma y Firecrawl, publicado en Vercel.
- 2026-12-04: Las notas viven en `notas/` dentro del repo, como bóveda de Obsidian compartida por GitHub.
- 2026-12-04: ElevenLabs para una posible demo por voz.
- 2026-12-04: El MCP pide contraseña (variable MCP_TOKEN en Vercel) para que nadie gaste los créditos.
- 2026-12-04: App privada: Vercel Authentication en "All Deployments" (solo miembros del equipo en Vercel la ven). Para la demo, desactivarla en Settings > Deployment Protection o usar MCP_TOKEN.
- 2026-12-05: El equipo se conecta al MCP publicado con la clave MCP_TOKEN. Las notas se pueden leer desde el MCP, pero se editan en Obsidian o Claude Code y se suben por GitHub.
- 2026-12-05: Vercel Authentication cambia de "All Deployments" a "Standard Protection" para que el equipo use el MCP. Reemplaza la decisión de app privada del 2026-12-04; el MCP sigue pidiendo MCP_TOKEN.
- 2026-12-05: Para trabajar en equipo en vivo, el PC de Miguel sirve el MCP (`en-vivo.cmd`, túnel de Cloudflare) y los demás agregan texto con `escribir_nota`. Vercel queda para la demo ante los jueces.
- 2026-12-06: Apagamos Vercel (protección All Deployments) y el modo en vivo. Trabajamos solo con GitHub: notas y código se comparten con "trae los últimos cambios" y "guarda y sube mis notas". Reemplaza la decisión del 2026-12-05 sobre el MCP en vivo y el MCP publicado.
