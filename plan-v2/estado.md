# Estado · Plan v2 (Modo Pyme y cumplimiento SII)

**Rama:** `v2/nivel-2` · **Carpeta:** `C:\hack-infra-futuro` · **Persona:** José (jjrv32)
**Pull request:** #1 (en borrador) · **Última actualización:** 2026-12-06

**Situación:** LISTO PARA REVISAR
<!-- Opciones: SIN EMPEZAR · TRABAJANDO · BLOQUEADO · LISTO PARA REVISAR -->

## Partes
- [x] Parte 0 · Base (contrato v2, errores nuevos, interruptor, vendedores)
- [x] Parte 1 · Reglas del Nivel 1 y del Modo Pyme (declaración, SII simulado)
- [x] Parte 2 · Enganche en la venta
- [x] Parte 3 · API v2
- [x] Parte 4 · Pantallas del vendedor (casilla de declaración y Modo Pyme)
- [x] Parte 5 · Mis ventas (conciliación)
- [x] Parte 6 · Informe de la plataforma al SII
- [x] Parte 7 · Prueba final y entrega

### Fase 2 · Mejoras de la auditoría (aprobadas 2026-12-06; nota 6,9 → meta ≈ 7,9)
- [x] Parte 8 · Payku sandbox real (probada 2026-12-06 en modo híbrido: cobro real, retención simulada)
- [x] Parte 9 · Antifraude (link falso, triangulación, operaciones sospechosas)

## Hecho
- Parte 0: `contratos-v2.ts` (perfil, declaración, Pyme, cumplimiento, resúmenes, rutas), 5 errores nuevos agregados a `contratos.ts` (sin cambiar los existentes) con sus mensajes, `v2/interruptor.ts`, `v2/vendedores.ts` (archivo `.data/vendedores.json`) y sus pruebas. Variables nuevas en `.env.example`.
- Parte 1: `v2/sii-simulado.ts` (situación tributaria simulada; vendedor ficticio "Nicolás No-al-día"; semestres) y `v2/pyme.ts` (declaración, uso del mes, techo, solicitud Pyme validada, cumplimiento, verificación, anticipo de IVA pendiente, "Mis ventas" y CSV seguro contra fórmulas). Pruebas en `pyme.test.ts`.
- Parte 2: enganche mínimo en `ordenes/servicio.ts`: opción `revisarVendedor` (si no viene, se usa el techo de la v1 tal cual); la app la pasa solo con `NEXT_PUBLIC_ESCUDO_V2=1` (`v2/app.ts`). Prueba `venta.test.ts`: sin v2 todo igual; con v2 se exige declaración y un Pyme vende sin techo. Diseño revisado en la sesión principal (sin subagente): la revisión es sincrónica y queda dentro del candado de `aceptar`.
- Parte 3: API v2 del vendedor en `app/api/escudo/v2/` (vendedor, declaracion, pyme/solicitar, pyme/cumplimiento, pyme/verificar, ventas, ventas/csv) con `lib/escudo/v2/http.ts` (interruptor → V2_APAGADA, vendedor por su link, clave de plataforma, CSV con BOM). Probada en vivo: clave de comprador → CLAVE_INVALIDA; aceptar sin declaración → DECLARACION_REQUERIDA; con declaración → acepta; Pyme inválido y verificación sin pasos → errores claros; CSV descarga. Las rutas de la plataforma se hacen en la parte 6 junto con los informes.
- Parte 4: casilla de declaración y uso del mes en la venta, botón Pasar a Modo Pyme y asistente /escudo/pyme (datos, situación tributaria y cámara simulados; la foto no sale del navegador).
- Parte 5: página /escudo/ventas (nivel, declaración o situación tributaria, uso del mes, totales, órdenes con marca de anticipo de IVA y Descargar CSV) y enlace Mis ventas bajo el comprobante.
- Parte 6: informes.ts (informe anual, nómina RUT;DV y usuarios, con pruebas), rutas /api/escudo/v2/plataforma/* y página /escudo/plataforma. La clave se escribe en la página y viaja en el encabezado x-clave-plataforma, no en la dirección web (para que no quede en registros).
- Parte 7: prueba final pruebas/v2-modo-pyme.test.ts (Nivel 1 → techo → Pyme, Pyme no al día con anticipo de IVA, informes cuadran); navegador con la v2 encendida y apagada; con la v2 apagada /escudo/pyme, /escudo/ventas y /escudo/plataforma dan 404 (se corrigió: antes daban 200).
- Parte 9: antifraude detrás del interruptor: riesgo.ts (puntaje bajo/medio/alto que solo cuenta compras pagadas, para que órdenes falsas no inflen señales), antifraude.ts (señales en .data/antifraude.json, bloqueo de QR tras 5 fallos en 15 min, RIESGO_ALTO al aceptar), frase de seguridad por orden, verificador público /escudo/verificar (no regala la frase, solo dice si coincide; límite por IP), aviso antiestafa al vendedor, confirmación de identidad antes del QR (contra triangulación; solo con plata retenida), botón de pago solo hacia Payku o el simulador, y Alertas de fraude en /escudo/plataforma. Diseño revisado por el arquitecto (7 ajustes aplicados).
- Parte 8 (Plan B): modo híbrido `lib/escudo/pagos/hibrido.ts` (cobro real por Payku, retención y depósito simulados) con `ESCUDO_PAYKU_RETENCION=simulada|payku`, indicador "Cobro / Retención" en pantalla, ids del cobro, la liberación y el depósito en el historial, y pruebas (`hibrido.test.ts`). El cliente Payku sandbox ya existía (`payku.ts`, probado con fetch simulado).

## En curso
- Nada. Parte 8 probada con Payku sandbox real (órdenes ESC-GNYPYP: pago y anulación con devolución; ESC-XE8TU3: pago, QR y depósito de $975).

## Bloqueos
- La cuenta de Payku no tiene escrow ("your account is not escrow"): la retención sigue simulada. Si Payku lo habilita: `ESCUDO_PAYKU_RETENCION=payku`. Payku sí entrega el RUT de quien paga.

## Última prueba
- Fase 2, 2026-12-06 04:20 · 97 pruebas OK + 1 omitida; con la v2 apagada las rutas nuevas (verificar, seguridad, entrega, alertas) dan 404 y la pantalla del comprador es la de la v1.
- Parte 9: 2026-12-06 04:10 · 95 pruebas OK + 1 omitida, eslint limpio, build OK; navegador: frase igual en comprador y vendedor, confirmación de identidad con No → aviso y alerta registrada, verificador con frase correcta.
- Parte 7: 2026-12-06 03:50 · 78 pruebas OK + 1 omitida, eslint limpio, build OK; v2 encendida: declaración, asistente Pyme, Mis ventas y plataforma OK; v2 apagada: v1 igual y rutas v2 en 404.
- Parte 6: 2026-12-06 03:41 · 75 pruebas OK + 1 omitida, build OK; en modo producción: sin clave → Acceso solo para la plataforma; con clave → informes y CSV.
- Parte 5: 2026-12-06 03:37 · 72 pruebas OK + 1 omitida, build OK; navegador: Mis ventas se ve en celular y el CSV descarga.
- Parte 4: 2026-12-06 03:33 · 72 pruebas OK + 1 omitida, build OK; navegador: asistente completo hasta Ya eres Pyme y la venta muestra sin límite.
- Parte 3: `npm test` 72 OK + 1 omitida; `npm run build` OK; eslint sin errores; API probada en vivo
- Parte 2: `npm test` 72 OK + 1 omitida; `npm run build` OK; eslint sin errores
- Parte 1: `npm test` 69 OK + 1 omitida; `npm run build` OK; eslint sin errores
- Parte 0: `npm test` 60 OK + 1 omitida; `npm run build` OK
- Base de partida (main 814b238): `npm test` 58 OK + 1 omitida; `npm run build` OK
- Versión 1 con interruptor apagado: probada en la parte 7 (v1 igual, rutas v2 en 404)

## Decisiones y Plan B usados
- 2026-12-06 · **Parte 8, Plan B propuesto (NO aprobado aún por José):** no hubo claves del sandbox de Payku durante el /goal, así que la parte 8 se marca con lo preparado y la demo sigue en modo simulado (decirlo con honestidad en el pitch). **Para hacer la prueba real cuando haya claves:** (1) José pega `PAYKU_PUBLIC_TOKEN` y `PAYKU_PRIVATE_TOKEN` en `.env.local`; (2) `$env:ESCUDO_PRUEBA_SANDBOX=1; npx vitest run lib/escudo/pagos/sandbox.test.ts`; (3) José paga el cobro de $1.000 en la página de Payku con los datos de prueba de `DOCS-PAYKU.md`; (4) `ESCUDO_PAYKU_MODO=sandbox` en `.env.local` y venta completa en el navegador; (5) si Payku confirma escrow, `ESCUDO_PAYKU_RETENCION=payku`.
- 2026-12-06 · Parte 9: la clave de un link no se bloquea por intentos (tiene 192 bits y bloquearla dejaría que un tercero deje sin acceso al dueño); solo se cuenta en memoria. El verificador público no muestra la frase, solo dice si coincide.
