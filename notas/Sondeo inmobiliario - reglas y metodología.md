# Sondeo inmobiliario: reglas y metodología

Guía de lo que una inmobiliaria revisa **antes de comprar un terreno y construir**, ordenada para el primer "sondeo" de una zona. Hecha el 2026-12-05.

> ⚠️ Esto es un mapa para el producto, no asesoría legal. Lo marcado **(verificar)** no se pudo confirmar en el texto oficial vigente. Antes de usarlo en un caso real hay que revisarlo en Ley Chile (BCN) o con un profesional.

---

## 1. ¿Tiene metodología? Sí, y son tres que se combinan

### A. Etapas de preinversión (de lo barato a lo caro)
Es el ciclo que usa el Estado para evaluar proyectos ([MOP, aula virtual](https://aulavirtual.mop.gob.cl/mod/resource/view.php?id=3388)) y que la industria aplica igual:

| Etapa | Pregunta | Costo | Quién la hace |
|---|---|---|---|
| **1. Idea o perfil = el "sondeo"** | ¿Vale la pena mirar este terreno? | Casi cero: solo información pública | Analista de la inmobiliaria → **aquí entra nuestro producto** |
| 2. Prefactibilidad | ¿Cuánto cabe y cuánto gano, más o menos? | Bajo: certificado de la DOM (CIP), cabida preliminar | Arquitecto + área comercial |
| 3. Factibilidad | ¿Lo compro? | Medio: estudio de títulos, mecánica de suelos, factibilidad sanitaria | Abogado, ingenieros |
| 4. Diseño y permisos | ¿Cómo lo construyo? | Alto | Todo el equipo |

**La regla del embudo:** cada etapa descarta terrenos antes de gastar en la siguiente. El sondeo debe descartar rápido y barato.

### B. "Mayor y mejor uso" (estándar internacional de tasación)
Para decidir **qué** construir, cada opción pasa cuatro filtros en orden:
1. **Legalmente permitido:** ¿lo deja la norma? (plan regulador, OGUC, restricciones).
2. **Físicamente posible:** ¿lo aguantan el terreno, el suelo y los servicios?
3. **Financieramente factible:** ¿los ingresos cubren los costos con margen?
4. **Máxima productividad:** de lo que pasa los tres filtros anteriores, ¿qué deja más valor al terreno?

El manual de tasaciones del MINVU incluye el "mejor uso potencial del terreno" como paso del análisis ([MINVU](https://proveedorestecnicos.minvu.gob.cl/wp-content/uploads/2022/04/CUERPO_N__2.pdf)). Los cuatro filtros son la formulación internacional (Appraisal Institute / IVS).

### C. Due diligence por dimensiones
Revisión por áreas: **normativa, técnica, legal, ambiental, comercial y económica**. Es el orden de las secciones 3 a 8 de esta nota.

---

## 2. La base legal del sondeo: las "normas urbanísticas"

La **LGUC, artículo 116**, define la lista oficial ([texto](https://iura.cl/norm-458dfl-minvu/116)). Son las normas de la ley, la OGUC y los planes reguladores sobre:

> usos de suelo · cesiones · sistemas de agrupamiento · coeficientes de constructibilidad · coeficientes de ocupación de suelo o de los pisos superiores · superficie predial mínima · frente predial mínimo · alturas máximas de edificación · adosamientos · distanciamientos · antejardines · ochavos y rasantes · densidades máximas · estacionamientos · franjas afectas a declaratoria de utilidad pública · áreas de riesgo o de protección.

El mismo artículo establece:
- **Certificado de Informaciones Previas (CIP):** la DOM lo emite a pedido y contiene esas normas para el predio. Vale mientras no cambien las normas.
- **Anteproyecto aprobado:** congela las normas urbanísticas para el proyecto durante el plazo que fije la OGUC. **Es clave para una inmobiliaria**, porque la protege si el plan regulador cambia.
- La DOM revisa que se cumplan las normas urbanísticas. Del resto (cálculo, instalaciones), solo revisa que se presenten los antecedentes, y la responsabilidad es de los profesionales que firman.

---

## 3. Factibilidad normativa: ¿qué deja construir la norma?

| # | Regla | Qué responde | De dónde sale | ¿Lo cubren nuestros datos? |
|---|---|---|---|---|
| 1 | **Uso de suelo** | ¿Se permite vivienda, comercio u oficinas? | Plan regulador (ordenanza de la zona) | 🟡 Firecrawl, comuna por comuna |
| 2 | **Coeficiente de constructibilidad** | m² construibles = terreno × coeficiente | Plan regulador | 🟡 Firecrawl |
| 3 | **Coeficiente de ocupación de suelo** | Huella máxima del edificio sobre el terreno | Plan regulador | 🟡 Firecrawl |
| 4 | **Altura máxima y rasantes** | Cuántos pisos; ángulo que limita la altura hacia los vecinos | Plan regulador + OGUC | 🟡 Firecrawl + 🟢 Ley Chile |
| 5 | **Densidad máxima** | Cuántas viviendas o habitantes por hectárea (la OGUC convierte habitantes a viviendas con una equivalencia fija **(verificar el valor)**) | Plan regulador + OGUC | 🟡 Firecrawl + 🟢 Ley Chile |
| 6 | **Sistema de agrupamiento** | Aislado, pareado o continuo | Plan regulador | 🟡 Firecrawl |
| 7 | **Distanciamientos, antejardín, adosamientos, ochavos** | Cuánto separarse de los deslindes y de la calle | Plan regulador + OGUC | 🟡 / 🟢 |
| 8 | **Superficie y frente predial mínimos** | Si se puede subdividir o si el terreno sirve tal como está | Plan regulador | 🟡 Firecrawl |
| 9 | **Estacionamientos** | Cuántos exigen por vivienda o m² | Plan regulador + OGUC | 🟡 / 🟢 |
| 10 | **Declaratoria de utilidad pública** | ¿Parte del terreno está reservada para una calle o un parque futuros? (expropiable) | Plan regulador; LGUC art. 59 | 🟡 Firecrawl |
| 11 | **Áreas de riesgo** | Inundación, remoción en masa, tsunami o incendio: piden estudio fundado | Plan regulador + OGUC | 🟡 Firecrawl; visor externo: [Visor Chile Preparado](https://www.t13.cl/noticia/nacional/te-puede-servir/visor-chile-preparado-este-mapa-incendios-forestales-13-12-2024) |
| 12 | **Áreas de protección y patrimonio** | Inmuebles o Zonas de Conservación Histórica; zonas típicas y monumentos (Ley 17.288) | Plan regulador + Consejo de Monumentos | 🟡 Firecrawl |
| 13 | **Integración social** | Beneficios normativos para proyectos con vivienda social (Ley 21.450) | Ley Chile | 🟢 Croma |
| 14 | **Cambios en trámite del plan regulador** | ¿Hay una modificación en curso que baje alturas? ("congelamiento") | Municipio | 🟡 Firecrawl; en 2025 el 50 % de las comunas de la RM estaba modificando su plan ([DF](https://www.df.cl/empresas/construccion/sector-construccion-en-alerta-el-50-de-las-comunas-de-la-rm-esta-en)) |
| 15 | **Interpretación oficial** | ¿Cómo se aplica la norma en casos dudosos? | Circulares DDU del MINVU; dictámenes de Contraloría | 🟢 Croma (Contraloría) + 🟡 Firecrawl (DDU) |

**Cabida rápida (lo primero que calcula una inmobiliaria):**
- m² máximos = superficie del terreno × coeficiente de constructibilidad.
- Huella máxima = superficie del terreno × coeficiente de ocupación de suelo.
- Viviendas máximas = densidad × hectáreas del terreno.
- **El límite real es el más estricto de los tres**, más la altura y las rasantes.

---

## 4. Factibilidad técnica y estructural: ¿se puede construir físicamente?

| # | Regla | Qué exige | Fuente | ¿Datos? |
|---|---|---|---|---|
| 16 | **Diseño sísmico** | DS 61 (2011) del MINVU y NCh 433 ([BCN](https://www.bcn.cl/leychile/navegar?idNorma=1034101)). Hubo una actualización importante reciente de la NCh 433 **(verificar vigencia)** | Ley Chile | 🟢 Croma (texto) |
| 17 | **Exploración geotécnica / mecánica de suelos** | El DS 61 regula la exploración para clasificar el suelo sísmicamente (art. 5). El estudio sigue la NCh 1508 y se exige con el permiso **(verificar el artículo de la OGUC)** | Estudio en terreno | 🔴 Requiere ir a terreno |
| 18 | **Suelos licuables** | Recomendaciones oficiales del MINVU (2025) ([MINVU](https://www.minvu.gob.cl/wp-content/uploads/2025/10/Manual-Estudio-de-Suelos-Licuables.pdf)) | Estudio | 🔴 Terreno; 🟡 zonas conocidas por Firecrawl |
| 19 | **Fallas geológicas activas** | La nueva norma sísmica restringe construir sobre fallas activas ([U. de Chile](https://uchile.cl/noticias/244197/nueva-norma-sismica-restrige-construccion-sobre-fallas-geologicas-activas)) **(verificar)** | Mapas geológicos | 🟡 Firecrawl |
| 20 | **Revisión del cálculo estructural** | Un revisor de cálculo es obligatorio en ciertos edificios (LGUC art. 116 bis A, edificios de uso público y otros casos de la OGUC) **(verificar)** | Ley Chile | 🟢 Croma |
| 21 | **Revisor independiente** | Obligatorio en **edificios de uso público** y otros casos de la OGUC. Rebaja 30 % los derechos municipales (LGUC art. 116 bis) ([texto](https://iura.cl/norm-458dfl-minvu/116-bis)) | Ley Chile | 🟢 Croma |
| 22 | **Factibilidad sanitaria** | Certificado de la empresa sanitaria para obra nueva, con **1 año de vigencia**. Puede exigir aportes reembolsables ([MINVU](https://participacionciudadana.minvu.cl/sites/default/files/respuestas_consulta_modificacion_oguc_reconstruccion_09.01.2024.pdf)) | Empresa sanitaria | 🔴 Hay que pedirlo |
| 23 | **Factibilidad eléctrica y de gas** | Certificado de la distribuidora | Distribuidora | 🔴 Hay que pedirlo |
| 24 | **Accesibilidad universal** | OGUC 4.1.7 y Ley 20.422 | Ley Chile | 🟢 Croma |
| 25 | **Seguridad contra incendio y reglamentación térmica** | OGUC, Título 4 **(verificar las versiones vigentes)** | Ley Chile | 🟢 Croma |
| 26 | **Topografía y deslindes** | Levantamiento; ¿coinciden los deslindes con el título? | Topógrafo | 🔴 Terreno |

---

## 5. Factibilidad vial y ambiental: ¿qué impacto genera y qué hay que mitigar?

| # | Regla | Qué exige | ¿Datos? |
|---|---|---|---|
| 27 | **IMIV** (Ley 20.958; DS 30/2017 del MTT) | Informe de mitigación vial según los viajes que genera el proyecto. Básico: 20 a 80 vehículos por hora; intermedio: 80 a 250; mayor: más de 250 ([presentación del reglamento](https://mfi.ese.cl/Archivos/Comunicaciones/Notas/Presentación_Reglamento_IMIV.pdf)). Su aprobación es requisito del permiso | 🟢 Ley Chile; 🟢 Red Movilidad (oferta de transporte cercana) |
| 28 | **Aporte al espacio público** (Ley 20.958) | Pago al municipio según la densificación | 🟢 Ley Chile |
| 29 | **SEIA** (Ley 19.300; DS 40, art. 3 letra h) | Proyectos inmobiliarios en **zonas latentes o saturadas** (la RM es saturada) entran a evaluación sobre ciertos umbrales: **300 viviendas o 7 ha** ([SMA](https://snifa.sma.gob.cl/General/Descargar/20612036466)). En 2026 hubo una modificación del literal h.1.3 **(verificar)** | 🟢 Ley Chile; 🟡 proyectos cercanos en el SEIA (Firecrawl) |
| 30 | **Planes de descontaminación** | Restricciones a la calefacción en ciudades con plan **(verificar por ciudad)** | 🟢 Ley Chile |
| 31 | **Restricciones aeronáuticas** | Alturas limitadas cerca de aeródromos (DGAC) **(verificar)** | 🟡 Firecrawl |

---

## 6. Factibilidad legal: ¿el terreno se puede comprar sin problemas?

| # | Regla | Qué se revisa | ¿Datos? |
|---|---|---|---|
| 32 | **Estudio de títulos** | Dominio vigente, cadena de dueños, hipotecas y gravámenes, prohibiciones, litigios (Conservador de Bienes Raíces) | 🔴 No es abierto |
| 33 | **Deudas del terreno** | Contribuciones impagas, deudas de servicios | 🔴 Parcial; 🟢 avalúo vía SII Mapas |
| 34 | **Servidumbres y expropiaciones** | Pasos, ductos, franjas de utilidad pública | 🟡 Plan regulador (Firecrawl) |
| 35 | **Copropiedad** | Si se venden departamentos: Ley 21.442 de copropiedad inmobiliaria | 🟢 Croma |
| 36 | **Plazos y reglas del permiso** | Ley 21.718: la DOM tiene 30 días (60 si la carga de ocupación es de 1.000 personas o más), y la mitad con revisor independiente ([MINVU DDU 525](https://www.minvu.gob.cl/wp-content/uploads/2019/06/DDU-525.pdf)) | 🟢 Croma |
| 37 | **Jurisprudencia** | Casos en que Contraloría invalidó permisos (ej.: Estación Central) | 🟢 Croma (Contraloría) |

---

## 7. Factibilidad comercial: ¿alguien lo va a comprar?

| # | Qué se mira | ¿Datos? |
|---|---|---|
| 38 | **Precio de venta en UF/m²** de proyectos cercanos | 🔴 Portales privados (TOCTOC, Portal Inmobiliario); no está en Croma |
| 39 | **Competencia:** permisos y proyectos nuevos en la zona | 🟡 Lista mensual de permisos de cada DOM (Ley 21.718), vía Firecrawl |
| 40 | **Velocidad de venta** (meses para agotar el stock) | 🔴 Informes privados (CChC, consultoras) |
| 41 | **Atributos de la ubicación:** transporte, áreas verdes, servicios | 🟢 Red Movilidad; 🟡 SIEDU |
| 42 | **Perfil de la demanda:** hogares, arriendo, hacinamiento | 🟡 Censo 2024 por comuna (INE) |

## 8. Factibilidad económica: ¿cuánto gano?

| # | Qué se calcula | ¿Datos? |
|---|---|---|
| 43 | **Valor del suelo:** referencia fiscal | 🟢 SII Mapas (avalúo y valor unitario del área homogénea) |
| 44 | **Incidencia del suelo:** costo del terreno ÷ ventas totales | 🟡 Se calcula con la cabida + precios |
| 45 | **Costos de construcción, derechos y aportes** | 🟡 Derechos municipales (LGUC art. 130, rebaja con revisor); aporte al espacio público |
| 46 | **Impuestos:** IVA en la venta de viviendas, contribuciones | 🟢 Oficios y circulares del SII (Croma) |
| 47 | **Margen, rentabilidad (TIR) y flujo** | 🔴 Modelo propio de la inmobiliaria |

---

## 9. Qué puede hacer nuestro producto: un sondeo automático

De las 47 reglas, el sondeo automático (etapa 1) puede:
- 🟢 **Responder con datos oficiales de Croma:** avalúo y valor de referencia del suelo, transporte cercano, todo el marco legal (LGUC, OGUC, DS 61, DS 30, DS 40, Ley 21.442, 21.450 y 21.718) y los dictámenes de Contraloría.
- 🟡 **Responder con Firecrawl, comuna por comuna:** normas de la zona del plan regulador, modificaciones en curso, permisos cercanos y proyectos en el SEIA.
- 🔴 **Marcar como "requiere estudio":** títulos, mecánica de suelos, factibilidades sanitaria y eléctrica, precios de mercado. **Decir honestamente qué falta también es valor**: es la lista de tareas de la etapa 2.

**Formato de salida propuesto (semáforo por dimensión):**

```
SONDEO PRELIMINAR · Rol 13101-18-1 · Santiago
Normativa   🟢 Uso residencial permitido · cabida ~X m²
Técnica     🔴 Falta mecánica de suelos y factibilidad sanitaria
Vial/Amb.   🟡 Probable IMIV básico · fuera de umbral SEIA
Legal       🔴 Falta estudio de títulos
Comercial   🟢 3 líneas de buses a < 300 m
Económica   🟡 Avalúo fiscal $X · valor ref. suelo X UF/m²
→ Siguiente paso: pedir CIP a la DOM y factibilidad sanitaria
```

Cada línea lleva su fuente y fecha, siguiendo el semáforo de confianza de [[Problemas Ciudades y Territorio]].
