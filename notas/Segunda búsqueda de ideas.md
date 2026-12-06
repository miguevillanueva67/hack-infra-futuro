# Segunda búsqueda de ideas (2026-12-06)

Segunda aplicación de [[Plan de ideas - Dev Tools]], con **ideas nuevas** (ninguna de las 19 de [[Resultado del plan de ideas]]) y una regla extra: **se descarta toda idea con competencia directa**. Para cada idea se hizo al menos una búsqueda específica de competencia.

**Qué significa "sin competencia directa":** no encontramos un producto que haga lo mismo para el mismo usuario. Puede haber herramientas vecinas (que cubren una parte o usan los mismos datos para otra cosa); se nombran en cada idea. Una búsqueda en internet no prueba que algo no exista: antes de decidir, pregunten a mentores y sponsors.

**Falta lo que solo pueden hacer personas:** entrevistas a otros equipos, mentores y el puntaje individual de cada integrante.

---

## 1. Candidatas revisadas y resultado

| # | Idea nueva | Track | Competencia encontrada | Resultado |
|---|---|---|---|---|
| A | **Auditor ciudadano de frecuencia de buses** (+ gemelo de la espera) | 01 y 02 | Ninguna directa. Vecinas: monitor Movilibot (posiciones y velocidades, no intervalos por paradero), estudios académicos, herramientas internas de operadores | ✅ **Queda** |
| B | **"¿Cuánto taco trae este edificio?"**: los informes de impacto vial (IMIV) explicados a vecinos, con seguimiento de mitigaciones | 01 (y 02) | Ninguna directa. SEIM es el sistema oficial, pero solo para el titular del proyecto; las consultoras trabajan para las inmobiliarias | ✅ **Queda** |
| C | **Lector de cartas de cobranza para consumidores** | 03 | Ninguna directa. Vecinas: calculadora de topes del Sernac y formulario "No me hostiguen"; Toku (cobranza con IA, pero para empresas) | ✅ **Queda** |
| D | Calculadora y cobro de intereses por facturas pagadas tarde (Ley 21.131) | 03 | **CobranzaOnline** calcula los intereses de la ley cada día ([CobranzaOnline](https://help.cobranzaonline.com/es/articles/17707630-cobro-de-intereses-por-atraso-como-funciona)) | ❌ Competencia directa |
| E | Comparador de avalúo con los vecinos para reclamar | 01 y 03 | **Divergente** dice si vale la pena reclamar ([Divergente](https://divergentepropiedades.cl/calculadora-contribuciones-territoriales)); **Mapas SII** compara con el entorno ([ARQYDOM](https://www.arqydom.cl/noticias/noticias-sii-presenta-nueva-herramienta-mapas-online/)) | ❌ Competencia directa |
| F | Alertas cuando cambia una ley que usa tu software ("Dependabot de leyes") | 04 | **LexAlert** y **SIGEA** monitorean cambios normativos en Chile ([LexAlert](https://www.lexalert.cl/), [SIGEA](https://sigeasoftware.com/en/modulos/2026-chile-servicio-de-actualizacion-legal/)) | ❌ Competencia directa |
| G | Devolución de seguros de créditos prepagados | 03 | **tedevuelvo.cl** y **Mueve Seguro** ([La Tercera](https://www.latercera.com/publirreportajes/noticia/prime-corredores-de-seguros-presenta-tedevuelvocl/), [El Dínamo](https://www.eldinamo.cl/economia/emprendedores/2025/06/09/mueve-seguro-como-funciona-la-plataforma-que-permite-ahorrar-en-las-polizas-y-que-te-devuelvan-dinero/)) | ❌ Competencia directa |
| H | Grabar y repetir respuestas de un MCP para pruebas y demos sin internet | 04 | **Agent VCR**, **mcp-recorder**, **agentape** y otros ([DEV](https://dev.to/pramodvoola/introducing-agent-vcr-record-replay-and-diff-mcp-server-interactions-2np0), [mcp-recorder](https://awesome.ecosyste.ms/projects/github.com%2Fdevhelmhq%2Fmcp-recorder)) | ❌ Competencia directa |
| I | Revisión de cumplimiento de la Ley 21.719 de datos personales | 04 | Consultoras y herramientas de consentimiento como **Usercentrics** ([Usercentrics](https://usercentrics.com/es/knowledge-hub/ley-proteccion-datos-chile/)); además, la entrada en vigencia podría haberse postergado ([Garrigues](https://www.garrigues.com/es_ES/noticia/chile-ejecutivo-refuerza-futura-agencia-proteccion-datos-concede-ano-adicional-adaptacion.md)) | ❌ Competencia y fecha incierta |
| J | Revisar si la boleta de luz está bien cobrada | 03 | Calculadora de estimación de la Fundación Energía Para Todos (vecina). Lo que la descarta es otra cosa: las tarifas cambian por distribuidora, comuna y decreto, y no alcanza en 8 h ([El Mostrador](https://www.elmostrador.cl/datos-utiles/2026/11/30/cuenta-de-la-luz-como-leer-la-boleta-y-revisar-por-que-subio-el-cobro/)) | ❌ No alcanza a construirse |
| K | ¿Mi deuda está prescrita? | 03 | No encontramos una herramienta para deudas de consumo. Un abogado advierte que esto se revisa con el expediente, no con una calculadora ([Rankia](https://www.rankia.cl/blog/mejores-cuentas-bancarias/3808466-prescripcion-deudas-cuando-prescribe-deuda-bancaria-chile)) | ➕ Se fusiona con C, como aviso y no como veredicto |

**Track 04 (Dev Tools):** todas las ideas revisadas tienen competencia directa. Las herramientas para agentes y MCP están llenas de productos y proyectos abiertos; **no encontramos una idea de Dev Tools sin competencia**.

---

## 2. Las 3 ideas sin competencia directa

### A. Auditor ciudadano de frecuencia de buses ("¿Pasó o no pasó?") · Track 01 y 02

**El dolor (con evidencia):**
- En 2026 hay una disputa pública sin datos independientes: el ministro De Grange dice que "el nivel de servicio no ha variado" ([The Clinic](https://www.theclinic.cl/2026/04/08/de-grange-desmiente-disminucion-de-flota-de-buses-tras-criticas-por-aumento-de-demanda-y-largas-filas-en-paraderos-el-nivel-de-servicio-no-ha-variado/)), mientras usuarios reportan esperas de más de 20 minutos ([En Cancha](https://www.encancha.cl/enlahora/2026/06/16/usuarios-reportan-disminucion-en-la-frecuencia-de-micros-red-en-la-region-metropolitana/)).
- El alcalde de Puente Alto mandó un oficio por esperas de casi una hora, respaldado **solo con reclamos de vecinos** ([El Desconcierto](https://eldesconcierto.cl/actualidad/casi-una-hora-espera-puente-alto-alcalde-matias-toledo-oficia-ministerio-transportes-falta-buses-n5459110)).
- El indicador oficial mide buses observados contra programados por servicio, sentido y horario ([DIPRES](https://www.dipres.gob.cl/597/articles-290666_doc_pdf.pdf)), pero no hay un dato público **por paradero** que un vecino o un municipio pueda usar.

**Qué hace:**
1. Cada minuto consulta las llegadas en vivo de los paraderos elegidos (Croma, Red Movilidad) y anota qué bus pasó y a qué hora.
2. Calcula el **intervalo real** entre buses de cada recorrido y lo compara con el **programado** (GTFS público del DTPM, [Tumidata](https://hub.tumidata.org/dataset/gtfs-santiago-de-chile)).
3. Detecta **buses apelotonados** (dos o tres juntos y luego un hueco largo).
4. **Gemelo de la espera (track 02):** con los intervalos medidos calcula la espera promedio real y la compara con un escenario propuesto con la misma demanda ("si los buses pasaran parejos" o "con 2 buses más"). La espera promedio crece con la irregularidad de los intervalos, no solo con la cantidad de buses: así se muestra que el problema puede ser la regularidad y no la flota.
5. Entrega un informe por paradero que un municipio puede adjuntar a un oficio, y un MCP que cualquier agente puede consultar ("¿cómo ha pasado el 210 en este paradero esta semana?").

**Demo:** "En el paradero PA433, el 210 debía pasar cada 8 minutos. Entre las 18:00 y las 20:00 pasó en promedio cada 17, con 3 buses juntos a las 18:40. La espera promedio fue de 14 minutos; con buses parejos habría sido de 4."

**Competencia revisada:**
- **Movilibot** ([velocidades.seguimos.cl](https://velocidades.seguimos.cl/)) usa los mismos datos de GPS, pero muestra posiciones, velocidades, buses en operación y detenciones. **No calcula intervalos por paradero ni los compara con lo programado.** Es la herramienta más cercana: hay que verla antes de presentar y decir en qué nos diferenciamos.
- Hay estudios académicos sobre intervalos en Santiago ([U. de Chile](https://repositorio.uchile.cl/handle/2250/151760)) y herramientas internas de operadores para que los conductores mantengan el intervalo ([ANID](https://investigadores.anid.cl//en/public_search/work?id=319429)). Ninguna es pública ni para ciudadanos o municipios.

**Calza con lo que ya tenemos:** usa la misma herramienta de llegadas en vivo de [[Reto]]. Se puede **sumar al proyecto actual** sin cambiar de track.

**Riesgos:**
- Depende de la clave de Croma.
- Hay que **empezar a recolectar datos cuanto antes**, para tener horas de historia en la demo.
- Costo: cada consulta de llegadas cuesta 10 créditos. Un paradero consultado cada minuto durante 2 horas son 1.200 créditos (de 20.000). Para la demo, usar 1 a 3 paraderos.
- Hay que confirmar que Croma entrega un dato que identifique a cada bus (por ejemplo la patente), para no contar dos veces el mismo.

---

### B. "¿Cuánto taco trae este edificio?" · Track 01 (y 02)

**El dolor:**
- Desde 2021, todo proyecto que genera viajes debe presentar un **Informe de Mitigación de Impacto Vial (IMIV)** en el SEIM, y su aprobación es requisito del permiso ([ChileAtiende](https://www.chileatiende.gob.cl/fichas/100450-ingreso-al-sistema-de-evaluacion-de-impacto-en-la-movilidad-seim)). Pero el SEIM solo lo consulta el titular del proyecto.
- Algunos municipios publican los IMIV como PDF técnicos, por ejemplo Las Condes ([ejemplo](https://archivos.lascondes.cl/descargas/transparencia/actos_resoluciones/direccion-de-obras/informes_mitigacion/2025/13441120/5.-IMIV-MOD-EDIF.-MIXTO-DEL-INCA.pdf)), ilegibles para un vecino.
- Vecinos de Chillán temen colapsos viales por 16 torres aunque la empresa dice que mitigará ([La Discusión](https://ladiscusion.cl/vecinos-advierten-impacto-de-proyectos-habitacionales-en-la-congestion/)).

**Qué hace:** lee el IMIV de un proyecto (Firecrawl) y responde en simple: cuántos viajes agrega en hora punta, qué calles afecta, qué mitigaciones prometió (semáforo, pista, ensanche) y en qué plazo. Junta los proyectos de una comuna en un mapa y deja marcar si cada mitigación se cumplió.

**Demo:** 3 IMIV reales de Las Condes → ficha simple de cada uno → mapa con las mitigaciones comprometidas.

**Competencia revisada:** no encontramos una plataforma ciudadana que muestre proyectos con sus mitigaciones y su cumplimiento ([búsqueda](https://modulor.cl/especialidades/vialidad/): solo consultoras que hacen los IMIV para las inmobiliarias).

**Riesgos:** cada IMIV tiene un formato distinto; pocos municipios los publican; Firecrawl permite ~10 lecturas por minuto.

---

### C. Lector de cartas de cobranza para consumidores · Track 03

**El dolor:**
- El Sernac recibió ~655 mil reclamos en 2025 ([Sernac](https://www.sernac.cl/cobranza-extrajudicial/)) y creó "No me hostiguen" por cobranzas que no corresponden ([13.cl](https://www.13.cl/programas/servicios-13/servicios/no-me-hostiguen-la-nueva-herramienta-del-sernac-para-reportar)).
- La ley pone reglas que casi nadie conoce: gastos de cobranza solo después de 20 días y con topes; no avisar a familiares, jefes ni terceros; la carta no puede parecer un escrito judicial ([Cartilla del Ministerio de Economía](https://pac.economia.gob.cl/wp-content/uploads/2025/09/Cartilla-Cobranza-VF.pdf)).
- Además hay estafas que se hacen pasar por cobranzas, y el fraude por WhatsApp está en récord (ver [[Resultado del plan de ideas]]).

**Qué hace:** la persona sube una foto o pega el texto de la carta o el WhatsApp de cobranza. El agente:
1. Extrae quién cobra, cuánto, desde cuándo y por qué.
2. Revisa las reglas: gastos antes de 20 días o sobre el tope, horarios, terceros avisados, apariencia de escrito judicial (Ley 19.496 vía Croma Ley Chile, y topes con la calculadora del Sernac).
3. Avisa si la deuda **podría estar prescrita** según su antigüedad, recomendando confirmarlo con la Corporación de Asistencia Judicial (no da un veredicto).
4. Marca señales de **estafa** (cobrador desconocido, cuenta de persona natural, urgencia).
5. Redacta la respuesta al cobrador y deja el reclamo listo para "No me hostiguen".

**Demo:** 3 cartas de ejemplo (una correcta, una con gastos ilegales, una estafa) → la herramienta distingue las tres y genera el reclamo.

**Competencia revisada:** no encontramos una herramienta para consumidores que lea la carta y revise todo esto ([búsqueda](https://www.df.cl/df-lab/innovacion-y-startups/toku-lanza-agente-de-inteligencia-artificial-para-automatizar-la-cobranza): la IA de cobranza que existe, como Toku, es para las empresas que cobran). El Sernac tiene la calculadora de topes y el formulario de reclamo: **son piezas que usamos**, no el mismo producto.

**Riesgos:** no puede parecer asesoría legal (siempre "orientación" y derivación al Sernac o la CAJ); hay que verificar los topes vigentes de la ley.

---

## 3. Puntaje con la rúbrica oficial

Final = Impacto × 0,35 + Creatividad × 0,25 + Funcionalidad × 0,25 + Complejidad × 0,15.

| Lugar | Idea | Track | Impacto | Creatividad | Funcionalidad | Complejidad | **Final** |
|---|---|---|---|---|---|---|---|
| 1 | A. Auditor ciudadano de frecuencia | 01 y 02 | 5 | 4,5 | 3,5 | 4,5 | **4,43** |
| 2 | C. Lector de cartas de cobranza | 03 | 4,5 | 3,5 | 4,5 | 3 | **4,03** |
| 3 | B. ¿Cuánto taco trae este edificio? | 01 | 3,5 | 4,5 | 3,5 | 3,5 | **3,75** |

Como referencia, el agente de voz para personas ciegas sacó 4,10 en la primera búsqueda.

**Por qué:**
- **A** gana por Impacto (millones de viajes al día y un debate público sin datos independientes) y por Complejidad (recolección cada minuto, cálculo de intervalos, comparación con el plan y simulación). Pierde un poco en Funcionalidad porque necesita tiempo de recolección y la clave de Croma.
- **C** es la más fácil de terminar (no necesita datos en vivo) y tiene alto impacto, pero el Sernac cubre algunas piezas, lo que baja Creatividad.
- **B** es la más original, pero su impacto llega a menos gente y depende de PDF con formatos distintos.

---

## 4. Recomendación

1. **La idea A se puede sumar al proyecto actual** del agente de voz ([[Reto]]): usa los mismos datos (llegadas en vivo de Red) y el mismo track. El agente para personas ciegas responde "¿cuándo llega mi bus?" y el auditor demuestra, con datos, cuánto se espera de verdad en ese paradero. Juntas cuentan una historia más fuerte para el jurado.
2. Si se suma, hay que **empezar a recolectar datos de 1 a 3 paraderos lo antes posible**.
3. Antes de presentar: abrir Movilibot ([velocidades.seguimos.cl](https://velocidades.seguimos.cl/)) y preparar una frase de diferencia ("ellos muestran dónde están los buses; nosotros medimos cuánto esperas y si se cumple el plan").

## 5. Lo que falta hacer (personas)
- [ ] Cada integrante puntúa las 3 ideas y se promedia.
- [ ] Preguntar a un mentor de CChC o Patagónica si conocen una herramienta pública de intervalos por paradero.
- [ ] Decidir si la idea A se suma al proyecto actual y anotarlo en [[Decisiones]].
