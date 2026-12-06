# Reto

**Desafío del hackatón:** infraestructura que los agentes de IA puedan usar.
**Track:** Ciudades y Territorio. "La información con que se planifican las ciudades está dispersa y es ilegible. Construye software que la ordene y la haga entendible." (elegido el 2026-12-05)
**Estudio de problemas:** [[Problemas Ciudades y Territorio]]

## Nuestra propuesta (nicho elegido el 2026-12-05)
- **Problema:** una persona ciega no puede leer el letrero del paradero ni ver qué bus viene. La información existe (Red publica llegadas en vivo), pero está en apps hechas para ver. Además, las barreras que enfrenta (paradero sin aviso sonoro, vereda rota, ascensor malo) nunca llegan a quienes planifican la ciudad.
- **Usuario:** personas ciegas o con baja visión en Santiago. Usuario secundario: municipios y Red (DTPM), que reciben los reportes ordenados.
- **Qué hace nuestro MCP:**
  1. `buses_cerca`: paraderos cerca de la persona y qué recorridos pasan (Croma, Red Movilidad, 1 crédito).
  2. `llegadas_paradero`: cuántos minutos faltan para cada bus (Croma, en vivo, 10 créditos).
  3. `reportar_barrera`: guarda un reporte de voz con lugar, tipo de barrera y descripción.
  4. `mis_derechos`: explica en simple la Ley 20.422 y lo que dice Contraloría (Croma, Ley Chile).
- **Cómo se usa:** la persona habla con un agente de voz de ElevenLabs. ElevenLabs se conecta a MCP por URL (HTTP streamable), así que usa nuestras herramientas sin programar nada extra.
- **Demo mínima (una función que funcione):** "Estoy en el paradero PA433, ¿cuándo llega el 210?" → el agente responde por voz con los minutos reales.
- **Demo completa:** + un reporte de barrera por voz + una página para el municipio con los reportes ordenados por paradero y tipo.
- **Cómo calza con el track:** ordena información dispersa (Red + ley + reportes) y la hace entendible por voz para quien no puede leerla; la participación ciudadana captura mucho más que un sí o no; el uso real de la ciudad se mide con reportes.
- **Cómo sabremos que ganamos:** la demo en vivo funciona por voz frente al jurado, con datos reales, y mostramos la página de reportes para el municipio.
- **Riesgos:** falta la clave de Croma (CROMA_API_KEY); hay apps existentes para personas ciegas (por ejemplo Lazarillo, verificar qué hacen hoy), así que lo nuestro debe ser la infraestructura abierta para agentes + los reportes para planificar; las llegadas en vivo cuestan 10 créditos cada una.
