# Revisión legal del Escudo de Pago Protegido

> **No es asesoría legal.** Esta es una revisión hecha por estudiantes en una hackatón (6 de diciembre de 2026), con ayuda de IA y fuentes oficiales públicas. Sirve para no decir cosas falsas en el pitch. Antes de operar con dinero real, hace falta la opinión de un abogado o abogada y de un contador.
>
> Hoy la demo usa **plata simulada** (o el sandbox de Payku) y **datos ficticios**.

## Resumen en 30 segundos

- **Confirmado:** vender algo propio y usado de vez en cuando no exige inicio de actividades ni paga IVA. La regla de los "50 abonos" existe (Ley 21.713), pero es un aviso de los bancos al SII, no un impuesto. La Ley del Consumidor no regula la venta entre dos particulares, pero sí nos regula a nosotros como plataforma.
- **Cambió:** la nueva ley de datos (21.719) ya **no** parte el 1-12-2026: se postergó al **15-10-2027** (Ley 21.855). Hoy rige la Ley 19.628.
- **Dudoso (no decirlo):** que "no tocamos la plata" (según el diseño del PDF, la plata pasa por un wallet nuestro dentro de Payku), que Payku esté "autorizado por la CMF" y si somos o no sujeto obligado ante la UAF.
- **Nuevo hallazgo:** desde la Ley 21.713, las plataformas de intermediación y los medios de pago deben pedir inicio de actividades **o** una declaración de "no estoy obligado", e informar al SII. Una versión real debe incluir eso.

## Tabla de afirmaciones

### A. Confirmadas

| Afirmación | Veredicto | Fuente | Qué significa |
|---|---|---|---|
| Una persona que vende **esporádicamente** un artículo propio usado no necesita inicio de actividades. | **CONFIRMADA** | [SII: ¿Quiénes deben iniciar actividades?](https://www.sii.cl/destacados/ley_cumplimiento_obligaciones_tributarias/quienes_deben_inicio.html) · [SII: ejemplos](https://www.sii.cl/destacados/ley_cumplimiento_obligaciones_tributarias/ejemplos_inicio_actividades.html) | El SII exceptúa a quien vende artículos usados (ropa, juguetes u otros similares) y no se dedica al comercio. Si vende seguido, deja de ser ocasional. |
| Esa venta ocasional **no paga IVA**. | **CONFIRMADA** (con matiz) | [DL 825, Ley del IVA, art. 2 N°3](https://www.bcn.cl/leychile/navegar?idNorma=6369) | El IVA lo paga el "vendedor" **habitual**. Es el SII quien decide si hay habitualidad, mirando qué se vende, cuánto y cada cuánto (Reglamento, DS 55, art. 4). No hay un número fijo en la ley. |
| Nuestro techo "5 ventas o $1.000.000 al mes" es una regla legal. | **FALSA** | Mismas fuentes | Es una regla **nuestra**, prudente, para no encubrir comercio habitual. La ley no fija ese número. Decirlo como "nuestro tope", no como "el tope del SII". |
| El "umbral de 50 abonos" existe y viene de la **Ley 21.713** (DO 24-10-2024), que creó el **art. 85 ter del Código Tributario**. | **CONFIRMADA** | [Circular SII N°2 de 2025 (incluye el texto del art. 85 ter)](https://www.sii.cl/normativa_legislacion/circulares/2025/circu2.pdf) · [Ley 21.713](https://www.bcn.cl/leychile/navegar?idNorma=1207746) | La regla exacta: el banco informa si en un mismo **día, semana o mes** una cuenta recibe **más de 50 abonos de 50 o más personas distintas**, o si en un **semestre** recibe **al menos 100 abonos de 100 personas distintas**. Se suman todas las cuentas del titular en ese banco. |
| Desde cuándo rige el reporte de los 50 abonos. | **CONFIRMADA** | [SII: información bancaria](https://www.sii.cl/destacados/ley_cumplimiento_obligaciones_tributarias/informacion_bancaria_tf.html) · Circular SII 2/2025 | Los bancos informan cada semestre, en julio y en enero. El primer informe fue en **julio de 2025**, con los abonos desde **enero de 2025**. |
| Quién informa los 50 abonos. | **CONFIRMADA** | Circular SII 2/2025, apartado 2 | Informan los bancos, las cooperativas de ahorro y crédito, las compañías de seguros y las empresas de depósito de valores. **No** informa nuestra plataforma. El informe incluye el RUT del titular, la cantidad de abonos y el monto total, pero **no** quién pagó. |
| La Ley 21.713 obliga a **plataformas digitales de intermediación** y a **proveedores de medios de pago** a exigir inicio de actividades **o** la declaración del usuario de que no está obligado, a informar al SII y a verificar que el usuario esté al día. | **CONFIRMADA** (la regla) | [Res. Ex. SII N°168 de 2025](https://www.sii.cl/normativa_legislacion/resoluciones/2025/reso168.pdf) · página del SII "quiénes deben iniciar actividades" (arriba) | Esto rige desde el **2-3-2026**. Deben informar cada año a quienes declararon no requerir inicio de actividades, con su cantidad de operaciones y montos. Si el usuario no está al día, el proveedor debe anticipar parte del IVA. Lo más probable es que una versión real nuestra quede dentro (ver dudosas). |
| Nuestra comisión de 2,5 % es un servicio que paga IVA y requiere boleta. | **CONFIRMADA** (regla general) | [SII: desde el 1-1-2023 todos los servicios pagan IVA](https://www.sii.cl/noticias/2022/211222noti01aav.htm) | Desde la Ley 21.420, los servicios pagan IVA salvo excepciones. La empresa que opere el Escudo debe emitir boleta por su comisión, como dice el PDF. Falta revisar si el 2,5 % incluye IVA. |
| La **Ley Fintec 21.521** (DO 04-01-2023) regula 7 servicios: financiamiento colectivo, sistemas alternativos de transacción, asesoría crediticia, asesoría de inversión, custodia de instrumentos financieros, enrutamiento de órdenes e intermediación de instrumentos financieros. | **CONFIRMADA** | [CMF: Todo sobre Fintec](https://www.cmfchile.cl/educa/621/w3-propertyvalue-48145.html) · [Ley 21.521](https://www.bcn.cl/leychile/navegar?idLey=21521) | Retener el pago de una compraventa de bienes no calza en esos 7 servicios, porque todos tratan de instrumentos financieros, inversión o crédito. Por eso, **en principio**, no necesitaríamos inscribirnos en el Registro de Prestadores de Servicios Financieros (RPSF) de la CMF por ese título. |
| La Ley 21.719 entra en vigencia el 1 de diciembre de 2026. | **FALSA** (ya cambió) | [Ley 21.855, Diario Oficial 23-11-2026](https://www.diariooficial.interior.gob.cl/publicaciones/2026/11/23/44606/01/2907953.pdf) · [Ley 21.719](https://www.bcn.cl/leychile/navegar?idLey=21719) | La Ley 21.855 cambió la fecha al **15 de octubre de 2027**. Hasta entonces rige la **Ley 19.628**. |
| Hoy nos aplica la Ley 19.628 sobre datos personales. | **CONFIRMADA** | [Ley 19.628](https://www.bcn.cl/leychile/navegar?idLey=19628) | Pedimos RUT y correo (comprador y vendedor) y la cuenta bancaria (vendedor). Debemos informar para qué los usamos y pedir autorización expresa (art. 4), usarlos solo para eso (art. 9), cuidarlos con diligencia (art. 11) y permitir pedir acceso, corrección o borrado (art. 12). |
| La Ley del Consumidor **no** regula la compraventa entre dos particulares que venden de vez en cuando. | **CONFIRMADA** (con matiz) | [Ley 19.496](https://www.bcn.cl/leychile/navegar?idNorma=61438) · [SERNAC: art. 1](https://www.sernac.cl/portal/609/w3-propertyvalue-58648.html) | La ley exige un "proveedor" que vende o presta servicios en forma **habitual**. Un particular que vende su bici una vez no lo es. Si el vendedor es habitual (nuestro Modo Pyme), sí puede ser proveedor. |
| La Ley del Consumidor **sí** nos aplica a nosotros como plataforma que cobra por su servicio. | **CONFIRMADA** (criterio del SERNAC) | [SERNAC: dictamen sobre plataformas (2022)](https://www.sernac.cl/portal/618/w3-article-65306.html) | Prestamos un servicio habitual y pagado a consumidores. Debemos dar información clara (precio total y comisión), condiciones de uso, un canal de reclamos y responder por nuestro servicio. |

### B. Dudosas (no decirlas como hechos)

| Afirmación | Veredicto | Fuente | Qué significa |
|---|---|---|---|
| "No custodiamos fondos" / "nosotros no tocamos la plata". | **DUDOSA** | PDF de la spec (sección 3: "pasa el monto al wallet de nuestra cuenta en Payku", "el fee queda en nuestro wallet") · [Ley General de Bancos, art. 39](https://www.bcn.cl/leychile/navegar?idNorma=83135) | Según el diseño del PDF, la plata del comprador pasa por **nuestro** wallet en Payku antes de llegar al vendedor. Eso es recibir plata de terceros. La Ley de Bancos prohíbe recibir dinero del público en forma habitual sin autorización. Hay que confirmar con Payku que el depósito pueda salir directo al vendedor, o con fondos separados por contrato. |
| "Bajo la Ley Fintec no necesitamos registro porque no custodiamos." | **DUDOSA** | CMF: Todo sobre Fintec | La Ley Fintec no dice eso. Si no necesitamos registro es porque **no prestamos** ninguno de sus 7 servicios, no porque "no custodiemos". La razón es distinta y conviene no mezclarlas. |
| Somos "proveedor de iniciación de pagos" (Fintec, finanzas abiertas). | **DUDOSA**, probablemente no | [Res. Ex. SII 76 de 2026 (lista de sectores que reportan a la UAF)](https://www.sii.cl/normativa_legislacion/resoluciones/2026/reso76.pdf) · Ley 21.521 | El pago lo inicia el medio que Payku usa (Fintoc, Floid o Etpay), no nosotros. Si algún día iniciáramos pagos directamente desde la cuenta del comprador, sí podría tocarnos inscribirnos en la CMF y reportar a la UAF. |
| "Payku es un PSP autorizado / regulado por la CMF." | **DUDOSA** | [CMF, comunicado del 4-3-2025](https://www.cmfchile.cl/portal/prensa/625/w4-article-91655.html) | Payku SpA aparece en una lista de la CMF de proveedores de servicios de pago (PSP) habilitados para seguir operando mientras se adaptan a la norma. No verificamos su inscripción definitiva. Decir solo "Payku, proveedor de pagos". |
| Nuestra plataforma es "sujeto obligado" de la UAF (Ley 19.913). | **DUDOSA** | [Ley 19.913](https://www.bcn.cl/leychile/navegar?idLey=19913) · Res. Ex. SII 76 de 2026 (lista oficial de sectores) | Hoy no calzamos claramente en la lista: bancos, emisores de tarjetas de prepago, empresas de transferencia de dinero, prestadores Fintec, etc. Pero si recibimos plata y la repartimos a vendedores, podríamos parecernos a una "empresa de transferencia de dinero". Igual corresponde prevenir fraude y lavado (verificación de identidad, monitoreo). |
| Nuestra plataforma queda dentro de la obligación del art. 68 (pedir inicio de actividades o la declaración). | **DUDOSA**, probablemente sí | Res. Ex. SII 168 de 2025 | Facilitamos compraventas entre terceros y gestionamos pagos, así que lo más probable es que nos aplique. Un abogado tributario debe confirmarlo. |
| Los depósitos que Payku hace al vendedor cuentan para sus "50 abonos". | **DUDOSA** | Circular SII 2/2025, apartado 3 | Depende de cómo identifique el banco a quien paga: Payku como una sola entidad o cada comprador. No afecta la demo: nuestro tope ocasional (5 ventas al mes) está muy por debajo. |

## Frases que SÍ podemos decir en el pitch

1. "Si vendes algo tuyo y usado de vez en cuando, el SII no te pide inicio de actividades. Nuestro modo **venta ocasional** está pensado para eso."
2. "Si alguien empieza a vender seguido, le pedimos pasar a **Modo Pyme**. No ayudamos a esconder comercio habitual."
3. "**Operamos sobre Payku**: el cobro, la retención y el depósito los hace Payku, un proveedor de pagos."
4. "El cobro solo lo puede pagar el RUT del comprador, y la plata solo puede llegar a una cuenta a nombre del mismo RUT del vendedor."
5. "Pedimos solo lo necesario: RUT, correo y la cuenta donde depositar. La cuenta se muestra enmascarada y no queda escrita en los registros."
6. "Desde 2025, los bancos informan al SII las cuentas con más de 50 abonos de distintas personas en un mes (Ley 21.713). Nuestro tope ocasional, de 5 ventas o $1.000.000 al mes, es mucho más bajo."
7. "Lo que ven hoy es una demo: plata simulada y personas ficticias."
8. "Para salir al mercado falta: verificación de identidad reforzada, revisión legal y tributaria, y un acuerdo formal con Payku."

## Frases PROHIBIDAS

1. "Guardamos tu plata", "somos un escrow" o "la plata queda en nuestra cuenta". **Dudoso** y riesgoso: la Ley de Bancos prohíbe recibir dinero del público sin autorización.
2. "Estamos regulados por la CMF", "Payku nos respalda" o "Payku está autorizado por la CMF". No está verificado, y Payku es solo el sponsor cuya API usamos.
3. "Con nosotros no pagas impuestos", "el SII no se entera" o "evita que te reporten". **Falso** y además invita a evadir.
4. "Si recibes más de 50 transferencias, el SII te cobra impuesto". **Falso**: es solo un informe del banco, que puede llevar a una revisión.
5. "Cumplimos la Ley Fintec" o "la Ley Fintec nos exime". Nadie lo ha revisado formalmente.
6. "Cumplimos la nueva ley de datos, vigente desde diciembre", o "es 100 % seguro, nunca te van a estafar". La ley 21.719 parte el 15-10-2027, y ninguna herramienta elimina todo el riesgo.

## Siguientes pasos legales para una versión real

1. **Cómo se mueve la plata (lo más urgente).** Con un abogado y con Payku, definir que el depósito al vendedor salga directo de la retención, sin pasar por un wallet nuestro, o con fondos de terceros separados por contrato. Con eso, revisar la Ley de Bancos (art. 39), la Ley Fintec y si somos sujeto obligado ante la UAF.
2. **SII.** Agregar al flujo la declaración del vendedor ("vendo un artículo propio usado, de forma esporádica; no estoy obligado a inicio de actividades"). Preparar el informe anual al SII y la verificación de cumplimiento (art. 68 inc. 12 y Res. Ex. SII 168/2025). La empresa que opere el Escudo debe tener inicio de actividades y emitir boleta con IVA por la comisión.
3. **Datos personales.** Escribir una política de privacidad y pedir autorización expresa al registrarse (Ley 19.628, art. 4). Cifrar los números de cuenta y no mostrar el RUT completo de la contraparte. Prepararse para la Ley 21.719 antes del 15-10-2027.
4. **Consumidor.** Publicar términos y condiciones claros: precio total con comisión, plazos, qué pasa si el vendedor no entrega o si el comprador no muestra el QR, y un canal de reclamos (Ley 19.496 y reglamento de comercio electrónico).
5. **Fraude y lavado.** En Modo Pyme, verificación de identidad reforzada y monitoreo de montos y frecuencia. Consultar a la UAF y a la CMF si el modelo final cambia, por ejemplo si iniciáramos pagos o manejáramos fondos.

---
*Fuentes revisadas el 6 de diciembre de 2026 por el ayudante `arquitecto`. Algunas páginas de BCN no se pudieron abrir en línea: se citan por número de ley y conviene revisar su texto vigente antes de citarlas.*
