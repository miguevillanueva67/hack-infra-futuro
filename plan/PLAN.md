# Plan Renato: Escudo de Pago Protegido

Plan de trabajo para los 4 integrantes. Lo lee Claude Code en cada computador cuando alguien escribe **`/goal seguir plan renato`** (o `/seguir-plan-renato`).

- **La idea completa** está en `docs/Especificacion_Proyecto_Para_Claude.pdf` (de Renato).
- **El acuerdo técnico** entre los roles está en `lib/escudo/contratos.ts`.
- **Tu tarea** está en `plan/rol-N-*.md`. **Tu avance** se anota en `plan/estado/rol-N.md`.
- **Lo que hace el computador orquestador** está en `plan/ORQUESTADOR.md`.

---

## 0. Estado actual (2026-12-06, 07:20) · lo primero que hay que leer
- **Todo está en `main`**: Roles 1, 2 y 3 + la **versión 2 de José** (Modo Pyme, informes SII, antifraude, devoluciones, diseño nuevo y túnel público). La v2 es la única versión: ya no hay interruptor. Plan de la v2 en `plan-v2/`.
- **Payku sandbox probado de punta a punta** (Miguel 05:33, Renato 07:15): bancos reales, cobro real con `payer_rut` y pago al vendedor con firma OK. **La cuenta NO tiene retención (escrow)**: Payku responde "your account is not escrow". Por eso se usa el **modo híbrido** (`ESCUDO_PAYKU_RETENCION=simulada`): cobro real, retención y depósito simulados.
- **Pruebas:** 107 en verde, build y lint OK. Flujo completo y los 5 ataques comprobados en este computador (modo simulado).
- **Ojo en el guion:** el antifraude nuevo suma señales. Si la misma compradora hace el ataque de cuenta mula y después compra 3 veces al mismo vendedor, sale **RIESGO_ALTO** antes del límite. Mostrar el **límite C2C con otra compradora** o antes del ataque 1, y borrar `.data/` antes de cada ensayo.
- **Falta:** guion de demo, pitch, video de respaldo, ensayo y elegir el modo de pago de la demo (simulado o híbrido con Payku).

## 1. La idea en 30 segundos

En una compraventa por WhatsApp o Instagram con entrega en persona, **el comprador crea un link de pago protegido** y se lo manda al vendedor. El vendedor acepta y registra su cuenta (a su mismo RUT). El comprador paga por Payku y **la plata queda retenida**. Al juntarse, el comprador muestra un **QR**; el vendedor lo escanea y la plata le llega a su banco.

Track 03 · Fintech y Dinero (sponsor Payku): "pagos entre personas" y "fraude y estafas".

## 2. Competencia y cómo nos diferenciamos (decirlo en el pitch, no esconderlo)

Ya existen **Trado** (pago protegido entre personas por link), **Pulga** (app de usados con pago protegido) y **Dily** (autos, liberación con QR). Detalle en `notas/Competencia Escudo de Pago.md`.

Lo nuestro se diferencia, y **la demo tiene que mostrarlo**:
1. **Pagador fijo por RUT (anti cuenta mula):** el cobro solo lo puede pagar el RUT del comprador. Si paga otro, la orden no avanza.
2. **La cuenta del vendedor debe estar a su mismo RUT:** no se puede desviar la plata a un tercero.
3. **Liberación con QR que nunca paga dos veces:** escanear dos veces no duplica el pago.
4. **Cumplimiento desde el diseño:** venta ocasional sin fricción y aviso automático de pasar a Modo Pyme al superar el techo.
5. **Construido sobre Payku**, proveedor de pagos: el cobro, la retención y el depósito los hace Payku.

El problema se respalda con cifras con fuente (`docs/escudo/mercado.md`). El equipo decidió no hacer entrevistas (2026-12-06).

## 3. Decisiones técnicas para que la demo funcione (hackatón de 24 h)

| Tema | Spec de Renato | Lo que haremos hoy | Por qué |
|---|---|---|---|
| Dónde corre | Web app publicada | **En local** (`npm run dev`) en un solo computador | Vercel está apagado (decisión del 2026-12-06) |
| Base de datos | PostgreSQL | **Archivo JSON** en `.data/escudo.json`, leído y escrito de forma sincrónica | Sin cuentas ni instalación; el candado contra doble pago es más simple en un solo proceso. Postgres queda para después |
| Payku | API real | **Dos modos** con el mismo contrato: `simulado` (siempre funciona) y `sandbox` (Payku de prueba) | No sabemos si Payku tiene retención (escrow) habilitada. La demo nunca depende de eso |
| Aviso de pago | Webhook de Payku | **Consultar el estado** del cobro (botón "ya pagué" y consulta automática) | Payku no puede avisar a un computador local |
| QR | Escanear con el celular | Mostrar QR en la vista del comprador; el vendedor **escanea con la cámara o escribe el código** | Funciona aunque falle la cámara |
| Teléfonos | Dos celulares | **Dos ventanas** del navegador en tamaño celular (comprador y vendedor) en el mismo computador | Sin depender del wifi del evento |

## 4. Los 4 roles

Somos 4: **3 construyen** (Roles 1, 2 y 3, cada uno en **su propia rama** y **solo en sus archivos**, así nadie pisa a nadie) y **1 orquesta** y además hace el Rol 4, que es casi todo trabajo de personas (mercado, revisión legal, guion y pitch), directamente en `main`.

| Rol | Persona | Rama | Qué construye | Sus archivos (solo estos) |
|---|---|---|---|---|
| **1 · Pagos (Payku)** | Miguel | `escudo/pagos` | Conexión con Payku (sandbox) y un **simulador** de Payku | `lib/escudo/pagos/**`, `app/escudo/simulador/**`, `app/api/escudo/simulador/**` |
| **2 · Órdenes (el cerebro)** | Renato (pipengo) | `escudo/ordenes` | Reglas del negocio, máquina de estados, guardar órdenes, QR, límite C2C/Pyme y la API | `lib/escudo/ordenes/**`, `app/api/escudo/ordenes/**`, `app/api/escudo/bancos/**` |
| **3 · Pantallas** | José (jjrv32) | `escudo/pantallas` | Las 4 pantallas en tamaño celular, el QR y el mensaje para WhatsApp | `app/escudo/page.tsx`, `app/escudo/c/**`, `app/escudo/v/**`, `app/escudo/layout.tsx`, `components/escudo/**`, `lib/escudo/cliente/**` |
| **4 · Mercado, legal, pruebas y demo** | El orquestador | `main` (sin rama propia) | Investigación de mercado, revisión legal, pruebas del flujo completo, guion de demo y pitch | `docs/escudo/**`, `pruebas/**` |

**Archivos que solo toca el orquestador:** `lib/escudo/contratos.ts`, `lib/escudo/rut.ts`, `package.json`, `package-lock.json`, `CLAUDE.md`, `.claude/**`, `plan/PLAN.md`, `plan/ORQUESTADOR.md`, `plan/rol-*.md`, `notas/**`, `app/page.tsx`, `app/api/mcp/**`.
**Cada rol solo edita su propio** `plan/estado/rol-N.md`.

¿Necesitas algo fuera de tus archivos (una librería, un cambio de contrato)? Escríbelo en tu estado, en "Necesito del orquestador", y sigue con otra tarea.

## 5. Horario (hoy, domingo 6)

| Hora | Fase | Quién | Resultado |
|---|---|---|---|
| hasta 02:30 | **0 · Base** | Orquestador | Plan, contratos y librerías en `main` |
| 02:30–02:45 | Arranque | Los 4 | Cada uno: "trae los últimos cambios" y `/goal seguir plan renato` |
| 02:45–05:15 | **1 · Construcción** | Los 4, en paralelo | Cada pieza funcionando sola, con pruebas |
| **04:00** | Punto de control 1 | Roles 1, 2 y 3 (y el orquestador revisa) | Rama subida y estado al día |
| **05:15** | Punto de control 2 | Roles 1, 2 y 3 | Estado en **LISTO PARA INTEGRAR** |
| 05:15–06:30 | **2 · Integración** | Orquestador (los demás arreglan lo que pida) | Flujo completo en `main`, en modo simulado |
| 06:30–07:30 | **3 · Payku real y pulido** | Renato (en lugar del Rol 1) + orquestador; Rol 3 pule; Rol 4 prueba | Sandbox de Payku si está disponible |
| **07:30** | **Código congelado** | Todos | Solo se arreglan errores |
| 07:30–08:00 | Prueba final | Rol 4 + orquestador | La demo completa en el computador de la entrega |
| 08:00–10:00 | **4 · Demo y pitch** | Rol 4 lidera, todos ensayan | Guion, video de respaldo, 2 ensayos con cronómetro |
| ~10:30 | Entrega | Todos | Demo en vivo |

Si una tarea se traba más de **20 minutos**: usar la versión más simple que mantenga la demo (está en cada archivo de rol, sección "Plan B") y anotarlo en el estado.

## 6. Cómo trabaja cada Claude (modelos y subagentes)

Cada computador tiene 4 ayudantes en `.claude/agents/`. La sesión principal decide qué ayudante usa:

| Ayudante | Modelo | Para qué |
|---|---|---|
| `lector` | Haiku (rápido y barato) | Leer documentación (la de Next.js en `node_modules/next/dist/docs/`, la de Payku), buscar en el código, resumir |
| `arquitecto` | Opus (el que mejor razona) | Diseñar la lógica de plata y seguridad, revisar antes de subir, destrabar un problema difícil |
| `constructor` | Sonnet (bueno escribiendo código) | Escribir el código de una tarea concreta |
| `probador` | Sonnet | Correr `npm test`, `npm run build` y `npm run lint`, y arreglar lo que falle |

**Sesión principal:** se recomienda Opus. Si se acaba el límite, cambiar a Sonnet desde el selector de modelo de la app.

**Ciclo de cada tarea:** leer lo necesario (lector) → si toca plata o seguridad, diseñar (arquitecto) → construir (constructor) → probar (probador) → subir la rama → anotar en el estado.

## 7. Reglas de Git (para no romper nada)

1. Nunca subir a `main`. Nunca hacer merge a `main`. Nunca `push --force`. Eso lo hace solo el orquestador.
2. Trabajar en tu rama `escudo/<rol>`. Subir con `git push origin escudo/<rol>`.
3. Subir seguido: después de cada tarea terminada, o al menos cada 45 minutos.
4. Antes de subir: `npm test` y `npm run build` sin errores.
5. Para traer cambios del orquestador (por ejemplo, un contrato nuevo): `git fetch origin` y `git merge origin/main` en tu rama. Si hay conflicto, parar y explicarlo en simple.
6. La skill "publica" y "guarda y sube" en una rama `escudo/*` **solo suben tu rama**.

## 8. Cómo se prueba

| Nivel | Qué | Quién | Cómo |
|---|---|---|---|
| Pruebas unitarias | RUT, montos, transiciones, simulador, reglas | Cada rol, junto a su código (`*.test.ts`) | `npm test` |
| Pruebas del flujo completo | Crear → aceptar → pagar → QR → liberar, más los ataques | Rol 4 (`pruebas/flujo-completo.test.ts`) | `npm test` después de integrar |
| Prueba manual en pantalla | Las 4 pantallas en tamaño celular, con el simulador | Rol 3 durante su trabajo; Rol 4 al final | `npm run dev` y dos ventanas del navegador |
| Ensayo de demo | El guion completo, cronometrado, en el computador de la entrega | Todos | Guion de `docs/escudo/demo.md` |

**Los ataques que la demo debe mostrar bloqueados** (son nuestra diferencia):
1. Paga un RUT distinto al comprador → **PAGADOR_DISTINTO**.
2. El vendedor registra una cuenta a nombre de otro RUT → **CUENTA_NO_COINCIDE**.
3. Se escanea el mismo QR dos veces → la segunda vez **no paga de nuevo**.
4. Comprador y vendedor con el mismo RUT → **MISMO_RUT**.
5. Un vendedor supera el techo de venta ocasional → **LIMITE_C2C** ("pasa a Modo Pyme").

## 9. Límites legales y de seguridad (obligatorios)

- **Nunca dinero real.** Solo modo `simulado` o el sandbox de Payku (`des.payku.cl`). Nunca claves de producción (`api.payku.cl`).
- **Nunca datos reales de personas** en pruebas ni en la demo: usar los RUT y cuentas ficticios de `pruebas/datos-prueba.ts` (Rol 4). Los RUT de prueba son válidos solo en su forma, y pueden coincidir con alguien real: no publicarlos como si fueran de una persona.
- **Claves:** solo en `.env.local`. Nunca en el código, las notas, el chat del equipo ni un commit. Las claves del sandbox de Payku las pega una persona, no Claude.
- **Claude no escribe contraseñas ni datos bancarios reales en formularios.** Las cuentas y accesos de Payku los gestiona una persona del equipo.
- **Ley Fintec (Ley 21.521) y CMF:** la retención la hace Payku como proveedor de pagos. En el pitch, decir "operamos sobre Payku" y nunca "guardamos tu plata", "no tocamos la plata" ni "estamos regulados por la CMF" (ver `docs/escudo/legal.md`: es dudoso, porque el PDF pasa la plata por un wallet nuestro en Payku).
- **Datos personales (Ley 19.628; la Ley 21.719 rige desde el 15-10-2027, por la Ley 21.855):** pedir solo lo necesario, no escribir RUT ni cuentas completas en los registros, mostrar la cuenta enmascarada.
- **Prevención de lavado (UAF) y verificación de identidad:** la operación real exigiría verificación reforzada y reportes. Hoy es una demo: decirlo como "siguiente paso".
- **Tributario (SII):** las afirmaciones del PDF sobre venta ocasional sin inicio de actividades y el umbral de abonos **deben verificarse con fuente** (Rol 4) antes de decirlas en el pitch. Presentarlas como orientación, no como asesoría.
- **Competencia y marcas:** comparar con Trado, Pulga o Dily solo con datos públicos y verificables. No usar sus logos. No decir que Payku nos respalda más allá de ser el sponsor cuya API usamos.

## 10. Definición de "listo" del proyecto (lo que veremos a las 07:30)

- [x] El flujo completo funciona en modo simulado, de punta a punta (comprobado 02:25 y 07:15).
- [x] Los 5 ataques se bloquean (comprobado por la API a las 07:15; en pantalla: 1, 2 y 3 vistos; falta ver 4 y 5 en el ensayo).
- [x] `npm test` (107) y `npm run build` sin errores en `main`.
- [x] Payku sandbox: cobro creado y pagado en la pasarela de Payku (Renato, orden de $1.000). Escrow no disponible en la cuenta.
- [ ] Guion de demo, pitch y video de respaldo listos.
