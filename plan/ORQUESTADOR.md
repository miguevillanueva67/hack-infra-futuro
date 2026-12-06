# Computador orquestador

Un solo computador (y su sesión de Claude Code) coordina. **No construye las piezas**: prepara la base, vigila, integra y lleva la demo. Es el único que sube a `main`.

## Fase 0 · Base (hasta 02:30)
- [x] Plan (`plan/`), contratos (`lib/escudo/contratos.ts`), RUT (`lib/escudo/rut.ts`) y pruebas comunes.
- [x] Librerías instaladas: `qrcode`, `html5-qrcode`, `vitest`, `@types/qrcode`; script `npm test`.
- [x] Skill `seguir-plan-renato`, ayudantes en `.claude/agents/`, reglas en `CLAUDE.md` y en las skills `publicar` y `sincronizar-notas`.
- [ ] Subir todo a `main` y avisar al equipo: "trae los últimos cambios" y luego `/goal seguir plan renato`.

## Fase 1 · Vigilar (02:45–05:15)
Cada 30 a 45 minutos, pedirle a Claude en esta sesión: **"revisa las ramas del plan renato"**. Claude debe:
1. `git fetch origin` y listar las ramas `origin/escudo/*` con su último commit.
2. Leer el estado de cada rol sin cambiar de rama: `git show origin/escudo/<rama>:plan/estado/rol-N.md`.
3. Resumir en una tabla: rol, avance, bloqueos, "Necesito del orquestador".
4. Atender los pedidos: librerías nuevas o cambios de contrato se hacen en `main` y se avisa al rol que haga `git merge origin/main`.
5. Si un rol lleva más de 45 minutos sin subir nada, avisar a la persona.

Ramas: `escudo/pagos` (Rol 1), `escudo/ordenes` (Rol 2), `escudo/pantallas` (Rol 3), `escudo/demo` (Rol 4).

## Fase 2 · Integrar (05:15–06:30)
Orden: **1 → 2 → 3 → 4**. Para cada rama:
1. `git merge --no-ff origin/escudo/<rama>` en `main`.
2. `npm install` (si cambió algo), `npm test`, `npm run build`. Si falla, arreglarlo o pedírselo al rol dueño de esos archivos.
3. Después de Rol 1 + Rol 2: en `lib/escudo/ordenes/servicio.ts`, conectar `obtenerProveedorPagos()` (el `TODO integración`).
4. Después de Rol 3: apagar `NEXT_PUBLIC_ESCUDO_FALSO` y recorrer el flujo real en dos ventanas.
5. Después de Rol 4: quitar `describe.skip` de `pruebas/flujo-completo.test.ts` y correr `npm test`.
6. Subir `main` y avisar a todos: "`git merge origin/main` en tu rama".
7. Enlazar la página principal (`app/page.tsx`) a `/escudo`.

## Fase 3 · Payku real y pulido (06:30–07:30)
- Si el Rol 1 consiguió el sandbox: probar `ESCUDO_PAYKU_MODO=sandbox` en este computador. Si algo falla en 20 minutos, la demo queda en `simulado` (y se dice con honestidad: "integración con Payku probada en sandbox hasta el cobro").
- Los roles siguen en sus ramas con arreglos chicos; se integran cada 30 minutos.

## Fase 4 · Demo (07:30–10:30)
- 07:30 congelar código. Solo se arreglan errores.
- Elegir el computador de la entrega, "trae los últimos cambios", `npm install`, `.env.local` listo, `npm run dev`.
- Borrar `.data/` antes de ensayar para partir limpio.
- 2 ensayos cronometrados con el guion de `docs/escudo/demo.md`. Video de respaldo abierto en otra pestaña.
- Actualizar `notas/Avances.md`, `notas/Decisiones.md` y `notas/Pitch.md`.

## Si algo sale muy mal
- Un rol no termina: su "Plan B" (está en su archivo de rol).
- La integración se rompe a las 07:00: volver al último `main` que funcionaba (`git log`) y presentar eso.
- Payku no funciona: demo en `simulado`, que es el respaldo previsto.
