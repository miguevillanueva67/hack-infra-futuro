# Estado · Rol 2 · Órdenes (el cerebro)

**Rama:** `escudo/ordenes` · **Persona:** Renato (pipengo) · **Última actualización:** 2026-12-06 07:05 

**Situación:** LISTO PARA INTEGRAR
<!-- Opciones: SIN EMPEZAR · TRABAJANDO · BLOQUEADO · LISTO PARA INTEGRAR · LISTO PARA DEMO -->

## Hecho
- `lib/escudo/ordenes/repositorio.ts`: órdenes en `.data/escudo.json`, todo sincrónico; `transicionar` es el candado (ESTADO_INVALIDO si no calza).
- `lib/escudo/ordenes/servicio.ts`: `crearServicioOrdenes(proveedor, repo, { urlBase, ahora })` y `servicioOrdenes` (cumple `ServicioOrdenes`). Reglas: RUT, MISMO_RUT, montos, comisión, claves con hash SHA-256, CUENTA_NO_COINCIDE, cuenta ≤12 dígitos y banco en la lista, LIMITE_C2C (5 ventas o $1.000.000 al mes), payer_rut = comprador, PAGADOR_DISTINTO, QR de 8 caracteres (hash + 15 min), liberación con doble candado (memoria + archivo), PAYOUT_FAILED con reintento, expiración a las 48 h, cuenta enmascarada.
- `lib/escudo/ordenes/proveedor-falso.ts` (cumple `ProveedorPagos`, idempotente) y `bancos.ts` (lista SBIF de respaldo).
- `lib/escudo/ordenes/servicio.test.ts`: flujo feliz + 5 ataques + doble liberación en paralelo + falla y reintento de depósito + QR expirado/inválido + expiración + rechazar/cancelar.
- 02:16 · **Arreglo pedido (ataque 1):** `sincronizarPago` revisa el pagador **antes** del estado, así que un cobro `"rechazado"` por otro RUT lanza PAGADOR_DISTINTO sin cambiar la orden; si después paga el comprador, avanza a FUNDED_ESCROW. El proveedor falso ahora rechaza igual que el simulador del Rol 1. Pruebas nuevas incluidas.
- 02:16 · Códigos de banco se comparan rellenando a 4 dígitos ("012" = "0012"), para que funcione con el simulador y con Payku sandbox.
- 07:05 · **Payku sandbox (tarea nueva):** claves del sandbox en `.env.local` (no subidas). `sandbox.test.ts` en verde: 25 bancos reales (códigos de 4 dígitos) y cobro creado con `payer_rut` por Fintoc (19), estado `pendiente`. App con `ESCUDO_PAYKU_MODO=sandbox` y `ESCUDO_PAYKU_RETENCION=simulada`: crear → declaración → aceptar crea cobro real en Payku (PAYMENT_PENDING con URL de pago de Payku) y la cuenta se ve "BancoEstado · CuentaRUT ····5432". 07:15 · **Flujo completo en sandbox OK** (orden ESC-EMVZQU, $1.000): pagado en la pasarela de Payku → FUNDED_ESCROW reconocido por consulta → QR → PAID_OUT (retención y depósito simulados, modo híbrido). Segundo `liberar` → ESTADO_INVALIDO. Falta solo confirmar en el stand si la cuenta tiene escrow (para `ESCUDO_PAYKU_RETENCION=payku`).
- API completa según el contrato: `app/api/escudo/ordenes/**` y `app/api/escudo/bancos`. Validación con zod; respuestas `{ ok, data }` / `{ ok:false, error }` con el HTTP de `CODIGOS_ERROR`. Probada en vivo con `next start`.

## En curso
-

## Bloqueos
-

## Necesito del orquestador
- **Integración (Fase 2):** en `lib/escudo/ordenes/servicio.ts`, función `crearServicioDeLaApp()`, cambiar `crearProveedorFalso(URL_BASE)` por `obtenerProveedorPagos()` del Rol 1 (está marcado `TODO integración`). Lo mismo en `app/api/escudo/bancos/route.ts` (hoy devuelve la lista fija).
- **Para el Rol 3:** la URL de retorno del pago es `/escudo/c/[codigo]` **sin** `?k=` (la clave del comprador no se guarda en el servidor). La pantalla del comprador debe recordar `k` en `localStorage` por código de orden.
- **Para el Rol 3:** el código del QR son 8 letras/números (sin 0, O, 1, I, L). El vendedor puede escribirlo con espacios o minúsculas.
- **Sugerencia de contrato (no urgente):** un código `DATOS_INVALIDOS` (400) para título o email mal escritos. Hoy uso el código más cercano (RUT_INVALIDO en crear, CUENTA_INVALIDA en aceptar) con un mensaje claro.

## Última prueba
- `npm test`: 25 pruebas en verde (2026-12-06 02:16)
- `npm run build`: sin errores ni avisos (2026-12-06 02:16)
- `eslint` en mis archivos: sin errores

## Decisiones y Plan B usados
- Candado contra doble pago doble: un `Set` en memoria por orden (un solo proceso) + la transición sincrónica a QR_VERIFIED en el archivo.
- Si `liberarRetencion` falla, la orden queda en QR_VERIFIED y `liberar` se puede reintentar (sin pedir QR de nuevo). Si falla el depósito, queda PAYOUT_FAILED y el reintento llama a `pagarAVendedor` con la misma `orden` (idempotente).
- `sincronizarPago`: si el proveedor no informa `pagadorRut`, confía en el `payer_rut` de Payku.
- No se usó Plan B.
