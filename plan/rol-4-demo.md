# Rol 4 · Mercado, legal, pruebas y demo

**Lo hace:** el orquestador, en `main` (sin rama propia: es el único que sube a `main`) · **Estado:** `plan/estado/rol-4.md`
**Tus archivos:** `docs/escudo/**`, `pruebas/**`
Eres quien asegura que **ganamos con lo que se construye**: que la diferencia con la competencia se entienda, que no digamos nada ilegal o falso, y que la demo funcione frente al jurado.

## Rúbrica del jurado (no olvidarla)
Impacto 35 % · Creatividad 25 % · Funcionalidad 25 % · Complejidad técnica 15 %.
Creatividad es el punto débil (existen Trado, Pulga y Dily): todo tu trabajo apunta a que el jurado vea **por qué lo nuestro es distinto y mejor**.

## Tareas (en orden)

### A. Investigación de mercado (02:45–04:00) → `docs/escudo/mercado.md`
1. **Competencia a fondo:** que el `lector` lea las páginas de Trado (trado.cl), Pulga y Dily, y arma una tabla: precio, quién crea el link, cómo se libera la plata, si bloquea cuentas mula, si exige la cuenta al mismo RUT, si tiene límite C2C/Pyme, en qué se usa (marketplace, chat, en persona). Solo datos públicos, con su enlace.
2. **Tamaño del problema:** cifras con fuente de estafas en compraventas y transferencias en Chile (por ejemplo, las causas por fraude récord de 2025 y las estafas con comprobantes falsos; hay fuentes en `notas/Resultado del plan de ideas.md`).
3. ~~**Entrevistas en la hackatón**~~ **Descartadas por el equipo (2026-12-06):** se usan las cifras con fuente. Las preguntas quedan solo como referencia: 5 personas, 3 minutos cada una:
   - "¿Has comprado o vendido algo usado por WhatsApp, Instagram o Marketplace? ¿Cómo pagaste?"
   - "¿Te han estafado o casi? ¿Cómo?"
   - "¿Usarías un link donde la plata queda retenida hasta la entrega? ¿Pagarías 2,5 %?"
   - "¿Conoces Trado o Pulga?"
   Anota frases textuales (sin nombres completos ni datos personales). Una frase real vale oro en el pitch.
4. Cierra con 3 líneas: **por qué nosotros** frente a Trado.

### B. Revisión legal (04:00–04:45) → `docs/escudo/legal.md`
Con el `arquitecto` (Opus) y fuentes oficiales (Ley Chile, SII, CMF, Sernac), verifica cada afirmación del PDF y de `plan/PLAN.md` (sección 9). Para cada una: **confirmada / dudosa / falsa**, con enlace.
- Venta ocasional de un bien usado: ¿requiere inicio de actividades? ¿paga IVA?
- El "umbral SII de 50 abonos al mes de distintos remitentes": ¿qué ley es y qué dice exactamente?
- Ley Fintec 21.521: ¿qué significa no custodiar fondos si opera sobre un proveedor de pagos?
- Datos personales: qué datos pedimos y por qué.
Resultado: una lista de **frases que sí podemos decir** en el pitch y frases prohibidas.

### C. Datos y pruebas del flujo completo (04:45–05:15, y luego al integrar) → `pruebas/`
1. `pruebas/datos-prueba.ts`: 4 personas ficticias (comprador, vendedor, "estafador" y "vendedor habitual") con RUT válidos (usar `calcularDv` de `lib/escudo/rut.ts`), correos `@ejemplo.cl` y cuentas ficticias.
2. `pruebas/flujo-completo.test.ts`: usando `servicioOrdenes` (Rol 2) con el proveedor simulado (Rol 1), prueba el flujo feliz y los 5 ataques de `plan/PLAN.md`. Antes de la integración no va a funcionar: escríbelo según el contrato y márcalo con `describe.skip` hasta que el orquestador avise que está integrado.

### D. Demo y pitch (desde las 06:30) → `docs/escudo/demo.md`, `docs/escudo/pitch.md`
1. **Guion de demo (2 minutos):** dos ventanas lado a lado (comprador y vendedor):
   1. Comprador crea el link y lo "manda por WhatsApp".
   2. Vendedor acepta y registra su cuenta.
   3. Ataque 1: un "estafador" intenta pagar con otro RUT → bloqueado.
   4. Comprador paga → plata retenida.
   5. Se muestra el QR → vendedor lo escanea → comprobante de depósito.
   6. Ataque 2: se escanea de nuevo el mismo QR → no paga dos veces.
2. **Pitch** con la plantilla de `notas/Pitch.md` (el orquestador la actualiza con lo que escribas): problema con las cifras con fuente de `docs/escudo/mercado.md`, la diferencia con Trado, la demo, cómo funciona por dentro (máquina de estados, pagador fijo, candado contra doble pago) y qué sigue (Postgres, verificación de identidad, envíos).
3. **Ficha breve** (una página) para el jurado.
4. **Prueba final** en el computador de la entrega (07:30–08:00) y **video de respaldo** grabando la pantalla con el guion completo.

## Plan B
- Sin entrevistas (decisión del equipo) → el problema se cuenta con las cifras con fuente.
- Una afirmación legal no se puede confirmar → no se dice.

## Listo cuando
- [ ] `docs/escudo/mercado.md` y `docs/escudo/legal.md` completos y con fuentes.
- [ ] `pruebas/datos-prueba.ts` y `pruebas/flujo-completo.test.ts` escritos (activados tras la integración).
- [ ] Guion, pitch, ficha y video listos.
- [ ] Todo subido a `main` con `npm test` y `npm run build` en verde; estado en **LISTO PARA DEMO**.
