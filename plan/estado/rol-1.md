# Estado · Rol 1 · Pagos (Payku)

**Rama:** `escudo/pagos` · **Persona:** Miguel · **Última actualización:** 2026-12-06 02:22

**Situación:** LISTO PARA INTEGRAR (modo simulado). Sandbox real probado y funcionando salvo escrow (la cuenta no lo tiene). La demo puede ir en simulado (seguro) o en sandbox para el cobro y el pago al vendedor.
<!-- Opciones: SIN EMPEZAR · TRABAJANDO · BLOQUEADO · LISTO PARA INTEGRAR · LISTO PARA DEMO -->

## Hecho
- Tarea 1 · Simulador de Payku (`lib/escudo/pagos/simulado.ts`): cobros en `.data/payku-simulado.json`, pago al vendedor idempotente por orden (nunca paga dos veces), 6 bancos fijos, la cuenta completa nunca se guarda (solo los últimos 4 dígitos).
- Tarea 2 · Checkout falso: página `/escudo/simulador/pago/[pagoId]` (aviso "no se mueve dinero real", monto, asunto, RUT de quien paga) y `POST /api/escudo/simulador/pagar`. Probado en navegador tamaño celular: otro RUT → "Pago bloqueado" y el cobro queda `rechazado` con el RUT que intentó; RUT correcto → `pagado` y vuelve a la orden. Si después del rechazo paga el comprador correcto, el cobro pasa a `pagado`.
- Tarea 3 · Selector de modo (`lib/escudo/pagos/index.ts`): `obtenerProveedorPagos()` y `modoPagos()`; por defecto `simulado`.
- Tarea 4 · Cliente Payku sandbox (`lib/escudo/pagos/payku.ts`) según el PDF de Renato, probado con `fetch` simulado. Se niega a usar producción (`api.payku.cl`). Los errores no muestran claves.
- Cliente sandbox ajustado a la documentación oficial de Payku (02:15): `payer_rut` dentro de `additional_parameters`, firma `Sign` oficial (probada con el ejemplo de Payku), respuestas `status: failed` con HTTP 200 tratadas como error, bancos de 4 dígitos, candado que solo permite `des.payku.cl`. Resumen en `lib/escudo/pagos/DOCS-PAYKU.md`.
- Prueba real opcional en `lib/escudo/pagos/sandbox.test.ts` (no corre con `npm test`; se activa con `ESCUDO_PRUEBA_SANDBOX=1`).

## En curso
- Nada. Tarea 5 (prueba real en sandbox) en pausa: sin claves.

## Bloqueos
- Ninguno para la demo. Plan B usado: "No hay credenciales → la demo es 100 % en modo simulado".

## Necesito del orquestador
- Para integrar (Rol 2): `servicioOrdenes` usa `obtenerProveedorPagos()` de `@/lib/escudo/pagos`. `urlRetorno` puede ser ruta relativa (`/escudo/c/...`) o absoluta con `ESCUDO_URL_BASE`; el checkout solo vuelve a rutas de esta misma app.
- Aviso para Rol 3 y Rol 2: en esta versión de Next.js están activos los **Cache Components**. `export const dynamic` rompe el build, y leer `params`/`searchParams` en una página exige envolver esa parte en `<Suspense>` (ver `app/escudo/simulador/pago/[pagoId]/page.tsx`).
- Opcional: agregar `PAYKU_MEDIO_PAGO=19` a `.env.example` (19 Fintoc, 26 Floid, 4 Etpay). Si no está, se usa 19.

## Última prueba
- `npm test`: 29 OK + 1 omitida (la de sandbox real).
- `npm run build`: OK. `eslint` en mis archivos: sin errores.

## Decisiones y Plan B usados
- La API de Payku no tiene documentación pública que encontráramos: el cliente sandbox sigue el PDF y lo dudoso queda marcado "POR CONFIRMAR" en `payku.ts`.
