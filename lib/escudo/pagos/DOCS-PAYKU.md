# Payku: lo que usamos (resumen, sin claves)

Fuente por ahora: `docs/Especificacion_Proyecto_Para_Claude.pdf`, sección 6. **No encontramos documentación pública de Payku en internet**: lo marcado "POR CONFIRMAR" hay que preguntarlo en el stand de Payku.

- Sandbox: `https://des.payku.cl` (el código **se niega** a usar producción `api.payku.cl`).
- Autenticación: `Authorization: Bearer <PAYKU_PUBLIC_TOKEN>`.
- Crear cobro: `POST /api/transaction` con `email, order, subject, amount, payment (19 Fintoc, 26 Floid, 4 Etpay), payer_rut, urlreturn, urlnotify`.
- Liberar retención: `POST /api/escrow` con `{ "transactions": ["<id>"] }`. Requiere que la cuenta tenga **escrow habilitado**.
- Pagar al vendedor: `POST /api/wallet/payout` con `amount, currency, order, subject, email, accountbank_name, accountbank_rut, accountbank_sbif, accountbank_type, accountbank_num` y header `Sign`.
- Bancos: `GET /api/banks?currency=clp`.

## POR CONFIRMAR con Payku
1. Endpoint para **consultar el estado** de un cobro (usamos `GET /api/transaction/{id}`).
2. Nombres de los estados que devuelve (aceptamos `success/paid/approved` = pagado; `failed/rejected/expired` = rechazado).
3. Cómo se calcula **`Sign`** (usamos HMAC-SHA256 en hex del cuerpo JSON con el token privado).
4. Nombres de campos de la respuesta (`id`/`url` al crear, `payer_rut` al consultar).
5. Si el sandbox tiene **escrow** y si `payer_rut` funciona con Fintoc/Floid/Etpay.

Cada punto se cambia en un solo lugar: `lib/escudo/pagos/payku.ts`.
