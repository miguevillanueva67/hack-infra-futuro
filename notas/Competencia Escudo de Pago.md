# Competencia del "Escudo de Pago Protegido" (revisado el 2026-12-06)

Revisión de la idea del PDF `docs/Especificacion_Proyecto_Para_Claude.pdf` (subido a main el 2026-12-06): pago protegido entre personas para compraventas por WhatsApp, Instagram o Marketplace, con el dinero retenido en Payku y liberado con un QR en la entrega en persona.

## Veredicto: tiene competencia directa en Chile

**Trado** hace casi lo mismo, hoy, en Chile ([trado.cl](https://www.trado.cl/)):
- Se presenta como "pago protegido entre personas, en Chile".
- **No es un marketplace:** se usa por WhatsApp, Instagram, Facebook o en persona.
- Su frase es casi la del PDF: "Cuando te dicen «transfiéreme primero», respondes con un link".
- La plata queda retenida en Trado y se libera cuando el comprador confirma. Tiene un caso específico "Me junto en persona".
- Hasta $250.000 por sala sin verificar identidad (como el "Nivel 1 sin selfie" del PDF).
- Resuelve disputas: 48 horas para acordar y, si no, decide su equipo.
- Primera sala gratis; después, $5.000 con tarjeta.

**Otros competidores en Chile:**
- **Pulga:** app de usados con pago protegido (dinero retenido hasta que el comprador confirma, 48 h para revisar). Lanzada en marzo de 2026, más de 100 mil usuarios, fundada por exintegrantes de Wallapop y apoyada por Corfo ([CNN Chile](https://www.cnnchile.com/pais/adios-a-las-estafas-en-compras-de-segunda-mano-app-chilena-promete-transacciones-online-mas-seguras_20260406/)).
- **Dily:** autos usados; custodia el pago y lo libera cuando el comprador **confirma con un código QR** que recibió el auto ([dily.cl](https://www.dily.cl/)).

## Comparación punto por punto

| Lo que propone el PDF | ¿Ya existe? |
|---|---|
| Pago retenido hasta la entrega | ✅ Trado, Pulga, Dily |
| Link que se manda por el chat, sin salir de WhatsApp o Instagram | ✅ Trado |
| Pensado para juntarse en persona | ✅ Trado ("Me junto en persona") |
| Liberar el pago con un QR en la entrega | ✅ Dily (para autos) |
| Sin selfie para montos chicos | ✅ Trado (hasta $250.000) |
| **El comprador es quien crea el link** | ⚠️ En Trado cualquiera de los dos crea la sala, incluido el comprador |
| **Pagador único por RUT (bloquear cuentas mula)** | ❓ No vimos que Trado lo tenga. Es lo único realmente distinto, pero es una función que Trado podría agregar, no un producto nuevo |
| **Paso automático a "Modo Pyme"** según cuántas ventas haces | ❓ No lo vimos en los competidores. También es una función, no el centro del producto |

## Qué significa para la rúbrica
- **Creatividad (25 %):** la rúbrica pregunta si es "una copia de herramientas que ya existen". Con Trado funcionando, la nota quedaría en **1,5 a 2**.
- Con la regla del equipo ("nada con competencia directa"), **esta idea se descarta**.

## Otro riesgo: Payku y la retención de fondos
No encontramos documentación pública de que Payku ofrezca retención de fondos (escrow) ni los endpoints `/api/escrow` que usa el PDF. El mismo PDF pide verificarlo. Sin eso, el centro de la idea no funciona. Solo se puede confirmar con la documentación que Payku entrega en el evento o preguntando a su equipo.

## Si el equipo igual quisiera algo en el track 03
La parte sin competencia visible es el **bloqueo de cuentas mula** (que solo pueda pagar el RUT acordado). Como idea sola es chica y depende de que Payku permita fijar el pagador. Una alternativa del track 03 sin competencia directa ya revisada es el **lector de cartas de cobranza** ([[Segunda búsqueda de ideas]]).
