# Copiloto Pyme (propuesta)

**Qué falta:** el Nivel 2 (Modo Pyme) ya registra, revisa el cumplimiento en el SII (simulado) y muestra "Mis ventas". Falta el **acompañamiento**: alguien que le explique al vendedor qué le toca, cuánto y cuándo, en palabras simples.

**Idea:** un **Copiloto Pyme** dentro del Escudo. Es un chat con IA que conoce las ventas reales del vendedor y le dice qué hacer, también por voz.

## Qué patrocinador usar (página oficial: hackinfrafuturo.cl)
| Patrocinador | Para qué lo usamos | ¿Obligatorio? |
|---|---|---|
| **Mistral AI** (el auspiciador principal) | El "cerebro" del chat: entiende la pregunta y llama a nuestras funciones (cuánto vendí, cuánto IVA me toca, qué me falta). API `https://api.mistral.ai/v1/chat/completions`, modelo `mistral-small-latest` (barato y rápido) con *function calling*. | **Sí** |
| **ElevenLabs** | Hablarle y escuchar al copiloto (dictar la pregunta y oír la respuesta), y el "resumen de la semana" en audio para mandarlo por WhatsApp. Hay premio aparte: **"Mejor uso de ElevenLabs"**. | Muy recomendable |
| **Croma** | Leyes oficiales (Ley Chile) para que el copiloto cite la fuente al explicar, y revisar una empresa compradora (que exista y no tenga sanciones). | Recomendable |
| **Firecrawl** (ya lo tenemos andando) | Leer páginas oficiales del SII (por ejemplo, cómo se hace el inicio de actividades) para responder con la fuente. | Opcional |

## El apartado nuevo: `/escudo/copiloto`
Se entra desde "Mis ventas" con el botón **"Hablar con mi copiloto"**. Tiene 5 piezas:

1. **Chat "Pregúntale a tu copiloto"** (Mistral)
   - Ejemplos de preguntas que se tocan de un toque: "¿Cuánto IVA me toca este mes?", "¿Me conviene dar inicio de actividades?", "¿Qué pasa si paso el techo?".
   - Responde con **los números reales del vendedor**: lee sus ventas, su uso del mes, su techo y su cumplimiento con funciones de nuestro sistema, no inventa cifras.
   - Cada respuesta termina con **la fuente** (SII o Ley Chile) y con "Esto es orientación, no asesoría tributaria".
2. **Semáforo y ruta de formalización**
   - Pasos con avance: declaración → cumplimiento al día → inicio de actividades → boleta electrónica → primer F29.
   - El copiloto explica cada paso y marca lo que ya está hecho según los datos de la app.
3. **Calendario tributario**
   - Fechas que le tocan al vendedor (por ejemplo, el día 20 de cada mes para el F29) y un aviso cuando falta poco.
   - Calcula el IVA estimado del mes con sus ventas del Escudo.
4. **Resumen de la semana por voz** (ElevenLabs)
   - "Esta semana vendiste $X en 4 ventas, te quedan $Y antes del techo y tu IVA estimado es $Z."
   - Botón para escucharlo y compartirlo por WhatsApp.
5. **Revisar a un comprador empresa** (Croma)
   - Antes de vender a una empresa: comprobar que existe y que no tiene sanciones. Suma al antifraude.

**Bonus para el track ("agentes"):** las mismas funciones del copiloto se publican en nuestro servidor MCP (`mis_ventas`, `obligaciones_del_mes`, `ruta_formalizacion`). Así, cualquier agente de IA puede acompañar a la pyme, no solo nuestro chat.

## Reglas para hacerlo seguro
- **Datos mínimos a la IA:** a Mistral se le mandan montos y estados, **nunca el RUT completo, nombres ni cuentas**.
- **Modo sin clave:** si no hay `MISTRAL_API_KEY`, el copiloto responde con respuestas preparadas para las preguntas de ejemplo, **así la demo nunca se cae**.
- La clave va solo en `.env.local` (la pega José).
- El copiloto **no mueve plata ni cambia nada**: solo lee y explica.
- Siempre dice que es orientación y que el SII es simulado en la demo.
- Límite de mensajes por minuto para no gastar créditos.

## Demo de 60 segundos para el jurado
1. Camila (Pyme) entra a "Mis ventas" → "Hablar con mi copiloto".
2. Pregunta por voz: "¿Cuánto IVA me toca este mes?".
3. El copiloto responde con sus ventas reales del Escudo, la fecha del F29 y la fuente.
4. Toca "Resumen de la semana" → se escucha el audio → "Compartir por WhatsApp".
5. Cierre: "Y esto mismo lo puede usar cualquier agente por nuestro MCP".

## /goal en equipo: tamaño mediano, 4 personas
**Qué se construye:** el chat con Mistral (pieza 1), la ruta de formalización (2), el calendario tributario (3) y el resumen semanal por voz (4). La revisión de empresas con Croma (5) y el MCP quedan como extra si sobra tiempo.

**Cómo nos repartimos (igual que en el plan renato):** cada persona trabaja **solo sus archivos**, en **su rama**. Nadie sube a `main`: José integra al final, después de revisar. Así nadie pisa el trabajo de otro.

### Paso 0 · Acuerdo técnico (José, 20 min, ANTES de que los demás partan)
José crea en `main` el archivo `lib/escudo/copiloto/contratos.ts` y lo sube. Ese archivo es el acuerdo entre los 4 y nadie más lo edita. Define:
- `ResumenPyme`: lo que la IA puede saber del vendedor. Solo números y estados: ventas del mes, uso del techo, nivel, cumplimiento y pasos hechos. **Sin RUT, nombres ni cuentas.**
- `PasoRuta` y `FechaTributaria`: la ruta de formalización y el calendario.
- `MensajeChat` y `RespuestaCopiloto`: el texto, la fuente y si vino de la IA o de una respuesta preparada.
- Las rutas de la API: `POST /api/escudo/copiloto/chat`, `GET /api/escudo/copiloto/resumen`, `POST /api/escudo/copiloto/voz`.
- Un cliente falso (`lib/escudo/copiloto/falso.ts`) para que las pantallas se puedan hacer sin esperar a nadie.

Después del paso 0, los 4 trabajan **al mismo tiempo**.

### Renato · Rol A: Datos y cálculos (rama `copiloto/datos`)
Las cuentas que el copiloto usa. Sin IA: solo funciones y pruebas.
- **Archivos:** `lib/escudo/copiloto/datos.ts` y `datos.test.ts`.
- **Hace:**
  - `resumenPyme(vendedor)`: arma el `ResumenPyme` con lo que ya existe en `lib/escudo/v2/pyme.ts` (ventas del mes, uso, techo, cumplimiento).
  - `ivaEstimado(ventas)`: el IVA estimado del mes (19 % del neto), marcado como "estimado".
  - `calendario(hoy)`: las próximas fechas, por ejemplo el F29 el día 20.
  - `rutaFormalizacion(perfil)`: los 5 pasos, con los ya hechos marcados.
  - La ruta `GET /api/escudo/copiloto/resumen`, que solo funciona con el link del vendedor.
- **Listo cuando:** las pruebas cubren a un vendedor ocasional, uno Pyme al día, uno no al día y uno cerca del techo, y ninguna función devuelve el RUT.

### Miguel · Rol B: Cerebro con Mistral (rama `copiloto/cerebro`)
La conversación con la IA.
- **Archivos:** `lib/escudo/copiloto/mistral.ts`, `lib/escudo/copiloto/respuestas-preparadas.ts`, `app/api/escudo/copiloto/chat/route.ts` y sus pruebas.
- **Hace:**
  - Llama a Mistral (`mistral-small-latest`) con *function calling*: la IA pide `resumen`, `iva`, `calendario` o `ruta`, y nosotros le pasamos los números. Mientras Renato termina, usa datos de ejemplo con la forma del contrato.
  - Instrucciones fijas para la IA: español simple, frases cortas, siempre con la fuente (SII o Ley Chile) y "esto es orientación, no asesoría tributaria". No responde temas que no sean de la pyme.
  - **Modo sin clave:** si no hay `MISTRAL_API_KEY`, entrega respuestas preparadas para las 5 preguntas de ejemplo.
  - Revisa que no salga ningún RUT, nombre ni cuenta hacia Mistral.
  - Límite de mensajes por minuto.
- **Listo cuando:** funciona con la clave y sin ella, las pruebas usan un Mistral falso (sin gastar créditos) y hay una prueba que comprueba que no se envían datos personales.
- **Clave:** Miguel pega `MISTRAL_API_KEY` en su `.env.local` (consola de Mistral, plan gratis "Experiment").

### Clemente · Rol C: Voz con ElevenLabs (rama `copiloto/voz`)
Hablarle al copiloto y escucharlo. Apunta al premio "Mejor uso de ElevenLabs".
- **Archivos:** `lib/escudo/copiloto/voz.ts`, `app/api/escudo/copiloto/voz/route.ts` y `components/escudo/copiloto/BotonVoz.tsx`, con sus pruebas.
- **Hace:**
  - Texto a voz: convierte la respuesta del copiloto y el resumen semanal en audio, con una voz en español.
  - Voz a texto: el vendedor mantiene apretado un botón, habla y su pregunta se escribe en el chat.
  - `textoResumenSemanal(resumen)`: la frase del resumen, por ejemplo "Esta semana vendiste $X en 4 ventas…".
  - Botón "Compartir por WhatsApp" (comparte el texto del resumen).
  - **Modo sin clave:** si no hay `ELEVENLABS_API_KEY`, usa la voz del navegador y la demo no se cae.
- **Listo cuando:** se escucha el resumen con la clave y sin ella, y el audio no se guarda en el servidor.
- **Clave:** Clemente pega `ELEVENLABS_API_KEY` en su `.env.local` (el plan Creator gratis de la hackatón).

### José · Rol D: Pantallas e integración (rama `copiloto/pantallas`)
Lo que se ve. Además, José es quien junta todo en `main`.
- **Archivos:** `app/escudo/copiloto/page.tsx`, `components/escudo/copiloto/Chat.tsx`, `RutaFormalizacion.tsx`, `CalendarioTributario.tsx` y `ResumenSemanal.tsx`, más el botón "Hablar con mi copiloto" en "Mis ventas" (único cambio en un archivo existente).
- **Hace:**
  - Arma la página con el diseño actual (tarjetas, degradado índigo-violeta, tamaño celular).
  - Chat con burbujas, 5 preguntas de un toque, la fuente bajo cada respuesta y una etiqueta "respuesta preparada" cuando no hay IA.
  - Ruta con pasos marcados y calendario con el IVA estimado.
  - Usa el cliente falso hasta la integración y deja un espacio para el `BotonVoz` de Clemente.
- **Listo cuando:** la página funciona completa con el cliente falso, en celular.

### Horario
| Hora | Qué pasa |
|---|---|
| **08:00** | José sube el acuerdo técnico (paso 0). Los demás instalan y piden sus claves. |
| **08:20** | Los 4 parten, cada uno en su rama. |
| **10:30** | Control: cada rama subida, con las pruebas en verde. Si algo está trabado hace más de 20 minutos, se usa su modo sin clave. |
| **11:15** | José integra: datos → cerebro → voz → pantallas. Corre `npm test` y `npm run build`. |
| **12:00** | Congelado: no se agrega nada más. Se ensaya la demo de 60 segundos y se graba el video de respaldo. |
| **13:00** | Entrega. |

**Si falta tiempo, se corta en este orden:** primero la voz a texto (queda solo escuchar), luego el calendario y por último la ruta. El chat con las respuestas preparadas no se corta nunca.

### Texto para el /goal de cada persona
Cada uno lo escribe en **su** computador, después de que José suba el paso 0:

> **Renato:** /goal Copiloto Pyme, Rol A (Datos y cálculos) según `notas/Copiloto Pyme (propuesta).md`. Rama `copiloto/datos`. Solo mis archivos, respetando `lib/escudo/copiloto/contratos.ts`. Pruebas y build en verde. Push solo a mi rama, nunca a main.

> **Miguel:** /goal Copiloto Pyme, Rol B (Cerebro con Mistral) según `notas/Copiloto Pyme (propuesta).md`. Rama `copiloto/cerebro`. Solo mis archivos, respetando `lib/escudo/copiloto/contratos.ts`. Modo sin clave obligatorio. Nunca mandar RUT, nombres ni cuentas a Mistral. Pruebas y build en verde. Push solo a mi rama, nunca a main.

> **Clemente:** /goal Copiloto Pyme, Rol C (Voz con ElevenLabs) según `notas/Copiloto Pyme (propuesta).md`. Rama `copiloto/voz`. Solo mis archivos, respetando `lib/escudo/copiloto/contratos.ts`. Modo sin clave con la voz del navegador. Pruebas y build en verde. Push solo a mi rama, nunca a main.

> **José:** /goal Copiloto Pyme, Rol D (Pantallas e integración) según `notas/Copiloto Pyme (propuesta).md`. Primero el paso 0 (contrato y cliente falso) en main; después mis pantallas en `copiloto/pantallas`. A las 11:15, integrar las 4 ramas en main con pruebas y build en verde.

**Reglas para todos:** las claves solo en `.env.local` (nunca en código, notas ni commits), solo datos ficticios, y si algo se traba más de 20 minutos se usa el modo sin clave.
