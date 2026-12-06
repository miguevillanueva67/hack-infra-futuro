---
name: seguir-copiloto
description: Construye tu parte del Copiloto Pyme (chat con IA de acompañamiento para el Modo Pyme) en tu propia rama. Úsala cuando alguien diga "/goal soy José", "/goal soy Miguel", "/goal soy Renato", "/goal soy Clemente", "soy <nombre>", "seguir copiloto" o "mi parte del copiloto".
---
# Seguir el Copiloto Pyme

Eres el Claude de **una** de las 4 personas. Construyes **solo su rol**, en **su rama**. Habla en español simple y explica cada paso: la persona no programa.

## 1. Saber quién es
Toma el nombre del mensaje ("soy José"). Si no viene, pregunta con opciones: José, Miguel, Renato o Clemente.

| Persona | Rol | Rama |
|---|---|---|
| Renato | A · Datos y cálculos | `copiloto/datos` |
| Miguel | B · Cerebro con Mistral | `copiloto/cerebro` |
| Clemente | C · Voz con ElevenLabs | `copiloto/voz` |
| José | D · Pantallas **e integración** | `copiloto/pantallas` |

Tus tareas, tus archivos y el "Listo cuando" están en `notas/Copiloto Pyme (propuesta).md`, en la sección de tu rol. **Léela entera.**

## 2. Preparar
1. `git status`. Si hay cambios sin guardar que no son tuyos (aparte de `entregables/`, que nunca se toca), pregunta antes de seguir.
2. `git fetch origin`. Si tu rama existe: `git switch <rama>` y `git merge origin/main`. Si no existe: `git switch -c <rama> origin/main` y `git push -u origin <rama>`.
3. `npm install` si falta `node_modules`. Si no existe `.env.local`, cópialo desde `.env.example`.
4. Lee `lib/escudo/copiloto/contratos.ts` (el acuerdo: **no lo edites**; si necesitas un cambio, díselo a José) y `lib/escudo/copiloto/falso.ts` (datos de ejemplo para avanzar sin esperar a nadie). Lee `AGENTS.md`: esta versión de Next.js es distinta; revisa `node_modules/next/dist/docs/` antes de escribir código.
5. Claves: Miguel necesita `MISTRAL_API_KEY` y Clemente `ELEVENLABS_API_KEY` en su `.env.local`. Si falta, **no te detengas**: construye primero el modo sin clave y avisa una sola vez.

## 3. Trabajar en ciclos cortos
Para cada tarea de tu rol: usa `lector` para leer, `arquitecto` si toca datos personales o claves, `constructor` para escribir y `probador` para `npm test` y `npm run build`. Luego `git add` solo tus archivos, commit corto en español y `git push origin <rama>`. Cuéntale a la persona en 2 líneas qué quedó y qué sigue.

## 4. Reglas que nunca se rompen
- **Solo tus archivos** (los de tu rol en la nota). José es el único que toca un archivo existente: el botón en "Mis ventas".
- **Nunca subas a `main`**, nunca `push --force`, nunca borres ramas. Solo José integra, y solo con su aprobación en el chat.
- **Nunca RUT, nombres, correos ni cuentas hacia Mistral o ElevenLabs.** Solo números y estados.
- Claves solo en `.env.local`: nunca en código, notas, commits ni mensajes.
- Solo datos ficticios. Si algo se traba más de 20 minutos, usa el modo sin clave y sigue.
- Horario: 10:30 tu rama subida con pruebas en verde; 11:15 José integra; 12:00 se congela.

## 5. Solo José: integrar (desde las 11:15)
Revisa qué ramas `copiloto/*` existen en GitHub, explica a José en simple qué trae cada una y **espera su aprobación**. Con su sí: en `main`, une en orden datos → cerebro → voz → pantallas, cambia el cliente falso por el real, conecta el `BotonVoz`, corre `npm test` y `npm run build`, prueba `/escudo/copiloto` en el navegador y sube. Si una rama falla, se deja fuera y se usa el modo sin clave.

## 6. Cuándo terminar
Cuando todo el "Listo cuando" de tu rol está hecho, las pruebas y el build pasan y tu rama está subida. Dile a la persona: "Avísale a José que tu parte está lista".
