# Plan v2 · Nivel 2 "Modo Pyme" y cumplimiento SII del Escudo de Pago

Plan para que **José trabaje solo** la versión 2, por partes, con `/goal seguir plan v2` (o `/seguir-plan-v2`). **José es su propio orquestador:** él construye, revisa y decide si pasa a `main`.
Todo vive en la rama **`v2/nivel-2`**, en esta misma carpeta del proyecto (`C:\hack-infra-futuro`), y queda en el **pull request en borrador #1** hacia `main`. Nada entra a `main` hasta que José lo pida.

- **Avance:** `plan-v2/estado.md` (Claude lo actualiza en cada parte).
- **La idea original:** `docs/Especificacion_Proyecto_Para_Claude.pdf`, sección 3 ("Nivel 1" y "Nivel 2: Modo Pyme").
- **Lo legal:** `docs/escudo/legal.md` y la sección 7 de este plan.
- **La versión 1 (no se rompe):** `plan/PLAN.md` y `lib/escudo/contratos.ts`.

---

## 1. Qué construye la versión 2

**Nivel 1 · Venta ocasional (se refuerza, sin sumar fricción)**
1. **Declaración "no necesito inicio de actividades":** una casilla en la pantalla del vendedor. *La ley la exige incluso para la venta ocasional* (art. 68 del Código Tributario, Ley 21.713).
2. **Uso del techo visible:** "te quedan X ventas ocasionales este mes". El techo de 5 ventas o $1.000.000 es una **regla nuestra**, no del SII.

**Nivel 2 · Modo Pyme (se construye completo, en versión demo)**
3. **Pantalla "Pasa a Modo Pyme"**, que se abre desde el aviso del límite.
4. **Inicio de actividades:** razón social o nombre, RUT, giro y fecha de inicio, con un enlace al trámite oficial en sii.cl. *Simulado: se valida el RUT, no se consulta al SII.*
5. **Certificado de cumplimiento tributario** (Res. Ex. SII 168/2025): consulta simulada de la situación tributaria (al día o no al día), al entrar a Modo Pyme y "revisión semestral".
6. **Verificación reforzada:** "foto de verificación" con la cámara. *Simulada: la foto nunca sale del navegador.*
7. **Nivel guardado por vendedor:** `C2C_OCASIONAL` o `PYME`.
8. **Links ilimitados:** un vendedor Pyme no choca con el techo.
9. **Si el vendedor Pyme no está al día:** la venta sigue, pero queda marcada como "anticipo de IVA pendiente". *La ley dice que la plataforma debe anticipar parte del IVA; el porcentaje aún no lo fija el SII, así que solo se marca y se informa, sin calcular montos.*
10. **"Mis ventas" (conciliación):** ventas del mes, monto, comisión y neto, con descarga en CSV.

**Plataforma · Informe al SII**
11. **Página de la plataforma (con clave):**
    - **Informe anual:** vendedores que declararon no necesitar inicio de actividades, con su cantidad de operaciones y monto acumulado.
    - **Nómina semestral:** CSV con cabeceras `RUT;DV`, el formato que pide el SII para la verificación masiva.
    - **Usuarios registrados**, que las plataformas también deben comunicar.

## 2. Reglas de oro: no romper la versión 1

1. **Interruptor:** todo lo nuevo se activa solo con `NEXT_PUBLIC_ESCUDO_V2=1` en `.env.local`. **Apagado, la app hace exactamente lo mismo que la versión 1.** Las rutas y páginas nuevas responden 404 con el interruptor apagado.
2. **Sumar, no reemplazar:** lo nuevo va en archivos nuevos. Los archivos de la versión 1 se tocan lo mínimo (los "enganches" de la sección 3) y siempre detrás del interruptor.
3. **`lib/escudo/contratos.ts`:** solo se permite **agregar** códigos de error nuevos a `CODIGOS_ERROR` (sin cambiar ni borrar nada). Todo lo demás de la v2 va en `lib/escudo/contratos-v2.ts`.
4. **No se tocan** los archivos `*.test.ts` existentes ni `pruebas/flujo-completo.test.ts`. Solo se **agregan** pruebas nuevas.
5. **Datos aparte:** vendedores y declaraciones en `.data/vendedores.json`. No cambia el formato de `.data/escudo.json`.
6. **Después de cada parte:** `npm test` (**todas** las pruebas, las de la versión 1 incluidas) y `npm run build` sin errores. Si algo de la versión 1 falla, se arregla antes de seguir o se deshace la parte.
7. **Git:** solo la rama `v2/nivel-2`. Nunca `main`, nunca las ramas `escudo/*`, nunca `push --force`. El pull request se queda **en borrador** y Claude **nunca lo une por su cuenta**: solo si José lo pide en el chat (por ejemplo "une la v2 a main"), con pruebas y compilación en verde.
8. **Nunca dinero real ni datos reales:** modo `simulado` o el **sandbox de Payku** (`des.payku.cl`, sin dinero real; el código se niega a usar producción) y RUT ficticios de `pruebas/datos-prueba.ts`. El SII, el certificado y la verificación de identidad son **simulados**, y así se dice en pantalla.
9. **Claves de Payku:** las pega **José** en `.env.local` (`PAYKU_PUBLIC_TOKEN`, `PAYKU_PRIVATE_TOKEN`). Claude nunca las escribe, nunca las muestra en pantalla y nunca las pone en código, commits, estado ni mensajes.
10. **Datos personales (Ley 19.628):** la foto nunca sale del navegador; no se guardan imágenes; en registros y pantallas la cuenta va enmascarada; la página de la plataforma exige clave.

## 3. Archivos de la versión 2

| Qué | Dónde |
|---|---|
| Contrato v2 (tipos, reglas, rutas) | `lib/escudo/contratos-v2.ts` (nuevo) |
| Errores nuevos (solo agregar) | `lib/escudo/contratos.ts` → `CODIGOS_ERROR` |
| Interruptor | `lib/escudo/v2/interruptor.ts` (nuevo) |
| Vendedores, nivel y declaraciones | `lib/escudo/v2/vendedores.ts` (nuevo) |
| SII simulado (situación tributaria) | `lib/escudo/v2/sii-simulado.ts` (nuevo) |
| Reglas del Modo Pyme, conciliación e informes | `lib/escudo/v2/pyme.ts`, `lib/escudo/v2/informes.ts` (nuevos) |
| API v2 | `app/api/escudo/v2/**` (nuevo) |
| Pantallas v2 | `app/escudo/pyme/**`, `app/escudo/ventas/**`, `app/escudo/plataforma/**`, `components/escudo/v2/**`, `lib/escudo/cliente/v2.ts` (nuevos) |
| Pruebas v2 | `lib/escudo/v2/*.test.ts`, `pruebas/v2-modo-pyme.test.ts` (nuevos) |
| Payku sandbox real (parte 8) | `lib/escudo/pagos/payku.ts`, `lib/escudo/pagos/DOCS-PAYKU.md` y pruebas nuevas en `lib/escudo/pagos/` (ajustes mínimos según lo que responda Payku de verdad) |
| Antifraude (parte 9) | `lib/escudo/v2/riesgo.ts`, `lib/escudo/v2/riesgo.test.ts`, `app/escudo/verificar/**`, `app/api/escudo/v2/verificar/**`, `app/api/escudo/v2/plataforma/alertas/**`, `components/escudo/v2/**` (nuevos) |
| **Enganches en archivos v1** (mínimos) | `lib/escudo/ordenes/servicio.ts` (opción `revisarVendedor`), `components/escudo/VistaVendedor.tsx` (casilla, uso del techo y enlaces), `lib/escudo/cliente/mensajes.ts` (mensajes de los errores nuevos), `.env.example` (variables nuevas). Desde la parte 8 y 9: `lib/escudo/ordenes/servicio.ts` (opción `revisarRiesgo` y conteo de intentos fallidos, igual que `revisarVendedor`), `components/escudo/VistaComprador.tsx` y `VistaVendedor.tsx` (frase de seguridad, aviso antiestafa y confirmación de identidad), indicador del modo de pago en la pantalla |

**Cómo se identifica al vendedor sin cuentas de usuario:** con la clave de su link de vendedor (`codigo` + `k` de una orden donde él es el vendedor). Es la misma "llave" que usa la versión 1.

## 4. Las partes (en orden)

Cada parte termina con: pruebas y compilación en verde, commit que empiece con "v2:", `git push origin v2/nivel-2` y `plan-v2/estado.md` al día.

### Parte 0 · Base
- `contratos-v2.ts`:
  - `PerfilVendedor`: `rut`, `nivel` (reusar `Nivel` de la v1), `declaracionNoObligado?` (`{ aceptadaEn, texto }`), `pyme?` (`nombreORazonSocial`, `rutContribuyente`, `giro`, `fechaInicioActividades`, `verificadoEn?`, `metodoVerificacion: "simulado"`), `cumplimiento?` (`{ estado: "AL_DIA" | "NO_AL_DIA", revisadoEn, semestre, metodo: "simulado" }`).
  - `UsoDelMes` (`ventas`, `montoClp`, `limiteVentas`, `limiteMontoClp`, `quedanVentas`), `ResumenVentas`, `InformeAnualSii` y `NominaSemestral`.
  - `TEXTO_DECLARACION`: "Declaro que vendo artículos propios y usados de forma esporádica, que no me dedico al comercio y que por eso no estoy obligado a dar inicio de actividades ante el SII."
  - La lista de rutas v2 (parte 3).
- `contratos.ts` (solo agregar a `CODIGOS_ERROR`): `DECLARACION_REQUERIDA: 400`, `DATOS_PYME_INVALIDOS: 400`, `YA_ES_PYME: 409`, `VERIFICACION_PENDIENTE: 409`, `V2_APAGADA: 404`. Agregar sus mensajes simples en `lib/escudo/cliente/mensajes.ts`.
- `interruptor.ts`: `v2Activa()` lee `NEXT_PUBLIC_ESCUDO_V2 === "1"`.
- `vendedores.ts`: repositorio **sincrónico** en `.data/vendedores.json` (`obtener`, `guardar`, `listar`), con archivo elegible para pruebas (como `lib/escudo/ordenes/repositorio.ts`).
- Pruebas: `vendedores.test.ts`.

### Parte 1 · Reglas del Nivel 1 y del Modo Pyme
- `sii-simulado.ts`: `consultarSituacion(rut)` → `AL_DIA`, salvo los RUT de una lista de demo marcados como `NO_AL_DIA` (agregar ahí a un vendedor ficticio nuevo, "Nicolás No-al-día"). Dice siempre `metodo: "simulado"`. **Nunca llama al SII real.**
- `pyme.ts`:
  - `nivelDe(rut)` → `C2C_OCASIONAL` por defecto.
  - `registrarDeclaracion(rut)`: guarda `aceptadaEn` y `TEXTO_DECLARACION`.
  - `usoDelMes(rut, ordenes)`: mismos estados que cuentan en la v1.
  - `solicitarPyme(rut, datos)`: valida RUT (módulo 11), giro no vacío y fecha no futura → `DATOS_PYME_INVALIDOS`. Si ya es Pyme → `YA_ES_PYME`.
  - `revisarCumplimiento(rut)`: usa `sii-simulado.ts` y guarda el resultado con el semestre (`2026-S2`).
  - `verificarIdentidad(rut)`: exige solicitud previa (si no, `VERIFICACION_PENDIENTE`), marca `verificadoEn` y pasa a `PYME`.
  - `requisitoParaVender(perfil, uso, monto)`: devuelve el error que corresponde (`DECLARACION_REQUERIDA` si es C2C sin declaración, `LIMITE_C2C` si es C2C y supera el techo) o nada si puede vender. Si es Pyme, nunca bloquea; si no está al día, devuelve el aviso `anticipoIvaPendiente: true`.
- Pruebas: `pyme.test.ts` y `sii-simulado.test.ts` (declaración, límite, solicitud inválida, verificación sin solicitud, Pyme al día, Pyme no al día).

### Parte 2 · Enganche en la venta (único cambio en la lógica de la versión 1)
- **Consultar al `arquitecto` antes de construir** (toca la regla del negocio).
- En `OpcionesServicio` de `servicio.ts`, agregar `revisarVendedor?: (orden, delMes) => void`, que puede lanzar `ErrorEscudo`. **Si viene, reemplaza a `revisarLimiteC2C`; si no viene, todo sigue exactamente igual que en la v1.**
- En `crearServicioDeLaApp()`, pasar `revisarVendedor` **solo si `v2Activa()`**, usando `requisitoParaVender`.
- Prueba nueva `lib/escudo/v2/venta.test.ts`: sin la opción, la sexta venta sigue dando `LIMITE_C2C`; con la opción, un C2C sin declaración da `DECLARACION_REQUERIDA`, un C2C con declaración vende hasta el techo y un Pyme vende sin límite.

### Parte 3 · API v2 (`app/api/escudo/v2/**`)
Todas responden `{ ok, data | error }` como la v1 (reusar `lib/escudo/ordenes/http.ts`) y `V2_APAGADA` (404) con el interruptor apagado. La clave `k` debe ser la de **vendedor** de esa orden (si no, `CLAVE_INVALIDA`).
- `GET  /api/escudo/v2/vendedor?codigo=&k=` → `{ perfil, uso }`
- `POST /api/escudo/v2/declaracion` `{ codigo, k }` → `{ perfil }`
- `POST /api/escudo/v2/pyme/solicitar` `{ codigo, k, datos }` → `{ perfil }`
- `POST /api/escudo/v2/pyme/cumplimiento` `{ codigo, k }` → `{ perfil }` (consulta simulada)
- `POST /api/escudo/v2/pyme/verificar` `{ codigo, k }` → `{ perfil }`
- `GET  /api/escudo/v2/ventas?codigo=&k=` → `ResumenVentas`, y `GET /api/escudo/v2/ventas/csv?codigo=&k=` → CSV
- `GET  /api/escudo/v2/plataforma/informe-anual?clave=` → CSV · `GET /api/escudo/v2/plataforma/nomina?clave=` → CSV `RUT;DV` · `GET /api/escudo/v2/plataforma/usuarios?clave=` → CSV
  - `clave` debe ser igual a `ESCUDO_ADMIN_CLAVE` de `.env.local` (agregar la variable vacía a `.env.example`; José pone el valor). Sin clave o distinta → `CLAVE_INVALIDA`.

### Parte 4 · Pantallas del vendedor (Nivel 1 reforzado y Modo Pyme)
- `lib/escudo/cliente/v2.ts`: funciones que llaman a la API v2.
- **Enganche en `VistaVendedor.tsx`** (solo con `v2Activa()`):
  - En la pantalla 2, si es C2C: la **casilla de declaración** con `TEXTO_DECLARACION`. Al aceptar, primero se guarda la declaración y después se acepta. Debajo: "Te quedan X ventas ocasionales este mes". Si es Pyme: la etiqueta "Pyme · sin límite".
  - En el aviso `LIMITE_C2C`: botón **"Pasar a Modo Pyme"**.
- `/escudo/pyme?codigo=&k=`: asistente en 4 pasos, tamaño celular, con el diseño de `components/escudo/ui.tsx`. Las páginas leen `searchParams` dentro de `<Suspense>`, como exige esta versión de Next.js (ver `app/escudo/c/[codigo]/page.tsx`).
  1. **Qué es Modo Pyme:** beneficios (ventas sin techo, conciliación) y lo que se pide. Aviso: "En esta demo, el SII y la verificación de identidad son simulados".
  2. **Inicio de actividades:** formulario y enlace al trámite oficial en sii.cl ("¿Aún no lo tienes? Hazlo gratis en el SII").
  3. **Certificado de cumplimiento:** botón "Consultar mi situación tributaria (simulado)". Si está al día, ✅ y sigue. Si no, aviso claro: "Puedes vender, pero la plataforma deberá anticipar parte del IVA de tus ventas hasta que te pongas al día".
  4. **Verificación reforzada (simulada):** vista de la cámara (`getUserMedia`) y "Tomar foto"; la foto **no se envía**. Sin cámara: "Continuar sin cámara (demo)".
  - Final: "Ya eres Pyme" y botón "Volver a la venta".

### Parte 5 · Mis ventas (conciliación)
- `/escudo/ventas?codigo=&k=`: nivel (C2C o Pyme), declaración o certificado vigente, uso del mes, totales (ventas, monto, comisión, neto), la lista de órdenes con su estado y la marca "anticipo de IVA pendiente" si corresponde. Botón **"Descargar CSV"**.
- Enganche en `VistaVendedor.tsx` (solo con `v2Activa()`): enlace "Mis ventas" en el comprobante.

### Parte 6 · Informe de la plataforma al SII
- `informes.ts`:
  - `informeAnual(año)`: vendedores con declaración, cantidad de operaciones pagadas y monto acumulado del año.
  - `nominaSemestral()`: vendedores con relación vigente, en CSV con cabeceras `RUT;DV`.
  - `usuariosRegistrados()`: lista de vendedores con su nivel.
  - Pruebas: `informes.test.ts`.
- `/escudo/plataforma?clave=`: página simple (escritorio está bien) con los tres informes, sus botones de descarga y el texto "Informe para el SII según el art. 68 del Código Tributario (formato de demo)". Sin clave válida → "Acceso solo para la plataforma".

### Parte 7 · Prueba final y entrega
- `pruebas/v2-modo-pyme.test.ts`: C2C sin declaración → `DECLARACION_REQUERIDA`; con declaración → vende 5; la sexta → `LIMITE_C2C`; solicitar Pyme → certificado → verificar → la sexta se acepta; un Pyme no al día vende con la marca de anticipo; los informes cuadran.
- `npm test`, `npm run build` y `npx eslint` sobre los archivos v2: sin errores.
- **Prueba en el navegador** (`npm run dev`, http://localhost:3000, con `NEXT_PUBLIC_ESCUDO_V2=1`): recorrer el caso de arriba en dos ventanas tamaño celular y abrir la página de la plataforma.
- **Prueba con el interruptor apagado:** el flujo de la versión 1 sigue igual y las rutas v2 dan 404.
- Estado en **LISTO PARA REVISAR** y actualizar la descripción del pull request #1 (casillas de lo que quedó).

---

## 4b. Fase 2 · Mejoras de la auditoría (partes 8 y 9, aprobadas por José el 2026-12-06)
Vienen de la auditoría (nota 6,9/10). Meta: subir Funcionalidad y Complejidad con Payku real, y cerrar los huecos de "enlace fraudulento", "triangulación" y "operaciones sospechosas". **Nota estimada al terminar: ≈ 7,9** (≈ 7,7 si la retención de Payku queda simulada).

### Parte 8 · Payku sandbox real
El cliente ya existe (`lib/escudo/pagos/payku.ts`) pero nunca se probó con claves reales. **No se reconstruye: se conecta, se prueba y se ajusta.**
1. **Claves (lo hace José):** si `.env.local` no tiene `PAYKU_PUBLIC_TOKEN` y `PAYKU_PRIVATE_TOKEN`, Claude **para y le pide a José** que las saque del panel de Payku sandbox y las pegue. Revisar que existan **sin mostrarlas** (solo "están / faltan"). Mientras faltan, se avanza con la parte 9 y se vuelve aquí.
2. **Prueba real:** `ESCUDO_PRUEBA_SANDBOX=1 npx vitest run lib/escudo/pagos/sandbox.test.ts` → lista bancos y crea un cobro de $1.000.
3. **Pago de prueba:** José abre el link de pago de Payku y paga con los datos de prueba de `DOCS-PAYKU.md` (tarjeta de prueba o RUT 11.111.111-1 / 123). Revisar que la consulta del cobro traiga el **estado** y el **RUT de quien pagó** (de eso depende el anti-mula).
4. **Venta completa en la app** con `ESCUDO_PAYKU_MODO=sandbox`: crear → aceptar → pagar en Payku → sincronizar → QR → liberar. Ajustar nombres de campos y estados según las respuestas reales; anotar lo confirmado en `DOCS-PAYKU.md` (sección "POR CONFIRMAR").
5. **Retención y depósito:** José pregunta en el stand si la cuenta tiene **escrow** habilitado.
   - Con escrow: liberar con `POST /api/escrow` y depositar con `/api/wallet/payout` (montos de prueba $1.000, $2.000 o $3.000 se aprueban solos).
   - **Sin escrow (modo híbrido):** el cobro va **real por Payku**; la retención y el depósito siguen simulados y la pantalla lo dice con honestidad. Variable nueva `ESCUDO_PAYKU_RETENCION=simulada|payku` (por defecto `simulada`).
6. **Trazabilidad:** guardar en el historial de la orden el id de Payku de cada paso (cobro, liberación, depósito) y mostrar en pantalla si el pago va por "Payku sandbox" o "Simulado".
7. **Respaldo de demo:** cambiar `ESCUDO_PAYKU_MODO=simulado` vuelve todo al simulador en segundos. Las pruebas automáticas siguen usando el simulador (sin red).
8. **Listo cuando:** una venta completa pasó por Payku sandbox (o en modo híbrido, anotado), `npm test` y `npm run build` en verde, y `DOCS-PAYKU.md` dice qué quedó confirmado.

### Parte 9 · Antifraude (todo detrás del interruptor v2)
1. **Enlace fraudulento:**
   - **Frase de seguridad por orden** (ej. "LORO-AZUL-42"), calculada a partir del código de la orden con una clave del servidor; comprador y vendedor ven la misma. "Si no coincide, el link es falso."
   - **Verificador de links** `/escudo/verificar` (+ `GET /api/escudo/v2/verificar?codigo=`): pegar un link o código y ver si es real, con monto, estado y RUT enmascarados (••.•••.432-7). Nunca muestra claves ni datos completos.
   - **Aviso fijo** en la pantalla del vendedor: "El Escudo nunca te pide tu clave del banco ni que pagues para recibir".
   - El botón de pago solo abre `des.payku.cl` o el simulador de esta app (lista permitida).
2. **Triangulación:** antes de mostrar el QR, el comprador ve "El vendedor es Vicente V., RUT termina en 432-7. ¿Es la persona que tienes enfrente?". Si responde **No**, no se muestra el QR, queda registrado en el historial y suma riesgo.
3. **Operaciones sospechosas** (`lib/escudo/v2/riesgo.ts`, funciones puras + pruebas):
   - Señales: muchas órdenes en 1 hora del mismo comprador o vendedor; monto alto para un vendedor sin ventas pagadas; intentos de pago con otro RUT (`PAGADOR_DISTINTO`); QR o claves equivocados; el mismo par comprador–vendedor repetido (posible ciclo); "No es la persona" en la entrega.
   - Resultado: **bajo / medio / alto** con la lista de motivos. Medio → aviso en pantalla. Alto → no se puede aceptar la venta (error nuevo `RIESGO_ALTO`, solo se **agrega** a `CODIGOS_ERROR`).
   - **Límite de intentos:** 5 QR o claves equivocados → la orden queda bloqueada 15 minutos (error nuevo `DEMASIADOS_INTENTOS`).
   - **Panel "Alertas de fraude"** en `/escudo/plataforma` (`GET /api/escudo/v2/plataforma/alertas`, con la clave de la plataforma).
4. **Pruebas y demo:** `riesgo.test.ts` y dos ataques nuevos en `pruebas/v2-antifraude.test.ts`: "link falso" (el verificador lo rechaza) y "ráfaga de órdenes" (riesgo alto, venta bloqueada). Con el interruptor apagado, nada de esto existe y la v1 queda igual.
5. **Listo cuando:** todo lo anterior funciona en el navegador (dos ventanas celular), `npm test` y `npm run build` en verde, y con la v2 apagada las rutas nuevas dan 404.

## 5. Plan B (si una parte se traba más de 20 minutos)
- La cámara no funciona → solo el botón "Continuar sin cámara (demo)".
- El CSV da problemas → mostrar la tabla y quitar la descarga.
- El enganche de la venta se complica → dejar la declaración y el Modo Pyme como pantallas aparte (la sexta venta seguiría bloqueada). Anotarlo.
- La página de la plataforma se complica → dejar solo las rutas CSV de la parte 3.
- Payku sandbox no responde o faltan claves a la hora de la demo → `ESCUDO_PAYKU_MODO=simulado` y decirlo con honestidad.
- Payku no tiene escrow → modo híbrido (cobro real, retención simulada). Anotarlo.
- La frase de seguridad o el verificador se complican → dejar solo el aviso fijo antiestafa y el RUT enmascarado.
- El puntaje de riesgo se complica → dejar solo el límite de intentos y el bloqueo por ráfaga de órdenes.
- Si una parte rompe pruebas de la versión 1 y no se arregla en 20 minutos → `git restore` de esa parte y seguir con la siguiente.

## 6. Qué decir en el pitch (si la v2 pasa a `main`)
- "**Nivel 1:** vendes algo tuyo sin trámites; solo declaras con un clic que es una venta ocasional, como pide la ley."
- "**Nivel 2:** si empiezas a vender seguido, te acompañamos a formalizarte: inicio de actividades, certificado del SII y verificación reforzada. Y te damos conciliación de tus ventas."
- "Cumplimos el **art. 68 del Código Tributario** desde el diseño: pedimos la declaración o el inicio de actividades, revisamos el cumplimiento y generamos el informe para el SII."
- "En la demo, la consulta al SII y la verificación de identidad son **simuladas**; en producción se conectan a la API del SII (Res. 117/2025) y a un proveedor de identidad."
- "**Pagos reales por Payku** (sandbox en la demo) y **antifraude**: frase de seguridad contra links falsos, confirmación de identidad en la entrega contra la triangulación y puntaje de riesgo contra operaciones sospechosas."
- No decir: "validamos con el SII", "cumplimos toda la normativa" ni "evitas que te reporten".

## 7. Base legal (resumen; detalle en `docs/escudo/legal.md`)
- **Art. 68 del Código Tributario** (inciso 12, Ley 21.713) y **Res. Ex. SII N°168 de 2025** (vigente desde el 2-3-2026): los proveedores de medios de pago, respecto de quienes contratan sus servicios, y las **plataformas digitales de intermediación**, respecto de quienes ofrecen productos, deben exigir inicio de actividades o la declaración de no requerirlo, verificar el cumplimiento tributario al contratar y cada semestre (enero y julio), informar anualmente a quienes declararon no requerirlo (operaciones y monto) y comunicar los usuarios registrados. A quien no está al día, deben anticiparle parte del IVA (porcentaje por resolución futura). Fuente: https://www.sii.cl/normativa_legislacion/resoluciones/2025/reso168.pdf
- **Por qué nos toca a nosotros y no a Payku:** quien contrata a Payku es la plataforma; los vendedores ofrecen sus productos en nuestra plataforma. *Pendiente de confirmar con un abogado tributario.*
- **Excepción del Nivel 1:** quien vende artículos usados y no se dedica al comercio no necesita inicio de actividades, pero igual debe declararlo. Fuente: https://www.sii.cl/destacados/ley_cumplimiento_obligaciones_tributarias/quienes_deben_inicio.html
