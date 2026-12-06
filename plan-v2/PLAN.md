# Plan v2 · Nivel 2 "Modo Pyme" del Escudo de Pago

Plan para que **José trabaje solo** la versión 2, por partes, con `/goal seguir plan v2` (o `/seguir-plan-v2`). **José es su propio orquestador:** él construye, él revisa y él decide si pasa a `main`.
Todo vive en la rama **`v2/nivel-2`**, en esta misma carpeta del proyecto (`C:\hack-infra-futuro`), y queda en el **pull request en borrador** hacia `main` (#1). Nada entra a `main` hasta que José lo pida.

- **Estado y avance:** `plan-v2/estado.md` (Claude lo actualiza en cada parte).
- **La idea original:** `docs/Especificacion_Proyecto_Para_Claude.pdf`, sección 3 "Nivel 2: Modo Pyme".
- **La versión 1 (no se rompe):** `plan/PLAN.md` y `lib/escudo/contratos.ts`.

---

## 1. Qué es el Nivel 2 (según el PDF)

Hoy (versión 1), cuando un vendedor supera el techo de venta ocasional (5 ventas o $1.000.000 al mes), la venta se bloquea con "pasa a Modo Pyme", pero no hay a dónde pasar. La versión 2 construye ese paso:

1. **Pantalla "Pasa a Modo Pyme"**, que se abre desde el aviso del límite.
2. **Inicio de actividades:** el vendedor declara razón social o nombre, RUT, giro y fecha de inicio. *Simulado: se valida el RUT, no se consulta al SII.*
3. **Verificación reforzada:** paso de "foto de verificación" con la cámara. *Simulado: la foto no se envía ni se guarda.*
4. **Nivel guardado por vendedor:** `C2C_OCASIONAL` o `PYME`.
5. **Links ilimitados:** un vendedor PYME no choca con el techo.
6. **Conciliación ("Mis ventas"):** ventas del mes, lo cobrado, la comisión y el neto, con descarga en CSV.
7. **Uso del techo visible:** en la pantalla del vendedor, "te quedan X ventas ocasionales este mes".

## 2. Reglas de oro: no romper la versión 1

1. **Interruptor:** todo lo nuevo se activa solo con `NEXT_PUBLIC_ESCUDO_V2=1` en `.env.local`. **Apagado, la app hace exactamente lo mismo que la versión 1.** Las rutas nuevas responden 404 con el interruptor apagado.
2. **Sumar, no reemplazar:** lo nuevo va en archivos nuevos. Los archivos de la versión 1 se tocan lo mínimo (un "enganche" chico) y siempre con el interruptor.
3. **No se tocan:** `lib/escudo/contratos.ts`, los archivos `*.test.ts` existentes ni `pruebas/flujo-completo.test.ts`. Solo se **agregan** pruebas nuevas.
4. **Datos aparte:** los vendedores se guardan en `.data/vendedores.json`. No cambia el formato de `.data/escudo.json`.
5. **Después de cada parte:** `npm test` (**todas** las pruebas, las de la versión 1 incluidas) y `npm run build` sin errores. Si algo de la versión 1 falla, se arregla antes de seguir o se deshace la parte.
6. **Git:** solo la rama `v2/nivel-2`. Nunca `main`, nunca las ramas `escudo/*`, nunca `push --force`. El pull request se queda **en borrador** y Claude **nunca lo une por su cuenta**: solo si José lo pide en el chat (por ejemplo "une la v2 a main"), con pruebas y compilación en verde.
7. **Nunca dinero real ni datos reales** (igual que la versión 1): modo `simulado`, RUT y datos ficticios de `pruebas/datos-prueba.ts`.
8. **Datos personales:** la foto de verificación nunca sale del navegador. No se guardan imágenes ni RUT completos en registros.

## 3. Archivos de la versión 2

| Qué | Dónde |
|---|---|
| Contrato v2 (tipos, rutas, reglas) | `lib/escudo/contratos-v2.ts` (nuevo) |
| Interruptor | `lib/escudo/v2/interruptor.ts` (nuevo) |
| Vendedores y su nivel | `lib/escudo/v2/vendedores.ts` (nuevo) |
| Reglas del Modo Pyme y conciliación | `lib/escudo/v2/pyme.ts` (nuevo) |
| API v2 | `app/api/escudo/v2/**` (nuevo) |
| Pantallas v2 | `app/escudo/pyme/**`, `app/escudo/ventas/**`, `components/escudo/v2/**`, `lib/escudo/cliente/v2.ts` (nuevos) |
| Pruebas v2 | `lib/escudo/v2/*.test.ts`, `pruebas/v2-modo-pyme.test.ts` (nuevos) |
| **Enganches en archivos v1** (mínimos) | `lib/escudo/ordenes/servicio.ts` (opción `esPyme`), `components/escudo/VistaVendedor.tsx` (enlaces y uso del techo) |

**Cómo se identifica al vendedor sin cuentas de usuario:** con la clave de su link de vendedor (`codigo` + `k` de cualquier orden donde él es el vendedor). Es la misma "llave" que ya usa la versión 1.

## 4. Las partes (en orden)

Cada parte termina con: pruebas y compilación en verde, commit, `git push origin v2/nivel-2` y `plan-v2/estado.md` al día.

### Parte 0 · Base
- `contratos-v2.ts`: `Nivel` (reusar el de la versión 1), `PerfilVendedor` (`rut`, `nivel`, `pyme?`: `nombreORazonSocial`, `rutContribuyente`, `giro`, `fechaInicioActividades`, `verificadoEn`, `metodoVerificacion: "simulado"`), `UsoDelMes` (`ventas`, `montoClp`, `limiteVentas`, `limiteMontoClp`, `quedanVentas`), `ResumenVentas`, errores nuevos (`YA_ES_PYME`, `DATOS_PYME_INVALIDOS`, `VERIFICACION_PENDIENTE`, `V2_APAGADA`) y la lista de rutas.
- `interruptor.ts`: `v2Activa()` lee `NEXT_PUBLIC_ESCUDO_V2 === "1"`.
- `vendedores.ts`: repositorio **sincrónico** en `.data/vendedores.json` (`obtener`, `guardar`), con archivo elegible para pruebas (como `repositorio.ts`).
- Pruebas: `vendedores.test.ts`.

### Parte 1 · Reglas del Modo Pyme (`pyme.ts`)
- `nivelDe(rut)` → `C2C_OCASIONAL` por defecto.
- `usoDelMes(rut, ordenes)` → cuántas ventas y monto lleva el mes (mismos estados que cuentan en la versión 1).
- `solicitarPyme(rut, datos)`: valida RUT del contribuyente (módulo 11), giro y fecha no futura. Guarda la solicitud **pendiente de verificación**.
- `verificarIdentidad(rut)`: marca `verificadoEn`, `metodoVerificacion: "simulado"` y pasa a `PYME`.
- `resumenVentas(rut, ordenes)`: lista y totales (monto, comisión, neto) del mes; `aCsv(resumen)`.
- Pruebas: `pyme.test.ts` (incluye: no se puede verificar sin solicitud; dos veces PYME → `YA_ES_PYME`).

### Parte 2 · Enganche en el límite (único cambio en la lógica de la versión 1)
- En `OpcionesServicio` de `servicio.ts`, agregar `esPyme?: (rut: string) => boolean` (por defecto, siempre `false`). En `revisarLimiteC2C`, si `esPyme(orden.vendedorRut)` → no aplicar el techo.
- En `crearServicioDeLaApp()`, pasar `esPyme` **solo si `v2Activa()`**.
- Prueba nueva `lib/escudo/v2/limite.test.ts`: sin `esPyme` la sexta venta sigue dando `LIMITE_C2C`; con vendedor PYME pasa.
- **Revisar con el `arquitecto` antes de construir** (toca la regla del negocio).

### Parte 3 · API v2 (`app/api/escudo/v2/**`)
Todas responden `{ ok, data | error }` como la versión 1, y 404 (`V2_APAGADA`) con el interruptor apagado:
- `GET  /api/escudo/v2/vendedor?codigo=&k=` → `{ perfil, uso }`
- `POST /api/escudo/v2/pyme/solicitar` `{ codigo, k, datos }` → `{ perfil }`
- `POST /api/escudo/v2/pyme/verificar` `{ codigo, k }` → `{ perfil }`
- `GET  /api/escudo/v2/ventas?codigo=&k=` → `ResumenVentas`
- `GET  /api/escudo/v2/ventas/csv?codigo=&k=` → archivo CSV
- La clave `k` debe ser la de **vendedor** de esa orden (si no, `CLAVE_INVALIDA`). Reusar `lib/escudo/ordenes/http.ts` para responder.

### Parte 4 · Pantallas del Modo Pyme
- `lib/escudo/cliente/v2.ts`: funciones que llaman a la API v2.
- `/escudo/pyme?codigo=&k=` (asistente en 3 pasos, tamaño celular, mismo diseño de `components/escudo/ui.tsx`):
  1. **Qué es Modo Pyme:** beneficios (ventas sin techo, conciliación) y lo que se pide. Aviso honesto: "En esta demo la verificación es simulada".
  2. **Inicio de actividades:** formulario con validación de RUT en el navegador.
  3. **Verificación reforzada (simulada):** vista de la cámara (`getUserMedia`) y botón "Tomar foto". La foto **no se envía**. Si no hay cámara, botón "Continuar sin cámara (demo)".
  4. **Listo:** "Ya eres Pyme" y botón "Volver a la venta" (al link del vendedor).
- Enganche en `VistaVendedor.tsx` (solo con `v2Activa()`): en el aviso `LIMITE_C2C`, botón **"Pasar a Modo Pyme"**; en la pantalla 2, línea "Te quedan X ventas ocasionales este mes" o la etiqueta "Pyme · sin límite".
- Las páginas leen `searchParams` dentro de `<Suspense>` (esta versión de Next.js lo exige, ver `app/escudo/c/[codigo]/page.tsx`).

### Parte 5 · Mis ventas (conciliación)
- `/escudo/ventas?codigo=&k=`: nivel (C2C o Pyme), uso del mes, totales (ventas, monto, comisión, neto) y la lista de órdenes con estado. Botón **"Descargar CSV"**.
- Enganche en `VistaVendedor.tsx` (solo con `v2Activa()`): enlace "Mis ventas" en el comprobante.

### Parte 6 · Prueba final y entrega
- `pruebas/v2-modo-pyme.test.ts`: 5 ventas → la sexta da `LIMITE_C2C` → solicitar Pyme → verificar → la sexta se acepta → el resumen cuadra.
- `npm test`, `npm run build` y `npx eslint` sobre los archivos v2: sin errores.
- **Prueba en el navegador** (`npm run dev`, http://localhost:3000, con `NEXT_PUBLIC_ESCUDO_V2=1`): recorrer el caso de arriba en dos ventanas tamaño celular.
- **Prueba con el interruptor apagado:** el flujo de la versión 1 sigue igual.
- Estado en **LISTO PARA REVISAR** y actualizar la descripción del pull request con lo que quedó.

## 5. Plan B (si una parte se traba más de 20 minutos)
- La cámara no funciona → solo el botón "Continuar sin cámara (demo)".
- El CSV da problemas → mostrar la tabla y quitar la descarga.
- El enganche del límite se complica → dejarlo y mostrar el Modo Pyme como pantalla aparte (la venta 6 seguiría bloqueada). Anotarlo.
- Si una parte rompe pruebas de la versión 1 y no se arregla en 20 minutos → `git restore` de esa parte y seguir con la siguiente.

## 6. Qué decir en el pitch (si la v2 pasa a `main`)
- "El Nivel 2 está construido como flujo: detecta la habitualidad, guía a Modo Pyme y concilia ventas".
- "La verificación de identidad y la consulta al SII están **simuladas** en la demo; en producción se harían con un proveedor de identidad y fuentes oficiales".
- No decir que validamos contra el SII ni que cumplimos la normativa: es orientación de diseño (ver `docs/escudo/legal.md`).
