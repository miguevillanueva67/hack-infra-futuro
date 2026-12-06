---
name: seguir-plan-v2
description: Construye por partes la versión 2 del Escudo de Pago (Nivel 1 reforzado, Nivel 2 "Modo Pyme", cumplimiento SII y, en la fase 2, Payku sandbox real y antifraude) en la rama v2/nivel-2, sin tocar la versión 1, y la deja en el pull request en borrador #1. José es su propio orquestador. Úsala cuando José diga "seguir plan v2", "/goal seguir plan v2", "sigue la v2" o "continúa el modo pyme".
---
# Seguir el plan v2 (Modo Pyme)

Trabajas **solo con José**, que no programa: habla en español simple y explica cada paso en una o dos líneas. Construyes la versión 2 **parte por parte**, siempre en la rama `v2/nivel-2`, sin romper la versión 1. **José es su propio orquestador:** él construye, revisa y decide. En esta rama puedes crear los archivos nuevos del plan, pero respeta las reglas de oro de `plan-v2/PLAN.md` (sección 2).

## 1. Revisar dónde estás (siempre, al empezar o retomar)
1. Se trabaja en esta misma carpeta (`C:\hack-infra-futuro`), en la rama `v2/nivel-2` (`git branch --show-current`).
   - Si estás en otra rama: revisa `git status`. Si no hay cambios sin guardar (aparte de la carpeta `entregables/`, que nunca se toca ni se sube), cambia con `git switch v2/nivel-2`. Si hay cambios sin guardar, pregunta a José qué hacer antes de cambiar.
2. `git status`: si hay cambios sin guardar que no son del plan v2, pregunta qué hacer.
3. `git fetch origin`. Si `origin/main` tiene commits nuevos que la rama no tiene, **avísale a José** y pregunta si quiere traerlos (`git merge origin/main` en `v2/nivel-2`). Nunca lo hagas sin preguntar. Si hay conflicto, para y explícalo.
4. Si falta `node_modules` o cambió `package.json`: `npm install`. `.env.local` debe tener `NEXT_PUBLIC_ESCUDO_V2=1`; nunca muestres claves en pantalla.
5. Lee `plan-v2/PLAN.md` (el plan completo) y `plan-v2/estado.md` (dónde quedaste). Lee también `AGENTS.md`: esta versión de Next.js es distinta, así que revisa su documentación en `node_modules/next/dist/docs/` antes de escribir código.
6. Lee lo que necesites de la versión 1: `lib/escudo/contratos.ts`, `lib/escudo/ordenes/servicio.ts`, `lib/escudo/ordenes/http.ts`, `components/escudo/ui.tsx`, `components/escudo/VistaVendedor.tsx`.

## 2. Trabajar una parte a la vez (en el orden del plan)
Toma la **primera parte sin marcar** en `plan-v2/estado.md` y haz este ciclo:
1. **Leer:** usa el ayudante `lector` para la documentación y el código que necesites.
2. **Diseñar:** si la parte toca la regla de venta, claves o datos personales (partes 2, 3 y 6, y la foto de la parte 4), consulta al `arquitecto` antes de construir.
3. **Construir:** encarga el código al `constructor` con la tarea exacta, los archivos permitidos (sección 3 del plan) y las reglas de oro.
4. **Probar:** el `probador` corre `npm test` (**todas** las pruebas, las de la versión 1 incluidas) y `npm run build`, y arregla lo que falle. **Si falla una prueba de la versión 1, eso tiene prioridad.**
5. **Guardar:** `git add` solo los archivos de la v2 y `plan-v2/estado.md`; commit corto en español que empiece con "v2:"; `git push origin v2/nivel-2`.
6. **Anotar:** marca la parte en `plan-v2/estado.md` (Hecho, En curso, Última prueba) y súbelo en el mismo commit.
7. **Pull request:** ya existe el #1 en borrador (`gh pr view 1`). Cada push lo actualiza solo. Al terminar una parte, marca su casilla en la descripción con `gh pr edit 1 --body-file <archivo>` si cambió lo que trae.
8. Cuéntale a José en 2 líneas qué quedó listo y qué sigue, y continúa con la siguiente parte.

## 2b. Fase 2 (partes 8 y 9)
- **Parte 8 · Payku sandbox real:** revisa si `.env.local` tiene `PAYKU_PUBLIC_TOKEN` y `PAYKU_PRIVATE_TOKEN` **sin mostrar su valor** (solo "están" o "faltan"). Si faltan, **para y pídele a José** que las saque del panel de Payku sandbox y las pegue él; mientras tanto avanza con la parte 9 y vuelve después. Tú nunca escribes ni pegas claves. El pago de prueba en la página de Payku lo hace José con los datos de prueba de `lib/escudo/pagos/DOCS-PAYKU.md`. Pregúntale a José si Payku confirmó el **escrow**; si no, usa el modo híbrido del plan.
- **Parte 9 · Antifraude:** consulta al `arquitecto` antes de construir el puntaje de riesgo y el límite de intentos (tocan la regla de venta y las claves).
- Si una de las dos partes no se puede completar (por ejemplo, Payku no responde), usa su Plan B, márcala igual con lo que quedó y anótalo en "Decisiones y Plan B usados".

## 3. Reglas que nunca se rompen
- **Solo la rama `v2/nivel-2`.** Nunca subas a `main`, nunca hagas merge hacia `main`, nunca toques las ramas `escudo/*`, nunca `push --force`, nunca borres ramas. **Nunca marques el pull request como listo ni lo unas por tu cuenta**: solo si José lo pide en el chat, y solo con `npm test` y `npm run build` en verde.
- **No romper la versión 1:** todo lo nuevo detrás de `NEXT_PUBLIC_ESCUDO_V2=1`; en `lib/escudo/contratos.ts` solo se **agregan** códigos de error; no editar las pruebas existentes; cambios mínimos en archivos v1 (solo los enganches de la sección 3 del plan).
- **Nunca dinero real ni datos reales.** Solo el simulador o el sandbox de Payku (`des.payku.cl`). El SII (inicio de actividades, certificado de cumplimiento) y la verificación de identidad son **simulados** y así se dice en pantalla. **Nunca llames al SII real.** La foto nunca sale del navegador.
- **Clave de la plataforma:** `ESCUDO_ADMIN_CLAVE` ya está en el `.env.local` de José (generada al azar). Para probar en el navegador, léela del archivo sin mostrarla en pantalla. Nunca la escribas en código, commits, estado ni mensajes. En las pruebas automáticas usa un valor de prueba propio.
- **Claves solo en `.env.local`.** Nunca en código, commits, estado ni mensajes.
- Si algo se traba **más de 20 minutos**, usa el Plan B del plan (sección 5), anótalo en el estado y sigue.
- No toques ni subas la carpeta `entregables/`.

## 4. Probar en el navegador
- `npm run dev` (o la configuración `escudo-dev` de `.claude/launch.json`) y abrir http://localhost:3000/escudo.
- Usa dos ventanas en tamaño celular (comprador y vendedor) y RUT ficticios de `pruebas/datos-prueba.ts`.
- Al final, prueba también con `NEXT_PUBLIC_ESCUDO_V2` apagado: la versión 1 debe verse y funcionar igual.

## 5. Cuándo terminar
La meta está cumplida cuando **las 10 partes (0 a 9)** están marcadas en `plan-v2/estado.md`, `npm test` y `npm run build` pasan, la rama está subida, el estado dice **LISTO PARA REVISAR** y el pull request (en borrador) tiene la descripción al día.
Entonces dile a José: "La v2 (con Payku real y antifraude) está lista en el pull request #1 (en borrador). Revísala y dime si la unimos a `main`". Incluye la nota estimada con la rúbrica oficial, como en la auditoría.
