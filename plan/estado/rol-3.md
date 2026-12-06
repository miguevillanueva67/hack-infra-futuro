# Estado · Rol 3 · Pantallas

**Rama:** `escudo/pantallas` · **Persona:** José (jjrv32) · **Última actualización:** 2026-12-06 02:15

**Situación:** LISTO PARA INTEGRAR
<!-- Opciones: SIN EMPEZAR · TRABAJANDO · BLOQUEADO · LISTO PARA INTEGRAR · LISTO PARA DEMO -->

## Hecho
- **Cliente** (`lib/escudo/cliente/`): `api.ts` (API real del contrato), `falso.ts` (imita la API en el navegador con localStorage, así la ventana del comprador y la del vendedor comparten la orden), `index.ts` (elige con `NEXT_PUBLIC_ESCUDO_FALSO=1`), `useOrden.ts` (consulta cada 3 s; en PAYMENT_PENDING usa `sincronizar`), `mensajes.ts` (errores en palabras simples). Pruebas: `falso.test.ts`.
- **Diseño común** (`app/escudo/layout.tsx`, `components/escudo/ui.tsx`, `Pasos.tsx`): tamaño celular (máx. 420 px), barra de pasos crear → aceptada → pagada y retenida → entregada → depositada. Etiqueta "Modo prueba" cuando se usa el cliente falso.
- **Pantalla 1** `/escudo`: formulario con validación de RUT en el navegador, aviso de mismo RUT, link del vendedor, botón "Enviar por WhatsApp", "Copiar mensaje" y link propio del comprador.
- **Pantalla 2** `/escudo/v/[codigo]` (CREATED): resumen con comisión y neto, cuenta con RUT prellenado y bloqueado, bancos desde `listarBancos`, Aceptar / Rechazar. Un enlace "La cuenta está a nombre de otra persona" desbloquea el RUT para **mostrar el ataque CUENTA_NO_COINCIDE en la demo**.
- **Pantalla 3** `/escudo/c/[codigo]`: "Pagar protegido" (abre `urlPago`), "Ya pagué", aviso PAGADOR_DISTINTO; en FUNDED_ESCROW botón "Ya tengo el producto: mostrar QR", QR dibujado + código en texto + cuenta regresiva + "Generar otro QR"; PAID_OUT "Entrega confirmada". Botón "Anular compra" antes del pago.
- **Pantalla 4** `/escudo/v/[codigo]`: espera de pago (avisa si otro RUT intentó pagar), "Escanear QR" con cámara (`html5-qrcode`) y campo "o escribe el código", comprobante (neto, comisión, cuenta enmascarada, fecha, id). Sección "¿Te muestran el QR otra vez?" para **mostrar en la demo que el segundo escaneo no paga de nuevo**.
- Prueba en el navegador (dos pestañas tamaño celular, cliente falso): flujo completo OK y se ven bloqueados MISMO_RUT, CUENTA_NO_COINCIDE, PAGADOR_DISTINTO y el QR repetido. LIMITE_C2C cubierto por prueba automática (usa el mismo aviso en pantalla, como "Pasa a Modo Pyme").

## En curso
- Nada. Disponible para arreglos al integrar.

## Bloqueos
- Ninguno.

## Necesito del orquestador
- **Al integrar:** quitar `NEXT_PUBLIC_ESCUDO_FALSO=1` de `.env.local` para usar la API real.
- **Token del QR (Rol 2):** que sea corto y sin espacios (ej. 8 caracteres de A-Z y 2-9, sin letras confusas) para que se pueda dictar y escribir a mano. La pantalla quita los espacios de lo que escribe el vendedor y lo manda tal cual.
- **Links (Rol 2):** `linkComprador` / `linkVendedor` pueden venir relativos (`/escudo/...`) o completos; la pantalla acepta los dos.
- **Rol 1:** el cliente falso usa `urlPago = "falso:..."` y su propio simulador dentro de la pantalla 3. Con la API real, el botón "Pagar protegido" navega a `urlPago` (el simulador del Rol 1 o Payku sandbox) y al volver la pantalla consulta sola.
- Opcional: enlazar `app/page.tsx` a `/escudo` (archivo del orquestador).

## Última prueba
- `npm test`: 10 pruebas OK (2026-12-06 02:14)
- `npm run build`: OK (2026-12-06 02:14)
- `eslint` en mis archivos: sin errores

## Decisiones y Plan B usados
- Las páginas leen `params` y `searchParams` dentro de `<Suspense>` (lo exige esta versión de Next.js para compilar).
- El QR solo se genera cuando el comprador pulsa "Ya tengo el producto" (así no expira antes de la entrega).
- Plan B ya incluido: si la cámara falla, el campo para escribir el código siempre está visible.
