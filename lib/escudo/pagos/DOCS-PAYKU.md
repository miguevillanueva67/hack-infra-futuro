# Payku: lo que usamos (resumen, sin claves)

Fuente: documentación oficial de Payku Chile (OpenAPI v2.1.01, https://docs.payku.com/), que nos pasó Miguel el 2026-12-06.

- **Sandbox:** `https://des.payku.cl/api`. Producción es `app.payku.cl`: el código **se niega** a usar cualquier host que no sea `des.payku.cl`.
- **Autenticación:** `Authorization: Bearer <PAYKU_PUBLIC_TOKEN>`.
- **Ojo:** Payku a veces responde HTTP 200 con `{"status":"failed"}`. El cliente revisa siempre el cuerpo.

| Qué | Endpoint | Detalle |
|---|---|---|
| Crear cobro | `POST /api/transaction` | `email, order, subject, amount, currency, payment, urlreturn, urlnotify`. **`payer_rut` va dentro de `additional_parameters`** y es obligatorio con 19 Fintoc, 26 Floid, 4 Etpay. Responde `{status, id, url}` |
| Estado del cobro | `GET /api/transaction/{id}` | `status`: register, pending, success, rejected, refunded. RUT de quien pagó (si el medio lo informa) en `payment.additional_parameters.identificador` |
| Liberar retención | `POST /api/escrow` | `{"transactions": ["trx..."]}`. **Solo cuentas escrow autorizadas por Payku.** Responde estado por cobro: not found, pending, liquidate, pending for deposit, paid |
| Pagar al vendedor | `POST /api/wallet/payout` | Header `Sign`. `accountbank_sbif` de 4 dígitos (`0012` BancoEstado), `accountbank_type` "1/2/3". Responde `identifier_payout` |
| Bancos | `GET /api/banks?currency=clp` | `{status, banks: [{code, name}]}` con códigos de 4 dígitos |

**Firma `Sign`:** `encodeURIComponent(ruta) + "&" + parámetros ordenados por nombre (clave=valor, sin objetos)`, HMAC-SHA256 con el token privado. Probado contra el ejemplo oficial (`d891663...`).

**Datos de prueba del sandbox:** tarjeta VISA 4051 8856 0044 6623 (CVV 123) aprueba; MASTERCARD 5186 0595 5959 0568 rechaza. Si pide RUT y clave: 11.111.111-1 / 123. En payout, montos 1000, 2000 o 3000 se aprueban solos y 1500, 2500 o 3500 se rechazan solos.

## Probado contra el sandbox real (2026-12-06 02:35, cuenta "Dummy CLP")
- `GET /api/banks?currency=clp`: OK, 25 bancos.
- `POST /api/transaction` con Fintoc (19) y `payer_rut`: OK, devuelve `id`, `url` y estado `register`; al consultarlo queda `pending`.
- `POST /api/wallet/payout` con nuestra firma `Sign` y monto 1000: **OK** (`status: success`, `identifier_payout`). La firma funciona.
- `POST /api/escrow`: **falla**: "your account is not escrow". Nuestra cuenta no tiene retención. Plan B: `liberarRetencion` no hace nada en sandbox; la retención se muestra con el simulador. Para tenerla de verdad hay que pedirle a Payku que habilite escrow.

## Confirmado en la app (2026-12-06, PC de José)
- El cobro real funciona y Payku devuelve el RUT de quien pagó (control anti cuenta mula OK).
- Bancos con código de 4 dígitos ("0012"): la app los acepta.
- De punta a punta en modo híbrido: pago → retenida → QR → depósito, y pago → anulación con devolución (simulada).

## Pendiente con Payku (stand)
- Pedir que habiliten **escrow** en la cuenta; con eso, `ESCUDO_PAYKU_RETENCION=payku`.
