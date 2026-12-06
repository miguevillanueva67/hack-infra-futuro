---
name: sincronizar-notas
description: Trae o sube las notas del equipo (carpeta notas/, bóveda de Obsidian). Úsala con "trae los últimos cambios", "sincroniza" o "guarda y sube mis notas".
---
# Sincronizar notas

**Primero mira la rama:** `git branch --show-current`.
- **En una rama `escudo/*` (plan renato):**
  - **Traer:** `git fetch origin` y `git merge origin/main`. Resume en 3 líneas qué cambió (plan, contratos, notas).
  - **Subir:** no se suben notas desde una rama `escudo/*` (las notas las actualiza el orquestador). Sube tu trabajo con `git push origin <rama>` y anota tus avances en `plan/estado/rol-N.md`.
- **En `main`:**
  - **Traer:** `git pull --rebase=merges origin main` (así no se deshacen las uniones de ramas del plan renato). Luego resume en 3 líneas qué cambió en `notas/` y en `plan/`.
  - **Subir:** `git add notas/`, commit con mensaje "Notas: <resumen corto>", `git pull --rebase=merges origin main` (así no se deshacen las uniones de ramas del plan renato) y `git push origin main`.

- Si hay conflicto en una nota, conserva ambas versiones una debajo de la otra y avisa al usuario.
- Nunca subas `.env.local` ni claves.
