# Rol 1 · Pagos (Payku)

**Rama:** `escudo/pagos` · **Estado:** `plan/estado/rol-1.md`
**Tus archivos:** `lib/escudo/pagos/**`, `app/escudo/simulador/**`, `app/api/escudo/simulador/**`
**Contrato que cumples:** `ProveedorPagos` en `lib/escudo/contratos.ts`. Exportas `obtenerProveedorPagos()` desde `lib/escudo/pagos/index.ts`.

## Primero, la persona (no Claude): 15 minutos en el stand de Payku · **ahora va Renato**
El track dice que Payku entrega documentación para integrarse durante la hackatón. Pregunta y anota en tu estado:
1. ¿Nos dan **credenciales del sandbox** (`des.payku.cl`)? Pégalas tú en `.env.local` (`PAYKU_PUBLIC_TOKEN`, `PAYKU_PRIVATE_TOKEN`). Nunca en el chat ni en un commit.
2. ¿La cuenta sandbox tiene **retención de fondos (escrow)** habilitada? ¿Existe `POST /api/escrow`?
3. ¿Funciona `payer_rut` (pagador único) con Fintoc (19), Floid (26) o Etpay (4) en sandbox?
4. ¿Cómo se **consulta el estado** de un cobro (por ejemplo `GET /api/transaction/{id}`)? (La demo es local: no nos llegan webhooks).
5. ¿Cómo se calcula la firma `Sign` (HMAC-SHA256) de `/api/wallet/payout`?
6. Pide el enlace o el PDF de la documentación y guárdalo en `lib/escudo/pagos/DOCS-PAYKU.md` (resumen, sin claves).

## Tareas (en orden)
1. **Simulador de Payku** (`lib/escudo/pagos/simulado.ts`). Cumple `ProveedorPagos` con `modo = "simulado"`:
   - Guarda los cobros en `.data/payku-simulado.json` (lectura y escritura sincrónicas).
   - `crearCobro` devuelve `urlPago = ${ESCUDO_URL_BASE}/escudo/simulador/pago/${pagoId}?volver=${urlRetorno}`.
   - `pagarAVendedor` es **idempotente por `orden`**: si ya pagó esa orden, devuelve el mismo `payoutId`.
   - `listarBancos` devuelve una lista fija (BancoEstado 012, Banco de Chile 001, Santander 037, BCI 016, Scotiabank 014, Itaú 039).
   - Pruebas en `lib/escudo/pagos/simulado.test.ts`.
2. **Checkout falso** (`app/escudo/simulador/pago/[pagoId]/page.tsx` + `app/api/escudo/simulador/pagar/route.ts`):
   - La página dice claramente "**Simulador de Payku: no se mueve dinero real**", muestra monto y asunto, y pide "RUT de quien paga".
   - Si el RUT es distinto al `pagadorRut` del cobro, marca el cobro como `rechazado` con `pagadorRut` = el que intentó, y muestra "Este cobro solo lo puede pagar el RUT X" (es el ataque anti cuenta mula de la demo).
   - Si coincide, lo marca `pagado` y vuelve a `volver`.
3. **Selector de modo** (`lib/escudo/pagos/index.ts`): lee `ESCUDO_PAYKU_MODO` (por defecto `simulado`) y devuelve el proveedor correspondiente.
4. **Cliente real de Payku sandbox** (`lib/escudo/pagos/payku.ts`), solo con lo que confirmes en la documentación:
   - `crearCobro` → `POST /api/transaction` con `payer_rut`.
   - `consultarCobro` → el endpoint de estado que indique Payku.
   - `liberarRetencion` → `POST /api/escrow` (si existe).
   - `pagarAVendedor` → `POST /api/wallet/payout` con la firma `Sign`.
   - `listarBancos` → `GET /api/banks?currency=clp`.
   - Los errores se lanzan como `ErrorEscudo("PROVEEDOR_FALLO", "...")`, sin incluir claves en el mensaje.
   - Pruebas con `fetch` simulado (sin llamar a Payku de verdad) en `payku.test.ts`.
5. **Prueba real en sandbox → ahora la hace Renato** (ver `plan/rol-2-ordenes.md`, "Tarea nueva"). Miguel no toca más `lib/escudo/pagos/**`, para no chocar. Texto original: un script `lib/escudo/pagos/probar-sandbox.ts` que crea un cobro chico y muestra la respuesta. Ejecútalo tú y anota el resultado en el estado.

## Usa a los ayudantes
- `lector`: resumir la documentación de Payku y leer `node_modules/next/dist/docs/app/getting-started/route-handlers.md` antes de escribir rutas.
- `arquitecto`: revisar la firma HMAC, la idempotencia del pago y que ningún secreto llegue al navegador.
- `constructor` y `probador`: como en `plan/PLAN.md`.

## Plan B (si algo se traba más de 20 minutos)
- Payku no tiene escrow en sandbox → `liberarRetencion` no hace nada en modo sandbox y lo anotas. La demo usa el simulador para la retención.
- No hay credenciales → la demo es 100 % en modo simulado. Está bien: es el respaldo previsto.
- La firma HMAC no funciona → el pago al vendedor en sandbox queda fuera; el simulador lo cubre.

## Listo cuando
- [ ] `obtenerProveedorPagos()` funciona en modo `simulado`, con pruebas en verde.
- [ ] El checkout falso funciona en el navegador y bloquea un RUT distinto.
- [ ] El cliente de sandbox existe y está probado con `fetch` simulado (y, si hubo credenciales, con una llamada real).
- [ ] `npm test` y `npm run build` sin errores; rama subida; estado en **LISTO PARA INTEGRAR**.
