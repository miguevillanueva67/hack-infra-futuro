---
name: sincronizar-notas
description: Trae o sube las notas del equipo (carpeta notas/, bóveda de Obsidian). Úsala con "trae los últimos cambios", "sincroniza" o "guarda y sube mis notas".
---
# Sincronizar notas

- **Traer:** `git pull --rebase origin main`. Luego resume en 3 líneas qué cambió en `notas/`.
- **Subir:** `git add notas/`, commit con mensaje "Notas: <resumen corto>", `git pull --rebase origin main` y `git push origin main`.
- Si hay conflicto en una nota, conserva ambas versiones una debajo de la otra y avisa al usuario.
- Nunca subas `.env.local` ni claves.
