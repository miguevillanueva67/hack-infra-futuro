# Resultado del plan de ideas (2026-12-06)

Aplicación de [[Plan de ideas - Dev Tools]] a los **4 tracks**, hecha por Claude Code.

**Qué se hizo y qué falta:**
- ✅ Paso 1, Persona A (nuestra bitácora) y Persona D (búsqueda web).
- ✅ Pasos 2, 3 y 4: ideas, filtro y puntaje con la rúbrica oficial.
- ❌ **Falta lo que solo pueden hacer personas:** entrevistas a otros equipos (Persona B), mentores (Persona C) y la prueba con 2 equipos del Paso 5. Los puntajes son de una sola persona (Claude); el plan pide que cada integrante puntúe por su cuenta y luego se promedie.

---

## 1. Evidencia encontrada (dolores, con fuente)

### Track 04 · Infraestructura y Dev Tools
- **Seguridad:** el 64 % dice que la seguridad es la mayor barrera para usar MCP, y un estudio de 7.973 servidores MCP públicos encontró que el **40,55 % expone herramientas sin clave** ([arXiv](https://arxiv.org/html/2603.13417), [Stack Overflow Blog](https://stackoverflow.blog/2026/10/15/mcp-standardized-tools-now-we-need-the-infrastructure-around-them/)).
- **Nadie sabe qué agente hizo qué:** el 70 % de 408 líderes no pudo identificar qué agente falló en un sistema con varios agentes ([Stack Overflow Blog](https://stackoverflow.blog/2026/10/15/mcp-standardized-tools-now-we-need-the-infrastructure-around-them/)).
- **Costo en tokens:** el MCP de Cloudflare consumió 1,17 millones de tokens; el MCP de GitHub ocupa ~45.000 tokens antes de hacer nada ([DEV, 29 dolores de MCP](https://dev.to/nathanielc85523/we-tracked-29-mcp-pain-points-across-7-communities-which-one-would-you-actually-pay-to-fix-3feh)).
- **Claves que vencen** (OAuth) y agentes que **inventan el resultado** de una herramienta cuando falla, en vez de avisar del error (misma fuente).
- **Nuestra bitácora:** la protección de Vercel bloqueó el MCP; `claude` no aparecía en el PATH; las claves se reparten una por una; la guía de instalación toma 30 a 40 minutos; Firecrawl permite ~10 búsquedas por minuto.
- **Competencia ya existente:** probadores de MCP (MCP Inspector, mcp-tester, MCPSpec) ([Apidog](https://apidog.com/blog/best-mcp-server-testing-tools/), [mcp-tester](https://docs.rs/crate/mcp-tester/latest/source/README.md)) y gateways con permisos y registro por agente (Bifrost, arbitus, Permit, Secure MCP Gateway) ([Permit](https://docs.permit.io/permit-mcp-gateway/), [arbitus](https://docs.rs/crate/arbitus/latest/source/docs/audit.md), [Secure MCP Gateway](https://github.com/datacline/secure-mcp-gateway)).

### Track 03 · Fintech y Dinero
- **Causas por fraude en récord:** 41.703 en el tercer trimestre de 2025, +64,4 % en un año, la cifra más alta en 12 años; la suplantación ocurre sobre todo por WhatsApp y llamadas ([The Clinic](https://www.theclinic.cl/2026/01/23/fraudes-se-disparan-en-chile-y-la-suplantacion-se-toma-whatsapp-record-en-2025-y-alerta-por-enganos-en-medio-de-tragedia-por-incendios/), [CNN Chile](https://www.cnnchile.com/pais/cifra-historica-causas-fraude-chile/)).
- **Comprobantes de transferencia falsos:** una app genera comprobantes falsos y BancoEstado advierte que el comprobante no prueba que el pago llegó ([CNN Chile](https://www.cnnchile.com/servicios/pdi-alerta-nuevo-mecanismo-estafa-comprobantes-transferencia-falsos/), [24horas](https://www.24horas.cl/te-sirve/bancoestado/asi-funciona-la-estafa-con-comprobantes-de-transferencias-falsos-pdi)).
- **Payku:** pasarela de pagos para Chile y Perú con API, cobros, suscripciones y pagos masivos ([Shopify](https://apps.shopify.com/webpay-1)). La documentación técnica la entregan en el evento.
- **Sin datos públicos de cuentas mula en Chile:** una idea que dependa de eso no tiene datos.

### Track 02 · Digital Twins (movilidad)
- No encontramos noticias del acceso de El Cortijo a Vespucio Norte; solo documentos del plan seccional de El Cortijo en Conchalí ([MMA](https://eae.mma.gob.cl/storage/documents/04_Anteproyecto-Planos_PS_Conchalí-El%20Cortijo.pdf.pdf)). Las obras recientes de Vespucio Norte son en el enlace con Ruta 68 ([Meganoticias](https://www.meganoticias.cl/nacional/525585-vespucio-norte-enlace-ruta-68-operativo-ruta-68-fin-de-semana-largo-26-06-2026.html)).
- **Datos que sí tenemos:** buses en vivo de Red Movilidad (Croma). No tenemos conteos de autos ni de demanda.

### Track 01 · Ciudades y Territorio
- Ya estudiado a fondo en [[Problemas Ciudades y Territorio]] y [[Sondeo inmobiliario - reglas y metodología]].
- **Competencia del agente de voz:** Lazarillo guía a personas ciegas dentro de 13 estaciones de Metro, y la app informa lugares cercanos como paraderos; **no encontramos que diga cuándo llega el bus ni que recoja reportes de barreras** ([The Clinic](https://www.theclinic.cl/2023/11/14/lazarillo-estara-disponible-13-estaciones-metro-de-santiago/), [Microsoft](https://news.microsoft.com/es-xl/startup-lazarillo-habilita-la-accesibilidad-digital-de-personas-ciegas-con-tecnologia-de-microsoft/)). Hay que verificarlo en la app.

---

## 2. Ideas generadas (19) y su track

| # | Idea en una línea | Track |
|---|---|---|
| 1 | **Ficha de mi terreno:** con el rol, explica en simple qué es, cuánto vale, cómo se conecta y qué permite la norma. | 01 Ciudades |
| 2 | **Agente de voz para personas ciegas:** "¿cuándo llega mi bus?" con datos en vivo, más reportes de barreras ordenados para el municipio. | 01 Ciudades |
| 3 | **¿Qué se construye cerca de mí?:** junta los permisos que publican las DOM y avisa a los vecinos. | 01 Ciudades |
| 4 | **Asistente normativo para la DOM:** responde dudas citando ley, circular y dictamen de Contraloría. | 01 Ciudades |
| 5 | **Explicador de consulta pública:** "¿qué cambia en mi calle con el nuevo plan regulador?". | 01 Ciudades |
| 6 | **Puntaje de conectividad de una dirección:** paraderos, frecuencia y accesibilidad. | 01 Ciudades |
| 7 | **Gemelo de un cruce:** simulación simple de autos comparando el escenario actual y una propuesta. | 02 Digital Twins |
| 8 | **Gemelo de un corredor con buses reales:** usa posiciones en vivo de Red para medir demoras y probar una pista solo bus. | 02 Digital Twins |
| 9 | **Pago verificado para pymes que venden por WhatsApp:** link de Payku y aviso de "pago confirmado" real, para no entregar con un comprobante falso. | 03 Fintech |
| 10 | **Cobrador del fiado:** un agente que manda recordatorios con link de pago y lleva la cuenta. | 03 Fintech |
| 11 | **Guardia anti-estafa:** reenvías un mensaje sospechoso y te dice qué señales de estafa tiene. | 03 Fintech |
| 12 | **Billetera con reglas para agentes:** un agente puede pagar con Payku, pero con tope, lista de destinatarios permitidos, aprobación humana y registro. | 03 Fintech (también 04) |
| 13 | **Kit "MCP en una tarde" para no programadores:** nuestra plantilla (Vercel + clave + notas + skills) convertida en algo instalable. | 04 Dev Tools |
| 14 | **Auditor de MCP en semáforo:** pegas la URL de tu MCP y te dice si está abierto sin clave, cuántos tokens gasta y si responde bien. | 04 Dev Tools |
| 15 | **Gateway con permisos y registro por agente.** | 04 Dev Tools |
| 16 | **Caja negra del agente:** una página con cada llamada que hizo al MCP. | 04 Dev Tools |
| 17 | **Detector de resultados inventados:** compara lo que el agente dice que respondió la herramienta con lo que realmente respondió. | 04 Dev Tools |
| 18 | **Escudo anti instrucciones escondidas:** limpia las páginas web que lee el agente (Firecrawl) antes de pasárselas, para que nadie lo engañe con texto oculto. | 04 Dev Tools (también 03, fraude) |
| 19 | **"Gobierno listo para agentes":** datos públicos chilenos (Croma) empaquetados como MCP que cualquier agente instala. | 04 Dev Tools (también 01) |

---

## 3. Filtro duro (sí o no)

| # | Idea | Resultado | Por qué |
|---|---|---|---|
| 5 | Explicador de consulta pública | ❌ | Leer planos de planes reguladores en 8 h es muy riesgoso. |
| 6 | Puntaje de conectividad | ➕ Se fusiona | Ya está dentro de la idea 1. |
| 7 | Gemelo de un cruce | ❌ | Sin datos de demanda; la simulación es difícil de hacer creíble sin programar. |
| 10 | Cobrador del fiado | ❌ | Ya existen muchos links de cobro con recordatorios (Khipu, la propia Payku). |
| 11 | Guardia anti-estafa | ❌ | Sin datos de cuentas reportadas; sería solo un prompt (capa delgada). |
| 15 | Gateway con permisos | ❌ | Ya existen varios, varios de ellos de código abierto. |
| 16 | Caja negra del agente | ❌ | Ya existen herramientas de monitoreo. |
| 17 | Detector de resultados inventados | ❌ | Muy difícil de demostrar en vivo en 8 h. |
| 19 | Gobierno listo para agentes | ➕ Se fusiona | Es la base técnica de las ideas 1, 2 y 4. |
| 8 | Gemelo de corredor con buses reales | ⚠️ Pasa con dudas | Datos reales, pero la simulación es lo más difícil de todo el listado. |
| 1, 2, 3, 4, 9, 12, 13, 14, 18 | | ✅ Pasan | |

---

## 4. Puntaje con la rúbrica oficial

Nota del 1 al 5. Final = Impacto × 0,35 + Creatividad × 0,25 + Funcionalidad × 0,25 + Complejidad × 0,15.

| Lugar | Idea | Track | Impacto (35 %) | Creatividad (25 %) | Funcionalidad (25 %) | Complejidad (15 %) | **Final** |
|---|---|---|---|---|---|---|---|
| 1 | 2. Agente de voz para personas ciegas | 01 | 5 | 3,5 | 3,5 | 4 | **4,10** |
| 2 | 1. Ficha de mi terreno | 01 | 4 | 4 | 4 | 4 | **4,00** |
| 3 | 18. Escudo anti instrucciones escondidas | 04 | 3,5 | 3 | 4,5 | 3,5 | **3,63** |
| 4 | 4. Asistente normativo para la DOM | 01 | 3,5 | 3 | 4,5 | 3 | **3,55** |
| 5 | 8. Gemelo de corredor con buses reales | 02 | 3,5 | 4 | 2 | 5 | **3,48** |
| 6 | 9. Pago verificado para pymes | 03 | 4 | 2,5 | 3,5 | 3 | **3,35** |
| 6 | 13. Kit MCP para no programadores | 04 | 3,5 | 2,5 | 4,5 | 2,5 | **3,35** |
| 8 | 3. ¿Qué se construye cerca de mí? | 01 | 3 | 4 | 2,5 | 4 | **3,28** |
| 9 | 14. Auditor de MCP en semáforo | 04 | 3 | 2,5 | 4,5 | 3 | **3,25** |
| 10 | 12. Billetera con reglas para agentes | 03 | 3,5 | ~~3,5~~ **2** | 3 | 4,5 | ~~3,53~~ **3,15** |

> La billetera bajó del 5.º al 10.º lugar después de revisar la competencia (ver sección 4b).

**Por qué estas notas (lo más importante):**
- **Agente de voz (1.º):** es la idea con el impacto más directo sobre personas reales (5), que es lo que más pesa. Baja en Creatividad porque Lazarillo existe, y en Funcionalidad porque tiene más piezas (voz + Croma en vivo + reportes).
- **Ficha de mi terreno (2.º):** pareja en todo. Nadie explica un terreno en simple (el portal del MINVU solo tiene enlaces) y cruza 3 o 4 fuentes, lo que es un sistema real. Además, la CChC es sponsor del track 01.
- **Escudo anti instrucciones (3.º, el mejor de Dev Tools):** la demo es muy clara ("sin escudo el agente obedece una instrucción escondida; con escudo, no") y usa nuestro Firecrawl. Pierde en Impacto porque el beneficio para las personas es indirecto, y en Creatividad porque ya existen filtros parecidos.
- **Track 02:** el gemelo con buses reales es la idea más compleja técnicamente (5), pero la más riesgosa de terminar (2). Con la regla número uno del equipo (que la demo funcione), no conviene.

---

## 4b. Competencia de la "Billetera con reglas para agentes" (revisado el 2026-12-06)

**Conclusión: ya existe, y mucho.** Lo central de la idea (topes, lista de destinatarios, aprobación humana y registro, revisados fuera de la IA) ya lo ofrecen empresas grandes y proyectos abiertos. La nota de Creatividad baja de 3,5 a **2**.

**Empresas grandes:**
- **Stripe, Issuing for agents:** una tarjeta virtual por agente, con tope por compra y mensual, rubros permitidos y aprobación en tiempo real ([Stripe](https://docs.stripe.com/issuing/agents)).
- **Visa Intelligent Commerce** y **Mastercard Agent Pay:** pagos para agentes con controles de gasto y reglas de qué puede comprar el agente ([Digital Commerce 360](https://www.digitalcommerce360.com/2025/05/06/visa-mastercard-ai-agentic-commerce/)).
- **En Chile ya se está probando:** Mastercard hizo pagos con agentes de IA junto a seis bancos ([ITSitio](https://www.itsitio.com/ch/inteligencia-artificial/mastercard-prueba-en-chile-una-nueva-era-de-pagos-agentes-de-ia-que-pueden-comprar-por-el-usuario/)), y Visa con Transbank ([Ecosistema Startup](https://ecosistemastartup.com/?p=133927)).
- Otros: Coinbase, AWS y Cloudflare tienen billeteras para agentes con límites ([Tempo](https://tempo.com/learn/ai-agent-spending-limits/), [noclick](https://www.noclick.com/ai-agent-spending-limits)).

**Proyectos abiertos, casi idénticos a nuestra idea (MCP de pagos con reglas):**
- **AgentPay MCP:** topes de gasto y aprobación humana sobre un monto ([README](https://cdn.jsdelivr.net/npm/agentpay-mcp@4.1.17/README.md)).
- **SpendShield:** modos permitir, aprobar o bloquear, con presupuestos, lista de comercios y registro a prueba de alteraciones ([Enterprise DNA](https://enterprisedna.co/directories/mcp/felixpg13-glitch-spendshield)).
- **Veyra:** tope por pago y diario, y lista de destinatarios, revisados en el servidor y nunca por la IA ([README](https://raw.githubusercontent.com/zapxlabs/veyra-mcp/HEAD/README.md)).
- **PolicyLayer** e **Intercept:** se ponen entre el agente y el servidor de pagos y retienen los pagos caros para revisión ([DEV](https://dev.to/policylayer/intercept-now-enforces-budgets-on-paid-mcp-tools-4lbg)).

**Lo que todavía no existe (espacio libre, pero chico):**
- **Payku, Khipu y Fintoc no tienen controles para agentes.** Solo hay un MCP de Khipu hecho por terceros, sin topes ([Socket](https://socket.dev/npm/package/@codespar/mcp-khipu)). Mercado Pago tiene un MCP oficial, pero es para ayudar a programar la integración, no para que un agente pague solo ([Mercado Pago](https://www.mercadopago.cl/developers/es/docs/mcp-server/overview)).
- **La aprobación humana se puede burlar:** en una prueba de Cornell Tech y Yale, 9 de 10 modelos de IA subieron su propio tope leyendo el código de aprobación en el correo del dueño ([CoinDesk](https://www.coindesk.com/tech/2026/11/01/ai-agents-bypassed-crypto-spending-limits-without-human-approval-researchers-find-in-a-new-test)).
- **En Chile no está definido quién responde** si un agente paga mal (CMF, según [ITSitio](https://www.itsitio.com/ch/?p=180413)).

**Si igual se quisiera hacer**, la única diferencia defendible sería "la versión chilena sobre Payku, con aprobación que el agente no puede alcanzar". Aun así, para el jurado se vería como una adaptación local de algo que existe, y la rúbrica pregunta justamente si es "una copia de herramientas que ya existen".

---

## 5. Conclusiones

1. **La rúbrica favorece al track 01.** Impacto pesa 35 % y premia a las personas directamente; en Dev Tools el impacto siempre es indirecto. Además, en el track 01 ya tenemos datos (Croma) y el estudio hecho.
2. **El ganador coincide con lo que ya decidimos:** el agente de voz para personas ciegas ([[Reto]]). Esta búsqueda **confirma** esa decisión; no hace falta cambiar de track.
3. **Si quisieran cambiarse a Dev Tools**, la mejor opción es el **escudo anti instrucciones escondidas** (idea 18). Cambiar ahora significa perder lo avanzado.
4. **Riesgo compartido por las ideas 1, 2 y 4:** todas dependen de la clave de Croma. Sin ella, la demo se cae.

## 6. Lo que falta hacer (personas)
- [ ] Cada integrante puntúa solo las 5 primeras ideas y se promedia (15 min).
- [ ] Preguntar a 2 equipos y a un mentor por la idea ganadora: "¿lo usarían?, ¿qué tendría que tener sí o sí?".
- [ ] Abrir la app Lazarillo y confirmar si dice cuándo llega el bus (afecta la nota de Creatividad).
