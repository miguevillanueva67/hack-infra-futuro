# Investigación de mercado · Escudo de Pago Protegido

Revisado el 2026-12-06. Solo datos públicos, con su enlace. Lo que no pudimos confirmar dice **"no visto"** (no significa que no exista).

## 1. El problema, con cifras

- **Fraudes en récord:** más de 41.700 causas por fraude entraron a tribunales entre enero y septiembre de 2025, un 64 % más que el año anterior. Es la cifra más alta en 12 años, y la suplantación ocurre sobre todo por WhatsApp y llamadas ([The Clinic](https://www.theclinic.cl/2026/01/23/fraudes-se-disparan-en-chile-y-la-suplantacion-se-toma-whatsapp-record-en-2025-y-alerta-por-enganos-en-medio-de-tragedia-por-incendios/), [CNN Chile](https://www.cnnchile.com/pais/cifra-historica-causas-fraude-chile/)). Ojo: es fraude en general, no solo compraventas.
- **Comprobantes de transferencia falsos:** la PDI alerta sobre una app que genera comprobantes falsos, y BancoEstado advierte que un comprobante no prueba que el pago llegó ([CNN Chile](https://www.cnnchile.com/servicios/pdi-alerta-nuevo-mecanismo-estafa-comprobantes-transferencia-falsos/), [24horas](https://www.24horas.cl/te-sirve/bancoestado/asi-funciona-la-estafa-con-comprobantes-de-transferencias-falsos-pdi)).
- **Marketplace:** la PDI dice que estas estafas son comunes, sobre todo en Facebook Marketplace, donde la plataforma deja toda la responsabilidad de la transacción a los usuarios ([Radio Agricultura](https://www.radioagricultura.cl/noticias/delitos-por-marketplaces-las-graves-vulnerabilidades-de-seguridad_20250815/)).
- **Pagos falsos en compraventa de autos:** en 2026 la PDI desarticuló una banda que usaba Marketplace para contactar a vendedores de autos y dejó 38 víctimas con pagos falsos ([24horas](https://www.24horas.cl/actualidad/nacional/cae-banda-que-estafaba-con-autos-en-redes-sociales-38-victimas)). Los fraudes en la compraventa de autos están en cifras récord ([Pauta](https://www.pauta.cl/tendencias/2026/08/23/fraudes-en-la-compraventa-de-autos-alcanzan-cifras-record-en-chile-estas-son-las-principales-senales-de-alerta.html)).

**Frase para el pitch (con fuente):** "En 2025 las causas por fraude en Chile llegaron a su nivel más alto en 12 años, y el comprobante de transferencia, que es lo que hoy usamos para confiar, se puede falsificar con una app."

No encontramos una cifra oficial solo de estafas en compraventas entre personas. No inventarla.

## 2. Competencia

| | **Trado** | **Pulga** | **Dily** | **2x3** | **Nosotros (Escudo)** |
|---|---|---|---|---|---|
| Qué es | Link de pago protegido entre personas | App de compraventa de usados | Compraventa de autos usados | Pago protegido para servicios | Link de pago protegido entre personas |
| Dónde se usa | WhatsApp, Instagram, Facebook o en persona | Dentro de su app | Dentro de su plataforma | Dentro de su plataforma | WhatsApp, Instagram o en persona |
| Quién crea el pago | Comprador o vendedor | La app | La plataforma | La plataforma | **El comprador** (el que corre el riesgo) |
| Cómo se libera la plata | El comprador confirma | El comprador confirma (48 h para revisar) | **QR** al recibir el auto | Servicio terminado | **QR de un solo uso** en la entrega |
| Precio | Primera sala gratis; después $5.000 | No visto | No visto | No visto | 2,5 % (lo paga el vendedor) |
| Bloquea pagos de otra persona (cuentas mula) | No visto | No visto | No visto | No visto | **Sí:** solo paga el RUT acordado |
| Exige que la cuenta de depósito sea del vendedor | No visto | No visto | No visto | No visto | **Sí:** misma cuenta y RUT |
| Límite para personas (venta ocasional) | Hasta $250.000 sin verificar identidad | No visto | No visto | No visto | **Sí:** 5 ventas o $1.000.000 al mes y luego "Modo Pyme" |
| Fuente | [trado.cl](https://www.trado.cl/) | [CNN Chile](https://www.cnnchile.com/pais/adios-a-las-estafas-en-compras-de-segunda-mano-app-chilena-promete-transacciones-online-mas-seguras_20260406/) | [dily.cl](https://www.dily.cl/) | [2x3.cl](https://www.2x3.cl/pago-protegido) | Esta demo |

Más detalle en `notas/Competencia Escudo de Pago.md`.

## 3. Entrevistas (descartadas)

El equipo decidió no hacer entrevistas (2026-12-06): el problema se respalda con las cifras de la sección 1. Las preguntas quedan como referencia por si un jurado pregunta "¿con quién lo validaron?" (respuesta honesta: "con datos públicos; validar con usuarios es el siguiente paso").

5 personas, 3 minutos cada una. Anotar **frases textuales**, sin nombres completos ni datos personales.

1. "¿Has comprado o vendido algo usado por WhatsApp, Instagram o Marketplace? ¿Cómo pagaste?"
2. "¿Te han estafado o casi? ¿Cómo?"
3. "¿Usarías un link donde la plata queda retenida hasta la entrega? ¿Pagarías 2,5 %?"
4. "¿Conoces Trado o Pulga?"

| # | Perfil (ej.: "estudiante, vende ropa") | ¿Compra o vende por chat? | ¿Estafa o casi? | ¿Pagaría 2,5 %? | ¿Conoce Trado o Pulga? | Frase textual |
|---|---|---|---|---|---|---|
| 1 | | | | | | |
| 2 | | | | | | |
| 3 | | | | | | |
| 4 | | | | | | |
| 5 | | | | | | |


## 4. Por qué nosotros frente a Trado

1. **Trado protege al comprador del vendedor; nosotros también protegemos al vendedor de la cuenta mula.** Solo puede pagar el RUT acordado, y la plata solo se deposita en una cuenta del mismo RUT del vendedor. Con eso, la persona estafada no puede ser usada como intermediaria para mover plata robada.
2. **La entrega se confirma con un QR de un solo uso, en persona y en el momento.** No depende de que el comprador "se acuerde" de confirmar después, y escanear dos veces no paga dos veces.
3. **Cuida al vendedor ocasional frente al SII:** avisa y lo pasa a "Modo Pyme" cuando deja de ser una venta ocasional. No vimos esto en ningún competidor. Ojo: esta afirmación depende de la revisión legal en `docs/escudo/legal.md`.
