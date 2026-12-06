# Plan para encontrar la idea: track "Infraestructura y Dev Tools"

**El track dice:** "Armar un demo hoy toma diez minutos, pero llevar código o agentes a producción duele. Construye herramientas o infra que otro equipo instale el lunes."

**Qué es este plan:** un método para encontrar ideas buenas rápido. No trae ideas: trae los pasos para encontrarlas, filtrarlas y elegir una con evidencia.

**Resultado al final:** UNA idea elegida, con su ficha completa (ver abajo), probada con usuarios reales y con la demo mínima definida.

**Tiempo total:** ~2 h 15 min (hay una versión exprés de 60 min al final).

**Rúbrica oficial del jurado:**

| Criterio | Peso | Pregunta del jurado |
|---|---|---|
| **Impacto** | 35 % | ¿Cuánto mejoraría la vida de las personas si este proyecto prospera? |
| **Creatividad** | 25 % | ¿La solución es novedosa, significativamente mejor o una copia de herramientas que ya existen? |
| **Funcionalidad** | 25 % | ¿El flujo principal funciona de principio a fin, o se queda solo en promesas en una presentación? |
| **Complejidad técnica** | 15 % | ¿Es solo una capa superficial sobre algo existente o representa la implementación de un sistema real? |

---

## Paso 0. Entender qué premia el track (10 min, todos)

Desarmamos la frase del track, porque cada parte es un filtro:

| Parte de la frase | Qué significa para nosotros |
|---|---|
| "llevar a producción **duele**" | La idea parte de un **dolor real** entre "funciona en mi PC" y "funciona para usuarios de verdad". |
| "**otro equipo**" | El usuario es **otro equipo** (programadores o equipos que construyen con IA), no un ciudadano. |
| "**instale**" | Se tiene que poder instalar o conectar fácil: un comando, una URL de MCP, un botón. |
| "**el lunes**" | Útil **ya**, no en 2 años. Simple, con instrucciones claras. |

**Lo que la rúbrica nos dice (leerlo en voz alta antes de empezar):**
- **Impacto pesa más que todo (35 %)** y habla de "la vida de las personas". En un track de herramientas, el impacto es **indirecto**: la herramienta ayuda a equipos, y esos equipos llegan a personas. Toda idea tiene que poder contar esa cadena: "con esto, X equipos llegan a producción y Y personas reciben un servicio que antes no tenían, o que fallaba".
- **Creatividad castiga las copias (25 %).** Si ya existe algo igual, hay que ser "significativamente mejor" (más simple, para otro público o resolver lo que el otro no hace). Por eso el Paso 5 busca competencia.
- **Funcionalidad pide el flujo completo (25 %).** Una demo que funciona de punta a punta, aunque sea chica, le gana a una grande a medias. Calza con nuestra regla número uno.
- **Complejidad técnica castiga la "capa delgada" (15 %).** Un formulario encima de ChatGPT puntúa bajo. Tiene que haber un sistema real: datos que se guardan, reglas, conexión entre servicios, algo que corre solo. Ojo: pesa poco, así que **no vale la pena arriesgar la funcionalidad por subir complejidad**.

**Zonas donde buscar dolores** (son lugares para buscar, no ideas):
publicar (deploy) · claves y secretos · costos y créditos de APIs · límites de uso (rate limits) · probar agentes (tests y evals) · ver qué hace un agente (logs y monitoreo) · seguridad de agentes (permisos, prompt injection) · conectar datos a agentes (MCP) · documentación · sumar gente nueva a un proyecto · trabajo en equipo con IA.

---

## Paso 1. Juntar evidencia de dolores (40 min, en paralelo)

Regla: **todavía no se proponen ideas**. Solo se anotan dolores, cada uno con quién lo dijo o dónde se vio.

Cada persona toma una fuente:

### Persona A. Nuestra propia bitácora (la mina de oro)
Nosotros vivimos este track esta semana: armamos infraestructura real sin saber programar. Revisar [[Avances]], [[Decisiones]], [[Guía de instalación del equipo]] y [[Mapa del proyecto]] y anotar **cada fricción** que tuvimos. Ejemplos de lo que ya pasó:
- La protección de Vercel bloqueaba al MCP y hubo que cambiarla.
- `claude` no se encontraba en el PATH después de instalarlo.
- Compartir claves por mensaje privado, una por una.
- La guía de instalación toma 30 a 40 minutos por persona.
- Límite de Firecrawl (~10 búsquedas por minuto) y créditos de Croma que se gastan.

Por cada fricción: ¿cuánto tiempo nos costó? ¿le pasa a otros equipos?

### Persona B. Entrevistas a otros equipos del hackatón (lo más valioso)
Hay **19 equipos** en este track y muchos más en el evento: **son el usuario, y están aquí**. Meta: **6 a 8 entrevistas de 5 minutos**.

Guion (3 preguntas, no mencionar ideas propias):
1. "¿Qué les tomó **más tiempo de lo esperado** hoy?"
2. "Si tuvieran que dejar esto funcionando **para usuarios reales el lunes**, ¿qué les da miedo o qué les falta?"
3. "¿Qué herramienta usaron que **casi** sirvió, pero no del todo?"
4. "¿Para quién es su proyecto? Si no llega a producción, **¿quién se queda sin el servicio?**" (esto alimenta el criterio de Impacto)

Anotar las frases textuales. Una frase real del usuario vale oro en el pitch.

### Persona C. Mentores y sponsors (20 min)
Preguntar: "¿Qué problema de llevar a producción ven **una y otra vez** en los equipos?" y "¿Qué les gustaría ver ganar en este track?". Así sabemos qué valora quien evalúa.

### Persona D. Investigación web (con Claude Code y nuestro MCP)
Pedirle a Claude Code: "usa buscar_web y busca quejas reales sobre llevar agentes o MCP a producción" (foros, GitHub issues, Reddit, Hacker News). Anotar:
- Dolores que se repiten.
- Herramientas que ya existen (competencia) y qué les critican.
- Ojo: Firecrawl permite ~10 búsquedas por minuto.

**Al cierre del Paso 1:** juntar todo en una sola lista de dolores. Marcar con ⭐ los que aparecen en **2 o más fuentes**.

---

## Paso 2. Generar muchas ideas (20 min, todos)

1. **Preguntas "¿Cómo podríamos...?" (5 min):** convertir cada dolor ⭐ en una pregunta. Ejemplo de formato: "¿Cómo podríamos lograr que [quién] [haga algo] sin [el dolor]?"
2. **Lluvia individual en silencio (8 min):** cada uno escribe **mínimo 5 ideas** solo, sin hablar. Así evitamos que gane la primera idea dicha en voz alta.
3. **Compartir y combinar (7 min):** se leen todas. Se vale juntar dos ideas en una. **Prohibido criticar** en este paso.

Cada idea se escribe en **una línea** con este formato:
> Para **[quién]** que sufre **[dolor]**, **[nombre]** es una **[herramienta / MCP / comando / plantilla]** que **[qué hace]**, a diferencia de **[lo que usan hoy]**.

**Meta: 20 ideas o más.** Cantidad primero; la calidad viene en el filtro.

---

## Paso 3. Filtro duro: preguntas de sí o no (10 min)

Una idea que responde **"no" a cualquiera** queda fuera:

1. **¿La podemos construir con Claude Code** en ~8 horas, sin programar nosotros?
2. **¿Otro equipo la instala o conecta en menos de 10 minutos?**
3. **¿El dolor tiene evidencia?** (lo dijeron 2 o más personas o fuentes)
4. **¿Un juez la entiende en 10 segundos?**
5. **¿La demo funciona sin depender de algo que no controlamos?** (una clave que no tenemos, un servicio caído, permisos de terceros)

Deberían quedar **5 a 8 ideas**.

---

## Paso 4. Puntaje (15 min)

Cada persona pone nota **sola**, de 1 a 5, a cada idea que pasó el filtro. Después se promedia. Si dos personas difieren en 3 puntos o más en algo, se conversa 1 minuto y se vuelve a puntuar.

### Criterios (rúbrica oficial del jurado)

| Criterio | Peso | 1 = malo | 3 = regular | 5 = excelente |
|---|---|---|---|---|
| **Impacto** | 35 % | Le ahorra un rato a pocos programadores; no se ve a ninguna persona beneficiada | Ayuda a muchos equipos, pero el beneficio para las personas finales es difuso | Dolor frecuente y caro, con evidencia, y una cadena clara: herramienta → equipos → personas que reciben un mejor servicio |
| **Creatividad** | 25 % | Ya existe algo igual | Existe, pero lo hacemos más simple o para otro público | No encontramos nada igual, o es claramente mejor que lo que hay |
| **Funcionalidad** (lo que alcanzamos a mostrar) | 25 % | Solo diapositivas o una maqueta | Funciona una parte; el resto se explica | El flujo principal funciona en vivo de principio a fin, con datos reales |
| **Complejidad técnica** | 15 % | Una capa delgada sobre otra herramienta (un formulario, un prompt) | Conecta 2 servicios o guarda datos | Un sistema real: guarda datos, aplica reglas, conecta servicios o corre solo |

**Nota final** = (Impacto × 0,35) + (Creatividad × 0,25) + (Funcionalidad × 0,25) + (Complejidad × 0,15). Máximo 5.

**Cómo puntuar Funcionalidad sin tener nada construido:** se puntúa lo que creemos que **alcanzamos a tener funcionando completo** en ~8 horas con Claude Code. Si hay dudas, poner la nota más baja: es mejor sorprenderse para bien.

**Desempate:** gana la que **reutiliza más de lo que ya construimos** (MCP, Vercel, Firecrawl, skills; ver [[Mapa del proyecto]]), porque eso sube Funcionalidad.

---

## Paso 5. Probar las 3 mejores (30 min)

Para cada una de las 3 ideas con más puntaje:

1. **Competencia → Creatividad (10 min):** Claude Code busca si ya existe. Si existe, ¿qué le critican? ¿Podemos ser *significativamente* mejores en algo concreto? Si no, baja la nota de Creatividad.
2. **Volver a 2 equipos → Impacto (10 min):** leerles la idea en una frase y preguntar "**¿La instalarían el lunes?** ¿Qué tendría que tener sí o sí?". Si dicen "qué interesante", es un no; si dicen "¿me la pasas?", es un sí. Anotar la frase textual para el pitch.
3. **Pregunta técnica a Claude Code → Funcionalidad y Complejidad (10 min):** "¿Puedes construir [la idea] completa, de principio a fin, en 6 horas? ¿Cuál es la parte más riesgosa? ¿Qué parte es un sistema real y qué parte es solo una capa?". Si la parte riesgosa es el corazón de la demo, baja Funcionalidad.

Después de las 3 pruebas, **volver a puntuar** las 3 ideas con la tabla del Paso 4.

---

## Paso 6. Decidir (10 min)

1. Elegir la idea con mejor puntaje **después** de las pruebas del Paso 5.
2. **Desempate:** gana la de mayor nota en Funcionalidad, es decir, la que tenga la mejor demo en vivo (la prioridad número uno del equipo).
3. Completar la ficha de abajo.
4. Anotar la decisión en [[Decisiones]] y actualizar [[Reto]] y [[Pitch]].

---

## Ficha de la idea elegida (completar)

- **Nombre:**
- **En una frase:** Para ___ que sufre ___, ___ es una ___ que ___, a diferencia de ___.
- **Usuario (quién la instala el lunes):**
- **Evidencia del dolor (frases textuales y fuentes):**
- **Qué existe hoy y por qué no basta:**
- **Cómo se instala (en pasos):**
- **Demo mínima (una función que funcione):**
- **Demo completa (si hay tiempo):**
- **Qué reutilizamos de lo que ya tenemos:**
- **Riesgos y plan B:**
- **Cadena de impacto (herramienta → equipos → personas):**
- **Por qué no es una copia (Creatividad):**
- **Qué parte es un sistema real (Complejidad técnica):**
- **Puntaje por criterio:** Impacto __ · Creatividad __ · Funcionalidad __ · Complejidad __ · **Final __**
- **Por qué ganó:**

---

## Roles durante el plan

| Rol del equipo ([[Equipo y horario]]) | Paso 1 | Pasos 2 a 6 |
|---|---|---|
| Constructor | Persona D (web con Claude Code) | Pregunta técnica del Paso 5 |
| Probador | Persona A (nuestra bitácora) | Lleva el tiempo de cada paso |
| Negocio / pitch | Persona B (entrevistas) | Escribe la ficha final |
| Cuarta persona | Persona C (mentores) | Ayuda en las entrevistas del Paso 5 |

---

## Versión exprés (60 min, si estamos atrasados)

1. **Evidencia (20 min):** solo nuestra bitácora + 4 entrevistas a otros equipos.
2. **Ideas (10 min):** 3 ideas por persona, con el formato de una línea.
3. **Filtro + puntaje (15 min):** filtro de sí o no y puntaje con los 4 criterios de la rúbrica (Impacto 35 %, Creatividad 25 %, Funcionalidad 25 %, Complejidad 15 %).
4. **Prueba (10 min):** leer las 2 mejores a 2 equipos.
5. **Decidir (5 min).**

---

## Errores que este plan evita
- **Enamorarse de la primera idea:** por eso hay lluvia en silencio y puntaje individual.
- **Resolver un dolor que nadie tiene:** por eso se pide evidencia de 2 fuentes.
- **Elegir algo que no alcanzamos a construir:** por eso el filtro duro y la pregunta técnica a Claude Code.
- **Hacer una app para ciudadanos en un track de herramientas:** por eso el filtro "otro equipo la instala en menos de 10 minutos".
- **Olvidar a las personas en una idea técnica:** Impacto pesa 35 %, así que toda idea debe poder contar a quién termina ayudando.
- **Hacer una "capa delgada":** un prompt con interfaz bonita puntúa bajo en Creatividad y Complejidad.
