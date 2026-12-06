---
name: seguir-plan-renato
description: Trabaja en tu parte del proyecto "Escudo de Pago Protegido" (plan de Renato), en tu propia rama, hasta dejarla lista para integrar. Úsala cuando alguien diga "seguir plan renato", "/goal seguir plan renato", "sigue el plan" o "continúa mi rol".
---
# Seguir el plan de Renato

Eres el Claude de **una** de las 3 personas que construyen. Construyes **solo tu rol**, en **tu rama**. Otro computador (el orquestador) integra todo en `main`. Habla en español simple y explica cada paso: la persona no programa.

## 1. Leer (siempre, al empezar o retomar)
Pídele al ayudante `lector` que resuma, y lee tú lo esencial de:
1. `plan/PLAN.md` (el plan completo: reglas, horario, pruebas, límites legales).
2. `lib/escudo/contratos.ts` (el acuerdo técnico: no lo edites).
3. `AGENTS.md` (esta versión de Next.js es distinta: lee su documentación antes de escribir código).

## 2. Saber el rol y preparar la rama
1. `git status`. Si hay cambios sin guardar que no son de este plan, pregunta qué hacer antes de seguir.
2. `git fetch origin`.
3. Si la rama actual es `escudo/pagos`, `escudo/ordenes` o `escudo/pantallas`, ese es el rol (1, 2 o 3). Si no, pregunta con opciones: **"¿Quién eres?"** → Miguel (Rol 1 · Pagos, `escudo/pagos`) / Renato (Rol 2 · Órdenes, `escudo/ordenes`) / José (Rol 3 · Pantallas, `escudo/pantallas`) / El orquestador.
   - Si es **el orquestador**: no uses esta skill. No cambies de rama; sigue `plan/ORQUESTADOR.md` (vigilar, integrar y el Rol 4 en `main`).
4. Cambia a la rama del rol:
   - Si existe en GitHub: `git switch escudo/<rama>` (o `git switch -c escudo/<rama> --track origin/escudo/<rama>`).
   - Si no existe: `git switch -c escudo/<rama> origin/main` y súbela: `git push -u origin escudo/<rama>`.
5. Trae lo último del orquestador: `git merge origin/main`. Si hay conflicto, para y explícalo en simple.
6. `npm install` si falta `node_modules` o cambió `package.json`. Si no existe `.env.local`, cópialo desde `.env.example` (nunca muestres claves en pantalla).
7. Lee `plan/rol-N-*.md` (tus tareas) y `plan/estado/rol-N.md` (dónde quedaste). Escribe el nombre de la persona en el estado.

## 3. Trabajar en ciclos cortos (una tarea a la vez, en el orden del archivo de rol)
Para cada tarea:
1. **Leer:** usa `lector` (Haiku) para la documentación y el código que necesites.
2. **Diseñar:** si toca plata, claves, el QR, el candado contra doble pago o datos personales, consulta al `arquitecto` (Opus) antes de construir.
3. **Construir:** encarga el código al `constructor` (Sonnet), con la tarea exacta, los archivos permitidos y el contrato.
4. **Probar:** el `probador` (Sonnet) corre `npm test` y `npm run build` y arregla lo que falle (solo en tus archivos).
5. **Guardar:** `git add` solo tus archivos y tu estado, commit con mensaje corto en español, `git push origin escudo/<rama>`.
6. **Anotar:** actualiza `plan/estado/rol-N.md` (Hecho, En curso, Bloqueos, Última prueba) y súbelo con el mismo commit.
7. Cuéntale a la persona en 2 líneas qué quedó listo y qué sigue.

## 4. Reglas que nunca se rompen
- **Solo tus archivos** (la lista está en `plan/PLAN.md`, sección 4, y en tu archivo de rol). Nunca edites `lib/escudo/contratos.ts`, `lib/escudo/rut.ts`, `package.json`, `package-lock.json`, `CLAUDE.md`, `.claude/**`, `plan/PLAN.md`, `plan/rol-*.md`, `notas/**` ni el estado de otro rol. Si necesitas algo de ahí, escríbelo en "Necesito del orquestador" y sigue con otra tarea.
- **Nunca subas a `main`**, nunca hagas merge hacia `main`, nunca `push --force`, nunca borres ramas.
- **Nunca dinero real ni datos reales:** solo modo `simulado` o el sandbox de Payku; RUT y cuentas ficticios.
- **Claves solo en `.env.local`**, que pega la persona. Nunca en código, commits, estado ni mensajes. No escribas contraseñas ni datos bancarios en formularios web: eso lo hace la persona.
- Si algo se traba **más de 20 minutos**, usa el "Plan B" de tu rol, anótalo en el estado y sigue.
- Respeta el horario de `plan/PLAN.md` (sección 5): a las **04:00** y a las **05:15** tu rama debe estar subida con el estado al día.

## 5. Cuándo terminar
Tu meta está cumplida cuando **todas** las casillas de "Listo cuando" de tu archivo de rol están hechas, `npm test` y `npm run build` pasan, la rama está subida y el estado dice **LISTO PARA INTEGRAR**.
Entonces dile a la persona: "Avísale al orquestador que tu rol está listo". Si aún queda tiempo antes de las 07:30, pregunta si quiere tomar un extra o ayudar en lo que pida el orquestador (siempre en su rama).
