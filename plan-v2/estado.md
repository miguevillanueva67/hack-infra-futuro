# Estado · Plan v2 (Modo Pyme y cumplimiento SII)

**Rama:** `v2/nivel-2` · **Carpeta:** `C:\hack-infra-futuro` · **Persona:** José (jjrv32)
**Pull request:** #1 (en borrador) · **Última actualización:** 2026-12-06

**Situación:** TRABAJANDO
<!-- Opciones: SIN EMPEZAR · TRABAJANDO · BLOQUEADO · LISTO PARA REVISAR -->

## Partes
- [x] Parte 0 · Base (contrato v2, errores nuevos, interruptor, vendedores)
- [x] Parte 1 · Reglas del Nivel 1 y del Modo Pyme (declaración, SII simulado)
- [ ] Parte 2 · Enganche en la venta
- [ ] Parte 3 · API v2
- [ ] Parte 4 · Pantallas del vendedor (casilla de declaración y Modo Pyme)
- [ ] Parte 5 · Mis ventas (conciliación)
- [ ] Parte 6 · Informe de la plataforma al SII
- [ ] Parte 7 · Prueba final y entrega

## Hecho
- Parte 0: `contratos-v2.ts` (perfil, declaración, Pyme, cumplimiento, resúmenes, rutas), 5 errores nuevos agregados a `contratos.ts` (sin cambiar los existentes) con sus mensajes, `v2/interruptor.ts`, `v2/vendedores.ts` (archivo `.data/vendedores.json`) y sus pruebas. Variables nuevas en `.env.example`.
- Parte 1: `v2/sii-simulado.ts` (situación tributaria simulada; vendedor ficticio "Nicolás No-al-día"; semestres) y `v2/pyme.ts` (declaración, uso del mes, techo, solicitud Pyme validada, cumplimiento, verificación, anticipo de IVA pendiente, "Mis ventas" y CSV seguro contra fórmulas). Pruebas en `pyme.test.ts`.

## En curso
- Parte 2 · Enganche en la venta

## Bloqueos
-

## Última prueba
- Parte 1: `npm test` 69 OK + 1 omitida; `npm run build` OK; eslint sin errores
- Parte 0: `npm test` 60 OK + 1 omitida; `npm run build` OK
- Base de partida (main 814b238): `npm test` 58 OK + 1 omitida; `npm run build` OK
- Versión 1 con interruptor apagado: (sin probar)

## Decisiones y Plan B usados
-
