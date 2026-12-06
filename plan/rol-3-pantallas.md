# Rol 3 · Pantallas

**Rama:** `escudo/pantallas` · **Estado:** `plan/estado/rol-3.md`
**Tus archivos:** `app/escudo/page.tsx`, `app/escudo/layout.tsx`, `app/escudo/c/**`, `app/escudo/v/**`, `components/escudo/**`, `lib/escudo/cliente/**`
**Contrato que consumes:** la API HTTP y `PAGINAS` de `lib/escudo/contratos.ts`.
**Librerías ya instaladas:** `qrcode` (dibujar el QR), `html5-qrcode` (leer el QR con la cámara), Tailwind.

> Mientras el Rol 2 no termine la API, trabaja con un **cliente falso**: `lib/escudo/cliente/api.ts` exporta funciones (`crearOrden`, `obtenerOrden`, `aceptar`, `sincronizar`, `generarQr`, `liberar`, `rechazar`, `listarBancos`) que llaman a la API real, y `lib/escudo/cliente/falso.ts` responde con datos de ejemplo y cambios de estado en memoria. Elige cuál usar con `NEXT_PUBLIC_ESCUDO_FALSO=1` en tu `.env.local`. Al integrar, se apaga.

## Avisos de los Roles 1 y 2 (02:10, ya están listos para integrar)
- **Next.js de esta versión usa "Cache Components":** `export const dynamic` rompe el build. Si una página lee `params` o `searchParams`, envuelve esa parte en `<Suspense>`. Ejemplo que funciona: `app/escudo/simulador/pago/[pagoId]/page.tsx` (rama `escudo/pagos`).
- **La clave del comprador (`k`) no vuelve después de pagar:** Payku regresa a `/escudo/c/[codigo]` **sin** `?k=`. La pantalla del comprador debe guardar `k` en `localStorage` por código de orden y leerla de ahí si no viene en la URL.
- **Código del QR:** 8 letras o números, sin 0, O, 1, I ni L. El vendedor puede escribirlo con espacios o en minúsculas (el servidor lo limpia). Muestra el código en texto grande junto al QR.
- **La API real ya existe en la rama `escudo/ordenes`** (`app/api/escudo/ordenes/**`, respuestas `{ ok, data }` o `{ ok:false, error }`). Tu cliente real (`lib/escudo/cliente/api.ts`) debe seguir ese formato.

## Antes de escribir código
Que el `lector` lea en `node_modules/next/dist/docs/app/getting-started/`: `layouts-and-pages.md` y `server-and-client-components.md`. Esta versión de Next.js tiene cambios.

## Tareas (en orden)
1. **Diseño común** (`app/escudo/layout.tsx`, `components/escudo/`): tamaño celular (máximo ~420 px de ancho, centrado), letras grandes, colores sobrios, todo en español. Un componente de estado que muestre en qué paso va la orden (crear → aceptada → pagada y retenida → entregada → depositada).
2. **Pantalla 1 · Comprador crea el link** (`app/escudo/page.tsx`): título, monto, su RUT, su correo y el RUT del vendedor. Valida el RUT en el navegador con `rutEsValido`. Al crear, muestra el link del vendedor, un botón **"Enviar por WhatsApp"** (`https://wa.me/?text=` + mensaje codificado: "Te pago, pero protegido 🔒 Acepta aquí: <link>") y el link propio del comprador ("guarda este link para seguir tu compra").
3. **Pantalla 2 · Vendedor acepta** (`app/escudo/v/[codigo]/page.tsx`, estado CREATED): muestra qué le compran, el monto, la comisión y cuánto recibe. Pide correo y cuenta: titular, RUT (prellenado con su RUT, sin poder cambiarlo), banco (lista de `/api/escudo/bancos`), tipo y número. Botones Aceptar y Rechazar. Muestra los errores con palabras simples (CUENTA_NO_COINCIDE, LIMITE_C2C "pasa a Modo Pyme").
4. **Pantalla 3 · Comprador paga y ve su QR** (`app/escudo/c/[codigo]/page.tsx`):
   - PAYMENT_PENDING: botón **"Pagar protegido"** que abre `urlPago`; botón "Ya pagué" y consulta automática cada 3 segundos a `sincronizar`. Si llega PAGADOR_DISTINTO: "Este pago lo hizo otro RUT; la plata no se liberará".
   - FUNDED_ESCROW: "Tu plata está retenida. Muestra este QR solo cuando tengas el producto en la mano". Dibuja el QR del token (`qrcode`) y muestra también el código en texto. Botón "Generar otro QR" si expiró.
   - PAID_OUT: "Entrega confirmada".
5. **Pantalla 4 · Vendedor escanea y cobra** (`app/escudo/v/[codigo]/page.tsx`, estados PAYMENT_PENDING a PAID_OUT): mientras espera el pago, consulta cada 3 segundos. En FUNDED_ESCROW: botón **"Escanear QR"** (cámara con `html5-qrcode`) y campo **"o escribe el código"**. Al liberar, muestra el comprobante (neto, comisión, cuenta enmascarada, fecha).
6. **Prueba en el navegador:** `npm run dev`, abre dos ventanas en tamaño celular (comprador y vendedor) y recorre el flujo completo con el cliente falso. Anota en el estado lo que se vea mal.

## Plan B
- La cámara no funciona → solo el campo para escribir el código (la demo no depende de la cámara).
- El QR no se dibuja → mostrar el código en grande.
- Falta tiempo → primero las pantallas 1 y 4, que son las que se ven en la demo.

## Listo cuando
- [ ] Las 4 pantallas funcionan con el cliente falso en tamaño celular.
- [ ] Los errores de la sección 8 de `plan/PLAN.md` se ven con mensajes claros.
- [ ] `npm run build` sin errores; rama subida; estado en **LISTO PARA INTEGRAR**.
