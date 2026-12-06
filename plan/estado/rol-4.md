# Estado · Rol 4 · Mercado, legal, pruebas y demo

**Rama:** `main` · **Persona:** el orquestador · **Última actualización:** 2026-12-06 07:20

**Situación:** TRABAJANDO
<!-- Opciones: SIN EMPEZAR · TRABAJANDO · BLOQUEADO · LISTO PARA INTEGRAR · LISTO PARA DEMO -->

## Hecho
- A · `docs/escudo/mercado.md`: cifras de fraude con fuente, tabla de competencia (Trado, Pulga, Dily, 2x3), y "por qué nosotros". Entrevistas descartadas por el equipo.
- B · `docs/escudo/legal.md` (con el `arquitecto`): afirmaciones confirmadas y dudosas, frases que sí y que no se dicen en el pitch. Cambios: la Ley 21.719 se postergó al 15-10-2027; "no tocamos la plata" es dudoso y no se dice; la Ley 21.713 obliga a plataformas a pedir inicio de actividades o una declaración (siguiente paso para una versión real).
- C1 · `pruebas/datos-prueba.ts`: 4 personas ficticias (compradora, vendedor, estafador, vendedora habitual) con RUT válidos solo en su forma, correos `@ejemplo.cl` y cuentas inventadas.
- C2 · `pruebas/flujo-completo.test.ts`: activa en `main` desde la integración (02:30). Flujo feliz y los 5 ataques con el simulador real del Rol 1: en verde.

## En curso
- D · Guion de demo y pitch: **pendiente**. Debe incluir los pasos nuevos de la v2 (declaración del vendedor, frase de seguridad, confirmación de identidad antes del QR) y mostrar el límite C2C antes del ataque de cuenta mula (o con otra compradora), porque el antifraude suma señales.

## Bloqueos
- Ninguno.

## Necesito del orquestador
- Nada.

## Última prueba
- Copia integrada (Roles 1 + 2 + Rol 4): `vitest` 49/50 (falla el ataque 1, esperado hasta el arreglo); `tsc` sin errores en `pruebas/`.
- `main`: `npm test` y `npm run build` antes de subir.

## Decisiones y Plan B usados
- La prueba del flujo completo usa el simulador real del Rol 1 (no un proveedor falso), para detectar fallas de integración antes de la demo.
- 2x3.cl agregado como competidor menor (pago protegido para servicios, no compraventa).
