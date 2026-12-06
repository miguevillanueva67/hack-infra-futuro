---
name: publicar
description: Guarda y sube los cambios a GitHub (Vercel está apagado). Úsala cuando el equipo diga "publica", "guarda y sube" o "deploy".
---
# Guardar y subir a GitHub

**Primero mira la rama:** `git branch --show-current`.
- Si es una rama `escudo/*` (plan renato): **no subas a `main`**. Corre `npm test` y `npm run build`, haz commit solo de los archivos de tu rol y sube con `git push origin <rama>`. Luego actualiza tu `plan/estado/rol-N.md`. Fin.
- Si es `main`, sigue estos pasos (solo el computador orquestador debería estar en `main` durante el plan renato):

1. Ejecuta `npm run build` (y `npm test`). Si falla, arregla el error antes de seguir y explícalo en simple.
2. Haz commit de los cambios con un mensaje corto en español.
3. Trae cambios del equipo: `git pull --rebase=merges origin main` (así no se deshacen las uniones de ramas del plan renato). Si hay conflicto, explícalo y pregunta antes de resolverlo.
4. Sube: `git push origin main`. No se publica nada en internet: Vercel está apagado.
5. Para probar o mostrar la demo: `npm run dev` y abrir http://localhost:3000 (MCP en `/api/mcp`).
6. Anota en `notas/Avances.md` qué se publicó.
