# Ideas para el track "Gobierno listo para agentes"

Son puntos de partida, no decisiones. El sábado (17:30–19:30) elegimos UNA según lo que Croma permita y lo que digan los mentores.

**Criterios para elegir:** ¿hay datos reales disponibles (Croma o sitios .gob.cl)? ¿se puede mostrar en 1 función que funcione en 2 horas? ¿un juez entiende el problema en 10 segundos?

## 1. Asistente de beneficios del Estado
Un agente pregunta "tengo 28 años, arriendo en Maipú, ¿a qué subsidios califico?" y nuestro MCP busca en ChileAtiende y sitios .gob.cl y responde con requisitos y enlaces.
- Demo mínima: 1 pregunta, 3 beneficios con su fuente.
- Herramientas: Firecrawl (ya funciona), Croma si tiene datos de beneficios.

## 2. Trámites explicados por voz
Lo mismo que la idea 1, pero hablando: un agente de voz de ElevenLabs que usa nuestro MCP. Pensado para adultos mayores o personas que no usan internet.
- Demo mínima: preguntar en voz alta y escuchar la respuesta con un dato real.
- Riesgo: depende de que el MCP esté accesible para ElevenLabs (desactivar la protección de Vercel en la demo).

## 3. Datos públicos de mi comuna
"¿Cuánto gastó mi municipio en X?" o "¿qué licitaciones abrió?". El MCP expone datos de gobierno (Croma o Mercado Público) en un formato que cualquier agente entiende.
- Demo mínima: 1 pregunta sobre 1 comuna, con cifra y fuente.

## 4. Vigía de cambios normativos
El agente revisa páginas oficiales (Diario Oficial, ministerios) y avisa qué cambió para un rubro, por ejemplo "pymes de alimentos".
- Demo mínima: mostrar 1 cambio detectado y su resumen.

## 5. "Gobierno como API" para emprendedores
Un MCP que responde preguntas de negocio: patentes, permisos, inicio de actividades en el SII, con pasos y enlaces.
- Demo mínima: "quiero abrir una cafetería en Providencia, ¿qué necesito?" y la respuesta con 3 pasos y sus fuentes.

## Por qué todas encajan con el desafío
En todas, lo que construimos es **infraestructura**: un MCP que cualquier agente (Claude, ChatGPT, ElevenLabs) puede usar. La app o la voz son solo la forma de mostrarlo.
