# Estudio: 15 problemas del track "Ciudades y Territorio"

**El track dice:** "La información con que se planifican las ciudades está dispersa y es ilegible. Construye software que la ordene y la haga entendible."

Estudio hecho el 2026-12-05. Para cada problema: qué pasa, por qué sigue sin resolverse, qué datos tenemos y qué solución se podría construir. Las cifras tienen su fuente al final de cada punto.

**Glosario rápido**
- **PRC (Plan Regulador Comunal):** el documento de cada comuna que dice qué se puede construir en cada zona (altura, densidad, usos).
- **DOM (Dirección de Obras Municipales):** la oficina del municipio que da los permisos para construir.
- **OGUC y LGUC:** el reglamento y la ley nacionales de urbanismo y construcción.
- **Rol:** el número con que el SII identifica cada propiedad (por ejemplo 13101-18-1).

**Herramientas que tenemos**
- **Croma** (20.000 créditos): Ley Chile con todas las versiones de cada ley, ~158.000 dictámenes de Contraloría, SII Mapas (avalúo, destino, superficie y coordenadas de cada propiedad por rol), Red Movilidad (paraderos, recorridos y buses en vivo en Santiago) y documentos del SII.
- **Firecrawl** (5.000 créditos): lee cualquier página web o PDF y lo convierte en texto ordenado. **Ojo: máximo ~10 búsquedas por minuto.**
- **ElevenLabs:** explicar por voz.
- **Datos abiertos:** Censo 2024 por comuna (INE), indicadores urbanos SIEDU (INE), datos de compras públicas (ChileCompra), Catastro de Campamentos (MINVU y TECHO).

---

## 1. Los planes reguladores están viejos o no existen
- **Problema:** 91 comunas no tienen plan regulador ([CChC vía Emol](https://www.emol.com/noticias/Economia/2023/05/10/1094623/comunas-chile-sin-plan-regulador.html)). En el Gran Santiago, 28 de 34 comunas (82 %) lo tienen desactualizado ([Infraestructura Pública](https://www.infraestructurapublica.cl/?p=80674)). La ley pide actualizarlos cada 10 años, pero en promedio tienen ~21 años ([CIPER](https://www.ciperchile.cl/?p=179823)).
- **Por qué no se resuelve:** actualizar un plan demora años y requiere estudios caros. Los municipios tienen en promedio 1,8 profesionales para hacerlo ([La Tercera](https://www.latercera.com/pulso/noticia/estudio-senala-que-hay-solo-18-profesionales-en-promedio-por-comuna-para-modificar-los-planes-reguladores-desactualizados/)).
- **Datos:** Firecrawl (planes publicados por cada municipio y por el MINVU), Ley Chile (plazos legales).
- **Solución posible:** un semáforo nacional que muestre la antigüedad del plan de cada comuna y qué normas quedaron obsoletas.
- **Potencial para nosotros:** medio. La base de datos de antigüedades hay que armarla a mano.

## 2. Nadie sabe qué se puede construir en un terreno
- **Problema:** para saberlo hay que pedir un Certificado de Informaciones Previas en la DOM de cada comuna. Desde agosto de 2025 el MINVU tiene un Portal IPT, pero **ya no guarda los planes**: solo enlaza a la web de cada municipio ([MINVU, asistencia técnica Portal IPT](https://www.minvu.gob.cl/wp-content/uploads/2025/09/Asistencia-Tecnica_Portal-IPT-nacional_09.09.2025.pdf)).
- **Por qué no se resuelve:** cada una de las 345 comunas publica a su manera (PDF, planos escaneados, visores distintos) y nadie está obligado a usar un formato que un computador pueda leer.
- **Datos:** SII Mapas (destino, superficie y coordenadas del terreno), Firecrawl (ordenanza del plan regulador de la comuna), Ley Chile (OGUC).
- **Solución posible:** "Ficha de mi terreno": con el rol, se muestra en lenguaje simple qué hay hoy, cuánto vale para el SII y qué permite la norma.
- **Potencial para nosotros:** **alto**. Es exactamente lo que pide el track.

## 3. Los permisos de edificación demoran meses
- **Problema:** en 2025 un permiso demoraba en promedio 322 días en las DOM, y en 2026 bajó a 147 días ([publicación en Instagram; falta confirmar la fuente oficial](https://www.instagram.com/p/DZGNLXvgdKD/)). En algunas regiones llega a 900 días ([CChC](https://cchc.cl/noticias/observatorio-de-cchc-encontro-plazos-de-hasta-900-dias-en-el-proceso-de-obtencion-de-permisos-para-la-construccion-en-la-region)). La Ley 21.718 (2025) obliga a cada DOM a publicar cada mes en su web la lista de permisos otorgados ([Ley 21.718](https://www.bcn.cl/leychile/navegar?idNorma=1208743)).
- **Por qué no se resuelve:** esas listas quedan repartidas en 345 sitios web, casi siempre como PDF. Ningún vecino revisa 345 PDFs.
- **Datos:** Firecrawl (leer las publicaciones mensuales de las DOM), Ley Chile (plazos legales).
- **Solución posible:** "¿Qué se va a construir cerca de mí?": juntar los permisos publicados de varias comunas y avisar a los vecinos.
- **Potencial para nosotros:** **alto**. La obligación de publicar es nueva y nadie ha ordenado esos datos.

## 4. Las reglas urbanas son un enredo y se contradicen
- **Problema:** la OGUC cambia seguido, el MINVU ya va en más de 548 circulares DDU que la interpretan ([MINVU](https://www.minvu.gob.cl/wp-content/uploads/2019/06/INDICE-CIRCULARES-DDU-GENERALES-HASTA-DDU-548.pdf)), y Contraloría a veces corrige a las DOM. En Estación Central ordenó invalidar permisos de los "guetos verticales" ([DF](https://www.df.cl/empresas/infraestructura-inmobiliaria/inmobiliarias-insisten-en-los-guetos-verticales-van-a-la-justicia-y)).
- **Por qué no se resuelve:** la información está en tres lugares distintos (la ley, las circulares y los dictámenes) y escrita para abogados.
- **Datos:** **Croma**: Ley Chile (con historial de versiones de la OGUC) y dictámenes de Contraloría. Firecrawl: circulares DDU.
- **Solución posible:** un asistente que responda una duda urbana citando el artículo vigente y el dictamen de Contraloría que lo interpreta.
- **Potencial para nosotros:** **alto**. Son los datos más completos que tenemos y no depende de PDFs municipales.

## 5. Campamentos en crecimiento y en zonas de riesgo
- **Problema:** hay 1.428 campamentos con 120.584 familias, una cifra histórica ([TECHO, Catastro 2024-2025](https://cl.techo.org/wp-content/uploads/sites/9/2025/04/CN24-25-resumen_eje.pdf)). El 22 % está expuesto a amenazas naturales según los propios planes reguladores ([Semanario Local](https://www.semanariolocal.cl/?p=25370)).
- **Por qué no se resuelve:** el catastro del MINVU y el de TECHO son distintos, y la base del MINVU es solo para investigación ([MINVU](https://www.minvu.gob.cl/catastro-de-campamentos/)). Además, de quién es el terreno está en otra fuente (Conservador de Bienes Raíces) que no es abierta.
- **Datos:** Firecrawl (catastros publicados), SII Mapas (avalúo y destino del terreno si se conoce el rol).
- **Solución posible:** una ficha por campamento que cruce riesgo, terreno y programas disponibles.
- **Potencial para nosotros:** medio. Los datos clave tienen restricciones de uso.

## 6. Nadie se pone de acuerdo en cuántas viviendas faltan
- **Problema:** el MINVU calcula un déficit de 491.804 viviendas ([MINVU](https://www.minvu.gob.cl/noticia/minvu-deficit-habitacional-disminuye-y-llega-a-491-804-viviendas/)) y la CChC habla de 834.000 hogares ([CChC](https://www.facebook.com/camarachilenadelaconstruccion/posts/conocida-la-cifra-de-834000-hogares-en-d%C3%A9ficit-habitacional-lo-urgente-es-pasar-/1312143950955903/)). El hacinamiento crítico subió de 42.128 a 57.332 viviendas entre 2017 y 2024 ([INE](https://www.ine.gob.cl/sala-de-prensa/prensa/general/noticia/2025/05/30/censo-2024-el-61-1-de-los-hogares-residen-en-una-vivienda-propia-y-el-26-2-en-una-vivienda-arrendada)).
- **Por qué no se resuelve:** cada institución mide distinto. Los microdatos del Censo 2024 por comuna se publicaron en diciembre de 2025, pero hay que saber estadística para usarlos ([INE](https://www.ine.gob.cl/sala-de-prensa/prensa/general/noticia/2025/12/04/ine-publica-base-de-datos-del-censo-de-poblaci%C3%B3n-y-vivienda-2024)).
- **Datos:** Censo 2024 (INE), informes del MINVU y la CChC (Firecrawl).
- **Solución posible:** un "traductor de cifras" que explique por qué cada institución da un número distinto, comuna por comuna.
- **Potencial para nosotros:** medio-bajo. Requiere procesar microdatos.

## 7. El riesgo de desastres no llega a la planificación
- **Problema:** después del incendio de Viña del Mar (2024), el MINVU identificó zonas de riesgo muy alto de incendio en 64 comunas ([publicación en Instagram que cita un mapa del MINVU](https://www.instagram.com/p/Df4uevYJb4f/)). Un estudio de 2025 describe la interfaz urbano-forestal como "tierra de nadie": planes obsoletos y sin estudios de riesgo ([Revista Urbano, SciELO](https://www.scielo.cl/scielo.php?script=sci_arttext&pid=S0718-36072025000200052&lang=es)).
- **Por qué no se resuelve:** los mapas de riesgo los hacen distintos servicios (SENAPRED, CONAF, MINVU) y no se integran en los planes reguladores, que se actualizan cada ~20 años.
- **Datos:** Firecrawl (mapas e informes de riesgo publicados), SII Mapas (coordenadas de la propiedad).
- **Solución posible:** "¿Mi casa está en zona de riesgo?", con la dirección y la explicación de qué hacer.
- **Potencial para nosotros:** medio. Los mapas de riesgo suelen venir en formatos geográficos difíciles de leer en 24 horas.

## 8. Las áreas verdes están repartidas de forma desigual
- **Problema:** solo 18 de 117 comunas cumplen el estándar de 10 m² de áreas verdes por habitante, y 23 comunas tienen un solo parque ([INE, SIEDU](https://www.ine.gob.cl/sala-de-prensa/prensa/general/noticia/2019/11/06/ine-presenta-mapas-que-muestran-comunas-con-mejor-y-peor-acceso-a-%C3%A1reas-verdes-en-el-pa%C3%ADs)).
- **Por qué no se resuelve:** el SIEDU existe, pero solo cubre 117 comunas, se actualiza poco y no se conecta con las decisiones de inversión.
- **Datos:** SIEDU (INE), Firecrawl.
- **Solución posible:** un comparador de comunas en lenguaje simple ("tu comuna tiene X m² por persona; la meta es 10").
- **Potencial para nosotros:** medio. Hay datos, pero el problema ya tiene visor (siedu.ine.cl).

## 9. Vivir lejos del transporte público
- **Problema:** en hora punta, un viaje en transporte público puede llegar a dos horas en comunas como Quilicura ([Infraestructura Pública](https://www.infraestructurapublica.cl/casen-2017-muestra-fuerte-diferencia-tiempos-traslado-santiaguinos-segun-tipo-trabajo/)). Los viajes en transporte público demoran más que en auto ([CEP](https://static.cepchile.cl/uploads/cepchile/2022/09/pder475_srazmilic.pdf)).
- **Por qué no se resuelve:** se aprueban viviendas sin mirar el transporte, porque los datos de vivienda (MINVU) y de transporte (DTPM) están separados.
- **Datos:** **Croma Red Movilidad** (paraderos cercanos a un punto, recorridos, frecuencia, accesibilidad en silla de ruedas), SII Mapas (coordenadas de la propiedad).
- **Solución posible:** un "puntaje de conectividad" de una dirección: paraderos a menos de 500 m, cuántos buses pasan por hora y si son accesibles.
- **Potencial para nosotros:** **alto**, aunque solo para Santiago. Datos listos y en vivo.

## 10. Las contribuciones y los avalúos son una caja negra
- **Problema:** el último reavalúo subió el avalúo general en 23,4 % ([SII](https://www.sii.cl/noticias/2025/minuta_impuesto_territorial.pdf)). Hay críticas por la falta de claridad en cómo se calcula, y el SII se comprometió a mostrar las compraventas que usa ([BioBio](https://www.biobiochile.cl/noticias/economia/actualidad-economica/2026/07/28/sii-transparentara-las-compraventas-usadas-para-fijar-el-avaluo-de-terrenos-y-calcular-contribuciones.shtml)). El reavalúo de 2026 se postergó ([Emol](https://www.emol.com/noticias/Economia/2026/01/22/1189400/contribuciones-reavaluo-2026.html)).
- **Por qué no se resuelve:** la metodología es técnica y el dato de cada propiedad está en el mapa del SII, propiedad por propiedad.
- **Datos:** **Croma SII Mapas** (avalúo total, parte afecta y exenta, valor del terreno de la zona), documentos del SII.
- **Solución posible:** "Entiende tu avalúo": con el rol, se explica cuánto vale tu propiedad para el SII, qué parte paga contribuciones y cómo se compara con la zona.
- **Potencial para nosotros:** **alto**. Un solo dato de Croma y se entiende en 10 segundos.

## 11. No se sabe en qué se gastan los aportes de las inmobiliarias
- **Problema:** desde la Ley 20.958, las inmobiliarias pagan aportes al municipio para mejorar el espacio público. El Consejo para la Transparencia encontró municipios que no informaban quién había pagado ([CPLT 2025](https://www.consejotransparencia.cl/wp-content/uploads/2025/06/Informe-Aportes-de-Inmobiliarias.pdf)).
- **Por qué no se resuelve:** cada municipio informa en su propio sitio de transparencia y muchos no tienen su plan de inversiones aprobado.
- **Datos:** Firecrawl (portales de transparencia municipales), Ley Chile (Ley 20.958).
- **Solución posible:** un rastreador por comuna: cuánto entró, de qué proyecto y en qué se gastó.
- **Potencial para nosotros:** medio. Los portales de transparencia son difíciles de leer automáticamente.

## 12. Los vecinos no participan en los planes reguladores
- **Problema:** las consultas públicas de los planes reguladores tienen baja participación (ejemplo: Las Salinas, en Viña del Mar ([Facebook](https://www.facebook.com/somoslassalinas/posts/el-plan-regulador-define-c%C3%B3mo-se-vive-y-desarrolla-una-ciudad-por-eso-desde-las-/1512328457741258/))).
- **Por qué no se resuelve:** los documentos son planos técnicos y ordenanzas llenas de términos como "coeficiente de constructibilidad". Un vecino no entiende qué cambia en su cuadra.
- **Datos:** Firecrawl (documentos de la consulta), ElevenLabs (explicación por voz).
- **Solución posible:** un "explicador de consulta pública": sube la ordenanza y responde "¿qué cambia en mi calle?".
- **Potencial para nosotros:** medio-alto. Lo difícil es leer los planos.

## 13. La evaluación ambiental de proyectos demora años
- **Problema:** en 2025, una Declaración de Impacto Ambiental demoró en promedio 399 días y un Estudio de Impacto Ambiental 1.124 días ([Estribor](https://estribor.cl/es/blog/permisos-ambientales-chile.html)). El 77 % de los proyectos tuvo retrasos ([USS](https://politicaspublicas.uss.cl/noticia/permisologia-le-costo-a-chile-casi-us3-mil-millones-y-mantiene-en-espera-mas-de-40-mil-empleos/)).
- **Por qué no se resuelve:** cada expediente tiene cientos de documentos y opinan muchos servicios. Las comunidades no logran seguirlo.
- **Datos:** Firecrawl (expedientes públicos del SEIA), Ley Chile.
- **Solución posible:** un resumen simple de un proyecto: qué es, dónde está, en qué etapa va y cuándo puedo opinar.
- **Potencial para nosotros:** medio. Está más cerca del medio ambiente que de las ciudades.

## 14. Obras públicas abandonadas
- **Problema:** Contraloría detectó 517 obras públicas que quedaron sin terminar en los últimos 10 años ([Cooperativa](https://cooperativa.cl/noticias/pais/obras-publicas/contraloria-mas-de-517-obras-publicas-quedaron-sin-terminar-en-la/2025-11-18/144427.html)). Un CESFAM en Calama acumula 69 meses de atraso ([La Tercera](https://www.latercera.com/nacional/noticia/municipios-acusan-que-de-las-mas-de-500-obras-sin-culminar-detectadas-por-contraloria-hay-cesfam-con-69-meses-de-atraso/)).
- **Por qué no se resuelve:** el contrato está en Mercado Público, el avance en el municipio y las auditorías en Contraloría. Nadie junta las tres.
- **Datos:** **Croma Contraloría**, datos abiertos de ChileCompra (la API pide un ticket con Clave Única ([ChileCompra](https://www.chilecompra.cl/api/))), Firecrawl.
- **Solución posible:** una ficha por obra: cuánto costó, cuánto debía durar, cuánto lleva y qué dijo Contraloría.
- **Potencial para nosotros:** medio. Unir las fuentes toma tiempo.

## 15. Municipios sin equipo para planificar
- **Problema:** una parte importante de las comunas no podría financiar su operación sin transferencias ([DF](https://www.df.cl/regiones/un-tercio-de-las-comunas-de-chile-no-podria-financiar-su-operacion-si-no)). Los municipios rurales tienen los equipos técnicos más chicos ([UDP 2026](https://politicaspublicas.udp.cl/cms/wp-content/uploads/2026/07/260710_UDP-Policy-Paper_Busco_1.2.pdf)).
- **Por qué no se resuelve:** es un problema de plata y de personas, no de tecnología. Es la causa de fondo de los problemas 1, 2, 3 y 11.
- **Datos:** SINIM (indicadores municipales), Croma (Ley Chile y Contraloría).
- **Solución posible:** un "asistente para la DOM" que responda dudas normativas citando ley y dictámenes, para que un equipo chico trabaje como uno grande.
- **Potencial para nosotros:** medio-alto. Es la misma herramienta del problema 4, con otro usuario.

---

## Resumen: dónde tenemos más potencial

| # | Problema | Datos listos | Demo en 24 h | Potencial |
|---|---|---|---|---|
| 2 | ¿Qué se puede construir en mi terreno? | Croma + Firecrawl | Sí, para 1 comuna | **Alto** |
| 10 | Entender mi avalúo | Croma (SII Mapas) | Sí | **Alto** |
| 9 | Conectividad de una dirección | Croma (Red Movilidad) | Sí, solo Santiago | **Alto** |
| 4 | Normas urbanas que se contradicen | Croma (Ley Chile + Contraloría) | Sí | **Alto** |
| 3 | ¿Qué se construirá cerca de mí? | Firecrawl | Sí, con 2 o 3 comunas | **Alto** |
| 12 | Planes reguladores explicados al vecino | Firecrawl + ElevenLabs | Parcial | Medio-alto |
| 15 | Asistente para la DOM | Croma | Sí | Medio-alto |
| 1, 5, 6, 7, 8, 11, 13, 14 | El resto | Datos dispersos o restringidos | Difícil | Medio o bajo |

## Qué ya existe y qué falta (revisado el 2026-12-05)

| # | Problema | Lo que ya existe | Qué sigue sin resolverse | Estado |
|---|---|---|---|---|
| 1 | Planes reguladores viejos | Programa MINVU de apoyo (2023); proyecto de ley para acortar plazos, en tercer trámite ([MINVU](https://www.minvu.gob.cl/noticia/proyecto-de-ley-que-reduce-plazo-para-elaborar-planes-reguladores-avanza-en-el-senado-y-pasa-a-tercer-tramite/)) | Siguen viejos; no hay un tablero público de antigüedad | 🟡 En camino |
| 2 | Qué se puede construir en un terreno | Portal IPT del MINVU (solo enlaces) | Nadie lo explica en simple para una propiedad | 🔴 Abierto |
| 3 | Permisos lentos | Ley 21.718 (2025); DOM en Línea en ~113 DOM, 34 % del país ([Portal Inmobiliario](https://www.portal360inmobiliario.com/noticias/gobierno-licita-ms-de-800-millones-para-modernizar-dom-en-lnea-y-enfrentar-la-permisologa)); **Revi, de la CChC y CENIA**, IA que revisa expedientes en 17 municipios ([24horas](https://www.24horas.cl/actualidad/nacional/cchc-y-cenia-lanzan-herramienta-de-ia-para-acelerar-tramitacion-de-permisos)); Observatorio de Plazos de ADI y TOCTOC | La lista mensual de permisos para vecinos no está ordenada en ningún lado | 🟡 Lado municipal cubierto; lado vecino abierto |
| 4 | Normas enredadas | Ley Chile, buscador de Contraloría, circulares DDU, todos por separado | Nadie junta ley, circular y dictamen en una sola respuesta simple | 🔴 Abierto |
| 5 | Campamentos | Catastro y sistema territorial del MINVU; tablero de TECHO | Uso restringido; no se cruza con el terreno | 🟡 Parcial |
| 6 | Déficit habitacional | Cifras de MINVU, CChC y Censo 2024 | No hay una explicación de por qué difieren | 🔴 Abierto |
| 7 | Riesgo de desastres | **Visor Chile Preparado** de SENAPRED, que busca por dirección ([T13](https://www.t13.cl/noticia/nacional/te-puede-servir/visor-chile-preparado-este-mapa-incendios-forestales-13-12-2024)); visor de puntos críticos de la U. de Chile ([U. de Chile](https://uchile.cl/noticias/242318/visores-u-de-chile-identifican-15-mil-puntos-criticos-del-invierno)) | Los planes reguladores no incorporan ese riesgo | 🟢 Consulta ciudadana resuelta |
| 8 | Áreas verdes | Visor SIEDU del INE | Datos antiguos; solo 117 comunas | 🟢 Resuelto (con límites) |
| 9 | Transporte | Apps de viaje (Red, Moovit) | Nadie mide la conectividad de una dirección para decidir dónde vivir o construir | 🟡 Parcial |
| 10 | Avalúos | Mapas SII y consulta de antecedentes del SII; guía con ejemplos ([SII](https://www.sii.cl/destacados/impuesto_territorial/Ej_Casa.pdf)) | Nadie lo explica en simple ni lo compara con la zona | 🟡 El dato existe; falta la explicación |
| 11 | Aportes de inmobiliarias | Portales de transparencia municipales | Incompletos y dispersos | 🔴 Abierto |
| 12 | Participación en planes | Consultas públicas formales | Documentos ilegibles para vecinos | 🔴 Abierto |
| 13 | Evaluación ambiental | e-SEIA con expedientes públicos | Ilegible para comunidades | 🟡 Parcial |
| 14 | Obras abandonadas | **GEO-CGR** de Contraloría ([ChileCompra](https://www.chilecompra.cl/2014/12/contraloria-presento-nuevo-portal-geo-cgr-para-el-control-ciudadano-de-obras-publicas/)) | Poco conocido; no se cruza con el municipio | 🟡 Parcial |
| 15 | Municipios sin equipo | SINIM; Revi (CChC) para permisos | Sin asistente para dudas normativas | 🟡 Parcial |

**Conclusión:** la "Ficha de mi terreno" combina los problemas 2, 4, 9 y 10, que siguen **abiertos o a medias**. **No hay que competir con Revi:** Revi ayuda al municipio a revisar expedientes. Nuestra ficha ayuda al vecino o al comprador a entender un terreno. Pueden presentarse como complementarias ante la CChC y CENIA.

## Idea que junta lo mejor: "Ficha de mi terreno"
Un solo MCP que, con el **rol** (o una dirección de una comuna de prueba), entrega en lenguaje simple:
1. **Qué es y cuánto vale:** destino, superficie y avalúo (Croma SII Mapas, problema 10).
2. **Cómo se conecta:** paraderos cercanos, frecuencia y accesibilidad (Croma Red Movilidad, problema 9).
3. **Qué permite la norma:** artículos de la OGUC y dictámenes de Contraloría (Croma, problema 4) y la ordenanza del plan regulador de esa comuna (Firecrawl, problema 2).
4. **Qué se está construyendo cerca:** permisos publicados por la DOM (Firecrawl, problema 3). Este paso es opcional, si queda tiempo.

**Versión simple si algo falla:** quedarnos con los pasos 1 y 2, que solo usan Croma.

## Cuidados
- Croma **no** tiene los planes reguladores. Esos salen de Firecrawl, comuna por comuna: para la demo, elegir **una** comuna.
- SII Mapas busca por **rol**, no por dirección. Para la demo, tener 2 o 3 roles de ejemplo.
- Red Movilidad cubre **solo Santiago**.
- Firecrawl permite ~10 búsquedas por minuto: no hacer muchas seguidas en la demo.
- Falta crear la cuenta de Croma y poner `CROMA_API_KEY` en `.env.local` y en Vercel.
- La CChC es sponsor del hackatón: los problemas 1, 2, 3 y 6 son temas que ellos estudian.
