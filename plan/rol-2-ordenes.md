# Rol 2 · Órdenes (el cerebro)

**Rama:** `escudo/ordenes` · **Estado:** `plan/estado/rol-2.md`
**Tus archivos:** `lib/escudo/ordenes/**`, `app/api/escudo/ordenes/**`, `app/api/escudo/bancos/**`
**Contrato que cumples:** `ServicioOrdenes` y la API HTTP de `lib/escudo/contratos.ts`. Exportas `servicioOrdenes` desde `lib/escudo/ordenes/servicio.ts`.
**Usas:** `ProveedorPagos` (Rol 1) y `lib/escudo/rut.ts`.

> Mientras el Rol 1 no termine, usa un **proveedor falso propio** dentro de tus pruebas (`lib/escudo/ordenes/proveedor-falso.ts`, que cumpla `ProveedorPagos`). El servicio recibe el proveedor como parámetro (`crearServicioOrdenes(proveedor, repositorio)`), y `servicioOrdenes` usa `obtenerProveedorPagos()` del Rol 1 al integrar. Hasta entonces, deja esa línea comentada con `// TODO integración` y usa tu proveedor falso.

## 🆕 Tarea nueva (02:45): Payku sandbox, en lugar de Miguel
Desde ahora **Renato** se encarga de Payku sandbox (antes era la tarea 5 del Rol 1). Todo el código ya está integrado en `main`.
1. En tu rama: `git fetch origin` y `git merge origin/main` (trae el cliente de Payku del Rol 1 y la integración).
2. **La persona, no Claude:** ir al stand de Payku y preguntar lo de `plan/rol-1-pagos.md`, sección "Primero, la persona": las claves del sandbox, si hay retención de fondos (escrow) y si funciona `payer_rut`. **Pega tú** las claves en `.env.local` (`PAYKU_PUBLIC_TOKEN`, `PAYKU_PRIVATE_TOKEN`). Nunca en el chat, en el código ni en un commit.
3. Prueba real: en PowerShell, `$env:ESCUDO_PRUEBA_SANDBOX=1; npx vitest run lib/escudo/pagos/sandbox.test.ts`.
4. Si pasa, prueba la app con `ESCUDO_PAYKU_MODO=sandbox` en `.env.local` y `npm run dev`.
5. Si hace falta corregir `lib/escudo/pagos/**`, hazlo en tu rama `escudo/ordenes` (Miguel ya no toca esos archivos) y anota en tu estado qué funcionó y qué no.
6. **Plan B:** si en 30 minutos no funciona, la demo queda en modo `simulado`, que ya funciona completo.

## ⚠️ Arreglo pedido por el orquestador (02:10) · hacer primero
La prueba del flujo completo (tu servicio + el simulador real del Rol 1) encontró una falla en el **ataque 1**:
- El simulador del Rol 1, cuando paga otro RUT, deja el cobro en estado **`"rechazado"`** con `pagadorRut` = el RUT que intentó.
- En `sincronizarPago` (`lib/escudo/ordenes/servicio.ts`), la línea `if (cobro.estado !== "pagado") return ...` sale **antes** de revisar el pagador, así que no se lanza **PAGADOR_DISTINTO** y la pantalla no puede mostrar el aviso de cuenta mula.
- **Arreglo:** revisar `cobro.pagadorRut` distinto de `orden.compradorRut` **antes** de mirar el estado (con cualquier estado), y lanzar PAGADOR_DISTINTO sin cambiar la orden. Si después paga el comprador correcto, el cobro pasa a `"pagado"` y la orden debe avanzar a FUNDED_ESCROW.
- Agrega a tu `proveedor-falso.ts` el mismo comportamiento (pago de otro RUT → `"rechazado"` con `pagadorRut`) y una prueba.
- **Detalle menor (02:40):** en modo sandbox, Payku entrega códigos de banco de 4 dígitos ("0012"). En `resumirCuenta`/`nombreBanco`, compara los códigos sin ceros a la izquierda, para que se vea "BancoEstado · CuentaRUT" y no "Banco 0012".
- Cuando esté, súbelo y deja tu estado otra vez en **LISTO PARA INTEGRAR**.

## Tareas (en orden)
1. **Repositorio** (`lib/escudo/ordenes/repositorio.ts`): guarda las órdenes en `.data/escudo.json`.
   - Funciones **sincrónicas** (`readFileSync` / `writeFileSync`), sin `await` entre leer y escribir. Así ninguna otra petición se mete en medio: es nuestro candado contra el doble pago.
   - `transicionar(codigo, de, a, cambios)`: lee, verifica que el estado actual sea `de` y que `puedeTransicionar(de, a)`, aplica los cambios, agrega al `historial` y guarda. Si no calza, lanza `ESTADO_INVALIDO`.
   - Para las pruebas, permite elegir otro archivo (por ejemplo una carpeta temporal).
2. **Servicio** (`lib/escudo/ordenes/servicio.ts`), con estas reglas:
   - `crear`: RUT válidos (`rutEsValido`), `compradorRut != vendedorRut` (MISMO_RUT), monto entre los límites de `REGLAS`, comisión con `calcularMontos`. Código tipo `ESC-` + 6 caracteres. Claves de comprador y vendedor aleatorias (`crypto.randomBytes`), guardadas solo como hash SHA-256.
   - `obtener`: compara el hash de la clave para saber si es comprador o vendedor; si no calza, CLAVE_INVALIDA.
   - `aceptar`: `cuenta.rut == vendedorRut` (CUENTA_NO_COINCIDE), número solo dígitos y máximo 12, banco en la lista; **límite C2C**: si el vendedor ya tiene `LIMITE_C2C_VENTAS_MES` órdenes pagadas o activas este mes, o se superaría `LIMITE_C2C_MONTO_MES_CLP`, lanza LIMITE_C2C con el mensaje "Superaste el límite de venta ocasional: pasa a Modo Pyme". Luego crea el cobro con `pagadorRut = compradorRut` y pasa a SELLER_ACCEPTED → PAYMENT_PENDING guardando `pagoId` y `urlPago`.
   - `sincronizarPago`: consulta el proveedor. `pagado` con el RUT del comprador → FUNDED_ESCROW. Si pagó otro RUT → PAGADOR_DISTINTO y la orden no avanza.
   - `generarQr`: solo con clave de comprador y en FUNDED_ESCROW. Token aleatorio, se guarda su hash y la expiración (`QR_MINUTOS`).
   - `liberar` (lo más delicado, revísalo con el `arquitecto`):
     1. Clave de vendedor, hash del token correcto (QR_INVALIDO) y sin expirar (QR_EXPIRADO).
     2. **Primero** pasa a QR_VERIFIED de forma sincrónica (el candado). Una segunda llamada falla con ESTADO_INVALIDO.
     3. `liberarRetencion` → ESCROW_RELEASED.
     4. `pagarAVendedor` → PAID_OUT con `payoutId` y `liberadaEn`. Si falla → PAYOUT_FAILED; reintentar desde PAYOUT_FAILED llama otra vez a `pagarAVendedor` con la misma `orden` (el proveedor es idempotente).
     5. Devuelve el `Comprobante`.
   - `rechazar` y `cancelar`: solo en los estados que permite `TRANSICIONES`.
   - Convierte `Orden` → `OrdenPublica` con la cuenta enmascarada (ej. "BancoEstado · CuentaRUT ····5432").
3. **Pruebas** (`lib/escudo/ordenes/servicio.test.ts`): el flujo feliz completo y los 5 ataques de `plan/PLAN.md` (sección 8), más el doble `liberar` en paralelo (`Promise.all`) que debe pagar una sola vez.
4. **API** (`app/api/escudo/ordenes/**/route.ts` y `app/api/escudo/bancos/route.ts`), exactamente como dice el contrato. Antes de escribirla, que el `lector` lea `node_modules/next/dist/docs/app/getting-started/route-handlers.md` (en esta versión de Next.js, `params` se lee con `await ctx.params`).
   - Valida los cuerpos con `zod` (ya está instalado).
   - Responde siempre `{ ok: true, data }` o `{ ok: false, error: { codigo, mensaje } }` con el código HTTP de `CODIGOS_ERROR`.
   - `crear` devuelve también `linkComprador` y `linkVendedor` armados con `ESCUDO_URL_BASE` y `PAGINAS`.
   - Nunca escribas RUT completos, cuentas ni claves en `console.log`.

## Plan B
- Si la API se complica, las pantallas del Rol 3 pueden llamar al servicio con Server Actions: avisa al orquestador antes de cambiar.
- Si el límite C2C se complica, déjalo solo por cantidad de ventas.

## Listo cuando
- [ ] Servicio con todas las reglas y pruebas en verde (flujo feliz + 5 ataques + doble liberación).
- [ ] API completa según el contrato.
- [ ] `npm test` y `npm run build` sin errores; rama subida; estado en **LISTO PARA INTEGRAR**.
