---
name: publicar
description: Publica la app en Vercel. Úsala cuando el equipo diga "publica", "sube a Vercel" o "deploy".
---
# Publicar en Vercel

1. Ejecuta `npm run build`. Si falla, arregla el error antes de seguir y explícalo en simple.
2. Haz commit de los cambios con un mensaje corto en español.
3. Trae cambios del equipo: `git pull --rebase origin main`. Si hay conflicto, explícalo y pregunta antes de resolverlo.
4. Sube: `git push origin main`. Vercel publica solo en 1 a 2 minutos.
5. Recuerda la dirección: https://hack-infra-futuro-gamma.vercel.app (MCP en `/api/mcp`).
6. Anota en `notas/Avances.md` qué se publicó.
