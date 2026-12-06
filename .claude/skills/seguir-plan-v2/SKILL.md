---
name: seguir-plan-v2
description: Construye por partes la versión 2 del Escudo de Pago (Nivel 2 "Modo Pyme") en la rama v2/nivel-2, sin tocar la versión 1, y la deja en un pull request en borrador. Úsala cuando José diga "seguir plan v2", "/goal seguir plan v2", "sigue la v2" o "continúa el modo pyme".
---
# Seguir el plan v2 (Modo Pyme)

Trabajas **solo con José**, que no programa: habla en español simple y explica cada paso en una o dos líneas. Construyes la versión 2 **parte por parte**, siempre en la rama `v2/nivel-2`, sin romper la versión 1. En esta rama José hace de orquestador de la v2: aquí sí puedes crear los archivos nuevos del plan, pero respeta las reglas de oro de `plan-v2/PLAN.md` (sección 2).

## 1. Revisar dónde estás (siempre, al empezar o retomar)
1. La carpeta debe ser `C:\hack-infra-futuro-v2` y la rama `v2/nivel-2` (`git branch --show-current`).
   - Si estás en otra carpeta o rama: **no cambies de rama ahí**. Dile a José: "Abre una sesión nueva de Claude Code en la carpeta `C:\hack-infra-futuro-v2` y escribe `/goal seguir plan v2`". Y detente.
2. `git status`: si hay cambios sin guardar que no son del plan v2, pregunta qué hacer.
3. `git fetch origin`. Si `origin/main` tiene commits nuevos que la rama no tiene, **avísale a José** y pregunta si quiere traerlos (`git merge origin/main` en `v2/nivel-2`). Nunca lo hagas sin preguntar. Si hay conflicto, para y explícalo.
4. Si falta `node_modules` o cambió `package.json`: `npm install`. `.env.local` debe tener `NEXT_PUBLIC_ESCUDO_V2=1`; nunca muestres claves en pantalla.
5. Lee `plan-v2/PLAN.md` (el plan completo) y `plan-v2/estado.md` (dónde quedaste). Lee también `AGENTS.md`: esta versión de Next.js es distinta, así que revisa su documentación en `node_modules/next/dist/docs/` antes de escribir código.
6. Lee lo que necesites de la versión 1: `lib/escudo/contratos.ts`, `lib/escudo/ordenes/servicio.ts`, `lib/escudo/ordenes/http.ts`, `components/escudo/ui.tsx`, `components/escudo/VistaVendedor.tsx`.

## 2. Trabajar una parte a la vez (en el orden del plan)
Toma la **primera parte sin marcar** en `plan-v2/estado.md` y haz este ciclo:
1. **Leer:** usa el ayudante `lector` para la documentación y el código que necesites.
2. **Diseñar:** si la parte toca la regla del límite, claves o datos personales (partes 2 y 3, y la foto de la parte 4), consulta al `arquitecto` antes de construir.
3. **Construir:** encarga el código al `constructor` con la tarea exacta, los archivos permitidos (sección 3 del plan) y las reglas de oro.
4. **Probar:** el `probador` corre `npm test` (**todas** las pruebas, las de la versión 1 incluidas) y `npm run build`, y arregla lo que falle. **Si falla una prueba de la versión 1, eso tiene prioridad.**
5. **Guardar:** `git add` solo los archivos de la v2 y `plan-v2/estado.md`; commit corto en español que empiece con "v2:"; `git push origin v2/nivel-2`.
6. **Anotar:** marca la parte en `plan-v2/estado.md` (Hecho, En curso, Última prueba) y súbelo en el mismo commit.
7. **Pull request:** después de la primera subida, si no existe, créalo **en borrador**:
   `gh pr create --draft --base main --head v2/nivel-2 --title "v2: Nivel 2 Modo Pyme (borrador, no integrar sin revisar)"` con una descripción simple de qué es y cómo probarlo, terminada con la línea de atribución de Claude Code. En las partes siguientes, el push lo actualiza solo.
8. Cuéntale a José en 2 líneas qué quedó listo y qué sigue, y continúa con la siguiente parte.

## 3. Reglas que nunca se rompen
- **Solo la rama `v2/nivel-2`.** Nunca subas a `main`, nunca hagas merge hacia `main`, nunca toques las ramas `escudo/*`, nunca `push --force`, nunca borres ramas. **Nunca marques el pull request como listo ni lo unas**: eso lo decide el equipo.
- **No romper la versión 1:** todo lo nuevo detrás de `NEXT_PUBLIC_ESCUDO_V2=1`; no editar `lib/escudo/contratos.ts` ni las pruebas existentes; cambios mínimos en archivos v1 (solo los enganches del plan).
- **Nunca dinero real ni datos reales.** La verificación de identidad y el inicio de actividades son **simulados** y así se dice en pantalla. La foto nunca sale del navegador.
- **Claves solo en `.env.local`.** Nunca en código, commits, estado ni mensajes.
- Si algo se traba **más de 20 minutos**, usa el Plan B del plan (sección 5), anótalo en el estado y sigue.
- No toques la carpeta `C:\hack-infra-futuro` (la del equipo) ni sus archivos.

## 4. Probar en el navegador
- La v2 corre en el **puerto 3001** para no chocar con la versión 1: `npm run dev -- -p 3001` (o la configuración `escudo-v2` de `.claude/launch.json`).
- Usa dos ventanas en tamaño celular (comprador y vendedor) y RUT ficticios de `pruebas/datos-prueba.ts`.
- Al final, prueba también con `NEXT_PUBLIC_ESCUDO_V2` apagado: la versión 1 debe verse y funcionar igual.

## 5. Cuándo terminar
La meta está cumplida cuando **las 7 partes** están marcadas en `plan-v2/estado.md`, `npm test` y `npm run build` pasan, la rama está subida, el estado dice **LISTO PARA REVISAR** y el pull request (en borrador) tiene la descripción al día.
Entonces dile a José: "La v2 está lista en el pull request en borrador. Cuando el equipo despierte, que la revise y decida si pasa a `main`".
