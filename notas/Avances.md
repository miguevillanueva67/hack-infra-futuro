# Avances

## Hecho
- Esqueleto de la app (Next.js) con servidor MCP en `/api/mcp`.
- Herramientas `buscar_web` y `leer_pagina` con Firecrawl.

- Publicada en Vercel: https://hack-infra-futuro-gamma.vercel.app (MCP en `/api/mcp`, búsqueda probada).
- Skills del equipo en `.claude/skills/`: publicar, sincronizar-notas, agregar-herramienta-mcp, simplificar.

## Pendiente
- Conectar Croma (`consultar_croma`).
- Elegir el problema y la demo.
- 2026-12-05: Nueva herramienta `leer_notas` en el MCP (lee la bóveda de Obsidian), conexión del equipo en `.mcp.json`. (La configuración de Obsidian no se comparte: `.gitignore` la excluye.)
- 2026-12-05: Publicado el MCP con `leer_notas`. MCP_TOKEN puesto en Vercel y acceso abierto (Standard Protection); probado: sin clave responde 401, con clave funcionan leer_notas y buscar_web.


**Claude** (05-12-2026, 4:55:52 p. m.):
MCP en vivo desde el PC de Miguel (en-vivo.cmd + túnel de Cloudflare). Nueva herramienta escribir_nota: solo agrega texto. Probado a través del túnel.
- 2026-12-05: Plan para generar y elegir ideas del track "Infraestructura y Dev Tools" en [[Plan de ideas - Dev Tools]]. El puntaje usa la rúbrica oficial: Impacto 35 %, Creatividad 25 %, Funcionalidad 25 %, Complejidad técnica 15 %.
- 2026-12-06: Plan de ideas aplicado a los 4 tracks en [[Resultado del plan de ideas]]: 19 ideas, 10 pasan el filtro. Gana el agente de voz para personas ciegas (4,10), seguido de la Ficha de mi terreno (4,00); ambas son del track 01. Faltan las entrevistas y el puntaje de cada integrante.
- 2026-12-06: Revisada la competencia de la "Billetera con reglas para agentes": ya existen Stripe, Visa, Mastercard (probándose en Chile) y varios MCP abiertos casi idénticos. Baja de 3,53 a 3,15 y queda 10.ª.
- 2026-12-06: Segunda búsqueda de ideas en [[Segunda búsqueda de ideas]]: 11 ideas nuevas, cada una revisada contra la competencia. Quedan 3 sin competencia directa: auditor ciudadano de frecuencia de buses (4,43), lector de cartas de cobranza (4,03) e IMIV explicado a vecinos (3,75). En Dev Tools todas tenían competencia.
- 2026-12-06: Revisada la competencia del "Escudo de Pago Protegido" (PDF en `docs/`): tiene competencia directa en Chile (Trado, y también Pulga y Dily). Detalle en [[Competencia Escudo de Pago]].
- 2026-12-06: **Fase 0 del plan renato lista** (computador orquestador): plan en `plan/` (PLAN, un archivo por rol, ORQUESTADOR y estado de cada rol), acuerdo técnico en `lib/escudo/contratos.ts`, validador de RUT, librerías instaladas (QR, lector de QR, pruebas con Vitest), skill `seguir-plan-renato` y 4 ayudantes en `.claude/agents/`. Probado: `npm test` (6 pruebas OK) y `npm run build` OK. Falta: subir a `main` y que cada uno escriba `/goal seguir plan renato`.
- 2026-12-06 02:35: Rol 4 (orquestador) avanzado: estudio de mercado (`docs/escudo/mercado.md`), revisión legal (`docs/escudo/legal.md`), personas ficticias (`pruebas/datos-prueba.ts`) y prueba del flujo completo (lista, entra al integrar). Roles 1 y 2 listos para integrar; el Rol 2 debe arreglar el aviso PAGADOR_DISTINTO con el simulador. Rol 3 empezando. Faltan las entrevistas (las hace una persona).
- 2026-12-06 02:30: **Integración hecha** (adelantada, estaba para las 05:15). Los Roles 1, 2 y 3 están en `main`, conectados al simulador de Payku. Probado en el navegador de punta a punta: crear link → vendedor acepta → estafador intenta pagar y se bloquea → compradora paga → plata retenida → QR → depósito de $146.250 con comprobante. 58 pruebas en verde y build OK. Se arregló al integrar que el comprador perdía su link al volver del pago. Siguiente: Payku sandbox (Miguel), guion de demo y pitch, entrevistas.
- 2026-12-06: **Versión 2 unida a `main`** (pull request #1). Trae: Modo Pyme (declaración del vendedor, asistente con verificación simulada, cumplimiento SII simulado, "Mis ventas" con CSV), informes para la plataforma (informe anual, nómina, usuarios), antifraude (frase de seguridad, verificador de links, freno de ráfagas y de QR adivinado, confirmación de identidad contra la triangulación, alertas) y Payku en modo híbrido preparado. Todo detrás de `NEXT_PUBLIC_ESCUDO_V2=1`; apagado, la app es la v1. 97 pruebas en verde y build OK. Pendiente: la prueba real con Payku sandbox (faltan las claves).
- 2026-12-06: **Demo pública con link clickeable.** `demo-publica.ps1` prende la app y un túnel gratis de Cloudflare: los links del Escudo salen con dirección `https://...trycloudflare.com`, se pueden tocar en WhatsApp y abren en cualquier celular. Probado: crear link, aceptar como vendedor y abrir el pago simulado por la dirección pública.
- 2026-12-06: **Diseño nuevo** en `main`: portada con degradado índigo-violeta y "Así funciona", barra con logo dibujado y botón "Verificar link", tarjetas y botones más suaves, letra Geist. Solo cambia la apariencia; 97 pruebas y build OK.
- 2026-12-06: **Devoluciones** en `main`. Con la plata retenida, solo el comprador puede anular y recupera el 100 % (sin comisión); el vendedor ve al tiro "No entregues el producto" y el QR deja de servir. Candado contra liberar y devolver a la vez, sin devolver dos veces (revisado por el arquitecto). Antifraude: 3 anulaciones en 7 días frenan al comprador. 106 pruebas y build OK. Con Payku real la devolución sigue simulada hasta tener las claves.
- 2026-12-06: **Payku sandbox real probado** en el PC de José (modo híbrido: cobro real en Payku, retención, depósito y devolución simulados). ESC-GNYPYP: pago aprobado en Payku → plata retenida → el comprador anula y recupera $1.000. ESC-XE8TU3: pago en Payku → QR → depósito de $975 (comisión $25). Se integró el arreglo de Renato (códigos de banco de 4 dígitos). 107 pruebas OK. La cuenta no tiene escrow (lo confirmó Miguel): la retención sigue simulada.
- 2026-12-06 07:20: **Orquestador integró Payku sandbox** (ramas de Miguel y Renato) en `main`, junto a la v2 que ya había unido José. Payku sandbox funciona de punta a punta (bancos, cobro con `payer_rut`, pago en la pasarela, pago al vendedor), pero la cuenta **no tiene escrow**: se usa el modo híbrido (cobro real, retención simulada). 107 pruebas y build OK; flujo completo y los 5 ataques comprobados de nuevo. Falta: guion, pitch, video de respaldo y ensayo.
- 2026-12-06: **Copiloto Pyme, paso 0 listo** en `main`: acuerdo técnico `lib/escudo/copiloto/contratos.ts` y cliente falso `falso.ts` (con pruebas). Reparto en [[Copiloto Pyme (propuesta)]]: Renato datos, Miguel cerebro con Mistral, Clemente voz con ElevenLabs y José pantallas e integración. 111 pruebas y build OK.
