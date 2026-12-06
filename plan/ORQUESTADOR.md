# Computador orquestador

Un solo computador (y su sesión de Claude Code) coordina. **No construye las piezas de código** (Roles 1, 2 y 3): prepara la base, vigila, integra y **hace el Rol 4** (mercado, legal, pruebas del flujo completo y demo) directamente en `main`. Es el único que sube a `main`.

**Reparto:** Rol 1 Pagos → Miguel · Rol 2 Órdenes → Renato (pipengo) · Rol 3 Pantallas → José (jjrv32) · Rol 4 Demo → el orquestador.

## Fase 0 · Base (hasta 02:30)
- [x] Plan (`plan/`), contratos (`lib/escudo/contratos.ts`), RUT (`lib/escudo/rut.ts`) y pruebas comunes.
- [x] Librerías instaladas: `qrcode`, `html5-qrcode`, `vitest`, `@types/qrcode`; script `npm test`.
- [x] Skill `seguir-plan-renato`, ayudantes en `.claude/agents/`, reglas en `CLAUDE.md` y en las skills `publicar` y `sincronizar-notas`.
- [x] Subir todo a `main` y avisar al equipo: "trae los últimos cambios" y luego `/goal seguir plan renato`.

## Fase 1 · Vigilar (02:45–05:15)
Cada 30 a 45 minutos, pedirle a Claude en esta sesión: **"revisa las ramas del plan renato"**. Claude debe:
1. `git fetch origin` y listar las ramas `origin/escudo/*` con su último commit.
2. Leer el estado de cada rol sin cambiar de rama: `git show origin/escudo/<rama>:plan/estado/rol-N.md`.
3. Resumir en una tabla: rol, avance, bloqueos, "Necesito del orquestador".
4. Atender los pedidos: librerías nuevas o cambios de contrato se hacen en `main` y se avisa al rol que haga `git merge origin/main`.
5. Si un rol lleva más de 45 minutos sin subir nada, avisar a la persona.

**Entre revisiones, el Rol 4** (pedirle a Claude: **"sigue con el Rol 4"**): las tareas de `plan/rol-4-demo.md` en orden, en `main`, usando los ayudantes (`lector`, `arquitecto` para lo legal, `constructor` para `pruebas/`, `probador`). Hacer commit y subir a `main` solo archivos de `docs/escudo/**`, `pruebas/**` y `plan/estado/rol-4.md`, con `npm test` y `npm run build` en verde.

**Entre revisiones, el Rol 4** (pedirle a Claude: **"sigue con el Rol 4"**): las tareas de `plan/rol-4-demo.md` en orden, en `main`, usando los ayudantes (`lector`, `arquitecto` para lo legal, `constructor` para `pruebas/`, `probador`). Hacer commit y subir a `main` solo archivos de `docs/escudo/**`, `pruebas/**` y `plan/estado/rol-4.md`, con `npm test` y `npm run build` en verde.

Ramas: `escudo/pagos` (Rol 1, Miguel), `escudo/ordenes` (Rol 2, Renato), `escudo/pantallas` (Rol 3, José). El Rol 4 no tiene rama: está en `main`.

## Fase 2 · Integrar (05:15–06:30) · ✅ HECHA a las 02:30 (adelantada)
Resultado: 1 → 2 → 3 unidos sin conflictos; proveedor real conectado en `servicio.ts` y en `/api/escudo/bancos`; portada enlazada a `/escudo`; arreglo al integrar: la pantalla del comprador recuerda su clave al volver del pago (`components/escudo/ClaveRecordada.tsx`). 58 pruebas en verde, build OK, flujo completo probado en el navegador.

Orden: **1 → 2 → 3** (el Rol 4 ya está en `main`). Para cada rama:
1. `git merge --no-ff origin/escudo/<rama>` en `main`.
2. `npm install` (si cambió algo), `npm test`, `npm run build`. Si falla, arreglarlo o pedírselo al rol dueño de esos archivos.
3. Después de Rol 1 + Rol 2: en `lib/escudo/ordenes/servicio.ts`, conectar `obtenerProveedorPagos()` (el `TODO integración`).
4. Después de Rol 3: apagar `NEXT_PUBLIC_ESCUDO_FALSO` y recorrer el flujo real en dos ventanas.
5. Con 1, 2 y 3 integrados: quitar `describe.skip` de `pruebas/flujo-completo.test.ts` y correr `npm test`.
6. Subir `main` y avisar a todos: "`git merge origin/main` en tu rama".
7. Enlazar la página principal (`app/page.tsx`) a `/escudo`.

## Fase 3 · Payku real y pulido (06:30–07:30) · ✅ HECHA (07:15)
Resultado: Miguel (05:33) y Renato (07:15) probaron el sandbox: bancos, cobro con `payer_rut`, pago en la pasarela y pago al vendedor firmado funcionan; **escrow no habilitado** en la cuenta → modo híbrido (`ESCUDO_PAYKU_RETENCION=simulada`). Integrados en `main` a las 07:20 (107 pruebas OK). La v2 de José entró a `main` a las 04:23 (la unió él).

- **Payku sandbox lo hace Renato** (antes Miguel), en su rama `escudo/ordenes`. Si Renato consiguió el sandbox: probar `ESCUDO_PAYKU_MODO=sandbox` en este computador. Si algo falla en 20 minutos, la demo queda en `simulado` (y se dice con honestidad: "integración con Payku probada en sandbox hasta el cobro").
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
