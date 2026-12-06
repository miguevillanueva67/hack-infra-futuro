# Estado · Rol 4 · Mercado, legal, pruebas y demo

**Rama:** `main` · **Persona:** el orquestador · **Última actualización:** 2026-12-06 02:35

**Situación:** TRABAJANDO
<!-- Opciones: SIN EMPEZAR · TRABAJANDO · BLOQUEADO · LISTO PARA INTEGRAR · LISTO PARA DEMO -->

## Hecho
- A · `docs/escudo/mercado.md`: cifras de fraude con fuente, tabla de competencia (Trado, Pulga, Dily, 2x3), plantilla de entrevistas y "por qué nosotros".
- B · `docs/escudo/legal.md` (con el `arquitecto`): afirmaciones confirmadas y dudosas, frases que sí y que no se dicen en el pitch. Cambios: la Ley 21.719 se postergó al 15-10-2027; "no tocamos la plata" es dudoso y no se dice; la Ley 21.713 obliga a plataformas a pedir inicio de actividades o una declaración (siguiente paso para una versión real).
- C1 · `pruebas/datos-prueba.ts`: 4 personas ficticias (compradora, vendedor, estafador, vendedora habitual) con RUT válidos solo en su forma, correos `@ejemplo.cl` y cuentas inventadas.
- C2 · `pruebas/flujo-completo.test.ts`: escrita y probada en una copia que junta los Roles 1 y 2 (rama local `integracion/prueba-1-2`, aún no está en `main`). Resultado: 49 de 50 pruebas en verde. La que falla es el ataque 1 (PAGADOR_DISTINTO no aparece con el simulador real): se le pidió el arreglo al Rol 2 en `plan/rol-2-ordenes.md`.

## En curso
- D · Guion de demo y pitch (desde las 06:30, cuando estén las pantallas).

## Bloqueos
- Entrevistas: las hace una persona en la hackatón (plantilla en `docs/escudo/mercado.md`, sección 3).

## Necesito del orquestador
- Integrar Roles 1 y 2 en `main` cuando el Rol 2 suba el arreglo del ataque 1; con eso entra `pruebas/flujo-completo.test.ts`.

## Última prueba
- Copia integrada (Roles 1 + 2 + Rol 4): `vitest` 49/50 (falla el ataque 1, esperado hasta el arreglo); `tsc` sin errores en `pruebas/`.
- `main`: `npm test` y `npm run build` antes de subir.

## Decisiones y Plan B usados
- La prueba del flujo completo usa el simulador real del Rol 1 (no un proveedor falso), para detectar fallas de integración antes de la demo.
- 2x3.cl agregado como competidor menor (pago protegido para servicios, no compraventa).
