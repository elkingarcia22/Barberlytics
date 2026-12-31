# Contrato de API

Lo que el front espera del backend. El backend simulado (`src/mocks/handlers.ts`) implementa exactamente esto, así que sirve de referencia ejecutable.

## Convenciones

- Base: `VITE_API_URL` (por defecto `/api`). JSON en ambos sentidos, `Accept: application/json`.
- Autenticación: `Authorization: Bearer <accessToken>`. Un `401` en cualquier endpoint cierra la sesión en el cliente.
- Fechas en ISO 8601 UTC. Ids como cadenas opacas.
- Listados devuelven siempre el mismo sobre:

```json
{ "items": [ … ], "meta": { "page": 1, "pageSize": 20, "total": 57, "totalPages": 3 } }
```

- Parámetros de listado: `page`, `pageSize` (máx. 100), `search`, `sort` (`campo` o `-campo` para descendente) y filtros propios de cada recurso.

## Errores

Cualquier estado ≥ 400 devuelve:

```json
{ "code": "validation", "message": "Revisa los campos marcados.", "fields": { "email": ["Ya existe una persona con ese correo."] } }
```

| HTTP | `code` | Uso |
|---|---|---|
| 400 / 422 | `validation` | `fields` con mensajes por campo; el formulario los pinta en su sitio. |
| 409 | `already_saved` | La clave ya guardó otro contenido. Ver «Envíos que no se repiten». |
| 401 | `unauthorized` | Token ausente, inválido o caducado. |
| 403 | `forbidden` | El rol no puede hacer esto. |
| 404 | `not_found` | |
| 409 | `conflict` | Edición concurrente. |
| 429 | `rate_limited` | |
| 5xx | `server` | El cliente reintenta dos veces con espera creciente. |

`message` debe ser una frase apta para mostrar; el front la usa tal cual cuando existe.

## Envíos que no se repiten

Lo que mueve dinero, y lo que le llega a un cliente, lleva la cabecera `Idempotency-Key`, única por intento. Si la respuesta se pierde (se cortó la red, tardó
más de la cuenta o falló con `5xx`), el reintento repite la clave y **no crea otro registro**.

| Llega | El servidor |
|---|---|
| Una clave nueva | Lo procesa y guarda su respuesta junto con la clave **en la misma transacción** que el registro. |
| La misma clave, con la misma ruta y el mismo cuerpo | Devuelve la respuesta guardada, con `Idempotency-Replayed: true`. |
| La misma clave, con otro cuerpo u otra ruta | `409 { "code": "already_saved" }`. No guarda nada. |
| La misma clave mientras la primera sigue en curso | Espera a que termine y contesta como en los casos anteriores. |

La clave es de quien la manda (dos cuentas pueden repetirla) y vale 24 horas. Un rechazo (`4xx`) no la gasta: el envío corregido
la vuelve a usar. Los permisos se revisan siempre. Con otro origen, CORS admite `Idempotency-Key` y expone `Idempotency-Replayed`.
El cliente lo hace solo con `idempotent: true` (`src/lib/api/attempts.ts`): si la repetición llega más de un minuto después del
fallo, avisa de que lo anterior sí quedó guardado, porque puede ser otra venta igual.
Una respuesta que se corta a la mitad cuenta como perdida. La app guarda la clave en el teléfono antes de enviar, así que aguanta un cierre.

La llevan, todas por `POST`: `/sales`, `/appointments`, `/appointments/:id/checkout`, `/appointments/:id/split`, `/visits/checkout`, `/appointments/:id/refund`,
`/appointments/:id/void-payment`, `/register/movements`, `/register/close`, `/register/:id/shortage`, `/expenses`,
`/expenses/:id/payments`, `/payroll/adjustments`, `/payroll/loans`, `/payroll/rent-payments`, `/payroll/runs`,
`/payroll/runs/:id/pay`, `/booking/reservations`, `/booking/packages/buy`, `/booking/gift-cards`,
`/booking/appointments/:id/cancel`, `/booking/deposit/pay`, `/customers-v2/follow-ups/batch`,
`/customers-v2/follow-ups/:clientId/contact` y `/campaigns`.

## Auth

| Método | Ruta | Cuerpo | Respuesta |
|---|---|---|---|
| POST | `/auth/otp/request` | `{ phone, channel?: "sms" \| "email" }` | `204` siempre (no revela si el número existe ni si tiene correo de respaldo) · `422` · `429` bloqueado o más de 5 códigos en 15 min (`details.reason: "too_many_codes"`) |
| POST | `/auth/otp/verify` | `{ phone, code, device? }` (`device: { id, label }`, el id que guarda el navegador y «Chrome · macOS»; si la cuenta ya tenía otros y este es nuevo, queda el aviso `newDevice` para ella) | `200 { accessToken, user }` · `401` con el **mismo mensaje** para número no registrado y código malo (`details.attemptsLeft`) · `429` bloqueado (`details.retryAfterSeconds`) |
| POST | `/auth/password/verify` | `{ phone, password, device? }` | Recepción con la contraseña de su ficha. `200` como `otp/verify` · `401` igual tenga o no contraseña · `429` con el mismo bloqueo |
| POST | `/auth/change-number/:token` | `{ phone }` | Desde el enlace del correo. `204` manda el código al número nuevo, que queda en la cuenta al verificarlo · `404` enlace vencido · `409` número de otra cuenta |
| POST | `/auth/step-up/request` | — (con sesión) | `200 { phoneHint }`: un código nuevo al celular de la cuenta, con los mismos topes y bloqueo que al entrar |
| POST | `/auth/step-up/verify` | `{ code }` (con sesión) | `200 { token, expiresAt }`: confirma la identidad por 5 minutos y solo para esa cuenta · `401`/`429` como al entrar |
| POST | `/auth/signup/code` | `{ phone }` | `204` manda el código al celular del registro (mismos topes y bloqueo que al entrar) · `422` celular inválido |
| POST | `/auth/signup` | `{ firstName, lastName, company, email, phone, barbers, country, timezone, acceptTerms, code, device? }` | `201 { accessToken, user, setup }` con los términos aceptados (`acceptTerms: true`) y el celular verificado con el código: **entra directo** como dueña de la barbería, hecha con el paquete de su país (ver «Registro») · `422` (`acceptTerms` o `code` faltante van en `fields`) · `401` código malo (cuenta para el bloqueo) · `409` (`details.reason: "phone_taken"` o `"email_taken"`, con `fields.phone` o `fields.email`) **solo después** de verificar el código: a quien no es dueño del número no se le revela si tiene cuenta |
| POST | `/auth/unlock/request` | `{ phone }` | `204` siempre. Si el número está bloqueado y su cuenta tiene correo de respaldo, le manda un código (vale 10 minutos, 5 intentos); si no, no hace nada y responde igual |
| POST | `/auth/unlock/verify` | `{ phone, code, device? }` | `200 { accessToken, user }`: levanta el bloqueo y entra · `401` código malo o sin código pendiente (`details.attemptsLeft`) |
| POST | `/support/tickets` | `{ name, company, email, phone, message, reason: "recovery" \| "lockout" \| "other" }` | `201 { id }` · `422`. Sin sesión. |
| POST | `/auth/oauth` | `{ provider: "google" | "microsoft", credential }` | `200 { accessToken, user }` · `401` si la cuenta no está vinculada · `422` |
| POST | `/auth/recovery/request` | `{ email }` | `204` siempre (no revela si el correo existe) · `422` |
| GET | `/auth/me` | — | `200 user` |
| GET | `/auth/backup-email` | — | `200 { email: string \| null }` |
| POST | `/auth/backup-email` | `{ email }` | `204` manda un código a ese correo; aún no lo activa · `422` |
| POST | `/auth/backup-email/verify` | `{ email, code }` | `200 { email }` queda activo · `409` no se pidió código para ese correo · `422` código incorrecto (`fields.code`) |
| DELETE | `/auth/backup-email` | — | `204` |
| POST | `/auth/logout` | — | `204` |

`user`: `{ id, name, phone, email, role: "admin" | "manager" | "member", avatarUrl?: string | null, teamRole, memberId }`. `teamRole` (`owner`, `admin`, `recepcion`, `barbero-comision`, `barbero-renta`) y `memberId` (su ficha de equipo) son con lo que el servidor recorta: ver «Permisos en el servidor».

`otp/request` y `otp/verify` aceptan `email` en vez de `phone` para entrar con el correo. La sesión trae `companies`
(`{ id, name, logo, roles, status: "active" | "expired" | "none" }`) si la cuenta trabaja en más de una; se elige con
`POST /me/company`. `user` puede traer `profiles` (sus roles, si tiene más de uno), `language` y `offersClientImport`.

Salvo la de recepción, no hay contraseña: la llave de entrada es el **celular** en E.164 (`+573001234567`) y cada entrada se confirma con un
código de 6 dígitos por SMS que vence a los 10 minutos. Quien olvida su número lo pide por correo (`/auth/recovery/request`).
Si el SMS no llega, el código se puede pedir al **correo de respaldo** (`otp/request` con `channel: "email"`): cada
persona lo configura y lo verifica en Configuración › Inicio de sesión (`/auth/backup-email`, con sesión). Es el mismo
código y vale igual en `otp/verify`; la respuesta no dice si la cuenta tiene respaldo, para no filtrar datos.
Tras **4 verificaciones fallidas seguidas** con un mismo celular, el backend lo bloquea: **15 minutos**, **1 hora** si
vuelve a pasar el mismo día y **24 horas** a la tercera. `otp/request` y `otp/verify` responden `429` con
`details: { reason: "locked", retryAfterSeconds }`. No es indefinido a propósito: con un bloqueo sin fin cualquiera
podría dejar al dueño fuera con 4 códigos falsos. Cada bloqueo deja un aviso a la propia cuenta (`accessLocked`, en
`/notifications`). La salida rápida es el **correo de respaldo** (`/auth/unlock/*`); si no lo tiene, espera o abre un
ticket (`/support/tickets`, `reason: "lockout"`). El front muestra la cuenta regresiva con `retryAfterSeconds`, y
«Reenviar código» espera 30 s entre envíos. Pedir códigos tiene tope (5 cada 15 minutos por número), porque cada SMS
cuesta y se abusa de él (SMS pumping). Un acceso correcto pone el contador en cero. `country` en `/auth/signup` es
ISO 3166-1 alfa-2 y `timezone` un nombre IANA (`America/Bogota`).

**Registro.** El registro abre la sesión y deja la barbería hecha con el **paquete de su país** (Colombia, México o
Estados Unidos; ver «Configuración › Paquete por país»): una sucursal con el nombre de la barbería, su moneda, zona e
idioma; el impuesto habitual creado y asignado (IVA 19 % en Colombia, IVA 16 % en México; en EE. UU. depende del
estado y no se crea); los festivos habituales del país como días sin reserva, y la persona como dueña con su ficha de
equipo. `setup` dice lo que quedó: `{ branchId, country, currency, timezone, taxGroup, holidays, gateways }`
(`gateways`: las pasarelas que operan allí, para conectar una). El mock tiene una sola barbería: la sucursal nueva se
suma a la de la demo y la cuenta entra a ella; el backend real crea una barbería aparte (`tenant_id`).
`credential` en `/auth/oauth` es el ID token que entrega el SDK del proveedor en el navegador (Google Identity
Services, MSAL para Outlook/Microsoft); el backend lo valida contra el proveedor y busca la cuenta vinculada. El
mock ignora la credencial y entra con la primera cuenta que tenga ese proveedor (`admin` → Google, `lider` → Outlook).
En el mock el código por SMS es siempre `246810` y solo entran los celulares de las cuentas de demostración: dueño
`3001234567`, administrador `3007654321`, recepción `3005550103`, barbero por comisión `3005550104` y barbero de renta
`3005550130` (todos +57).

Recomendación de producción: emitir el token como cookie `httpOnly` + `SameSite=Lax` y dejar `sessionTokenStorage` sin uso (ver `src/features/auth/tokenStorage.ts`).

**Confirmar que eres tú.** Lo sensible pide el código otra vez: eliminar la barbería (`POST /account/delete`), guardar
la clave secreta de una pasarela (`POST`/`PATCH /settings/lists/gateways` con `secretKey`), crear a alguien con rol
de dueño o administrador (`POST /team/members`) y poner el correo de respaldo (`POST /auth/backup-email`). Sin la
cabecera `X-Step-Up` con un token vigente de `/auth/step-up/verify` responden `403 { code: "step_up_required" }`; la
app abre el diálogo del código y repite la petición una vez. El token vive en la memoria de la pestaña.

## Mi cuenta (`/me`)

| Método | Ruta | Notas |
|---|---|---|
| PUT | `/me/language` | `{ language }`. `204` · `422`. Se permite también mirando como otro rol |
| GET, POST, DELETE | `/me/calendar-feed` | `{ connected, url }`. `POST` crea un enlace nuevo y anula el anterior. Solo quien atiende (`403`). El enlace es una credencial |
| POST | `/me/push-devices` | `{ id }`. `204`. `DELETE /me/push-devices/:id` lo quita; se llama al salir |
| POST | `/me/profile` | `{ role }`, uno de sus `profiles`. Responde el `user` con ese rol, y desde ahí mandan sus permisos · `403` |
| POST | `/me/company` | `{ companyId }`. `204` · `404` |
| DELETE | `/me/import-offer` | `204`. No volver a ofrecer traer los clientes |
| GET, POST, DELETE | `/team/members/:id/password` | Contraseña de recepción: `{ enabled, updatedAt, updatedBy }`. `POST` la genera y es la única respuesta que trae `password`; se guarda solo su resumen. Dueño y administrador (`403`); solo recepción (`422`) |

## Avisos (`/notifications`)

La campana. No hay tabla de avisos: salen de lo que pasó en la sucursal y cada rol ve los suyos.

| Método | Ruta | Notas |
|---|---|---|
| GET | `/notifications?branchId&role&memberId?` | `{ items: [{ id, kind, at, href, tone: "info" \| "warning" \| "negative" \| "positive", params, read, profile? }], unread }`, los 30 más recientes. Cada aviso es un evento del catálogo de Configuración › Recordatorios y avisos para el destinatario de ese rol (`onlineBooking` → `bookingOnline`, `cancelled` → `appointmentCancelled`, `noShow` → `appointmentNoShow`, `lowStock`/`outOfStock` → `productLow`/`productOut`, `lowReview` → `badReview`, `absenceRequested` → `vacationRequested`, `absenceDecided` → `vacationApproved`/`vacationDenied`, y con su mismo nombre `whatsappFailed`, `registerDifference`, `registerOpen`, `payrollDue`, `payrollPaid`): si `<destinatario>.<evento>.push` («En la app») está apagado, no sale. |
| POST | `/notifications/read` | `{ ids }`. `204`. Lo leído se guarda por cuenta. |

`newDevice` (entró desde un dispositivo nuevo: solo a la propia cuenta, con `params.device`; su acción «No fui yo» llama a
`POST /auth/sessions/revoke-others`, que cierra todas las sesiones de la cuenta menos la actual y responde `{ closed }`);
`accessLocked` (se bloqueó el acceso con su número tras 4 códigos fallidos: solo a la propia cuenta; lleva a
Configuración › Inicio de sesión para poner el correo de respaldo con el que se desbloquea);
`kind` y para quién: `onlineBooking`, `cancelled`, `noShow` (dueño, administrador, recepción y el barbero de la cita);
`waitlistJoined` (alguien se apuntó a la lista de espera en los últimos días: dueño, administrador y recepción, con
`client`, `service`, `day` y `time` de la primera franja);
`rescheduled` (la cita se movió de hora o de barbero —por recepción, Clipper o el cliente desde su enlace—: dueño,
administrador, recepción y el barbero de la cita; `params.by` dice quién); `whatsappFailed` (dueño, administrador,
recepción; `params` trae `phone` y `messageId` para «Llamar» y «Reintentar» desde el aviso); `lowStock`, `outOfStock`, `registerDifference` (diferencia de 1 o
más en un cierre), `payrollDue` (el ciclo anterior terminó sin aprobar) (dueño y administrador); `registerOpen` (ayer
hubo cobros y nadie cerró la caja; dueño, administrador, recepción); `payrollPaid` (al barbero, con su neto);
**dinero del barbero**: `payrollApproved` (su periodo quedó aprobado, con su neto), `payAdjustment` (le pusieron un bono,
descuento o adelanto: `note`, `amount`, `sign`), `rentDue` (al de renta, los 2 últimos días del ciclo si va debiendo:
`amount`, `to`) y `payDisputeAnswered` (respondieron su reclamo: `by`, `answer`); `payDispute` (un barbero dice que su
pago no cuadra: dueño y administrador, con `name` y `message`);
**turnos**: `shiftRequested` (un turno por aprobar —cubrir pendiente o cambio aceptado—: dueño y administrador),
`shiftSwapAsked` (al compañero al que le proponen un cambio, con `day` y `withDay`) y `shiftDecided` (a quien lo pidió,
con `status`);
**caja y gastos**: `unpaidAccounts` (cuentas de días anteriores sin cobrar, `count` y `amount`: dueño, administrador y recepción) y `payableDue` (un gasto fijo vencido o que vence en 3 días: `name`, `amount`, `day`; a gerencia o al de renta, los suyos);
`lowReview` (3 estrellas o menos; solo al dueño). `params` lleva lo necesario para escribirlo en el idioma de quien lee
(`client`, `day`, `time`, `product`, `count`, `amount`, `from`, `to`…); `href` abre lo que lo causó. El mock recibe
`role` y `memberId` por parámetro porque la sesión aún no trae el rol del equipo; el backend real los sacará de la sesión.

## Puesta en marcha (`/onboarding`)

| Método | Ruta | Notas |
|---|---|---|
| GET | `/onboarding?branchId` | `{ steps: [{ id, done, href }], done, total }`. Pasos: `company` (nombre y teléfono), `branch` (moneda, impuesto y zona horaria), `hours` (horario), `services` (alguno activo con precio), `team` (algún barbero), `payments` (pasarela conectada en la sucursal), `booking` (algún medio de pago en la reserva), `clients` (algún cliente). Nadie los marca: cada uno se da por hecho cuando el dato existe. |

## Permisos en el servidor

Cada endpoint recorta con el rol y la ficha de la sesión (`teamRole`, `memberId`), no con lo que la pantalla esconda:

- **«Ver como» es de solo lectura.** Mirando como otro rol, la app manda `X-View-As: <rol>` en cada petición y el
  servidor rechaza todo lo que no sea leer con `403 { code: "view_as_read_only" }`, salvo salir (`/auth/logout`),
  marcar avisos leídos (`/notifications/read`) y mandar comentarios (`/feedback`). La cabecera la pone la app, así que
  protege de un cambio sin querer, no de un ataque: quien mira ya tiene sus propios permisos, que son mayores.

- **Fila «Citas» de la matriz** (`appointments`), con los permisos de la ficha de quien llama; el dueño puede todo. Sin
  *crear*, `403` en `POST /appointments` y `POST /waitlist`; sin *editar*, `403` en `PATCH /appointments/:id`,
  `POST /appointments/:id/checkout`, `POST /appointments/:id/split`, `POST /visits/checkout`, `POST /appointments/:id/waitlist` y
  `DELETE /waitlist/:id`. Cancelar es cambiar el estado, así que va con *editar*. Leer el día no se corta: sin *ver*, la
  app enseña la agenda pero no abre el detalle.
- **Barbero** (comisión o renta): `GET /payroll` solo su nómina; `GET /customers` solo sus clientes. «Cliente suyo» es
  una sola regla, la misma en Clientes y en la agenda: lo prefiere, o lo atendió o lo tiene agendado en el último año,
  según el historial de la ficha o la agenda real (cita viva, no cancelada ni sin presentarse) y `GET /customers/:id` de otro es `403`; `GET /transactions` solo sus cuentas (sin ventas de
  mostrador); `GET /metrics/*` con el barbero fijo en él y `GET /metrics/insights` `403`; `GET /team/members` y
  `/team/members/:id` sin teléfono, correo, código, compensación ni pagos de los colegas; rendimiento solo el suyo.
- **Fichas del equipo**: crear, editar, desactivar y borrar las hace quien gestiona a esa persona (el dueño a todos;
  el administrador, de recepción para abajo); si no, `403`. En su propia ficha, quien no gestiona cambia solo cómo se
  presenta y su contacto (`firstName`, `lastName`, `phone`, `email`, `description`, `instagram`, `facebook`,
  `avatarUrl`, `skills`, `gallery`); mandar otro campo con un valor distinto es `403`. La cuenta bancaria
  (`payments.accountNumber`) sale siempre enmascarada («•••• 4471»); guardarla enmascarada la deja igual y cambiarla
  pide `X-Step-Up`.
- **Barbero en la agenda**: `GET /calendar/day`, `/calendar/appointments` y `/calendar/month` traen solo su columna
  (sus citas, sus bloqueos, su horario y su ocupación, pida el barbero que pida); `GET /calendar/catalog` trae solo a
  él en `barbers` y, en `clients`, la ficha completa de los suyos (la misma regla que Clientes) y de
  los demás solo nombre y foto (sin teléfono, notas ni historial); `GET /waitlist` las suyas y las de cualquier
  barbero. Escribe solo en lo suyo: crear, cambiar y cobrar citas de su columna (`403` si no; tampoco la pasa a otro
  barbero), sin `force` (se ignora: la agenda no lo deja pisar), notas solo en la ficha de sus clientes, lista de
  espera consigo; las devoluciones son de la caja (`403`). Bloqueos: el de comisión no los crea ni los borra (pide la
  ausencia en Equipo); el de renta, solo en su agenda.
- **Barbero por comisión**: `GET/POST /expenses` `403`. **De renta**: solo sus gastos (`ownerMemberId` = su ficha).
- **Solo dueño o administrador**: mover la nómina (ajustes, pagos de renta, aprobar, pagar, reabrir), escribir en
  Configuración, aprobar o rechazar ausencias, los avisos de negocio. **Solo el dueño**: eliminar la barbería.
- **Recepción**: `GET /payroll` `403` (lo que gana cada quien es del dueño, el administrador y cada barbero).
- **Caja**: no la cierra un barbero. **Avisos**: el rol sale de la sesión; solo quien gestiona puede pedir los de otro
  rol («ver como»).

## Dashboard

`GET /dashboard/summary` →

```json
{
  "kpis": { "totalUsers": 57, "activeUsers": 44, "invitedUsers": 7, "activationRate": 77 },
  "byArea": [{ "area": "Ventas", "count": 12 }],
  "signups": [{ "month": "Sep", "count": 8 }]
}
```

## Métricas (`/metrics`)

`GET /metrics/business?granularity=day|week|month&date=YYYY-MM-DD&barberId=all|<id>&branchId` → cómo le fue a la
sucursal `branchId` (la de la cabecera) en el periodo que contiene `date`. `day` es ese día, `week` su semana de
lunes a domingo y `month` su mes natural. `previous` es el periodo justo anterior, con el que se calculan las
variaciones. `barbers` son los barberos de esa sucursal (ids del equipo) y no cambian con `barberId`.

**Las cifras salen de lo que pasó**: las citas de la agenda de esa sucursal, al precio del barbero y con el
impuesto registrado, sus ventas de mostrador y sus devoluciones. Para el mismo día, «Ventas» es lo cobrado en
Transacciones (total + propina). Lo que la agenda no registra todavía (canal de llegada, campañas, tipo de
cliente a lo largo del tiempo, ocupación sobre el horario real) se reparte sobre los totales reales.
`GET /metrics/insights?branchId` mira los últimos tres meses de esa sucursal.
**Todas las sucursales**: `branchId=all` en `/metrics/business|customers|barbers|marketing` suma las sedes activas (citas, ventas, barberos sin repetir y la nómina de cada uno en cada sede). Solo el dueño (`403` a los demás) y solo si todas cobran en la misma moneda (`409 mixed_currency`).

```json
{
  "period": { "granularity": "month", "from": "2026-09-01", "to": "2026-09-30" },
  "previous": { "from": "2026-08-01", "to": "2026-08-31" },
  "barbers": [{ "id": "b4", "name": "Andrés Beltrán" }],
  "kpis": {
    "sales": { "value": 15642, "previous": 17130 },
    "averageTicket": { "value": 56.26, "previous": 58.85 },
    "transactions": { "value": 278, "previous": 291 },
    "tipsRate": { "value": 19.8, "previous": 19.1 },
    "tipsAmount": 2422,
    "cancellationRate": { "value": 26.8, "previous": 26.5 },
    "refunds": { "amount": 90, "rate": 0.6 },
    "discounts": { "amount": 120, "rate": 0.8 }
  },
  "trend": [{ "label": "1", "sales": 520, "appointments": 11 }],
  "income": [{ "id": "services", "amount": 12219 }],
  "appointments": {
    "total": 369, "clients": 303,
    "byStatus": [{ "id": "completed", "count": 247 }],
    "byMethod": [{ "id": "internal", "count": 322 }],
    "byDaypart": [{ "id": "morning", "count": 105 }],
    "byHour": [{ "hour": 9, "count": 22 }]
  },
  "payments": [{ "id": "card", "amount": 10975 }],
  "services": [{ "id": "maintenance", "name": "Corte de mantenimiento", "count": 148, "amount": 6660 }],
  "products": [{ "id": "pomade", "name": "Pomada mate", "count": 13, "amount": 286 }],
  "inPerson": { "products": { "units": 13, "amount": 286 }, "giftCards": { "units": 2, "amount": 90 } }
}
```

Enumeraciones: `income.id` ∈ `services | products | taxes | tips | fees | noShow`; `byStatus.id` ∈
`completed | pendingCollection | cancelled | noShow`; `byMethod.id` ∈ `internal | online | walkIn`;
`byDaypart.id` ∈ `morning | afternoon | evening`; `payments.id` ∈ `card | cash | transfer | giftCard`.
`trend` trae un punto por día del periodo (por hora, de 8 a 20, cuando el periodo es un día). Las tasas van
en porcentaje (0–100) y los importes en la moneda de la sucursal.
`inPerson` es lo cobrado en persona que no es un servicio: los productos (con la cita o en mostrador) y las tarjetas de
regalo vendidas al cobrar. En la app de Carlos es `physicalSale` (`products`, `giftcard`). La tarjeta no suma a `sales`:
cuenta como venta cuando se usa.

Las otras pestañas comparten los mismos parámetros (`granularity`, `date`, `barberId`) y devuelven `period` y
`previous` con la misma forma:

| Ruta | Devuelve |
|---|---|
| `GET /metrics/customers` | `clients`, `kpis: { retentionRate, avgIncomePerClient, onlineBookings, walkInRate }` (cada uno `{ value, previous }`), `byClientType: [{ id: new \| retainedNew \| repeat \| recovered, count }]`, `newVsReturning: { new, returning }`, `barberPreference: { withPreference, noPreference }`, `visitFrequency: [{ id: weekly \| biweekly \| monthly \| occasional, count }]`. |
| `GET /metrics/barbers` | `kpis: { totalNet, loyalty, avgOccupancy, avgTicket }`, `barbers: [{ id, name, net, services, occupancy, cancellationRate, tipsRate }]`. Con `barberId` la lista trae solo a esa persona. |
| `GET /metrics/marketing` | `kpis: { onlineBookings, bestChannel: string \| null, campaignBookings }`, `channels: [{ id, name, bookings, visits: number \| null, funnelBookings: number \| null }]`, `campaigns: [{ id, name, bookings, revenue }]`, `visitsSample`. Sale de lo que guarda cada cita en línea (`appointment.utm`, los `utm_*` del enlace con que se reservó; la reserva los manda en `utm`): canal = `utm_source` normalizado (`ig` → instagram, `fb` → facebook, `wa` → whatsapp; sin él, `directo`), campaña = `utm_campaign` con su nombre legible e ingreso cobrado. `bestChannel` no cuenta «Directo». `visits` y `funnelBookings` son las sesiones que empezaron la reserva desde ese origen y cuántas reservaron (las dos del embudo, nunca cruzadas con las citas); `null` sin medir. Sin sesiones reales, la demo usa las de ejemplo y lo dice (`visitsSample: true`). Sin datos, listas vacías (nunca ceros inventados ni números al azar). |
| `GET /metrics/insights` | Sin parámetros: diagnostica los últimos tres meses de la sucursal. `window: { from, to }`, `health: { score (0–100), completionRate, retentionRate, noShowRate, avgTicket }`, `risks: { churned, atRisk, overdue }`, `capacity: { hours: number[], rows: [{ day: 0–6 (lunes = 0), values: number[] (ocupación 0–100 por hora) }] }`, `suggestions: [{ id, group: clients \| growth \| operations, type: risk \| recommendation \| opportunity \| insight (en la app de Carlos: critical, warning, success, info), category: retention \| capacity \| revenue \| marketing, title, description, action, evidence? }]`. |

`barberId` acepta el id de métricas (`b4`…) o el de equipo (`team-04`…): el barbero que mira sus cifras manda el suyo.
En el simulador, `team-04`…`team-08` son las mismas personas que `b4`…`b8`; cualquier otro barbero del equipo
(p. ej. `team-30`) se simula aparte y no suma a «todo el equipo» (`resolveMetricsBarber` en `src/mocks/metrics.ts`).

## Personas (`/users`)

> Residuo de la plantilla: la pantalla `/usuarios/lista` se retiró el 2026-10-19 (redirige a `/usuarios`). El equipo de la
> barbería vive en «Equipo en operación» (`/team`); estas rutas siguen en el mock solo para la documentación de componentes.

`user`: `{ id, name, email, area, role, status: "active" | "invited" | "inactive", createdAt, lastActiveAt: string | null, avatarUrl: string | null }`

| Método | Ruta | Notas |
|---|---|---|
| GET | `/users` | Filtros: `search` (nombre, correo, área), `status`; `sort`: `name`, `-name`, `createdAt`, `-createdAt`. |
| GET | `/users/:id` | |
| POST | `/users` | `{ name, email, area, role, status }`. Requiere rol admin o manager. `201`. |
| PATCH | `/users/:id` | Parcial. Correo único. |
| DELETE | `/users/:id` | Solo admin. `204`. |

## Identidad de la empresa (`/company/branding`)

`branding`: `{ name: string | null, logo: string | null, logoDark: string | null, updatedAt: string | null }`

| Método | Ruta | Notas |
|---|---|---|
| GET | `/company/branding` | El logo que pinta el menú lateral. `logo: null` = se usa la marca Barberlytics. |
| PUT | `/company/branding` | `{ name, logo, logoDark }`. Reemplaza el conjunto; `null` borra. Solo admin. |

- `name` (1–60 caracteres) acompaña a los logos cuadrados y es su texto alternativo.

- `logo` es la versión para fondos claros; `logoDark`, opcional, para fondos oscuros. Sin `logoDark`, el front pone `logo` sobre una placa clara en modo oscuro. No se acepta `logoDark` sin `logo`.
- Hoy viajan como data URL (`data:image/png|svg+xml|jpeg|webp;base64,…`) de hasta 1 MB. Un backend real puede devolver una URL de su almacenamiento en su lugar; el front solo la usa como `src` de un `<img>`, que no ejecuta scripts de un SVG, pero el backend debe sanear los SVG igualmente.

## Calendario

La agenda de una sucursal. Las horas de las citas viajan en **ISO local sin zona** (`2026-09-25T10:30:00`): la agenda es de la sucursal, no de UTC. `branchId` es la sucursal activa de la cabecera.

`barber`: `{ id, branchId, name, avatarUrl, level: "junior" | "senior" | "master", workingHours: { [díaDeLaSemana 0–6]: [{ start: "09:00", end: "19:00" }] }, acceptsWalkIns, prices?: { [servicio]: precio }, notOffered?: [servicio] }`
`client`: `{ id, name, phone, type: "walkin" | "new" | "retained" | "frequent" | "vip", visits, cancellations, noShows, lastVisitAt, preferredBarberId, visitEveryDays, notes: [{ id, kind: "note" | "medication" | "allergy", text, createdAt }] }`
`service`: `{ id, name, category, durationMin, price }` · `product`: `{ id, name, category, price }`
`appointment`: `{ id, branchId, clientId, barberId, requestedBarberId, serviceIds, products: [{ productId, qty }], start, durationMin, status, barberReady, walkIn, source: "internal" | "online" | "walkin", repeat, seriesId, notes, createdAt, createdBy, history: [{ id, at, actor, event }], payment: { method, tip, tax, total, paidAt, prepaid? } | null, online?: { reservation, method, paid, tip, discount } | null, confirmation?: { status: "confirmed" | "declined", at, via: "link" | "reception" } | null }`

`online` es lo que dejó resuelto la reserva en línea (lo pagado —tarjeta, anticipo, saldo o tarjeta de regalo—, la propina y lo descontado —cupón, cortesía o paquete—), repartido entre sus citas. Una cita reservada y pagada no se vuelve a cobrar: la caja cobra `total − online.paid`.
`status`: `scheduled` (agendada) → `arrived` (llegó) → `seated` (en silla) → `paid` (cobrada); fuera del camino, `no_show`, `cancelled` (con `cancellationType: "last_minute"` si se canceló con menos aviso que `booking.cancelHours`) y `missed`, que pone el servidor y la pantalla solo enseña (`422` si alguien intenta ponerla). `POST /appointments` acepta un inicio de hasta 2 horas atrás, en la hora de la sede; antes de eso, `422` en `start`. Una cita `paid` ya no cambia de estado.
`block`: `{ id, branchId, barberId, category: "sick" | "vacation" | "holiday" | "lunch" | "meeting" | "business" | "personal", repeat: "none" | "daily" | "weekly" | "monthly", startDate, endDate, startTime, endTime, description }`

| Método | Ruta | Notas |
|---|---|---|
| GET | `/calendar/catalog?branchId` | `{ barbers, clients, services, products }` de la sucursal. El cliente `cli_walkin` («Walk in») siempre va el primero. `services` son los del catálogo (sección «Servicios») activos en la sucursal; `products`, los de «Productos» activos y a la venta. |
| GET | `/calendar/day?branchId&date=AAAA-MM-DD` | `{ date, appointments, blocks, occupancy: { level, threshold, high } }`. `occupancy` compara la ocupación del día (0–1) con el tope de «precio por alta demanda» de Reserva online; con `high: true` (el aumento está activo y se pasó) la agenda avisa una vez por fecha. Cada cita por atender (agendada, no de paso, que no pasó hace más de una hora) trae `risk: { level: "low" \| "medium" \| "high", probability, reasons: ("pastNoShows" \| "cancels" \| "newClient" \| "farAhead" \| "unconfirmed" \| "prepaid" \| "confirmed")[] }`: una estimación por su historial (regresión logística con pesos fijados a mano: plantones previos, cancelaciones, cliente nuevo, reservó hace más de 14 días, sin confirmar a menos de 24 h; bajan el riesgo el anticipo y la confirmación). `high` ≥ 30 %, `medium` ≥ 15 %. Cuando haya historia, los pesos se entrenan por barbería sin cambiar la forma. Los bloqueos ya vienen resueltos para ese día (con su repetición aplicada). Cada cita trae `noAnswer: true` si le salió el mensaje que pide confirmar (confirmación o recordatorio) hace más de 2 horas, no respondió nada y sigue sin confirmar («no contestó»). |
| GET | `/calendar/appointments?branchId&from=AAAA-MM-DD&to=AAAA-MM-DD` | `{ from, to, items }`: las citas de la sucursal en el rango, de la más antigua a la más nueva, con la misma forma que las del día. De 1 a 92 días, `422` fuera de eso. Es lo que usa el buscador del calendario (nombre, teléfono, barbero, servicio, estado, notas…), que filtra en la pantalla. |
| GET | `/calendar/month?branchId&month=AAAA-MM&barberId?` | `{ month, days: [{ date, occupancy: 0–1 \| null, count, alert }] }`. `alert` marca el día en rojo; lo decide el servidor (en la demo, al llegar al tope de «precio por alta demanda»). `occupancy` es minutos de cita sobre minutos de jornada; `null` si nadie trabaja. Sin `barberId`, todo el equipo. |
| GET | `/calendar/rhythm?branchId` | `{ weeks, average, weekdays: [{ weekday: 0–6, average, samples }] }`: cuántas citas vivas suele tener cada día de la semana en las últimas `weeks` semanas (sin hoy; un día sin citas cuenta como cerrado). De ahí sale «día pesado / suave». Un barbero recibe el de su columna. |
| POST | `/appointments` | `{ clientId, barberId, serviceIds, start, walkIn, repeat, requestedBarberId?, notes?, branchId? }`. `201 appointment`. Va a `branchId` (la sede donde se crea) si el barbero trabaja ahí; si no, a la primera del barbero. Un walk-in (`walkIn: true`, sin repetir) de hoy nace `arrived` («llegó»), no `scheduled`. Con `repeat` distinto de `none` crea una serie hasta `repeatUntil` (`AAAA-MM-DD`, incluido, hasta 2 años; sin él, 12) con el mismo `seriesId` y devuelve la primera; de las demás, la que no cabe se omite. `422`. `409 conflict` si el tramo pisa otra cita viva o un bloqueo del barbero (el mensaje dice con quién), o si pide un recurso especial (`/service-resources`) que a esa hora ya está completo, salvo con `force: true`, que usan los roles que agendan sin reglas (dueño, administrador, recepción, barbero de renta). |
| POST | `/appointments/group` | `{ branchId?, appointments: [<lo de POST /appointments>] }` (dos o más) → `201 { items }`, la primera cita de cada una, con el mismo `linkId`. Mismas reglas que una sola, contando las del propio grupo. O se guardan todas o ninguna: el primer rechazo responde con su código y `details: { index, fields? }`, donde `index` dice cuál fue. De una que se repite, solo la primera va con el grupo. Idempotente. |
| POST | `/appointments/series/preview` | `{ barberId, serviceIds, start, repeat, repeatUntil?, branchId? }`. No guarda nada: `{ noHours, total, creates, items: [{ date, problem: "hours" \| "busy" \| "block" \| "resource" \| null }] }`. `noHours`: el barbero no trabaja a esa hora ninguna de las fechas. |
| PATCH | `/appointments/:id` | Cualquiera de `{ status, prepaid?, barberReady, start, barberId, clientId, durationMin (5–600), serviceIds, servicePrices, notes, referencePhotos, guestId?, reason?, actor? }`. `guestId` dice para quién es: un invitado del cliente o `null` (el propio cliente); la respuesta trae también `guestName`. `422` si no es suyo o si la cita está cerrada, y al cambiar de cliente se quita. `POST /appointments` también lo acepta. `clientId` cambia de cliente mientras la cita no esté cerrada (cobrada, cancelada o sin presentarse: `422`): quita la confirmación, anula los avisos del anterior y se los programa al nuevo. `referencePhotos` reemplaza las fotos del corte (hasta 3 data URL de imagen, las mismas reglas que en la reserva en línea; `422` si alguna no sirve). `servicePrices` (en el orden de `serviceIds`, `null` = el de lista) deja un precio acordado antes de cobrar: `403` al barbero de comisión, `422` si la cita ya se cerró, si falta alguno o si es negativo; al cambiar `serviceIds`, cada precio acordado sigue a su servicio. Cada cambio deja una línea en `history`: `{ id, at, actor, event, change?: { from, to } }`, donde `change` trae el valor de antes y el de ahora sin formato (hora, barbero, cliente, minutos, servicios, precio de un servicio o comentario; vacío si no tenía). Si cambian los servicios, el precio y la duración no dejan línea aparte; `reason` («Movida 15 min porque la cita anterior se alargó») se guarda tal cual como `reason:…` y `actor: "assistant"` firma la línea como «Asistente» en vez de la persona de la sesión; `actor: "clipper"`, como «Clipper · persona de la sesión» (el cambio lo propuso Clipper y lo aprobó ella). `409 conflict` si al cambiar `start`, `barberId` o `durationMin` el tramo pisa otra cita viva, un bloqueo o un recurso especial completo, o si una cita cancelada o sin presentarse vuelve a `scheduled` sobre un hueco ya ocupado, salvo con `force: true`. `status: "paid"` no se acepta aquí (`422`): una cita queda cobrada solo con `POST /appointments/:id/checkout`, que guarda el pago. `422` · `404`. `prepaid: "refund" \| "keep"` decide lo pagado por adelantado (`online.paid` + `tip`) al cancelar, o después si quedó sin decidir: `refund` suma a `refunds` (al saldo si pagó con saldo o tarjeta de regalo; si no, a su medio de pago) y `keep` deja `prepaidKept: { amount, at, by }`. `422` si la cita no está cancelada, `409` si no hay nada por decidir, `403` a los barberos. Si la cita vuelve a agendarse, lo devuelto deja de contar como pagado. |
| POST | `/appointments/:id/checkout` | `{ serviceIds, products, tip, method: "cash" \| "card" \| "link" \| "mixed" \| "transfer", surcharge?, split?, servicePrices?, productPrices?, transfer? }`. Con `transfer` (o una parte por transferencia), `transfer: { via, reference? }` dice por dónde llegó (`nequi`, `breb`, `daviplata`, `spei`, `zelle`, `venmo`, `bank`, según el país de la sede) y la referencia del comprobante (`422` sin `via`); queda en `payment.transfer` y no pasa por el cajón. `servicePrices` (en el orden de `serviceIds`, `null` = el de lista) y `productPrices` (`{ productId: precio unitario }`) cambian el precio en la caja y quedan en la cita; sin ellos se cobra lo ya acordado en la cita. El barbero de comisión no los cambia (`403`), pero sí cobra una cita con precio acordado. Además: `discount: { type: "percent" | "amount", value, reason? }` (sobre la cuenta antes de impuestos; queda como `checkoutDiscount`), `giftCode` + `giftAmount` (paga con una tarjeta de regalo: se descuenta su saldo), `giftSale: { amount, recipientName, recipientContact? }` (vende una tarjeta de regalo en el mismo cobro), `wallet: { credit?, packageId?, packageAmount?, courtesyAmount? }` (paga con lo que el cliente tiene a su favor: saldo, una sesión de un paquete del servicio que va en la cuenta y la cortesía de su membresía si su servicio de premio va en la cuenta, como máximo su valor; `422` si no le alcanza, si el paquete o la cortesía son de otro servicio o si lo usado supera lo que se cobra; al cobrar se descuenta el saldo, se gasta una sesión y se usa la cortesía, y queda en `payment.wallet: { credit?, package?: { id, name, amount }, courtesy?: { name, amount } }`; se aplica antes de la tarjeta de regalo y el resto se paga con `method`; `POST /appointments/:id/refund` no devuelve en dinero lo que cubrió —el máximo es lo cobrado menos eso— y con `returnWallet: true` lo devuelve a lo suyo una sola vez (saldo, sesión del paquete, cortesía; `amount` puede ser `0`), queda en `refunds[].wallet` y Transacciones lo muestra como `covered`/`coveredReturned`; `void-payment` también lo devuelve), `deviceId` (el datáfono) y `parts: [{ method: "cash" | "card" | "link", amount, deviceId? }]` (pago dividido, al menos dos partes que sumen lo que se cobra; con métodos distintos, `method: "mixed"`). Todo queda en `payment` (`discount`, `discountReason`, `gift`, `giftSale`, `parts`, `deviceId`). `422` si algo no cuadra. Con `mixed`, `split: { cash, card }` tiene que sumar lo que se cobra ahora (saldo + propina + recargo): si no, `422`; el recargo va solo sobre la parte de tarjeta. `surcharge` (el recargo por tarjeta de Configuración) solo cuenta con `card` y se suma al total. Cierra la cita como `paid` con su `payment`: `tax` es el de la sucursal y, si la cita vino de la reserva en línea, `payment.prepaid` es lo que ya estaba pagado (su `online.paid` + `online.tip`): en caja se cobra solo el resto. `409` si ya estaba cobrada o anulada. Con `deviceId` (suyo o de una parte) la respuesta espera al datáfono; si no pasa, `422` con `details.reason: "device_offline"` o `"card_declined"` y no se cobra nada (en la demo se rechazan los cobros con tarjeta que terminan en ,13). |
| GET | `/devices/status` | `{ items: [{ id, online }] }`: qué datáfonos pueden cobrar ahora. Se pide al elegir tarjeta. Un datáfono sin clave o apagado va con `online: false`. |
| POST | `/appointments/:id/payment-link` | `{ amount }` → `201 { token, url, amount }`. El mismo monto de la misma cita devuelve el enlace que sigue sin pagar (`200`). `409` si la cita está cerrada. |
| GET | `/payment-links/:token` | `{ token, url, amount, status: "pending" \| "paid" }`: lo que dice la pasarela. No cobra la cita: eso lo hace `/checkout` con `method: "link"`. En la demo la primera consulta dice `pending` y la segunda `paid`. |
| POST | `/appointments/:id/split` | `{ serviceIds, products, servicePrices?, productPrices?, move: { services: [posición], products: [{ productId, qty }] }, barberId? }` → `201 { appointment, created }`. Separa la cuenta: lo de `move` pasa a una cita nueva, enlazada (`linkId`) y sin cobrar, del mismo cliente y estado; los minutos se reparten y no se pisan. Con `barberId`, la nueva es de ese barbero y empieza a la misma hora. Lo pagado en línea, la serie, las notas y los avisos siguen en la original. `422` con `details.reason`: `keepService` o `moveService` (cada cuenta necesita un servicio), `product` (más unidades de las que hay) o `service`. `409` si está cobrada o cerrada, o con `reason: "prepaid"` si lo pagado en línea no cabe en lo que queda. Un barbero solo separa lo suyo y no lo pasa a otro (`403`). |
| POST | `/visits/checkout` | `{ items: [{ id, input }] }` (hasta 10): cobra varias citas de una visita **en una sola operación**. Se valida todo antes de tocar nada; si una no cuadra, ninguna se cobra y el error trae `details.index` y `details.appointmentId`. `{ items: appointment[] }`. |
| POST | `/clients/:id/notes` | `{ kind, text }`. `201 client` con la nota al frente. `kind: "allergy" \| "medication"` es dato de salud: `409 health_consent_required` si el cliente no dio el permiso aparte (`PATCH /customers/:id/consent { health }`). |
| PATCH | `/clients/:id/notes/:noteId` | Cualquiera de `{ kind, text }`; conserva `createdAt`. `200 client`. `422` · `404` · `409 health_consent_required` (igual que al crear). |
| DELETE | `/clients/:id/notes/:noteId` | `200 client` sin la nota. `404`. |
| POST | `/blocks` | El bloqueo de arriba, sin `id`. `201 block`. `repeat: "custom"` lleva `days: [{ weekday: 0–6, startTime, endTime }]` (0 = domingo): cada día con sus horas. `allowBooking` deja reservar en línea encima. `422` si la hora de cierre no es posterior a la de inicio. |
| PATCH | `/blocks/:id` | El bloqueo entero y, si se repite, `scope: "one" \| "following"` con `on` (AAAA-MM-DD): cambia solo ese día o ese y los siguientes. `200 block`. |
| DELETE | `/blocks/:id?scope&on` | `204`. Con `scope` y `on`, quita solo ese día de la serie o ese y los siguientes. |
| GET | `/calendar/blocks?branchId` | `{ items: [timeBlock] }`: todos los bloqueos de la sucursal (un barbero, solo los suyos), para la lista de ausencias y bloqueos. Un bloqueo puede traer `status: "pending"` y `requestedBy`. |
| POST | `/blocks/:id/approve` | Aprueba un bloqueo pendiente (dueño, administrador o recepción; `403` a los barberos). Con `booking.blocksNeedApproval` encendido en Configuración, el bloqueo que crea un barbero nace `pending`; rechazarlo es `DELETE`. |
| GET | `/waitlist?branchId&date?` | `{ items: [{ id, branchId, clientId, serviceId, barberId, slots: [{ date, window: "morning" \| "afternoon" \| "evening" \| "any" }], createdAt }] }`. Mañana hasta las 12, tarde 12–18, noche desde las 18. |
| POST | `/waitlist` | `{ branchId, clientId, serviceId, barberId \| null, slots }`. `201`. |
| DELETE | `/waitlist/:id` | `204`. |
| POST | `/appointments/:id/waitlist` | Devuelve la cita a la lista de espera: la cancela y crea la entrada (su fecha, la franja de su hora, su primer servicio y el barbero solo si lo pidió). `201 entrada`. `409` con `details.reason: "payment"` si hay un pago; `403` si es de otro barbero. Idempotente. En el otro sentido, `POST /appointments` acepta `waitlistId`: al crear la cita, esa entrada sale de la lista (si es del mismo cliente). |
| POST | `/sales` | Venta de producto (antes «venta rápida»): `{ branchId, items: [{ productId, qty }], method, sellerId? }`. `201 { id, items, method, total, paidAt, sellerId }`. `sellerId` (quién vendió) comisiona en su nómina; el barbero vende siempre a su nombre; sin él, la venta es de la barbería. |

`history.event` es un código estable que el front traduce: `created`, `walkin`, `barber_ready`, `status:<estado>`, `moved:<inicio>`, `barber:<nombre>`, `duration:<min>`, `paid:<método>`.

El mock genera la agenda de cada día la primera vez que se pide, de forma determinista (la misma fecha y sucursal dan las mismas citas), y recuerda lo que se cambia durante la sesión.

## Mensajes al cliente (WhatsApp)

Cada cita que no es de paso y tiene teléfono deja sus mensajes en la cola (`db.booking.outbox`): la confirmación al
crearla, la reprogramación si se mueve, los recordatorios y, al cancelar, el aviso de hueco libre a la lista de
espera. Los recordatorios salen a las horas de Configuración › Recordatorios (`notifications.reminderHours`, hasta 5,
de 1 a 168 h; por defecto 24 y 2): a 24 h es `reminder24h`, a 2 h `reminder2h` y a otra hora `reminder` con
`hoursBefore` (plantilla `cita_recordatorio`, la hora como último valor). Lo que esté apagado para el cliente por
WhatsApp (`clients.bookingConfirmed.whatsapp`, `clients.bookingReminder.whatsapp`, `clients.bookingRescheduled.whatsapp`)
no se programa. `notifications.reminderChannels` (`{ sms, email }[]`, en el
orden de las horas) los manda además por SMS o correo; no hay SMS para quien respondió STOP. Cancelar o marcar «no
vino» anula los que faltaban. Cada mensaje: `{ id, appointmentId, to, channel,
kind, sendAt, status: "scheduled" | "sent" | "failed" | "cancelled", sentAt?, simulated?, providerId?, error? }`.

| Método | Ruta | Notas |
|---|---|---|
| GET | `/messages/balance` | Dueño y administrador. `{ unlimited, included, purchased, used, available, emailsSent, renewsAt, packages: [{ id, messages, price }] }`. Las confirmaciones y los correos no descuentan. Sin saldo, un SMS responde `409 sms_balance` o queda `failed`. |
| GET | `/messages?channel&kind&from&to&q&page` | Dueño y administrador. Todo lo enviado a los clientes, de a 50: `{ items: [mensaje + { client, branchId, localAt }], total, page, pageSize }`. `from` y `to` son días de la sucursal; `q` busca por cliente, celular o correo. Sin permiso de contacto, `to` va en `null`. |
| POST | `/messages/test` | Dueño y administrador. `{ event, channel: "sms" \| "email", language }`: una prueba al celular o correo de quien la pide. `201 { to }`; `429 rate_limited` antes de 30 segundos. |
| POST | `/messages/dispatch` | Con sesión. Pone el outbox al día con la cola de WhatsApp del servidor: encola lo programado (`queued: true`), anula en la cola lo cancelado, refleja lo que ya salió y aplica las respuestas de los clientes (`/api/whatsapp/inbox`, desde `inboxCursor`). Sin cola, lo que ya toca queda `sent` con `simulated: true`. `{ sent, simulated, failed, replies }` de lo que cambió. Cada respuesta va a la cita del mensaje que contesta o, sin él, a la próxima cita del cliente por su celular: «Confirmo» → `confirmation: { status: "confirmed", via: "whatsapp" }`; otra hora → `reschedule_requested`; no puede venir → `declined` (la cita **no** se cancela sola: recepción decide); BAJA → `marketingConsent.accepted: false` con `source: "whatsapp"`; todo queda en el historial («Cliente (respondió el mensaje)») y lo que hay que resolver (otra hora, no puede, otra cosa) avisa a recepción (`whatsappReply`). La app lo llama cada minuto mientras hay sesión; el backend real encola al programar y no lo necesita. |
| GET | `/appointments/:id/messages` | Con sesión. `{ items, replies: [{ id, at, intent, text }] }` de esa cita, del más reciente al más viejo. |
| POST | `/appointments/:id/messages` | Con sesión. `{ kind: "receipt" \| "rebookLink", channel: "email" \| "sms", to, body }`: lo que el equipo manda desde el panel de la cita (el recibo o el enlace para reagendar). Sale en el momento y queda en los mensajes de la cita con `status: "sent"`. `201 { channel, to }`. `422` con `fields.to` si el correo o el celular no sirven; `409` si se manda el recibo de una cita sin cobrar; `409 sms_stopped` por SMS si el cliente respondió STOP (hasta ALTA). Todo SMS lleva al final «Responde STOP o BAJA para no recibir más SMS.». Para mandar por los dos, una llamada por canal. |
| POST | `/appointments/:id/simulate-reply` | Solo el backend simulado (demo). `{ intent }` como si el cliente respondiera por WhatsApp; pasa por la misma función que aplica las respuestas reales. |
| POST | `/booking/confirm` | Público. `{ token }` (el `confirmToken` de la cita, que va en el botón del mensaje). `200 { start, client, branch, confirmedAt }` y la cita queda `confirmation: { status: "confirmed", via: "link" }`. `404` si el token no existe · `409` si la cita está cancelada o marcada «no vino». Lo usa `/reservar/confirmar?t=`. |
| POST | `/appointments/:id/deposit` | Con sesión (el barbero, solo en sus citas). `{ amount, channels: [{ channel: "sms" \| "email", to }] }`: pide un **anticipo** antes de que llegue el cliente. El servidor arma el mensaje con el enlace `/reservar/anticipo?token=` (tipo `depositLink`) y guarda `depositRequest: { amount, status: "requested", requestedAt, by, channels }` en la cita; otra vez con uno pendiente lo reemplaza. `201 { depositRequest: { …, link } }` · `422` monto ≤ 0 o mayor que lo que falta, o destino inválido · `409` si la cita ya no está agendada, si el anticipo ya se pagó, `no_gateway` si la sede no tiene pasarela conectada o `sms_stopped`. |
| DELETE | `/appointments/:id/deposit` | Retira un anticipo sin pagar (`status: "cancelled"`): el enlace deja de servir. `204` · `409` si ya se pagó. |
| GET | `/booking/deposit?token` | Público. `{ status: "requested" \| "paid" \| "inactive", amount, currency, start, client (nombre de pila), barber, branch }`. `404` si el token no existe o se retiró. |
| POST | `/booking/deposit/pay` | Público. `{ token }`. En producción lo confirma el webhook de la pasarela de la sede; en el mock se da por pagado. El monto pasa a `online.paid` (la caja cobra solo el resto y baja el riesgo de no venir) y `depositRequest.status: "paid"`. Lo usa `/reservar/anticipo`. |
| PATCH | `/appointments/:id` | Además de lo de Calendario, `confirmation: "confirmed" \| "pending"` la confirma desde recepción (`via: "reception"`) o lo quita. |

El envío lo hace el servidor con una cola (`server/whatsapp/queue.ts`; en local, el middleware de Vite). El
navegador nunca envía: encola y consulta, con la sesión firmada del equipo (ver «Sesión firmada»).

| Método | Ruta | Descripción |
|---|---|---|
| POST | `/api/whatsapp/queue` | `{ items: [{ id, to, kind, params: string[] (≤ 8), buttonParam?, sendAt, consent?, place? }] }` (hasta 50). Encola o reprograma; un mensaje que ya salió no se vuelve a enviar. `kind: "reactivation"` es marketing y exige `consent: { version, at }` (el permiso del cliente) y `place: { country: "CO" \| "US" \| "MX" \| "GENERIC", state?, timeZone }` (la sede): sale en la **franja legal** de esa hora (ver abajo); si `sendAt` cae fuera, la cola lo deja para la próxima apertura. **Tope por cliente**: una promoción por número cada 30 días (antes o después de la que se encola; lo anulado o fallido no cuenta): la que pase el tope va a `rejected`. `200 { items: [{ id, status, providerId, error, sentAt, attempts }], rejected: [{ id, message }] }`. |
| DELETE | `/api/whatsapp/queue?ids=a,b` | Anula los que aún no salieron (`status: "cancelled"`). |
| GET | `/api/whatsapp/queue?ids=a,b` | En qué va cada uno: `scheduled`, `sent`, `simulated`, `failed`, `cancelled`. |
| GET | `/api/cron/whatsapp` | El cron de Vercel (cada 5 min), con `Authorization: Bearer <CRON_SECRET>`: envía lo que ya toca. `{ sent, simulated, failed, retried, deferred, cancelled }`: justo antes de enviar una promoción vuelve a mirar la BAJA (`cancelled`) y la franja (`deferred`, a la próxima apertura). |
| GET | `/api/whatsapp/webhook` | La verificación de Meta: con `hub.mode=subscribe` y `hub.verify_token` igual a `WHATSAPP_VERIFY_TOKEN` devuelve `hub.challenge`; si no, `403`. Sin el token configurado, `503`. |
| POST | `/api/whatsapp/webhook` | Lo que manda Meta, firmado con `X-Hub-Signature-256` (HMAC SHA-256 con `WHATSAPP_APP_SECRET`; sin firma válida `401`, sin secreto `503`). Respuestas de los clientes: se clasifican con reglas (botón `CONFIRM`/`RESCHEDULE`/`CANCEL`/`STOP` o texto: «Confirmo», «otra hora», «no puedo ir», BAJA/STOP, ALTA/START; lo demás `other`), se ligan al mensaje al que responden (`context.id` → el id de la app) y se guardan una sola vez en la bandeja de la barbería. BAJA/STOP bloquea en ese momento las promociones a ese número (`422`/`rejected` al encolar). Estados: `delivered`/`read` quedan en el mensaje (`delivery`); `failed` lo deja fallido con su motivo. `200 { saved, optOuts, statuses }`. |
| GET | `/api/whatsapp/inbox?after=N` | Con sesión del equipo. Las respuestas que llegaron después de `N`: `{ events: [{ seq, wamid, at, from, intent: "confirm" \| "reschedule" \| "cancel" \| "stop" \| "start" \| "help" \| "other", text, messageId, channel? }], cursor }` (hasta 100). `channel: "sms"` en lo que llegó por SMS. |
| POST | `/api/sms/inbound` | El webhook de SMS (formato Twilio: formulario `From`, `To`, `Body`, `MessageSid`), firmado con `X-Twilio-Signature` (HMAC SHA-1 con `SMS_AUTH_TOKEN` sobre `SMS_WEBHOOK_URL` y los parámetros ordenados; sin firma `401`, sin token `503`). STOP/BAJA (y STOPALL, UNSUBSCRIBE, CANCEL, END, QUIT): ese número no recibe más SMS ni promociones; START/ALTA devuelve los SMS; HELP/AYUDA contesta quién escribe, para qué y cómo darse de baja (`SMS_BRAND_NAME`, `SMS_HELP_CONTACT`). Lo demás se clasifica como en WhatsApp. Va a la bandeja una sola vez (`wamid: "sms:<MessageSid>"`). Responde TwiML (`<Response><Message>…`), en inglés si la palabra fue en inglés. La barbería sale de `To` = `SMS_FROM_NUMBER`. |

Todo queda dentro de la barbería de la sesión (`tid`). La plantilla sale por WhatsApp Cloud API (`WHATSAPP_TOKEN`,
`WHATSAPP_PHONE_NUMBER_ID`, `WHATSAPP_TEMPLATE_<KIND>`; ver `.env.example`): sin llaves queda `simulated`; si WhatsApp
o la red fallan se reintenta a los 5, 10 y 20 minutos (3 intentos) y luego queda `failed` con el motivo; si el
mensaje está mal (`400`), `failed` sin reintento. La cola vive en Upstash Redis (`UPSTASH_REDIS_REST_*`); en
Vercel sin Upstash responde `501 queue_not_configured` y la app deja los mensajes como simulados.

**Franja legal de las promociones** (`src/features/legal/sendWindow.ts`, compartido por la app y el servidor), a la
hora de la sede: **Colombia** (Ley 2300 de 2023) lunes a viernes 7:00–19:00, sábado 8:00–15:00, nunca domingos ni
festivos (calculados con la Ley Emiliani y Semana Santa); **EE. UU.** (TCPA) 8:00–21:00, con Florida, Oklahoma,
Maryland y Washington hasta las 20:00, Connecticut 9:00–20:00 y Texas 9:00–21:00 (domingo desde las 12:00);
**México y el resto** lunes a sábado 9:00–20:00. Tampoco en festivos: los de EE. UU. (los 11 federales, el día y el
observado) y los de México (descanso obligatorio, LFT art. 74) por regla de producto. Solo las promociones: los mensajes de una cita salen cuando tocan.
Reglas de producto que confirma el abogado de cada país.

## Clientes (`/customers`)

El directorio de clientes y la ficha de cada uno. Un cliente es **el mismo** `client` del calendario (mismo `id`): aquí se le suma lo que la agenda no necesita —contacto, dirección, en qué momento de la relación está y su historial—.

`customer`: `{ id, name, phone, email, branchId, segment, blocked, ltv, visits, cancellations, noShows, lastVisitAt, visitEveryDays, preferredBarber (nombre \| null), birthDate (AAAA-MM-DD \| null), createdAt, medicalNotes }`
`segment`: `new` · `retained` · `frequent` · `vip` (cuánto viene) · `atRisk` (dos ciclos de su ritmo sin volver) · `lost` (meses sin venir) · `recovered` (volvió tras perderse) · `blocked` (decisión del negocio; manda sobre los demás). Lo calcula el backend.
`medicalNotes`: cuántas notas `medication` o `allergy` tiene; la lista lo señala sin traer las notas.
`customerDetail`: `customer` + `{ country, state, city, address, zipcode, onlineOnly, stats: { avgTicket, avgTip, transactions, completedRate, cancelledRate, noShowRate, rebookRate, leadTimeDays }, notes, guests: [{ id, name, relation, visits, appointments: [{ id, service, start, barber, status }] }], appointments: [{ id, service, start, barber, source: "internal" \| "online" \| "walkin", requestedBarber, status: "scheduled" \| "completed" \| "cancelled" \| "no_show", total }], lastAppointmentId, payments: [{ id, date, status: "paid" \| "refunded", amount, method: "cash" \| "card" \| "link", reference }], products: [{ id, name, units, total, lastBoughtAt }] }`. Las tasas son porcentajes (0–100) sobre las citas reservadas; `appointments` va de la más reciente a la más antigua, con la próxima (`scheduled`) primero si existe.

| Método | Ruta | Notas |
|---|---|---|
| GET | `/customers` | `{ items: customer[] }`, por nombre. Sin paginar: el front filtra por segmento y busca en memoria. |
| GET | `/customers/:id` | `customerDetail`. `404` si no existe. |
| POST | `/customers` | `{ firstName, lastName, phone, email?, branchId, country?, state?, city?, address?, zipcode?, birthDate?, onlineOnly?, avatarUrl? }`. `201 customerDetail`. `avatarUrl` es la foto ya recortada (`data:image/…`, hasta 1 MB) o `null`; si no viene, al editar se conserva. El celular lleva 10 dígitos justos en +57, +1 y +58, y 8 o más en los demás. Identifica al cliente (dos números son el mismo sin contar el indicativo del país, 57, 58 o 1) y el correo es opcional. `422` con `fields` si falta nombre, apellido o celular válidos, si el correo escrito no es válido o si la fecha de nacimiento es futura; si el celular ya es de otro cliente, además `details.duplicateOf: { id, name }` para ofrecer su ficha. Lo mismo al editar (`PATCH`). |
| PATCH | `/customers/:id` | Los mismos campos del alta, o solo `{ blocked: true, reason }` para bloquear (el motivo es obligatorio, hasta 250 letras) y `{ blocked: false }` para desbloquear, o solo `{ onlineOnly: boolean }` para «Reserva y pago solo en línea» (lo pone la agenda tras un «No asistió»), sin reenviar la ficha. Devuelve `customerDetail`. `422` · `404`. |
| GET | `/places?country&state` | `{ items: string[] }` («Lugares»). Sin nada, los países; con `country`, sus estados; con los dos, sus ciudades. Vacío si no hay lista: el formulario lo deja escribir. `customerDetail.blockReason` es `{ text, by, at } \| null`. |
| POST | `/customers/messages/check` | `{ ids (hasta 50), purpose }` → `{ items: [{ id, name, phone, blocked: null \| "noPhone" \| "noConsent" \| "outsideWindow" \| "promoCap" \| "notFound" }] }`: antes de escribirles a varios (desde un aviso o una selección), a quién sí y por qué no a los demás, con las mismas reglas que un mensaje uno a uno. |
| POST | `/messages/:id/retry` | Un mensaje que falló vuelve a la cola para salir ya (`status: "scheduled"`). Recepción, administrador o dueño (barbero `403`); `409` si no estaba fallido. `{ id, status }`. |
| GET | `/customers/:id/messages` | Su historial de avisos: `{ items: [{ id, appointmentId, kind, channel: "whatsapp" \| "sms" \| "email", status: "sent" \| "failed", delivery: "delivered" \| "undelivered" \| null, at, simulated, error, body, by, to, branchId }] }`, del más nuevo al más viejo y sin tope. Solo lo que salió o se intentó. `delivery` es lo que confirmó la operadora; `null`: aún no se sabe. `to` va en `null` sin el permiso `client-info`. El barbero, solo de sus clientes (`403`); `404` si no existe. |
| POST | `/customers/:id/messages` | `{ purpose: "thanks" \| "rebook" \| "birthday" \| "free", body }`. Anota un mensaje que el equipo abrió en WhatsApp (`wa.me`) desde la ficha; queda en su historial (`kind: "manual"`). `rebook` y `birthday` son promoción: `409 no_consent` si el cliente no aceptó promociones `409 promo_cap` si ya tiene una promoción a menos de 30 días (automática o escrita a mano) y `409 outside_window` fuera de la franja legal de su sede. `201` con la relación. |
| GET | `/customers/:id/payments` | Sus pagos: `{ items: (account & { branchId, prepaidAt })[] }`, de la cuenta más nueva a la más vieja, solo las que movieron dinero (cobradas, con algo pagado al reservar o con devoluciones). `account` es el de Transacciones; `prepaidAt` es cuándo pagó lo adelantado. Pide ver Transacciones (`403`); el barbero, solo sus cuentas. El front saca de ahí cada cobro y cada devolución con su propia fecha. Se devuelve con `POST /appointments/:id/refund`. `404` si no existe. |
| GET | `/customers/:id/next-visit` | `{ suggestion: { everyDays, lastVisitAt, dueDate, isOverdue, usualTime, branchId, options: [{ start, barberId, barberName, sameBarber }] } \| null }`: cuándo le toca según su frecuencia y huecos reales con su barbero, a su hora de siempre. `?desde=AAAA-MM-DD` busca desde esa fecha (Clientes 2 pasa la del motor; si ya pasó, desde hoy). |
| GET | `/customers/reactivation?branchId` | Solo dueño o administrador. `{ items: [{ clientId, name, segment, everyDays, daysSince, consent, hasPhone, recentlyContacted, offer: { start, barberId, barberName, branchId } \| null }] }`: los que se pasaron de su ritmo (le toca volver, en riesgo o perdidos). `window: { allowed, nextAt }`: la franja legal de promociones en la sede. |
| POST | `/customers/reactivation` | Solo dueño o administrador. `{ branchId, clientIds }`. Pone en la cola de WhatsApp (`kind: "reactivation"`, plantilla `reactivacion_cliente` con el hueco) a los que aceptaron promociones, tienen celular, hay hueco y no se les escribió en 30 días. `{ queued, skipped: [{ clientId, reason: "noConsent" \| "recent" \| "noPhone" \| "noSlot" }], sendAt }`: `sendAt` es cuándo salen (ahora o la próxima apertura de la franja legal de la sede). |
| POST | `/customers/import/analyze` | `multipart/form-data`: `file` (.xlsx, .xls o .csv; 10 MB y 25.000 filas) y `branchId`. Lee el archivo y sugiere las columnas. `201` con la importación: `{ id, branchId, fileName, status: "analyzed" \| "mapped" \| "validated" \| "running" \| "finished", createdAt, by, total, columns: [{ key: "A", name, samples, suggested }], mapping, phonePrefix, processed, inserted, existed, duplicated, invalid, failed, undone }`. `422` con el motivo. Todo lo de importar pide el permiso `import-clients`. |
| PUT | `/customers/import/:id/mapping` | `{ mapping: { A: "phone", B: "firstName", … } }`: `name` o `firstName`, y `phone`, son obligatorios (`422`). Devuelve `{ import, phones: { withPrefix, withoutPrefix }, suggestedPrefix }`. |
| PUT | `/customers/import/:id/decisions` | `{ phonePrefix: "+57" }`: el país de los celulares que vienen sin indicativo. La importación. |
| POST | `/customers/import/:id/preview` | Revisa sin guardar: `{ ready, existed, duplicated, invalid, reasons: [{ code: "name" \| "phone" \| "email" \| "birthDate", count, samples: [{ line, name, phone, email, birthDate }] }], existedSamples, duplicateGroups: { total, samples: [{ phone, lines }] }, preview }`. Repetido = mismo celular que otra fila; entra la primera. |
| POST | `/customers/import/:id/start` · `/customers/import/:id/chunk` | Empezar, y guardar una tanda: `{ offset, limit (50) }`. Devuelve la importación con sus cifras; el siguiente `offset` es `processed`, y uno que no coincide no guarda otra vez. Termina con `status: "finished"`. |
| GET | `/customers/import` · `/customers/import/resumable` | El historial de la empresa, `{ items, totals: { imports, inserted, existed, duplicated, invalid, failed } }`, y las que quedaron a medias, `{ items }`. |
| GET | `/customers/import/template` · `/customers/import/:id/report` | `?lang=es\|en`. Un `.xlsx`: la plantilla, y las filas que no entraron con su motivo. `410` si el archivo ya no está. |
| POST | `/customers/import/:id/undo` | Borra los clientes de esa importación que aún no tienen citas y la cierra: `{ removed, kept }`. |
| DELETE | `/customers/import/:id` | Descarta una que no ha empezado (`204`); `409` si ya guardó clientes. |
| POST | `/customers/:id/guests` | `{ name, relation? }` (hasta 120 y 60 letras). `201 customerDetail`. Un invitado solo necesita nombre: la cita queda a nombre del titular. |
| PATCH | `/customers/:id/guests/:guestId` | `{ name, relation? }`. `customerDetail`. El nombre nuevo pasa también a sus citas. `422` · `404`. |
| POST | `/customers/:id/guests/:guestId/convert` | `{ phone, lastName? }`. Pasa a ser cliente con sus citas: `201 { customer, convertedTo: { id, name }, merged, moved }`. Si el celular ya es de un cliente, se une a esa ficha (`merged: true`); `422` en `phone` si es el del propio titular. Idempotente. |
| DELETE | `/customers/:id/guests/:guestId` | `customerDetail` sin ese invitado. `404`. |

La relación que la reserva ya conoce va aparte, para no cargar la ficha:

| Método | Ruta | Notas |
|---|---|---|
| GET | `/customers/:id/relationship` | `{ membership: { every, progress, available, reward, rewardValue } \| null, packages: [{ id, name, service, remaining, total, expiresAt }], credit, giftCards: [{ code, recipientName, initial, balance, createdAt }] (las que compró), cards: [{ id, brand, last4, expMonth, expYear }], reviews: [{ id, rating, comment, barber, createdAt }], waitlist: [{ id, branchId, service, barber, slots, createdAt }] (solo huecos por venir), messages: [{ id, appointmentId, kind, channel, status: "sent" \| "failed", delivery, at, simulated, error }] (los 12 últimos), consent: { marketing: { accepted, at, source: "booking" \| "app" } \| null, health: { accepted, at, source, version, by } \| null } }`. `404`. `consent.smsStop: { at } | null` si respondió STOP por SMS; `promoWindow: { allowed, nextAt, timeZone }`: si ahora se puede mandar una promoción en su sede y, si no, desde cuándo; `promoCap: { sendAt } | null`: la promoción que ya tiene a menos de 30 días (el tope). |
| PATCH | `/customers/:id/consent` | `{ marketing?: boolean, health?: boolean }` (al menos uno). Guarda el permiso de promociones con la fecha y `source: "app"` (recepción) y devuelve la relación. Retirarlo siempre se puede; darlo, solo si el cliente lo dijo (Ley 1581: previo, expreso, informado y demostrable). Los mensajes de sus citas no dependen de este permiso. El permiso guarda también `version` y `country`: con qué texto se aceptó (el del país de la sede del cliente). **`health`** es el permiso aparte para anotar alergias y medicamentos (dato sensible; Ley 1581 art. 6, facultativo): lo anota recepción o gerencia (`403` al barbero) con `version: "health-…"` y quién lo anotó; retirarlo **borra** las notas `allergy` y `medication`. Retirar cualquiera de los dos queda en el registro de solicitudes (`type: "revoke"`, resuelta). `422` sin ninguno · `404`. |

Las notas se crean, corrigen y borran con `/clients/:id/notes` (sección Calendario): son las mismas que se ven al abrir una cita.

Notas e invitados tienen su propia fila de permisos (`client-notes` y `client-guests`: ver, crear, editar y borrar). Sin *ver*,
`notes` y `guests` llegan vacíos (en el catálogo de la agenda, sin `guests`); sin los demás, `403`.

### Datos y privacidad

Los derechos del cliente sobre sus datos (`src/mocks/customers/privacy.ts`). Cada solicitud queda en un registro con su
plazo según el país de la sede: **Colombia** 10 días hábiles para consultas (`access`, `export`) y 15 para reclamos
(`rectify`, `erase`, `revoke`); **México** 20 hábiles; **EE. UU.** y el resto, 45 días. Los festivos aún no se descuentan.

`privacyRequest`: `{ id, clientId, clientName, type: "access" | "export" | "rectify" | "erase" | "revoke" | "other", channel: "app" | "phone" | "email" | "in_person" | "whatsapp", status: "open" | "done", note, requestedAt, dueAt, doneAt | null, by, overdue }`.

| Método | Ruta | Descripción |
| --- | --- | --- |
| GET | `/customers/:id/export?channel` | Dueño o administrador. Todo lo del cliente en JSON: datos, permisos, notas, invitados, citas (servicios, barbero, cobro), mensajes, respuestas, reseñas, tarjetas (marca y últimos 4) y saldo, y sus solicitudes. Anota una solicitud `export` resuelta. `403` · `404` (también si ya se borró). |
| POST | `/customers/:id/erase` | Dueño o administrador, con `X-Step-Up`. `{ channel?, note? }`. **Anonimiza**: nombre «Cliente borrado», sin celular, correo, dirección, cumpleaños, invitados, notas, permisos ni tarjetas; borra el texto y el destino de sus mensajes, sus respuestas, el nombre de sus reseñas, notas y fotos de sus citas y su lugar en la cola. Las citas y los cobros quedan (contabilidad) sin datos personales. Anota la solicitud `erase` antes de borrar (con el nombre que tenía). `200 { erasedAt }` · `403 step_up_required` · `404`. |
| POST | `/customers/:id/privacy-requests` | Recepción o gerencia. `{ type, channel, note? }`: lo que pidió por teléfono, correo o en el local; queda abierta con `dueAt`. `201` · `422` sin `type` o `channel`. |
| GET | `/privacy-requests?clientId&status` | Recepción o gerencia. `{ items, open }` (las más nuevas primero; `overdue` si sigue abierta y venció). `403` al barbero. |
| POST | `/privacy-requests/:id/done` | Dueño o administrador. `{ note? }` (se suma a la nota). `200 privacyRequest` · `404`. |

### Cortes, etiquetas, origen y referidos

`customer` suma `tags` (etiquetas propias, en minúsculas y sin repetir) y `source` («¿cómo nos conociste?»: `instagram`,
`google`, `facebook`, `tiktok`, `referral`, `walkin`, `other` o `null`). La ficha suma `referral: { code, referredBy:
{ id, name } | null, referred, rewarded, earned }` y `lastCut` (el último corte o `null`). `POST /customers` acepta
`source` y `referralCode` (el de otro cliente: queda referido y `source: "referral"`; un código que no es de nadie es
`422` en `fields.referralCode`); `PATCH` acepta `source`.

| Método | Ruta | Notas |
|---|---|---|
| GET | `/customers/:id/cuts` | Sus **fórmulas** (cómo se le hizo cada servicio), de la más reciente: `{ items: [{ id, date, appointmentId, barberId, barber, formula: { service, fields, notes }, photos, createdAt, by }] }`. `service`: `haircut` · `beard` · `color` · `eyebrows` · `treatment` · `other`; `fields`: texto por clave (las del servicio, en `features/customers/formulaFields.ts`). Las guardadas antes con `{ tool, guard, fade, beard, products, notes }` se leen como `haircut`. El barbero, solo de sus clientes (`403`). |
| POST | `/customers/:id/cuts` | `{ formula: { service, fields, notes }, photos?, date?, appointmentId? }` → `201`. Un servicio desconocido queda como `other`; hasta 12 campos de 200 caracteres. Hace falta un campo, la nota o una foto (`422`); hasta 4 fotos JPEG/PNG/WebP en data URL (`422` si no). Con `appointmentId` toma la fecha y el barbero de la cita. |
| PATCH | `/customers/:id/cuts/:cutId` | Corregir una fórmula: `{ formula, photos }` (mismas reglas que el alta; las fotos que ya tenía pasan tal cual). La fecha, la cita y el barbero no cambian. Quien la anotó o gerencia (`403`). → el registro. |
| DELETE | `/customers/:id/cuts/:cutId` | Quien lo anotó o gerencia. `204`. |
| GET | `/customers/tags` | Las etiquetas en uso con cuántos clientes las tienen: `{ items: [{ name, count }] }`. |
| POST | `/customers/tags` | `{ ids, add?, remove? }`: pone y quita etiquetas a varios. Recepción o gerencia (barbero `403`). `{ updated, items }`. |
| PUT | `/customers/:id/tags` | `{ tags }`: las de una ficha, enteras (hasta 12, de hasta 24 caracteres). |
| GET | `/customers/referrals/check?code` | De quién es un código: `{ id, name }` · `404`. |

### Grupos y campañas

Un **grupo** es un filtro de la lista con nombre: `filters: { segment, alert, tag, source }` (segmento, aviso
`atRisk` \| `overdue` \| `birthday` \| `unreliable`, etiqueta y origen, o `unknown` sin origen). La regla es la misma en
la lista y en el servidor (`src/features/customers/groupFilter.ts`).

Un grupo también puede llevar los filtros de **Clientes 2**: `stage`, `condition`, `relationship` (`shop` \| `barber`),
`barber`, `reason` (los motivos de Seguimiento), `wonBack` (`yes`: solo los recuperados), `restriction` (`blocked` \|
`smsStop` \| `noPromotions` \| `onlineOnly`) y `branch` (la sede). El servidor los evalúa sobre el estado que calcula el motor, con la
misma regla que la lista de `/customers-v2` (`matches` en `src/features/customers2/bookModel.ts`); lo que no reconoce
queda vacío. Los grupos de antes no traen esas claves: se leen como `null`. Cada lista muestra solo los grupos que sabe
aplicar: Clientes, los que no usan filtros de Clientes 2; Clientes 2, los que no usan segmento ni aviso. Los de solo
etiqueta u origen salen en las dos. La audiencia de una campaña (`/campaigns/preview`, `/campaigns`) usa la misma regla.

También lleva `promo`, `experience`, `moment` y **`conditions`**: un filtro armado con condiciones, o `null`.
`{ match: "all" | "any", items: [{ field, operator, value } | { match, items: [reglas] }] }`, con un solo nivel de grupos y
hasta 20 reglas. `operator`: `is` \| `isNot` (valor: lista de textos), `contains` \| `notContains` (texto), `eq` \| `gte` \|
`lte` (número), `empty` \| `notEmpty` (sin valor). Los campos están en `src/features/customers2/bookConditions.ts` y la regla
en `src/lib/conditions`. Se suman a los demás filtros. A diferencia de ellos, lo que no se entiende **no queda vacío**: `422`
(`fields.filters` en un grupo, `fields.audience` en una campaña), porque sin la condición entraría más gente de la pedida.

| Método | Ruta | Notas |
|---|---|---|
| GET | `/customers/groups` | `{ items: [{ id, name, filters, createdAt, by, size }] }` (`size`: cuántos hay hoy). |
| POST | `/customers/groups` | `{ name, filters }`. Recepción o gerencia (barbero `403`). `422` sin nombre, con nombre repetido o sin ningún filtro. |
| DELETE | `/customers/groups/:id` | `204`. |
| POST | `/campaigns/preview` | Dueño o administrador. `{ groupId? \| filters? \| clientIds?, body, couponCode?, includeFollowUp? }` (a quién, en ese orden: un grupo guardado —se calcula al mandar—, unos filtros, o los clientes uno por uno, hasta 2000; los que no existen no cuentan) → `{ audience, eligible, excluded: { noConsent, noPhone, promoCap, blocked, complaint, followUp }, cost: { amount, currency: "USD" }, sample: { name, text } \| null, names, firstSendAt }`. `422` sin mensaje (5–600), con un cupón que no existe, con `{cupon}` sin cupón, o sin grupo, filtros ni clientes (`fields.audience`: a toda la clientela sin mirar no va). `complaint`: con una queja sin resolver en Satisfacción, nunca le llega; `followUp`: con un caso de recuperar abierto en Seguimiento (en «Por hacer» o esperando respuesta), no le llega salvo `includeFollowUp: true`. |
| POST | `/campaigns` | Lo mismo más `name` y `scheduleAt?`. Programa un mensaje `campaign` por cliente apto (plantilla `campana_promocion`, el texto con `{nombre}` y `{cupon}` ya puestos va en `params[1]`), cada uno en la franja legal de la sede de su cliente; cuenta para el tope de una promoción al mes. Una `scheduleAt` que ya pasó se rechaza, no sale de inmediato. `201 campaign` · `409 empty_audience` · `422` con `scheduleAt`. |
| GET | `/campaigns` | Las campañas con `phase` (`scheduled` · `running` · `finished` · `cancelled`), `windowDay` (el día de los 14 en que va) y `results: { sent, scheduled, failed, cancelled, replied, bookedClients, bookings, paidClients, revenue, couponUses, dueClients, extraClients, cost, roi, open }` (`dueClients`: a quienes les llegó y según su ritmo el día del envío ya les tocaba volver en la ventana; `extraClients`: los que reservaron sin que les tocara —lo que la campaña trajo de más—): reservas creadas por los destinatarios en los 14 días desde `sendAt` (sin las canceladas), lo cobrado de ellas sin propina, los usos del cupón en esa ventana y `roi` = cobrado ÷ costo. `open` mientras dura la ventana. |
| GET | `/customers-v2/upcoming` | `{ items: [{ clientId, appointments: [{ start, barberId }] }] }`, las citas por venir de cada cliente, para el buscador. El barbero recibe solo las suyas. |
| GET | `/customers-v2/:id/touches` | Lo que se le hizo a un cliente, del más nuevo al más viejo: `{ windowDays: 14, touches: [{ id, kind: followUp\|moment\|campaign, reason, at, action, campaignId, campaignName, couponCode, auto, channel }] }` (sin los apartados). Con ellos la ficha dice qué trajo cada visita (docs/FIDELIZACION.md). |
| GET | `/customers-v2/touches/summary` | Dueño o administrador. Lo que trajo cada cosa en el último año: `{ days, kinds: [{ kind, touches, clients, brought, revenue }], stages: [{ stage, touched, brought }], responds, ignores, monthly: [{ month: "AAAA-MM", followUp, moment, campaign, revenue }], people: [{ clientId, name, avatarUrl, stage, visits: [{ id, kind, reason, campaignName, start, total }], promo: { sent, brought }\|null }] }`; `people` son los clientes a los que les llegó algo, con las visitas que trajimos; `monthly` son los meses del año del más viejo al de ahora, por el mes de la visita traída. Filtros opcionales: `from`/`to` (`AAAA-MM-DD`; con ellos, `monthly` son los meses del periodo), `barber` y `service` (repetido): solo los clientes que han venido con ese barbero o por esos servicios y, de lo traído, solo esas visitas. |
| GET | `/customers-v2/follow-ups/moments` | Dueño o administrador. Lo que dejó cada momento: `{ items: [{ reason, days, sent, measuring, met, measured, heldOut, heldOutMeasured, heldOutMet, revenue, actions: [{ action, measured, met }] }] }`, cada uno con su meta y su plazo. Filtros del Resumen, opcionales: `from`/`to` (`AAAA-MM-DD`, por el día del mensaje), `barber` y `service` (repetido), que dejan a la clientela que ha venido así. |
| GET | `/campaigns/insights` | Todas las campañas que ya salieron juntas, solo a quienes les llegó: `{ byStage: [{ stage, delivered, booked, extra }], coupon: { with, without }, rhythm: { due, notDue } }`. |
| GET | `/campaigns/:id` | La campaña más `people: [{ clientId, name, avatarUrl, message: scheduled\|sent\|failed\|cancelled, failReason, sentAt, repliedAt, reply, bookedAt, bookings, paid, revenue, couponUsed, due, stage }]` y `days: [{ day, booked }]` (cuántos reservaron cada día de la ventana; los que aún no llegan no van). `404` si no existe. En la demostración hay cuatro de ejemplo que traen lo que pasó con cada persona y no pasan por la cola (no cuentan para el tope mensual). |
| POST | `/campaigns/:id/cancel` | Cancela los mensajes que aún no salieron. |

El costo es el precio de lista de Meta por mensaje de marketing en el país de la sede de cada cliente
(`src/features/marketing/messagePricing.ts`: CO 0,0125, MX 0,0305, EE. UU. 0,025, otros 0,0604 dólares); el real sale en
la factura de Meta. **Métricas › Marketing** suma `origins: [{ id, clients, newClients, revenue }]`: los clientes
atendidos en el periodo por su origen, cuántos son nuevos (ficha creada en el periodo) y lo cobrado en servicios.

**Referidos.** Cada cliente tiene un código fijo (su nombre y cuatro caracteres). Al cobrarse la **primera visita** de
un cliente referido (`POST /appointments/:id/checkout`), los dos reciben `marketing.referral.reward` de saldo a favor
(el que se usa al reservar en línea), una sola vez y hasta `maxPerReferrer` premios por cliente (0 = sin tope).

## Clientes 2 (`/customers-v2`)

El módulo nuevo de clientes, en prueba junto a `/customers` (docs/CLIENTES_REDISENO.md, fase 1). Mismo cliente, mismo
`id`; lo nuevo es el **estado** que calcula el motor (`src/features/customers/engine`) a partir de sus **visitas
completadas** (una reserva no es visita).

`clientState`: `{ stage, completedVisits, cancellations, noShows, firstVisitAt, lastVisitAt, rhythmDays (null hasta la
tercera visita), condition: { kind, expectedAt } | null, relationship: { kind: "shop" | "barber", barberId, since },
wonBackAt, nextAppointment: { start, barberId, newToBarber } | null }`.
`stage`: `none` (0 visitas) · `new` (1) · `retained` (2) · `repeat` (3–5) · `vip` (6+).
`condition.kind`: con ritmo, veces su ritmo desde la última visita: `onRhythm` (< 1) · `due` (1–1,3) · `late` (1,3–2) ·
`slipping` (2–3) · `lost` (≥ 3); con una o dos visitas, por días: `learning` (< 45) · `late` (45–89) · `lost` (≥ 90).
`relationship`: `barber` cuando tres visitas pidieron por nombre al mismo barbero y él las atendió (BL-130); si otro lo
cubre, el crédito se queda; dos cambios pedidos en las cinco visitas siguientes la terminan. Los números están en
`engine/rules.ts`.
`bookRow`: `{ id, name, phone, avatarUrl, email, branchId, preferredBarberId, medicalNotes, tags, source, ltv, restrictions:
("blocked" | "onlineOnly" | "smsStop" | "noPromotions")[], state: clientState }`.

| Método | Ruta | Notas |
|---|---|---|
| GET | `/customers-v2` | `{ items: bookRow[], shop: { matureNew, returned, visited, avgLtv, withRhythm, steady }, barbers: [{ id, name, avatarUrl }] }`, por nombre. Cada fila lleva `promo: { sent, brought } | null` (promociones del último año y cuántas lo trajeron). `shop` son las cifras de toda la barbería (para el barbero, de sus clientes) y no dependen de ningún filtro: `returned` de `matureNew` (primera visita hace ≥ 90 días) volvieron antes de 90; `steady` de `withRhythm` están `onRhythm` o `due`. El barbero recibe solo sus clientes (`isOwnClient`). Y `experience: { weighted, trend, count, unresolved } | null`: cómo vive sus visitas (Satisfacción; el barbero, solo lo que dijeron de él), para el filtro `?experiencia=queja|empeora|buena|regular|sin-calificar`. `moment` llega siempre `null`: lo pone la pantalla con `/customers-v2/open-moments`. |
| GET | `/customers-v2/open-moments` | Dueño o administrador (`403` el resto). `{ items: [{ clientId, reason }] }`: el momento abierto hoy de cada cliente (el mismo caso de Fidelización › Momentos), para el filtro `?momento=cualquiera|<motivo>` de la lista. Va aparte porque cuesta. |
| GET | `/customers-v2/:id` | `{ item: bookRow, visits: [{ id, start, status: "completed" \| "cancelled" \| "noShow" \| "booked", preference: "requested" \| "none" \| "unknown", requestedBarberId, barberId, walkIn, service, total, source: "online" \| "internal" \| "walkin", method: "cash" \| "card" \| "link" \| "mixed" \| "transfer" \| null, paidWith?: [{ means, amount }], branchId, bookedAt }], barbers }`, las visitas de la más nueva a la más vieja. `method` solo en las cobradas; `paidWith` desglosa con qué se pagó cuando no fue solo la forma de pago (`means`: `cash`, `card`, `transfer`, `link`, `online` (pagado al reservar), `gift`, `credit` (saldo a favor), `package`, `courtesy`), y alimenta «Cómo paga» de la ficha; `branchId` es la sede donde fue (algunos clientes pasan a veces por otra), y filtra Métricas y Visitas; `bookedAt` mide la anticipación y si reservó la siguiente al salir. `404` · `403` si el barbero no lo tiene. |

**Seguimiento** (`src/mocks/customers/followUps.ts`, reglas en `src/features/customers/engine/followUp.ts`). Entra en la
cola quien pasó su ventana (`late`, `slipping`, `lost`; con una o dos visitas, `noSecond`) según las reglas, y queda
**fuera** con motivo quien está bloqueado, fue descartado, tiene cita, recibió un mensaje o llamada hace menos de
`waitDays` (también otras promociones, `promoNear`) o se apartó para medir. El **pausado** sigue en `items` con su
`pausedUntil` (la pantalla lo muestra en el filtro «Pausados»). Un caso por cliente (docs/SEGUIMIENTO_REDISENO.md): el
**grupo para medir** se aparta al entrar en la cola —de cada cinco que entran por su ritmo, uno; nunca un VIP ni dos
veces seguidas— y no al escribir. Se le **escribe** con permiso de
promociones, celular, un hueco que ofrecer y menos de `attemptsBeforeCall` mensajes sin respuesta desde su última
visita; si no, se le **llama**. Lo sigue su barbero si se ganó la relación; si no, recepción. El barbero solo ve a sus
clientes (ganados o que lo prefieren) y sin `ticket`.

`followUpRules`: `{ sender: "barber" | "shop", includeSlipping, includeLost, waitDays: 14 | 30 | 45, attemptsBeforeCall:
1 | 2 | 3, holdout, includeUnreliable, includeBirthday }` (por defecto: barbero, sí, sí, 30, 2, sí, sí, sí).
Desde el 2026-12-01 trae también `plays`: qué se hace con cada motivo de ritmo (`late`, `noSecond`, `slipping`, `lost`),
cada uno `{ action: "reminder" | "discount" | "gift", discountPct: 10 | 15 | 20, afterDays: 0 | 3 | 7, auto, askContext }`
(por defecto: recordatorio, descuento del 10 %, descuento del 10 % y corte de regalo; ninguno automático; preguntan por
el pelo o un viaje tarde y se está yendo). Un motivo entra a la cola `afterDays` después de cruzar su umbral. Los
automáticos salen solos al pedir la cola o los resultados (contacto con `auto: true`, `by: "Automático"` y su
`action`); la cola dice cuántos salieron hoy en `autoToday`. La respuesta `notYet` («aún no»: el pelo, un viaje) pausa
el caso 30 días. Cada caso de `/follow-ups/results` trae `action` (lo que llevaba su primer mensaje, `null` si se apartó, se le
llamó o es de antes de las reglas) y `auto`. Una reserva cuenta como «volvió» si es para dentro de la ventana del caso
o si la ventana sigue abierta; una reserva de meses después ya no convierte en «volvió» un caso cerrado.

Dos motivos no salen del ritmo y entran aunque el cliente tenga cita: **`unreliable`** (dos faltas o más —no vino o
canceló— en los últimos 60 días y una cita por delante; siempre llamada, para confirmarla o pedir anticipo; el ítem trae
`misses`) y **`birthday`** (cumple en los próximos 7 días; mensaje `birthday` sin hueco que ofrecer). El de cumpleaños
queda fuera con `automatic` si Configuración tiene encendido el mensaje automático de cumpleaños, y con `noConsent` si no
aceptó promociones.

| Método | Ruta | Notas |
|---|---|---|
| GET | `/customers-v2/follow-ups?branchId=&scope=` | `scope`: `recovery` (por defecto, Clientes › Seguimiento: ritmo y falla seguido), `moments` (Fidelización › Momentos) o `all`; `autoToday` cuenta solo esa parte. `{ items, leftOut, rules, shopName, barbers, lastBatch, window, canApprove }`. `items`: `{ clientId, name, phone, avatarUrl, branchId, stage, reason, channel: "message" \| "call", assignee: { kind: "barber" \| "desk", barberId }, lastVisitAt, expectedAt, rhythmDays, completedVisits, attempts, misses, ticket \| null, offer \| null, consent, pausedUntil \| null, task: "write" \| "call" \| "callBack" \| "reschedule", contactedAt \| null, response \| null, note \| null, complaint \| null }`, por motivo. `complaint`: su mala sin resolver más reciente (`{ responseId, rating, answeredAt, barberName, comment, theme \| null, status: "open" \| "contacted" }`); con ella `channel` es `call` (se le llama por su queja, no se le escribe). `task` dice qué pide la fila: `write` (mensaje por aprobar), `call` (llamarlo de entrada), `callBack` (se le escribió por su ritmo hace 3 días o más y no contestó) y `reschedule` (contestó que sí o que quiere otra hora y no tiene cita; `note` es lo que dijo). Las dos últimas salen de un seguimiento en curso, llevan `channel: "call"` y `contactedAt` (el último contacto); quien solo espera respuesta no viene: está en Resultados. `leftOut`: `{ clientId, name, reason: "blocked" \| "discarded" \| "booked" \| "recent" \| "heldOut" \| "automatic" \| "noConsent", followReason, until }`. `window`: la franja legal de promociones de la sede. Abre los casos nuevos (aparta a los de medir). |
| POST | `/customers-v2/follow-ups/batch` | `{ items: [{ clientId, body }] }` (uno o varios), solo dueño y administrador (`403`). A cada elegido que está en «Por hacer», sin pausa y con canal de mensaje, un mensaje `reactivation` (o `birthday`) en la cola de WhatsApp con `body` y `by` (su barbero si el hueco es suyo; si no, la barbería) a la próxima hora permitida. Los demás vuelven en `skipped` con `reason: "notInQueue" \| "paused" \| "call"`. → `{ id, at, by, sent, calls: 0, heldOut: 0, skipped }`. `422` sin elegidos. |
| PATCH | `/customers-v2/follow-ups/:clientId` | `{ pausedUntil?: ISO \| null, discarded?: boolean }`: pausa o reanuda; descarta o reabre. Lo que no venga se queda igual. Quien gestiona, recepción o su barbero (`403` si no es suyo). |
| POST | `/customers-v2/follow-ups/:clientId/contact` | `{ outcome: "booked" \| "noAnswer" \| "declined" \| "later" \| "notYet", channel?: "call" \| "whatsapp", note?: string }`: cómo fue la llamada (`call`, por defecto) o qué respondió al mensaje (`whatsapp`); `note` es lo que contestó en palabras de quien anota (hasta 280 caracteres, vacía no se guarda) y vuelve en el contacto. Se suma a su caso; la llamada cuenta como contacto para la espera. |
| GET · PUT | `/customers-v2/follow-ups/rules` | `{ rules }`. Cambiarlas, solo dueño y administrador. `rules.moments: { sender, quiet }` es el horario y la firma de los momentos (Fidelización), aparte de `sender` y `quiet` del seguimiento; sin él, copia esos. |
| GET | `/customers-v2/:clientId/follow-up` | `{ case: { status: null, pausedUntil (null si venció), pausedBy, reason, discardedAt, discardedBy } \| null, contacts: [{ id, at, channel: "whatsapp" \| "call", outcome: "sent" \| "heldOut" \| "booked" \| "noAnswer" \| "declined" \| "later" \| "notYet", by, reason, batchId, body?, note? }], rounds: [{ id, startedAt, windowEndsAt, reason, heldOut, channel, response, attempts, status, returnedAt, revenue (null si no ve dinero), action, auto }] }`, de lo más nuevo a lo más viejo. `rounds` son sus seguimientos cortados igual que en «Resultados». |

**Retención y resultados** (`src/mocks/customers/retention.ts`, `followUps.ts`; reglas en
`src/features/customers/engine/retention.ts` y `followUpCases.ts`). Retención, solo dueño y administrador (`403` a los
demás); los resultados del seguimiento, cada uno lo suyo.

| Método | Ruta | Notas |
|---|---|---|
| GET | `/customers-v2/retention?sede&meses&desde&hasta&barbero&primerBarbero&origen&etapa&servicio&primerServicio&valor` | `sede` limita a una sede; `meses` 1, 2, 3 (trimestre), 6 (por defecto) o 12; `desde` y `hasta` (`AAAA-MM-DD`, los dos y en orden) piden fechas específicas y mandan sobre `meses` (un mes de cohortes y tendencia por cada mes del rango, hasta 24). `{ asOf, months, range: { from, to } \| null, branch, branches, avgTicket, book: { conditions: { onRhythm, due, learning, late, slipping, lost, none }, wonBack }, trend: [{ month, total, active, atRisk, lost }], cohorts: [{ month, ids, windows: [{ days: 30 \| 60 \| 90, eligible, returned, missed }], active }], mature: { from, to, observeDays, buckets: { sameRequested, sameUnrequested, other, none } }, funnel: [{ stage: new \| retained \| repeat \| vip, from, reached, inProgress, stuck }], barbers: [{ id, name, avatarUrl, earned, atRisk, lost, firstTimers, keptFirstTimers, shopServed, leftTo, cameFrom }], people: { [id]: { name, avatarUrl, branchId, stage, condition, lastVisitAt, yearValue, barberId, nextAt } } }`. Todo lo que es lista son ids. `book.conditions`: toda la clientela hoy por condición; `wonBack`: volvieron tras perderse en 90 días. `trend`: la clientela al cierre de cada mes, con las reglas de hoy sobre las visitas que había entonces (activo = a su ritmo, le toca o aprendiendo; en riesgo = tarde o se está yendo). `cohorts`: una fila por mes de primera visita; en cada ventana `eligible` son los que ya tuvieron esos días y `returned` + `missed` lo suman (quien aún no los tuvo no cuenta); `active` siguen viniendo hoy. `mature`: la cohorte fija (primera visita hace 90–180 días) y a quién volvió en su segunda visita. `funnel`: `reached` llegaron a esa etapa, `inProgress` están en ella y siguen viniendo, `stuck` se quedaron ahí (se están yendo o perdidos). Por barbero: `earned`/`atRisk`/`lost` (ids de sus ganados), `firstTimers` (su primera visita en la barbería fue con él, hace ≥ 90 días), `keptFirstTimers` (de esos, volvieron con él en 90 días), `shopServed` (de la barbería que atendió en 90 días). `yearValue`: lo cobrado en los últimos 365 días; el dinero de cada cifra se suma desde ahí. | `leftTo`/`cameFrom`: por barbero, los clientes que en 90 días se fueron con él / llegaron de él (regla `barberSwitchOf`). Filtros de Métricas (recortan la clientela antes de contar; la sede y las opciones se calculan sin ellos): `barbero` (su barbero), `primerBarbero` (el de su primera visita), `origen` (cómo llegó, `unknown` sin dato), `etapa` (new, retained, repeat, vip), `servicio` (el que más se hace), `primerServicio` (el de la primera visita), `valor` (high = el 20 % que más deja al año, low = el 20 % que menos, mid = el resto, sobre la sede). La respuesta suma `options: { barbers: [{ id, name }], sources, services }` para armar esos filtros.
| GET | `/customers-v2/portfolio?barbero` | «Mi cartera» (docs/BARBERO_VISTA.md). El barbero recibe la suya (su `memberId` de la sesión) aunque pida otra; dueño y administrador, la de `barbero` (sin él, 422; no existe, 404); recepción, 403. `{ asOf, barber: { id, name, avatarUrl }, earned, clients, book: { conditions, wonBack }, funnel: [...como Retención], scorecard: { from, to, observeDays, own: { sameRequested, sameUnrequested, other, none }, shop: { …: número } }, left, came, people: { [id]: { name, avatarUrl, stage, condition, lastVisitAt, nextAt, yearValue } } }`. Sus clientes: ganados o que lo prefieren. `scorecard.own`: sus nuevos maduros (primera visita con él hace 90–180 días) por a dónde volvieron; `shop`: lo mismo en toda la barbería, en números. `left`/`came`: los suyos que se fueron con otro y los que le llegaron, en 90 días. Sin dinero por ahora. |
| GET | `/customers-v2/follow-ups/results?scope=` | **Resultados**, a cualquiera con sesión, de la parte pedida (`recovery` por defecto, `moments` o `all`, como la cola): `{ windowDays: 14, cases: [{ id, clientId, name, avatarUrl, branchId, stage, assignee, reason, startedAt, windowEndsAt, againAt, heldOut, channel: "message" \| "call" \| null, by, response, attempts, status: "waiting" \| "returned" \| "notReturned", returnedAt, revenue \| null }] }`, del más nuevo al más viejo. Un contacto abre caso si no hay uno con la ventana (14 días desde el primer contacto) abierta; si lo hay, se suma. `returned` = visita completada en la ventana o cita reservada después del contacto (lo pone la agenda); `notReturned` = ventana cerrada sin volver o respondió `declined`. `againAt`: cuándo vuelve a la cola (tras `waitDays`). El barbero ve solo los suyos; recepción y el barbero, sin `revenue` ni apartados. |

### Fidelización › Satisfacción

La encuesta que le llega a cada cliente después de cobrar su visita (estrellas, «¿nos recomendarías?» de 0 a 10 y un
comentario) y lo que hace la barbería con las malas. La encuesta y la invitación a dejar la reseña pública en Google
salen **a todos por igual**: nunca se pregunta primero si está contento para invitar solo a los contentos (reglas de
Google y de la FTC). Las respuestas reales son las reseñas que dejan los clientes desde «Mis citas»; mientras no haya
ninguna, la demo devuelve respuestas de ejemplo (`sample: true`), nunca mezcladas con las reales.

| Método | Ruta | Notas |
|---|---|---|
| GET | `/customers-v2/satisfaction` | `{ sample, items: [{ id, clientId, clientName, avatarUrl, phone, visitAt, answeredAt, barberId, barberName, branchId, service, total, rating: 1–5, nps: 0–10 \| null, comment, themes: [{ id: result \| treatment \| punctuality \| wait \| price \| cleanliness \| ambience, tone: good \| bad }], channel: whatsapp \| email \| booking, publicReview, recovery: { status: open \| contacted \| resolved, note, by, at } \| null, sample? }], sent: [{ at, branchId }] }`, los últimos 180 días, de la más nueva a la más vieja. `themes`: lo que el servidor reconoce en el comentario. `recovery` solo en las que piden atención (según la configuración: ≤ `lowRating` estrellas o, si se pregunta el NPS, ≤ 6 de recomendación). `sent`: cada encuesta que salió, contestada o no, para la tasa de respuesta. El barbero recibe solo las suyas. La pantalla calcula el promedio, el CSAT (4–5 estrellas), el NPS (% de 9–10 menos % de 0–6) y el plazo anterior. Cada respuesta lleva `client: { stage, condition } | null`, el cliente hoy según Clientes, para los filtros `?etapa=` y `?ritmo=` (la ficha, `/customers-v2/:id/satisfaction`, no lo trae). |
| GET | `/customers-v2/:id/satisfaction` | `{ sample, items }` con la misma forma de `items` de arriba, solo las de ese cliente (los mismos 180 días): las usa su ficha (Resumen › «Para atenderlo» y Métricas › «Cómo vive sus visitas»). El barbero recibe solo las suyas. |
| GET / PUT | `/customers-v2/satisfaction/settings` | Cómo sale la encuesta (Fidelización › Configurar › Encuesta), solo dueño y administrador (403 al resto): `{ enabled, channel: whatsapp \| email, delayHours: 1 \| 2 \| 4 \| 24, reminderDays: 0–3, cooldownDays: 0 \| 30 \| 60 \| 90, askNps, askComment, lowRating: 2 \| 3, respondHours: 24 \| 48 \| 72, notify: [owner \| admin \| barber], googleInvite, googleUrl: "" \| url, message }`. PUT devuelve lo guardado; 422 si un valor no está permitido o el mensaje no lleva `{enlace}`. `lowRating` y `askNps` deciden qué respuestas traen `recovery`. |
| PATCH | `/customers-v2/satisfaction/:id/recovery` | `{ status: open \| contacted \| resolved, note? }` → `{ recovery }`. Guarda quién (la sesión) y cuándo; `open` lo devuelve a «sin contactar». El barbero, 403; una respuesta que no pide atención, 404; estado inválido, 422. |

En la demo, las visitas salen de `src/mocks/customers/visitLedger.ts` y no de la agenda: la semilla del calendario
reparte unas 80 citas diarias entre 45 clientes, con lo que el ritmo saldría en cero. Las citas creadas en la app sí
se suman.

## Servicios (`/services`)

El catálogo de lo que se ofrece. Es la **fuente de lo que la agenda puede agendar**: `GET /calendar/catalog` devuelve como `services` los de aquí que están activos en la sucursal (servicios y combos, con el nombre de su categoría en `category`). Un servicio se crea una vez y cada sucursal decide si lo ofrece.

`category`: `{ id, name, description, visibility: "public" | "private" }`. `cat_none` («Sin categoría») existe siempre y no se puede borrar.
`service`: `{ id, kind: "service" | "combo", name, description, categoryId, price, branchPrice (\| null), cost (\| null), durationMin, taxGroupId (\| null), taxRate (0–100 \| null), visibility, active, activeBranchIds, multiservice, prep: { enabled, minutes, position: "start" | "end" }, giftCards, includes: string[] (solo combos), createdAt, offeredBy, teamSize }`. `active` y `branchPrice` son relativos al `branchId` de la petición; `offeredBy` / `teamSize` cuentan los barberos de esa sucursal que lo ofrecen.

**Precio por sucursal.** `price` es el general; `branchPrice` el de la sucursal de la petición si tiene uno propio (otra tarifa u otra moneda). `POST` y `PATCH` aceptan `branchPrice` (número para fijarlo, `null` para volver al general) y solo tocan esa sucursal. Lo que se cobra es, en orden: el precio del barbero en Equipo, el de la sucursal, el general. Así cobran la agenda, la caja, la reserva, Transacciones, Nómina y Métricas.
**Impuesto y sucursales** (igual en productos). `taxGroupId` es el id de un impuesto de `settings/lists/taxGroups`, `"none"` = no lleva impuesto, o `null` = el de la sucursal donde se cobra. `taxRate` es de solo lectura: lo que suma ese impuesto hoy (`0` con `"none"`, `null` con el de la sucursal). `activeBranchIds` son todas las sucursales donde está activo; `POST` y `PATCH` lo aceptan y, sin él, queda como estaba (al crear, solo `branchId`). `422` con un impuesto que no existe; `403` si cambia una sucursal que no maneja quien guarda (el dueño, todas; los demás, las de su ficha de equipo).
**Color y horas sin reserva.** `service` trae `color` (`#RRGGBB`, uno de los 30 de `src/features/services/serviceColors.ts`, o `null` = el automático de la agenda; vale en todas las sucursales) y `bookingRestrictions: [{ day: 0–6 (0 domingo), start: "HH:00", end: "HH:00" }]`, las de la sucursal de la petición. `POST` y `PATCH` los aceptan y las franjas solo tocan esa sucursal; `422` con un color fuera de la lista, una hora que no sea en punto o un fin que no vaya después del inicio. Las franjas cierran **solo la reserva en línea** (horas que ofrece, alta, cambio y repetición por el cliente): un servicio no cabe si su tramo pisa una, y en una cita de varios cada uno se mide en su tramo. Un combo se rige por las suyas, no por las de lo que incluye. La agenda interna no las mira. `GET /calendar/catalog` trae el `color` de cada servicio.
`serviceDetail`: `service` + `team: [{ memberId, name, avatarUrl, offered, price, durationMin, custom }]`. `price` y `durationMin` son los efectivos de esa persona (los suyos o los del catálogo); `custom` dice si tiene valores propios. Los valores propios se editan en la ficha del miembro (`PATCH /team/members/:id`, `services`).

| Método | Ruta | Notas |
|---|---|---|
| GET | `/services?branchId` | `{ categories, items }`, los dos en el orden de la reserva en línea. |
| GET | `/services/:id?branchId` | `serviceDetail`. `404`. |
| POST | `/services` | `{ kind, name, categoryId, price, durationMin (5–480), branchId, description?, cost?, taxGroupId?, activeBranchIds?, visibility?, multiservice?, prep?, giftCards?, includes? }`. `201 serviceDetail`. `422` con `fields`: nombre repetido, precio o duración fuera de rango, categoría inexistente, combo con menos de dos servicios, preparación fuera de 1–60 min. |
| PATCH | `/services/:id?branchId` | Los mismos campos; `kind` no cambia. `serviceDetail`. `422` · `404`. |
| DELETE | `/services/:id` | `204`. `409` si está dentro de un combo o tiene citas por atender. |
| PUT | `/services/activation` | `{ branchId, serviceIds, active }`: activa o desactiva varios en la sucursal. Devuelve el catálogo. Desactivar no toca las citas ya agendadas. |
| PUT | `/services/:id/team` | `{ branchId, memberIds }`: quién lo ofrece en la sucursal. No toca los valores propios de nadie. `serviceDetail`. |
| PUT | `/services/order?branchId` | `{ categoryIds, serviceIds }` en el orden nuevo; lo que no venga se queda al final. Devuelve el catálogo. |
| POST | `/service-categories` | `{ name, description?, visibility? }`. `201 category`. `422` si el nombre falta o se repite. |
| PATCH | `/service-categories/:id` | Igual. `category`. |
| DELETE | `/service-categories/:id` | `204`; sus servicios pasan a `cat_none`. `409` para `cat_none`. |
| GET | `/service-resources` | `{ items: [{ id, name, description, units, serviceIds }] }`: los recursos especiales del local (un sillón de lavado, el vaporizador). Un servicio borrado sale de `serviceIds`. |
| POST | `/service-resources` | `{ name, description?, units (1–20), serviceIds (≥1) }`. `201 resource`. `422` si falta el nombre, se repite, las unidades no caben o ningún servicio existe. |
| PATCH | `/service-resources/:id` | Igual. `resource`. `404` si no existe. |
| DELETE | `/service-resources/:id` | `204`. Los servicios no cambian. |

## Productos (`/products`)

El catálogo de lo que se vende en mostrador. Como el de servicios, es la **fuente de lo que la caja puede cobrar**: `GET /calendar/catalog` devuelve como `products` los de aquí que están activos en la sucursal **y** a la venta (`sellable`). Las existencias van aparte, en «Inventario».

`category`: `{ id, name, description, imageUrl (\| null) }`. `pcat_none` («Sin categoría») existe siempre y no se puede borrar.
`product`: `{ id, name, description, categoryId, price (venta), branchPrice (venta en la sucursal de la petición \| null), cost (compra \| null), taxGroupId (\| null), taxRate (0–100 \| null), sku (\| null), brand (\| null), distributor (\| null), visibility: "public" | "private", sellable, active, activeBranchIds, imageUrl (\| null), gallery: string[], createdAt }`. `gallery` son hasta cinco fotos además de la principal. El impuesto y las sucursales van como en Servicios. `visibility` dice si el cliente lo ve al reservar en línea; `sellable`, si el equipo puede venderlo (uno de uso interno va en `false`); `active` es relativo al `branchId` de la petición.

| Método | Ruta | Notas |
|---|---|---|
| GET | `/products?branchId` | `{ categories, items }`. |
| GET | `/products/:id?branchId` | `product`. `404`. |
| POST | `/products` | `{ name, categoryId, price, branchId, description?, cost?, taxGroupId?, activeBranchIds?, sku?, brand?, distributor?, visibility?, sellable?, imageUrl?, gallery? }`. `201 product`. `422` con `fields`: nombre o SKU repetidos, más de cinco fotos o alguna que no vale o pesa más de 1 MB, precio fuera de rango, impuesto inexistente, categoría inexistente. |
| PATCH | `/products/:id?branchId` | Los mismos campos. `product`. `422` · `404`. |
| DELETE | `/products/:id` | `204`. `409` si está en una cita por cobrar. |
| PUT | `/products/activation` | `{ branchId, productIds, active }`: activa o desactiva varios en la sucursal. Devuelve el catálogo. |
| POST | `/product-categories` | `{ name, description?, imageUrl? }`. `201 category`. `422` si el nombre falta o se repite, o si la foto no vale o pesa más de 1 MB. |
| PATCH | `/product-categories/:id` | Igual. `category`. |
| PUT | `/product-categories/:id/products` | `{ add, remove }`, ids de productos. `204`. Cada producto está en una sola categoría: los de `add` dejan la suya y los de `remove` pasan a `pcat_none` (los que no estaban en esta se ignoran). `404`. |
| DELETE | `/product-categories/:id` | `204`; sus productos pasan a `pcat_none`. `409` para `pcat_none`. |

## Inventario (`/inventory`)

Existencias ligeras por sucursal de los productos activos y a la venta. Se mueven solas: el cobro de una cita descuenta sus productos, la venta de producto (`POST /sales`) los suyos y la reserva en línea **aparta** los que lleva desde que se reserva (vuelven si se cancela o se marca «no vino»; al cobrar solo se descuenta la diferencia, ver `stockTaken` en la cita). En mostrador se puede vender aunque el sistema diga 0 (queda en negativo: toca contar); en línea no: lo agotado no sale en `GET /booking/catalog` y `POST /booking/reservations` responde `409 out_of_stock` si no alcanza.

`stockItem`: `{ productId, name, sku, categoryId, imageUrl, onHand, min, status: "ok" | "low" | "out", sold30, daysLeft (\| null), lastMovementAt (\| null) }`. `low` es `onHand ≤ min`; `sold30`, lo vendido en 30 días (citas cobradas y ventas rápidas); `daysLeft`, para cuántos días alcanza a ese ritmo.

| Método | Ruta | Notas |
|---|---|---|
| GET | `/inventory?branchId` | `{ items: stockItem[], low }` (`low`: cuántos están por reponer o agotados). |
| POST | `/inventory/movements` | `{ branchId, productId, kind: "receive" \| "count" \| "waste" \| "internal", qty, note? }`. Entrada suma; conteo fija lo que hay (`qty` ≥ 0) y anota la diferencia; merma y uso interno restan y piden `note`. `201 stockItem`. `422` con `fields`. |
| PATCH | `/inventory/:productId` | `{ branchId, min }` (0–1.000). `stockItem`. `404` si no se vende en la sucursal. |
| GET | `/inventory/:productId/movements?branchId` | `{ items: [{ id, delta, onHand, reason: "sale" \| "online" \| "return" \| "receive" \| "count" \| "waste" \| "internal", ref, note, at, by }] }`, los 50 últimos. |

## Transacciones (`/transactions`)

Las cuentas de un periodo. Es de **solo lectura**: una cuenta no se crea aquí —cada cita es una cuenta y cada venta de mostrador (`POST /sales`) es otra—, y cobrar, cancelar o mover una cita se hace por los endpoints del calendario.

`account`: `{ id, kind: "appointment" | "sale", date, invoice (\| null), client: { id, name, phone } (\| null), barber (nombre \| null), openedBy (\| null), chargedBy (\| null), status, appointmentStatus (\| null), source (\| null), lines: [{ kind: "service" | "product", name, qty, amount, seller? (\| null) }], subtotal, discount, tax, tip, total, prepaid, onlineMethod (\| null), collected, refunded, balance, cardFee, cardDeposit (\| null), failedAttempts, payments: [{ id, at, kind: "counter" | "online" | "own", method, amount, status: "approved" | "declined" | "voided", note (\| null), via?, reference (\| null), by (\| null) }], steps: [{ kind: "booked" | "moved" | "arrived" | "seated" | "closed" | "cancelled" | "noShow" | "missed", at (\| null), by (\| null), from?, to? }], method (\| null), split ({ cash, card } \| null), refunds: [{ amount, to: "cash" | "card" | "credit", reason, reasonId?, at, by, givenBy?: { id, name }, reference? }], paidAt (\| null), reference, appointmentId (\| null), durationMin (\| null) }`
`status`: `open` (cita agendada o en curso, sin cobrar) · `paid` (cobrada) · `refunded` (se devolvió algo de verdad: desde la caja o al cancelar la reserva en línea; ya no hay devoluciones de muestra) · `void` (cita cancelada o a la que no se presentaron, sin devolución).
`total` = `subtotal − discount + tax + surcharge` (con `pricing.taxInclusive`, el impuesto va dentro y no se suma). `surcharge` y `surchargeName` son el recargo por tarjeta cobrado, como línea propia: así el total cuadra con el datáfono (sin la propina, que va aparte). El cobro (`POST /appointments/:id/checkout`) lo guarda en `payment.surcharge` y `payment.surchargeName` (el nombre de Configuración › Recargo por tarjeta). La cuenta va al precio del barbero que atendió; cobrada, con el impuesto que se registró al cobrar, y abierta, con el de su sucursal hoy. La propina (`tip`) va aparte y no entra en `collected`. `prepaid` es lo que ya se pagó al reservar en línea (`onlineMethod` dice con qué). `collected` es lo que se quedó la barbería: `prepaid` si está `open`; si no, lo cobrado (o lo pagado en línea de una cita anulada) menos `refunded`. `balance` es `total − prepaid` solo si está `open`. `invoice` existe desde que se cobra. `cardFee` es lo que se queda el procesador (hoy 2,9 % de todo lo que pasó por la tarjeta o el enlace, con propina y recargo) y `cardDeposit`, lo que llega al banco: ese cobro menos `cardFee` y lo devuelto a la tarjeta (el costo no se recupera al devolver); `null` si nada pasó por ahí. El efectivo, las transferencias, la tarjeta de regalo y el saldo a favor no cuentan. El backend real debe mandar el costo que informe el procesador. `failedAttempts` son los cobros que el datáfono rechazó. `payments` los trae uno por uno, del más antiguo al más reciente: `declined` y `voided` (una venta borrada, con su motivo en `note`) no suman; `amount` lleva propina y recargo; `own` es lo pagado con saldo, paquete, cortesía o tarjeta de regalo (de su código, solo los últimos cuatro); `reference` es la del procesador o, en una transferencia, la que dio el cliente. Las devoluciones siguen en `refunds`. `steps` es el recorrido de la cita según su estado: un paso deshecho no se cuenta, sin cita previa no hay `booked` y en una venta de mostrador va vacío. `seller` es quien vendió un producto: en una cita, su barbero; en una venta de mostrador, el elegido, o `null` si es de la barbería. `chargedBy` de una venta es quien la registró. En una venta de mostrador `client`, `barber`, `appointmentStatus` y `appointmentId` son `null`; lleva el impuesto de su sucursal.

| Método | Ruta | Notas |
|---|---|---|
| GET | `/appointments/:id/refund-params` | Lo que se elige al devolver: `{ reasons: [{ id, name, ownWords? }], givers: [{ id, name }], defaultGiverId (\| null) }`. `ownWords` pide escribir el motivo; `givers` es el equipo activo de la sucursal y `defaultGiverId`, quien está dentro. `403` al barbero. |
| POST | `/appointments/:id/refund` | `{ amount, reason, reasonId?, givenById?, to: "cash" \| "card", items? }`: devuelve una cuenta cobrada, entera o en parte, hasta `total + tip − refunded` (`total` con el recargo por tarjeta) menos lo que pagó con lo suyo, que vuelve aparte con `returnWallet`. `items: [{ kind: "service" \| "product" \| "tip", id, qty, amount }]` dice qué se devuelve: los productos vuelven al inventario (no más de lo vendido menos lo ya devuelto: `422`). `reason` es el texto del motivo y `reasonId`, el elegido en la lista; `givenById`, quién devuelve (sin él, quien está dentro); fuera de las listas, `422`. Responde la cita con `refunds`: cada una trae `reference` (única, para buscarla), `givenBy: { id, name }` y `by`, que siempre es quien la registró con su sesión. `409` si no está cobrada; `422` con `fields`. La nómina deja de comisionar lo devuelto. |
| POST | `/appointments/:id/void-payment` | `{ reason }`. Borra una venta hecha por error: la cita vuelve a `seated` sin `payment`, lo vendido vuelve al inventario, la tarjeta de regalo usada recupera su saldo y la vendida queda sin saldo. Solo dueño y administrador (`403`); `409` si no está cobrada o ya tiene devoluciones; `422` sin motivo. |
| GET | `/transactions/unpaid?branchId&days=30` | Las cuentas de días anteriores que nadie cobró (citas de antes de hoy agendadas, llegadas o en silla, sin cobrar), de la más nueva: `{ days, items: account[], total }`. El barbero, las suyas. Avisa a quien cobra con `unpaidAccounts` (las de 14 días). |
| GET | `/transactions?branchId&from=AAAA-MM-DD&to=AAAA-MM-DD&limit?&origin?` | `{ from, to, total, matching, imported, items: account[], summary? }`, de la más reciente a la más antigua. Con `limit` (la pantalla pide 500) llegan las más recientes; si quedaron otras fuera, `summary` trae las cifras de todo el periodo y las cuentas por estado (`byStatus`). Sin `limit`, todas (así baja el CSV). Con ellas, el front resume, filtra por estado, barbero (`?barbero=`) y forma de pago (`?metodo=`) y busca en memoria. `422` si el rango es inválido, va al revés o pasa de 62 días. |
| POST | `/transactions/:id/receipt-link` | Con sesión (el barbero, solo sus citas). El enlace al recibo de una cuenta cobrada (cita o venta de mostrador): `201 { url, total }`; pedirlo otra vez devuelve el mismo (`200`). `409` si aún no está cobrada. |
| GET | `/receipts/:token` | Público, lo usa `/recibo/:token`. `{ number, paidAt, visitAt, currency, branch: { name, legalName, taxId, phone, address }, client (nombre), lines: [{ kind: "service" \| "product" \| "giftCard", name, by, qty, amount }], discount, subtotal, tax, taxIncluded, tip, surcharge, surchargeName, total, paidWith: [{ kind, name, amount }], refunded }`. `total` es la suma de lo que se lee, con propina y recargo; `number` es la factura de Transacciones. Nunca trae celular ni correo del cliente. `404` si no existe o se borró la venta. |

Con `origin` (`app` o `imported`) llegan solo las de ese origen, filtradas antes de cortar; `matching` dice cuántas son, `imported` cuántas importadas hay en el periodo y `summary` sigue siendo de todo el periodo.

### Importar ventas (`/transactions/import`)

Las ventas de otro sistema, desde un Excel o un CSV. Pide el permiso `import-sales` (`403`). Van por los pasos de «Importar clientes»: `analyzed` → `mapped` → `validated` → `running` → `finished`; cambiar columnas u opciones devuelve a `mapped` y hay que revisar otra vez. No crean citas, ventas de caja ni pagos: no suman en las cifras, el libro de pagos, Métricas ni la nómina. Sí son visitas del cliente (nivel, historial y pagos de su ficha).

En la lista, su `account` trae `imported: { dayOnly, barberEarning (\| null), barberInFile (\| null), serviceInFile (\| null), methodInFile (\| null) }`: siempre `paid`, sin `appointmentId`, recibo ni devolución. `method` es `null` si el del archivo no se reconoce.

| Método | Ruta | Notas |
|---|---|---|
| POST | `/transactions/import/analyze` | `multipart/form-data`: `file` (.xlsx, .xls, .csv o .txt; 10 MB y 25.000 filas) y `branchId`. `201` con la importación: `{ id, branchId, fileName, status, total, columns: [{ key, name, samples, suggested }], mapping, decisions, processed, inserted, duplicated, invalid, skipped, failed, newClients, from, to }`. `422` si no se puede leer. |
| PUT | `/transactions/import/:id/mapping` | `{ mapping: { A: "date", B: "total", … } }`, con `date` y `total` obligatorios (`422`). Campos: `date`, `total`, `phone`, `customerName`, `service`, `barber`, `barberPhone`, `paymentMethod`, `tip`, `barberEarning`, `externalId`. Devuelve `{ import, barbers, services: { total, known, unknown[] }, phones: { missing, withoutPrefix, country }, canCreateClients, options: { barbers, services } }`. |
| PUT | `/transactions/import/:id/decisions` | `{ createClients, noPhone: "skip" \| "generic" \| null, defaultBarberId, defaultServiceId }`. `noPhone` es obligatorio si alguna fila no trae un celular válido; `generic` la importa sin cliente. |
| POST | `/transactions/import/:id/preview` | Revisa sin guardar: `{ ready, amount, from, to, newClients, knownClients, withoutClient, invalid, duplicated, skipped: { count, lines }, reasons: [{ code: "date" \| "future" \| "total" \| "tip", count, lines }], sample (8 filas) }`. |
| POST | `/transactions/import/:id/start` · `/transactions/import/:id/chunk` | Empezar (`409` sin revisar), y guardar una tanda: `{ offset, limit (50) }`. Una tanda repetida no guarda dos veces: devuelve por dónde va. |

Repetida es la que ya se importó en esa sucursal: por `externalId` o, sin él, por fecha, total, celular, cliente, barbero y servicio. Los nombres del servidor de Carlos son los mismos en `snake_case` (`customer_name`, `no_phone: "SKIP"`, `default_barber_id`…).

Las cifras de arriba de la pantalla (facturado, cobrado, por cobrar, propinas, devuelto, costo de tarjeta, anulado) se calculan en el front sobre `items` (`accountSummary.ts`); con la lista cortada se usan las de `summary`, que tiene la misma forma. Lo anulado va aparte: no suma en facturado.

## Libro de pagos (`/payments`)

| Método | Ruta | Respuesta |
|---|---|---|
| GET | `/payments?branchId&from&to` | `{ from, to, entries: [{ id, at, kind: "charge" \| "online" \| "tip" \| "refund" \| "sale" \| "void", method, amount, by, concept, appointmentId, saleId }], totals: { in, out, net, byMethod, byKind } }`, en orden de `at`. Cada movimiento de dinero del periodo (hasta 62 días): el cobro de la cita (uno por medio si fue mixto, sin lo ya pagado en línea), lo pagado en línea al reservar (`online`, con el medio de la pasarela), la propina (`tip`), cada devolución (`refund`, en negativo, con su destino) y cada venta de mostrador. `by` es quien lo registró (la línea `status:paid` del historial). Es de solo lectura y **solo se agrega**: una corrección es otro movimiento. Borrar una venta (`POST /appointments/:id/void-payment`) no saca su cobro: queda con su fecha y se suma un `void` en negativo con quién lo anuló y por qué (en `concept`); si después se cobra bien, es otro `charge`. Dueño, administrador y recepción ven todo; el barbero de renta, sus cuentas sin ventas de mostrador; el de comisión, `403`. |

## Caja (`/register`)

El cierre de caja de una sucursal y un día, **por turnos**: lo que debía haber en efectivo según las cuentas frente a lo
que se contó. Un día puede tener varios cierres de turno (`final: false`): cada uno cuenta lo que entró desde el anterior
(`from`) y deja la caja abierta para el siguiente; el último (`final`, por defecto) cierra el día.

`expected`: `{ cash, card, link, online, refundsCash, refundsCard, accounts, renterCash, movementsIn, movementsOut }`. `cash` ya suma las entradas y resta las salidas de efectivo del día (`movements`). El efectivo que cobra un barbero de renta es suyo y no se espera en el cajón: va en `renterCash` (la misma regla que la nómina, `collectedBy: "barber"`). En efectivo: lo cobrado en caja ese día (la parte en efectivo de un pago mixto incluida, sin lo que ya estaba pagado en línea) y las ventas de mostrador en efectivo, menos lo devuelto en efectivo. Tarjeta y enlace se informan para cuadrar con el datáfono y la pasarela; `online` no pasa por la caja.
`closure`: `{ id, date, opening, expectedCash, counted, difference, note, closedAt, closedBy, denominations (\| null), blind, shift, from, final }`. `difference` = `counted − (opening + expectedCash)`: positivo sobra, negativo falta.

| Método | Ruta | Notas |
|---|---|---|
| GET | `/register?branchId&date=AAAA-MM-DD` | `{ branchId, date, blind, expected, closure (\| null), closures, shift, since, movements: [{ id, type: "in" \| "out", amount, reason, at, by }] }`. `closure` es el cierre del día (`null` mientras siga abierta); `closures`, todos los del día en orden; `shift`, el turno abierto; `expected` y `movements` cuentan desde `since` (el cierre del turno anterior). **A ciegas**: para quien no es dueño ni administrador y mientras el día no esté cerrado, `blind: true` y `expected.cash: null` (cuenta sin ver lo esperado). `422` sin sucursal o con fecha inválida. |
| POST | `/register/movements` | `{ branchId, date, type: "in" \| "out", amount, reason, expense? }`: con `expense: { categoryId, supplier? }` una salida es **caja menor**: queda también en Gastos (variable, en efectivo, ese día, con `movementId`) y el movimiento trae `expenseId`. efectivo que entra o sale del cajón sin ser un cobro (sencillo, pago a un proveedor, retiro). Mueve `expected.cash`. Recepción, administrador o dueño (barbero `403`); `422` sin motivo o con monto ≤ 0; `409` con el día cerrado. `201 movement`. |
| POST | `/register/:id/shortage` | `{ memberId }`. Dueño o administrador. Carga el faltante del cierre (diferencia negativa) como ajuste `shortage` en la nómina del ciclo de esa fecha y lo anota en `closure.shortage`. `409` sin faltante, ya cargado o con la nómina del ciclo aprobada. |
| POST | `/register/close` | `{ branchId, date, opening, counted, note, denominations?, final? }` → `201 closure`. `final: false` cierra solo el turno. Con `denominations` (`{ "20": 3, "0.25": 4 }`), el servidor suma lo contado y no se fía de `counted`. Quien ve lo esperado explica la diferencia (`422` sin `note`); quien cuenta a ciegas cierra igual y la diferencia queda con `blind: true` para que la revise gerencia. `422` con valores negativos; `409` si ese día ya está cerrado (un cierre de turno no lo cierra). |

## Gastos (`/expenses`)

Lo que sale de caja en una sucursal. Un gasto **fijo** se repite con una frecuencia; uno **variable** pasó una vez.

`expense`: `{ id, branchId, ownerMemberId (\| null), kind: "fixed" | "variable", name, amount, frequency: "weekly" | "biweekly" | "monthly" | "quarterly" | "semiannual" | "annual" (\| null en los variables), description, createdAt, date, endDate (\| null), categoryId, paymentMethod: "cash" | "bank" | "card" | "wallet" (\| null), supplier, attachments: [{ id, name, type, dataUrl }], createdBy, dueDay (\| null) }`. `amount` es lo que vale **cada vez que se paga**. `date` (AAAA-MM-DD) es, en un variable, cuándo se gastó (no puede ser futura) y, en un fijo, desde cuándo corre; un fijo con `endDate` deja de contar después de esa fecha. `categoryId`: `rent`, `utilities`, `internet`, `supplies`, `resale`, `cleaning`, `maintenance`, `advertising`, `software`, `taxes`, `other`. `attachments`: hasta 3 fotos (png, jpeg, webp, heic) o PDF de ~1 MB como data URL.

| Método | Ruta | Notas |
|---|---|---|
| GET | `/expenses/categories` | `{ defaults: string[], custom: [{ id, name, createdAt }] }`: las de siempre (la app las traduce) y las propias de la barbería. |
| POST | `/expenses/categories` | `{ name }` (2–40). Dueño o administrador. `201 { id: "cat_…", name, createdAt }`; `409` si ya existe (sin distinguir mayúsculas) o pasan de 30. |
| DELETE | `/expenses/categories/:id` | Dueño o administrador. Sus gastos pasan a `other`. `204` · `404`. |
| GET | `/expenses?branchId&ownerMemberId?&from?&to?` | `{ items: expense[] }`, del más reciente al más antiguo. Sin paginar. Con `from` y `to` (AAAA-MM-DD), solo lo vivo en el periodo: los variables de esas fechas y los fijos que corrían algún día de él. Sin `ownerMemberId`, los de la sucursal (`ownerMemberId: null`); con él, solo los de ese barbero de renta (lo que compra para su silla). Un gasto sin el campo cuenta como de la sucursal. |
| POST | `/expenses` | `{ kind, name, amount, branchId, frequency? (obligatoria si es `fixed`), description?, ownerMemberId?, date?, categoryId? (de siempre o `cat_…`; una desconocida queda `other`), dueDay? (1–31, solo fijos: el día del mes en que se paga), paymentMethod?, supplier?, attachments? }`. `201 expense`. `422` con `fields`: nombre corto, valor que no es mayor que cero, fijo sin frecuencia. |
| PATCH | `/expenses/:id` | `{ name, amount, frequency?, description? }`. `kind` no cambia aunque se mande. `expense`. `422` · `404`. |
| POST | `/expenses/:id/end` | `{ endDate? }` (hoy por defecto; `null` lo reactiva). Solo fijos (`409` si no). Termina el gasto sin borrarlo: los meses pasados lo siguen contando. `422` si es antes de su `date`. |
| DELETE | `/expenses/:id` | `204`. `404`. |

El «por mes» de un fijo (`amount × pagos al año ÷ 12`) y el resumen del mes los calcula el front sobre `items`.

**Proveedores** (`db.suppliers`): `supplier`: `{ id, name, taxId, phone, email, categoryId (\| null), notes, createdAt }`. Un gasto queda unido por `supplierId` o, los de antes, por el nombre (`GET /expenses` devuelve `supplierId` y `movementId`).

| Método | Ruta | Notas |
|---|---|---|
| GET | `/expenses/suppliers?branchId&ownerMemberId?` | Gerencia y el barbero de renta (sus gastos). Cada proveedor con `expenses`, `perMonth` (fijos llevados al mes + variables de 90 días ÷ 3), `lastDate` (último variable o vencimiento pagado) y `pending` (lo por pagar del mes). |
| POST | `/expenses/suppliers` | `{ name, taxId?, phone?, email?, categoryId?, notes? }`. `409` si el nombre ya existe; `422` con correo inválido. |
| PATCH | `/expenses/suppliers/:id` | Lo mismo; si cambia el nombre, sus gastos lo llevan. |
| DELETE | `/expenses/suppliers/:id` | Dueño o administrador. Sus gastos conservan el nombre. `204`. |

Los vencidos y los que vencen en 3 días avisan a gerencia (y al de renta, los suyos) con `payableDue`.

**Por pagar** (`src/features/expenses/payables.ts`, compartido con el servidor): los vencimientos de los gastos **fijos** de un mes según su frecuencia, su `date` y su `dueDay` (semanal y quincenal cada 7 o 14 días desde el inicio; trimestral, semestral y anual cada 3, 6 o 12 meses desde el mes de inicio; un `dueDay` que no existe en el mes cae en el último día). Estado: `paid`, `overdue` (ya pasó), `dueSoon` (vence en 7 días o menos) o `upcoming`. Es la caja: el estado de resultados sigue contando el fijo por mes, pagado o no.

| Método | Ruta | Notas |
|---|---|---|
| GET | `/expenses/payables?branchId&month=AAAA-MM&ownerMemberId?` | Dueño o administrador; el barbero de renta, los suyos (se fuerza su `memberId`). `{ month, items: [{ expenseId, name, categoryId, supplier, amount, dueDate, status, payment: { id, expenseId, dueDate, amount, paidAt, method, by } \| null }], totals: { due, paid, pending, overdue } }`, por fecha. `422` sin mes. |
| POST | `/expenses/:id/payments` | `{ dueDate, method? }`: marca pagado ese vencimiento con quién y cuándo. `201 payment`. `422` si el gasto no vence ese día; `409` si ya estaba pagado; `403` si el gasto no es de quien llama. |
| DELETE | `/expenses/:id/payments/:paymentId` | Deshace el pago. `204` · `404`. |

## Reportes (`/reports`)

| Método | Ruta | Notas |
|---|---|---|
| GET | `/reports/income?branchId&month=AAAA-MM` | Estado de resultados del mes, hasta hoy si es el mes en curso. `{ month, days, elapsedDays, revenue: { services, products, rent, refunds, total }, costs: { products, commissions, salaries, adjustments, expensesFixed, expensesVariable }, contribution, fixedCosts, net, marginPercent, breakEven: { revenue, perDay, servicesPerDay, actualPerDay, avgTicket, openDays, contributionPercent } \| null, previous: { month, elapsedDays, revenue, net } }`. `422` sin sucursal o mes. |
| GET | `/reports/menu?branchId&days=30\|90\|180` | Solo dueño o administrador. Margen por hora de silla y matriz del catálogo: `{ days, avgMarginPerHour, chairHours, margin, units, costCoverage: { withCost, total }, items: [{ serviceId, name, units, popularity (% de unidades), avgPrice, unitCost, unitCommission, unitMargin, minutesPerUnit, hours, marginPerHour, hasCost, quadrant: "star" \| "plowhorse" \| "puzzle" \| "dog", targetPrice (\| null) }] }`. Margen = precio cobrado (el del barbero) − costo de insumos − comisión real de Nómina repartida por servicio; horas = (duración + preparación) × vendidos. Popular si vende al menos el 70 % del promedio por servicio; rentable si su margen por hora supera el promedio ponderado por horas (Kasavana y Smith). `targetPrice`: el precio con el que llegaría al promedio con la misma comisión y costo. No cuenta lo de barberos de renta. Un servicio sin costo cuenta cero (por eso `costCoverage`). |

Todo va sin impuesto ni propina. **Ingresos**: lo cobrado por el equipo propio (servicios y productos, también ventas de mostrador) más la renta de sillas y las deducciones de los barberos de renta (lo que ellos cobran es suyo), menos devoluciones. **Variables** (crecen con lo vendido): costo del producto vendido (`products.cost`) y comisiones. **Fijos**: salarios, bonos y ajustes de nómina, gastos fijos de la sucursal llevados al mes —en proporción a los días vividos si el mes va a medias— y gastos variables del mes. `contribution = revenue − variables`; `net = contribution − fixedCosts`. **Punto de equilibrio**: lo fijo del mes completo ÷ (`contribution / revenue`); `servicesPerDay` lo divide por el ticket promedio y los días con agenda; `actualPerDay` es lo que se lleva. Un mes a medias se compara con el mismo tramo del anterior (`previous.elapsedDays`).

**Meta del mes** (Métricas › Negocio, solo dueño o administrador y con una sede):

| Método | Ruta | Notas |
|---|---|---|
| GET | `/reports/goal?branchId&month=AAAA-MM` | `{ month, goal: { branchId, month, revenue, setBy, setAt } \| null, revenue, days, elapsedDays, projected, progress, neededPerDay, onTrack }`. `revenue` es el ingreso del estado de resultados (`revenue.total`); `projected` = `revenue ÷ días vividos × días del mes`; `progress` en % de la meta; `neededPerDay` = lo que falta ÷ los días que quedan (0 si ya se llegó); sin meta, los tres últimos son `null`. `403` a quien no gestiona; `422` sin sucursal o mes. |
| PUT | `/reports/goal` | `{ branchId, month, revenue }` (mayor que 0) la pone o la cambia; `revenue: null` la quita. Devuelve lo mismo que el GET. `422` con `fields.revenue`. |

## Equipo en operación (`/team`)

Además de las fichas (`/team/members`), niveles, orden y horarios:

| Método | Ruta | Notas |
|---|---|---|
| GET | `/me/permissions` | `{ role, permissions }` de quien entró, tal como están hoy. La app lo vuelve a pedir cada 7 minutos. |
| POST | `/me/delete` | `{ confirmation }` con su nombre. Quita su acceso: ficha `inactive` y sesiones cerradas. `403` para el dueño. |
| GET | `/team/role-permissions` | `{ roles: { <rol>: permisos } }`. Los barberos no (`403`). |
| PUT | `/team/role-permissions/:role` | `{ permissions }`. El dueño, todos menos el suyo; el administrador con `permissions.edit`, los de debajo. Cambia a la gente de ese rol que no tiene permisos propios. `403` si da uno que no tiene. |
| POST | `/team/members/remind` | `{ ids }`. Recuerda la invitación a los invitados que gestiona quien llama, una vez cada 24 h (al crear a alguien ya sale la primera). `{ sent, simulated, skipped: [{ id, name, reason: "notInvited" \| "recent" \| "forbidden" }] }`. |
| POST | `/team/members/deactivate` | `{ ids }`. Pasa a `inactive` (con `deactivatedAt`) y apaga su lugar en la fila sin cita y en «sin preferencia»; su historia y su nómina quedan. `{ deactivated: [{ id, name, upcoming }], skipped: [{ id, name, reason: "self" \| "forbidden" \| "inactive" }] }`; `upcoming` son sus citas por venir, para reasignarlas. |
| POST | `/team/members/import` | `{ branchId, items: [{ firstName, lastName, phone, email, role }] }` (hasta 100). Solo `barbero-comision`, `barbero-renta` y `recepcion`; entran `invited` con el primer nivel si atienden. `201 { created: [{ id, name }], rejected: [{ row, message }] }` (celular o correo repetido, datos inválidos, rol que no gestiona). |
| GET | `/team/members/:id/bank` | Quien gestiona a esa persona o ella misma, con `X-Step-Up`. `{ bankName, accountNumber, documentNumber }` completo. |
| GET | `/team/skills` | `{ items: [{ name, nameEn }] }`: las habilidades que se eligen en Perfil. La ficha guarda `name`; lo que ya estaba escrito y no está en la lista se conserva. |
| GET | `/team/bank-options?branchId` | `{ country, banks: string[], documentTypes: [{ code, name }] }` del país de la sucursal. `country` es `US`, `CO`, `MX` o `GENERIC`; con `banks` vacío, el banco se escribe. |
| GET · PUT | `/team/order?branchId` | `{ branchId, calendar: string[], walkIn, noPreference: [{ memberId, enabled }], levels?: string[], byLevel?: string[] }`, uno por sucursal. `levels` ordena los niveles y `byLevel` los barberos dentro del suyo, tal como salen en Niveles; no cambian `calendar` (las columnas de la agenda). Vacíos, vale el catálogo y el calendario. En el `PUT`, lo que no llega se conserva. |
| GET | `/team/lineup/turn?branchId&kind=walkIn\|noPreference` | `{ kind, next, items: [{ memberId, name, avatarUrl, position, count, working, free }] }`. A quién le toca: los encendidos en esa fila que trabajan hoy, primero quien menos clientes de ese tipo lleva hoy y, a igualdad, el que va antes en la fila; `next` es el primero libre ahora. La venta sin cita lo preselecciona y la reserva «sin preferencia» reparte en ese orden. |
| GET | `/team/home?branchId` | La portada: `members` (cada persona con `chair`, `occupancy`, `services` y `revenue` de la semana, `payout`, `retention` a 90 días, `rentDueOffset`, `openRegisters`), `openShifts` (turnos de la semana que viene sin cubrir por una ausencia aprobada), `series` (7 semanas de ocupación, servicios y turnos), `pendingAbsences`, `absentToday`. |
| GET | `/team/members/:id/review-candidates?branchId` | Sus clientes cobrados en los últimos 14 días sin reseña de esa visita ni pedido en 30 días: `{ items: [{ appointmentId, clientId, name, at }] }`. El barbero, los suyos; gerencia, de cualquiera. |
| POST | `/team/members/:id/review-requests` | `{ branchId, appointmentIds? }`: programa ya el mensaje `reviewRequest` (el del pedido automático, con su nombre) a esos candidatos. No es promoción; tope de uno cada 30 días por cliente. `{ sent }`. |
| GET | `/team/members/:id/reputation` | El barbero, la suya; gerencia, la de cualquiera. `{ rating, total, sample, last90: { rating, count }, previous90, distribution: [{ stars, count }], themes: [{ id: "punctual" \| "cut" \| "beard" \| "care" \| "wait", tone, count }], recent }`. Los temas salen de palabras de los comentarios; `sample`: son las de ejemplo de la demo. |
| GET | `/team/members/:id/due-clients?branchId` | Sus clientes por volver (la regla de los avisos de Clientes: le toca volver o en riesgo, más los perdidos), del más atrasado: `{ items: [fila de la lista de Clientes + daysSince], nextSlot: { day, time, serviceId } \| null }` (su primer hueco en 14 días para su servicio de siempre). Hasta 50. |
| GET | `/team/members/:id/performance?branchId` | Últimos 90 días: `services`, `occupancy`, `rebookRate` (dejó otra cita con él en la semana), `retention`, `avgTicket` (sin impuesto), `productsPerService`, `tips`, `noShows`, `noShowRate`, `rating`, `reviews`. Un barbero solo el suyo (`403`). |
| GET | `/team/absences?branchId` | `{ items: [{ id, memberId, memberName, branchId, kind: "vacation" \| "sick" \| "personal", startDate, endDate, note, status: "pending" \| "approved" \| "rejected", requestedBy, requestedAt, decidedBy, decidedAt, reason, affected: [{ id, start, client, clientId?, serviceIds? }] }] }`. Un barbero solo las suyas. `affected` son sus citas por atender esos días. |
| POST | `/team/absences` | `{ branchId, kind, startDate, endDate?, note?, memberId? }`. Comisión, salario y recepción la piden para sí: queda `pending`. El barbero de renta y quien gestiona (para cualquiera, con `memberId`): queda `approved`. `409` si se cruza con otra. |
| POST | `/team/absences/:id/approve` · `/reject` | Dueño, administrador o recepción (los barberos no). Aprobar crea un bloqueo diario en su agenda (`vacation`, `sick` o `personal`); rechazar pide `{ reason }`. `409` si ya se decidió. |
| DELETE | `/team/absences/:id` | La propia pendiente, o cualquiera si gestiona; quita su bloqueo. |


### Horario y turnos partidos

Cada día del horario (`schedule["0".."6"]`, y la excepción de un día) es `{ start, end, breaks? }`: `breaks` son hasta 3
descansos dentro de la franja, sin pisarse (`422` si no). La agenda y la reserva los ven como varias franjas
(`workingHours`), así que nadie agenda en el almuerzo; las horas de la semana no cuentan los descansos
(`src/features/team/shiftRanges.ts`, compartido con el servidor). El barbero de renta edita su propio horario, sus precios
(sin el reparto de comisión, que se conserva) y sus opciones; el resto, solo cómo se presenta y su contacto.

Quién cambia turnos (investigación en `docs/WORK_HOURS_RESEARCH.md`): dueño y administrador, todo; recepción, solo el
turno de una fecha; el barbero de renta, el suyo; el de comisión, nada (`403`: pide la ausencia).

| Método | Ruta | Notas |
|---|---|---|
| GET | `/team/schedule?branchId&week` | La semana (lunes `AAAA-MM-DD`): `{ weekStart, days, rows: [{ memberId, name, avatarUrl, days: [{ date, range, overridden, fixed }] }] }`. `range` es el turno que rige (la excepción o el fijo); `fixed`, el horario fijo de ese día de la semana. |
| PUT | `/team/schedule/override` | `{ memberId, date, range \| null }`: el turno de una fecha («solo este día»), con sus `breaks`. `null` = no trabaja. `403` · `422`. |
| DELETE | `/team/schedule/override?memberId&date` | Ese día vuelve al horario fijo. `204`. |
| PUT | `/team/schedule/weekday` | `{ memberId, from, range \| null }`: «este y los siguientes» — el horario fijo del día de la semana de `from` cambia; la excepción de `from` se quita y las de fechas posteriores se conservan. Dueño, administrador o el barbero de renta (el suyo); recepción `403`. |
| POST | `/team/schedule/impact` | `{ memberId, date, range \| null, scope: "day" \| "following" }`: las citas por atender (agendadas, llegó, en silla) que quedarían fuera del turno nuevo, `{ items: [{ id, date, start, durationMin, clientName, serviceName }] }`. Con `following`, ese día de la semana las próximas 8 semanas, sin las fechas que tienen su propia excepción. No bloquea: la pantalla avisa y deja guardar. |
| POST | `/team/schedule/copy-week` | `{ branchId, from, to }` (lunes): el turno que rige cada día de `from` pasa a `to` como excepción (si difiere del fijo); las excepciones de `to` se reemplazan. `{ changed, members }`. |
| GET | `/team/schedule/plans?branchId` | Los horarios con vigencia: `{ items: [{ id, memberId, from, to \| null, cycleWeeks, weeks: [{ "0".."6": range \| null }], templateName }] }`. Rige el que empezó más tarde de los que cubren la fecha; sin ninguno, el `schedule` de la ficha. La semana del ciclo se cuenta desde el lunes de `from`. |
| POST | `/team/schedule/plans` | `{ memberIds, from, to?, weeks (1–4), templateName?, saveAsTemplate?, notify?, branchId }`. El que regía se corta el día anterior y, si el nuevo tiene `to`, vuelve después en la misma fase de su ciclo. Lo pasado no cambia. Dueño, administrador o el barbero de renta (el suyo). `201 { created }`. |
| DELETE | `/team/schedule/plans/:id` | Solo uno que aún no empieza (`409` si ya empezó). `204`. |
| GET · POST · DELETE | `/team/schedule/templates[/:id]` | Plantillas por sede `{ id, branchId, name, cycleWeeks, weeks }`; crear y borrar, dueño o administrador. |
| GET | `/team/schedule/closures?branchId&year` | `{ country, year, holidays: [{ date, name, closed }], closures: [{ id, branchId, date, name, open \| null }] }`. Festivos del país de la sede (`src/lib/holidays`: Colombia por Ley Emiliani, Estados Unidos federales); por defecto se trabaja. |
| PUT | `/team/schedule/holidays` | `{ branchId, date, closed }`: la sede cierra (o vuelve a abrir) ese festivo. Dueño o administrador. |
| POST · DELETE | `/team/schedule/closures[/:id]` | `{ branchId, date, name, open: { start, end } \| null }`: cierre del día entero o con horario reducido. Recorta el turno de todo el equipo de la sede (`hoursOn`). Dueño o administrador. |
| PUT | `/team/schedule/closures/:id` | Lo mismo que al crear (la sucursal no cambia). `404` si ya no existe; `409` si ese día ya tiene otro cierre. Avisa del día que vuelve a abrir y del que ahora cierra. Dueño o administrador. |
| POST | `/team/schedule/closures/impact` | Lo mismo que el cierre: las citas por atender de la sede que quedarían fuera, con `barberName`. |
| GET | `/team/schedule/log?branchId` | Los últimos cambios de horario `{ items: [{ memberId, memberName, at, by, kind: "day" \| "following" \| "plan" \| "template" \| "copy" \| "closure", date, notify }] }`; el barbero ve los suyos. |

Todo cambio acepta `notify` (por defecto `true`): con él, al barbero le llega el aviso `scheduleChanged` («Cambió tu horario») en su bandeja, salvo que el cambio lo hizo él.

### Fichaje

Fichan los empleados (administrador, recepción, comisión y salario); el dueño y el barbero de renta no (`403`).

| Método | Ruta | Notas |
|---|---|---|
| GET | `/team/clock/me?branchId` | `{ canClock, branchId, open: entry \| null, today: entry[], shift: { start, end } \| null }`. `entry`: `{ id, branchId, memberId, clockIn, clockOut (\| null), by }`. |
| POST | `/team/clock` | `{ branchId, action: "in" \| "out" }` de la propia persona. `409` si ya está dentro (o no tiene entrada abierta). Devuelve lo mismo que `me`. |
| GET | `/team/timesheet?branchId&from&to` | Dueño o administrador; hasta un mes. `{ from, to, rows: [{ memberId, name, role, workedMinutes, scheduledMinutes, daysWorked, lateDays, absentDays, open, entries }] }`. `scheduledMinutes` cuenta hasta ayer (hoy solo si ya fichó); tarde = más de 10 min después del inicio de su franja; `absentDays` = tenía turno y no fichó. |

### Turnos abiertos e intercambio

Un turno abierto es un día de trabajo de alguien con ausencia aprobada en las dos semanas que vienen. `shiftRequest`:
`{ id, kind: "cover" \| "swap", requesterId, requesterName, date, range, absentMemberId?, withMemberId?, withName?, withDate?, withRange?, status: "pending" \| "accepted" \| "approved" \| "rejected" \| "cancelled", createdAt, decidedBy, decidedAt, reason }`.
Al aprobarse se crean las excepciones de horario de cada uno ese día y sus citas por atender pasan a quien trabaja (con
`barber:<nombre>` en su historia).

| Método | Ruta | Notas |
|---|---|---|
| GET | `/team/shifts?branchId` | `{ open: [{ id: "<ausencia>:<día>", date, absenceId, memberId, memberName, reason, range, available: [{ memberId, name }], requests }], requests }`. `available`: quién no trabaja ni está de ausencia ese día. Gerencia ve todos los pedidos; el barbero, los suyos y los que le proponen. |
| POST | `/team/shifts/cover` | `{ shiftId }`. Un barbero libre ese día (`409` si trabaja, `422` si es su propio turno). Queda `pending`. |
| POST | `/team/shifts/assign` | `{ shiftId, memberId }`. Gerencia: queda `approved` y aplicado; los demás pedidos de ese turno se rechazan. |
| POST | `/team/shifts/swap` | `{ date, withMemberId, withDate }`. El barbero trabaja `date` y no `withDate`; el compañero al revés (`409`/`422` si no). Queda `pending`. |
| POST | `/team/shifts/requests/:id/accept` · `/decline` | El compañero del cambio. `accept` lo deja `accepted`. |
| POST | `/team/shifts/requests/:id/approve` · `/reject` | Gerencia. Cubrir: desde `pending`; cambio: desde `accepted` (`409` si falta que acepte). `{ reason? }` al rechazar. |
| DELETE | `/team/shifts/requests/:id` | Quien lo pidió, mientras no esté decidido. `204`. |

### Niveles y forma de pago

`level`: `{ id, name, priceFactor, criteria: { services90, rebookRate, rating, months } }` (cada criterio `null` = no se pide).
El orden de los niveles es el camino de ascenso.

| Método | Ruta | Notas |
|---|---|---|
| PUT | `/team/levels/:id/rules` | `{ priceFactor (0,5–3), criteria }`. Dueño o administrador. `422` con `fields`. |
| GET | `/team/levels/progress?branchId` | `{ items: [{ memberId, name, level, next: { id, name, priceFactor } \| null, have: { services90, rebookRate, rating, months }, checks: [{ id, need, have, met }], ready }] }`. Lo que lleva sale de sus últimos 90 días (rendimiento), su calificación y su antigüedad. El barbero recibe solo el suyo. |
| POST | `/team/members/:id/promote` | `{ levelId, reprice }`. Con `reprice`, sus precios pasan al de la carta × el factor del nivel. |
| GET | `/team/members/:id/payout-changes` | `{ items: [{ id, memberId, effectiveDate, from, to, status: "scheduled" \| "applied" \| "cancelled", note, createdBy, createdAt, after }] }`. |
| POST | `/team/members/:id/payout-change` | `{ to: "commission" \| "salary" \| "rent", effectiveDate, amount?, note? }`. Dueño o administrador. `amount`: % básico, salario o renta por semana (vacío: el que tenía o el de siempre). Hoy o antes se aplica ya; más adelante queda programado y se aplica al llegar el día. `409` si ya tiene esa forma o hay otro programado. |
| DELETE | `/team/payout-changes/:id` | Cancela uno programado (`409` si ya se aplicó). |

La nómina de un periodo que empezó antes de un cambio aplicado se calcula con la forma de entonces (rol, compensación y
pagos guardados en el cambio). El rol de la cuenta del barbero sigue al de su ficha (`/auth/me`, la sesión).

## Recepción y kiosco (`/front-desk`, `/kiosk`)

Un kiosco es una tablet de recepción **atada a una sede**, con su propio token (no es la sesión de nadie). Ver
docs/investigacion-modulos/16-front-desk.md.

**Kioscos (Configuración).** Solo dueño o administrador (`403` para los demás).

| Método | Ruta | Descripción |
|---|---|---|
| GET | `/front-desk/devices?branchId?` | `{ items: [{ id, branchId, branchName, name, status: "pending" \| "active" \| "revoked", pairingCode, pairingExpiresAt, createdAt, createdBy, pairedAt, lastSeenAt }] }`. Nunca devuelve el token. |
| POST | `/front-desk/devices` | `{ branchId, name? }` → `201` el kiosco con `pairingCode` (6 dígitos, 10 minutos, una sola vez). `422` sin sede válida. |
| POST | `/front-desk/devices/:id/code` | Un código nuevo; el token anterior deja de valer (cambiar de tablet). |
| DELETE | `/front-desk/devices/:id` | Lo desactiva: su token deja de valer al momento (`204`). |

**El kiosco.** Manda `X-Kiosk-Token`; sin token o desactivado, `401 kiosk_unauthorized` (la tablet vuelve a pedir código).

| Método | Ruta | Descripción |
|---|---|---|
| POST | `/kiosk/pair` | `{ code }` → `{ token, device: { id, name }, branch: { id, name } }`. `422 invalid_code` si no existe, venció o ya se usó; 10 intentos por minuto. |
| GET | `/kiosk/me` | `{ device, branch, phoneCountry, shopName, services: [{ id, name, durationMin }], barbers: [{ id, firstName, avatarUrl }], queue: { waiting, waitMin, waitMax } }` (los barberos que atienden sin cita hoy; la espera si alguien se uniera ahora). |
| POST | `/kiosk/lookup` | `{ phone }` → `{ appointments: [{ id, time, firstName }] }`: las citas «programadas» de hoy en la sede de ese celular, desde 2 h antes hasta 1 h después de su hora. **Solo nombre de pila y hora**: nada de correo, teléfono ni barbero. Un número desconocido devuelve la lista vacía (no dice si es cliente). 20 por minuto por kiosco. |
| POST | `/kiosk/check-in` | `{ appointmentId, phone }` (se vuelve a comprobar el celular) → `{ firstName, time, barberFirstName }`; la cita pasa a `arrived` con «Kiosco · nombre» en el historial y avisa a su barbero y a recepción (`clientArrived`). `404` si no es de ese celular, no es de hoy en esa sede o ya no está «programada». |
| GET | `/kiosk/board` | La pantalla de turnos (`/turnos`, el televisor de la sala, con el token de un kiosco de la sede): `{ branch, shopName, called: [{ id, firstName, barberFirstName, calledAt }] (los 3 llamados en los últimos 10 min), next: [{ id, position, firstName, waitMin, waitMax }] (los 8 siguientes), waiting }`. Sin celular ni servicio. |
| POST | `/kiosk/queue` | `{ firstName, phone?, serviceIds, barberId? }` → `201 { id, firstName, position, waitMin, waitMax, barberFirstName }`. `409 already_waiting` si ese celular ya está en la fila; `409 queue_full` con 40 esperando; `422` sin nombre o servicio. |

**La fila sin cita (Calendario › Fila sin cita).** Con sesión. Todos la ven (el barbero, sin la ficha del cliente);
la mueven recepción, dueño y administrador (`403` para un barbero).

| Método | Ruta | Descripción |
|---|---|---|
| GET | `/front-desk/queue?branchId` | `{ branchId, waiting: [{ id, firstName, clientId, hasPhone, services, serviceIds, barberId, barberName, joinedAt, source: "online" \| "kiosk" \| "reception", position, waitMin, waitMax, suggestedBarberId, suggestedBarberName }], served, left }` de hoy en la sede. |
| POST | `/front-desk/queue` | `{ branchId, firstName, phone?, serviceIds, barberId? }`: recepción suma a alguien. `201` la fila. |
| POST | `/front-desk/queue/:id/call` | `{ barberId? }` → `{ appointment, queue }`: crea una cita `walkIn` en estado `arrived` ahora, con el barbero elegido, el que pidió, el que le tocaba según la espera o el siguiente de la fila de Equipo. `409 no_barber` si no hay nadie. |
| POST | `/front-desk/queue/:id/leave` | `{ reason: "left" \| "removed" }`: se fue sin atender (cuenta en `left`) o se quitó. |

**«Ya casi te toca».** A quien dejó su celular, una sola vez, cuando es el primero de la fila o le faltan 15 minutos
o menos (y lleva al menos 5 minutos en la fila): un mensaje `kind: "queueAlmost"` (plantilla `fila_casi_tu_turno`
con nombre, sede y espera; botones «Voy» / «Ya no voy») por la misma cola de WhatsApp. Se revisa cada vez que la
fila cambia o alguien la mira (recepción, kiosco, pantalla de turnos). «Ya no voy» lo saca de la fila (`left`).

**Espera estimada.** Simulación, no modelo (`src/mocks/frontDesk/estimate.ts`): la fila se reparte en orden entre los
barberos que atienden sin cita hoy (fila de Equipo, sin ausencias), cada uno cuando se libera (lo que le queda a quien
está en la silla y sus citas de hoy), con la duración de catálogo del servicio. Quien pidió un barbero espera a ese.
Se da como rango de 10 minutos; `null` si hoy ya no alcanza.

## Legal (`/legal`)

Los documentos (`src/features/legal/documents/`) son datos versionados y públicos en `/legal/<slug>`: términos
(`terminos`, `terms-2026-10`), privacidad (`privacidad`, `privacy-2026-10`), tratamiento de datos de Colombia
(`tratamiento-datos`, `data-policy-co-2026-10`), acuerdo de encargo (`encargo`, `dpa-2026-10`) y subencargados
(`subencargados`). Son borradores de producto: un abogado de cada país los aprueba antes de publicarse.

| Método | Ruta | Descripción |
|---|---|---|
| POST | `/auth/signup` | Además de `acceptTerms: true`, `termsVersion`, `privacyVersion` y `dpaVersion` iguales a las vigentes; si no, `422` en `fields.acceptTerms` («los términos cambiaron»). El backend real guarda las tres versiones con la fecha. |
| GET | `/legal/acceptances` | Dueño o administrador. `{ current: { terms, privacy, dpa }, dpa: { version, at, by } \| null, terms: … \| null }`. |
| POST | `/legal/dpa/accept` | Dueño o administrador. `{ version }` igual a la vigente (si no, `422 outdated_version`) → la misma vista con la aceptación guardada (versión, fecha y quién). |

El aviso de privacidad de la reserva (`consentPack`, versiones `…-2026-10b`) cierra con el contacto de la sede (su
teléfono), que los datos se guardan en servidores de proveedores en EE. UU. y el enlace a `/legal/privacidad`.

## Sesión firmada de las funciones de servidor

La voz (`/api/tts`), Clipper (`/api/clipper`, `/api/clipper/feedback`), la narración (`/api/narrative`) y la
cola de WhatsApp (`/api/whatsapp/queue`) cuestan dinero: piden `Authorization: Bearer <token>`, un JWT HS256
firmado con `SESSION_SECRET` (`server/auth/session.ts`) con `{ sub, tid, role, mid?, scope: "staff" | "guest", iat, exp, jti }`.
Sin token `401 unauthorized`; firma mala o caducado `401 session_expired` (la app lo olvida); alcance que no
alcanza `403`; sin secreto en el servidor `503 session_not_configured`. Cada sesión tiene cupo por minuto y
por día (`429 quota_exceeded`) además del tope por IP (`429 rate_limited`):

| Función | Por minuto | Por día | Alcance |
|---|---|---|---|
| `/api/tts` | 30 | 600 | equipo o invitado |
| `/api/clipper` | 30 | 400 | equipo (el rol sale del token, no del cuerpo) |
| `/api/clipper/feedback` | 30 | 300 | equipo |
| `/api/narrative` | 10 | 100 | equipo |
| `/api/whatsapp/queue` | 60 | 3000 | equipo |

| Método | Ruta | Descripción |
|---|---|---|
| POST | `/api/session` | `{ phone, code }` de una cuenta de la demo → `{ token, expiresIn }` (8 h). La app lo pide al entrar con el código y lo guarda en `sessionStorage`; se borra al salir. `401 invalid_code`; `404` con `SESSION_DEMO_LOGIN=off` (el backend real emite el token al entrar, con el mismo secreto). 10 intentos por minuto por IP. |
| POST | `/api/session/guest` | → `{ token, expiresIn }` (30 min, `scope: "guest"`): el cliente de la reserva en línea, solo para la voz. 5 por IP cada 10 minutos. |

## Clipper (`/api/clipper`, función de servidor)

Clipper responde con los datos de la barbería usando herramientas **de consulta** y **propone cambios** que la
persona aplica. El servidor guarda la clave
(`ANTHROPIC_API_KEY`; modelo en `CLIPPER_MODEL`, por defecto `claude-sonnet-5-5`), elige qué herramientas ve el modelo
según el rol (`src/lib/clipper/toolCatalog.ts`) y hace **un paso** de la conversación. La app ejecuta las consultas
con la sesión de quien pregunta, así que cada endpoint aplica su permiso (ver «Permisos en el servidor»).

| Método | Ruta | Respuesta |
|---|---|---|
| POST | `/api/clipper` | Cuerpo `{ context: { locale, role, today, branch, currency, userName, turnId? }, messages }`. `200 { kind: "tools", content, calls: [{ id, name, input }], usage }` si pide consultas, o `200 { kind: "answer", text, model, usage }` (`usage: { input, output }` en tokens). `400` conversación inválida; `501 not_configured` sin clave (la app responde con el centro de ayuda); `502 unsafe_output` si pidió una herramienta que no es de su rol o si la respuesta trae cifras que no salen de las consultas; `401`/`403`/`429` según «Sesión firmada». |
| POST | `/api/clipper/feedback` | `{ turnId, value: "up" \| "down" \| null, reasons?, comment?, share?, question?, answer? }` → `204`. El 👍/👎 de una respuesta; la pregunta y la respuesta solo se guardan con `share: true`. `400` sin `turnId`; sesión y cupos como en «Sesión firmada». |

`messages` es la conversación en el formato de Claude: el usuario manda texto y `tool_result`; el asistente, texto y
`tool_use`. Hasta 40 mensajes y 200 KB; cada resultado, hasta 12 000 caracteres. Debe empezar y terminar en el usuario.

Herramientas: `agenda_del_dia`, `cuentas_del_periodo`, `buscar_cliente`, `proxima_visita_cliente` y `buscar_ayuda`
(todos); `caja_del_dia`, `turno_sin_cita` y `revision_antes_de_cerrar` (dueño, administrador, recepción); `nomina`
(dueño, administrador y barberos, la suya); `resumen_semana`, `clientes_para_reactivar` y `rentabilidad_servicios`
(dueño y administrador); `catalogo_de_la_sucursal` (todos: barberos y servicios con sus ids). Cada una devuelve un
resumen con los conteos y totales ya hechos.

**Propuestas** (`kind: "propose"`): `proponer_mover_cita`, `proponer_cita`, `proponer_cancelar_cita` y
`proponer_bloqueo` (dueño, administrador, recepción); `proponer_nota_cliente` (todos). No cambian nada: la app valida,
mira la agenda para avisar de choques y deja en la respuesta una tarjeta (`ChatAction`: título, filas con antes y
después, avisos) con «Aplicar». Al modelo le vuelve que la propuesta espera a la persona; nunca dice que ya está hecho.
«Aplicar» usa los endpoints de siempre (`PATCH /appointments/:id`, `POST /appointments`, `POST /blocks`,
`POST /clients/:id/notes`) con `actor: "clipper"`, que deja **«Clipper · quien aprobó»** en el historial de la cita (y
en `createdBy` de la cita nueva); el servidor sigue negándose a pisar otra cita (`409`) y la tarjeta muestra el motivo.
«Deshacer» devuelve lo que había: la hora y el barbero, el estado anterior (una cita cancelada vuelve a agendada si
nadie tomó el hueco; si no, `409`), cancela la cita creada, borra el bloqueo o la nota.

**Registro.** Cada pregunta lleva un `turnId` que une sus pasos. Cada paso deja una línea JSON en los logs del
servidor (`type: "clipper_step"`: `turnId`, `role`, `locale`, `outcome` —`tools`, `answer`, `corrected`, `unsafe_tool`,
`unsafe_numbers`, `provider_error`, `not_configured`, `invalid`—, `tools`, `model`, `inputTokens`, `outputTokens`, `ms`)
sin la pregunta ni la respuesta, que pueden traer datos de clientes; cada 👍/👎 deja `type: "clipper_feedback"`.

**Evaluación.** `src/features/clipper/evals/questions.ts` tiene 60 preguntas (español de Colombia, de EE. UU. con
spanglish e inglés; los cinco roles) con la herramienta que debe usar o si debe proponer o mandar a la ayuda. Con
`ANTHROPIC_API_KEY`, `npx vitest run src/features/clipper/evals/runEvals.test.tsx` pregunta al modelo con la demo y
exige 90 % bien; sin clave se salta.

**Cifras verificadas**: cada número de la respuesta tiene que aparecer en los resultados de las consultas o en lo que
preguntó la persona (en cualquiera de sus lecturas: `1.239` puede ser mil doscientos treinta y nueve o uno coma dos;
se admite el redondeo a entero o a un decimal). Los enteros sueltos hasta 10 no necesitan consulta. Si alguno no
cuadra, el servidor le pide al modelo una corrección sin herramientas; si insiste, `502` y la app usa el centro de ayuda.

## Narración (`/api/narrative`, función de servidor)

| Método | Ruta | Notas |
|---|---|---|
| GET | `/reports/week?branchId` | Solo dueño o administrador. Las cifras de «Cómo te fue»: los últimos 7 días contra los 7 anteriores. `{ from, to, revenue, revenuePrev, services, servicesPrev, occupancy, noShows, products, topBarber: { name, revenue } \| null, bestDay: { day, revenue } \| null, atRisk }`. |
| POST | `/api/narrative` | `{ kind: "week" \| "pay" \| "client", locale: "es" \| "en", facts: { [clave]: { label, value } } }` (hasta 20; claves alfanuméricas, etiquetas de 80 y valores de 40 caracteres) → `{ text, model }`. Claude redacta **con marcadores** (`{revenue}`) y sin dígitos; el servidor rechaza la respuesta si trae un dígito o un marcador desconocido (`502 unsafe_output`) y pone él las cifras. Sin `ANTHROPIC_API_KEY`, `501`. En cualquier fallo la app muestra su resumen automático con las mismas cifras. Modelo: `NARRATIVE_MODEL` (por defecto `claude-haiku-5-5`). Con sesión firmada del equipo y cupo por sesión. |
| POST | `/api/narrative` (`kind: "message"`) | `{ kind: "message", locale, reason, sender: "barber" \| "shop", offer: boolean, hint, example }` → `{ text, model }`. Un **borrador de Seguimiento** (Clientes 2): una plantilla por motivo con marcadores `{nombre}`, `{barberia}`, `{barbero}` (solo si firma el barbero) y `{dia}` (obligatorio si hay hueco, prohibido si no). No lleva datos de ningún cliente; la app rellena cada mensaje. `502 unsafe_output` si trae dígitos, enlaces, marcadores ajenos o le falta `{nombre}`. Mismo cupo que la narración. |

## Revisión antes de cerrar (`/payroll/review`, `/register/review`)

Antes de aprobar una nómina o de cerrar la caja, lo raro frente al historial y a las reglas. Son reglas
explicables, no un modelo: cada alerta dice qué pasó y con quién. No bloquean: con una alerta `high`,
la app pide marcar «Lo revisé» antes de aprobar o cerrar.

| Método | Ruta | Respuesta |
|---|---|---|
| GET | `/payroll/review?branchId&from&to` | `{ items: Finding[] }`. Dueño y administrador; los demás, `403`. Periodo inválido: `422`. |
| GET | `/register/review?branchId&date=AAAA-MM-DD` | `{ items: Finding[] }`. Recepción, administrador y dueño; el barbero, `403`. |

`Finding`: `{ id, severity: "high" | "medium" | "info", kind, params, appointmentId?, date?, memberId? }`, de lo
grave a lo informativo. `params` lleva los datos del texto (nombres y cifras; las cifras de dinero en la moneda
de la sucursal). `date` es el día de `appointmentId`, para abrirla en la agenda.

Nómina (`kind`): `netChange` (neto ±40 % frente al promedio de los 4 periodos de igual duración anteriores, con
al menos 3 con citas; no aplica a renta), `salaryNoServices` (salario sin citas atendidas), `rentOwed` (renta
pendiente después de los pagos del periodo), `tipOutlier` (propina > 50 % del servicio), `zeroSale` (cita cobrada
sin valor de servicio), `newClientRepeat` (comisión de cliente nuevo pagada a quien ya vino en esos 4 periodos;
una alerta con los nombres), `bigAdjustment` (ajuste > 50 % de lo ganado), `duplicateAdjustment` (`high`: misma
persona, tipo y valor dos veces).

Caja (`kind`): `duplicateCharge` (`high`: mismo cliente, barbero, servicios y total el mismo día, sin contar las
citas enlazadas), `duplicateSale` (`high`: dos ventas de mostrador iguales a menos de 10 minutos),
`openAccounts` (`high`: clientes que llegaron o están en la silla y no se cobraron), `tipOutlier`,
`bigDiscount` (> 30 % del subtotal), `bigRefund` (> 50 % de lo cobrado), `selfRefund` (devolución en efectivo
hecha por quien cobró).

## Nómina (`/payroll`)

Lo que se le paga a cada barbero en un periodo. **Abierto**, se calcula sobre las citas **cobradas** del rango y la compensación de cada persona (su ficha en Equipo, `compensation` y `payments`) y admite ajustes. **Aprobado**, queda una foto fija: lo que cambie después en citas o reglas ya no la mueve. **Pagado**, además se sabe con qué se pagó. La renta y el salario son **por semana**; un rango de N días son N/7 semanas.

Cómo se calcula (para que cuadre con la caja):

- La base de la comisión (`line.sale`) es lo cobrado de los servicios **al precio del barbero que los hizo** (el mismo de la reserva y de la caja), menos lo que pide Configuración › Comisiones: el descuento que se le hizo al cliente (`deductDiscounts`), el impuesto si va incluido en el precio (`deductTaxes`), el costo del servicio (`deductServiceCost`). La de productos, igual con `deductProductCost`.
- `line` trae además el camino del precio a la base: `gross` (el precio) menos `discount`, `tax`, `cost` y `refunded` (lo devuelto) da `sale`. En `member`, `deducts: { discounts, taxes: "yes" | "no" | "apart", serviceCost }` dice qué se quita (`apart`: el impuesto va encima del precio) y `taxes` es el impuesto cobrado en sus ventas, solo informativo. Las fotos fijas anteriores no traen ninguno de estos campos.
- `outlook` llega solo al pedir a una persona **por comisión** en un periodo abierto que no ha terminado; si no, `null`: `{ appointments, sales, commission, completionRate, sample, projected }`. Cuenta las citas por atender al precio de lista, con su regla (en escala, el tramo en el que va). `completionRate` es la parte cobrada de sus citas cerradas de las últimas 8 semanas (`sample`), y `projected` = `net + commission × completionRate`.
- La regla de cada cita (`line.rule`) es, de la más específica a la menos: `walkIn` (sin cita), `noPreference` (no pidió barbero), `newClient` (cliente nuevo en la barbería, su primera cita cobrada del periodo), `newToBarber` (ya vino a la barbería y con este barbero como mucho una vez antes, según la agenda del año anterior; **solo si su compensación tiene `newToBarber`**, si no cuenta como `recurring`), `recurring` y `basic`. Cada una paga su porcentaje de `compensation` o, si no tiene, el básico.
- En escala, el tramo sale de lo vendido en el **ciclo de pago** que contiene la cita (Configuración › Nómina: semanal o quincenal desde un día de la semana, o mensual desde un día del mes), no del rango consultado. Con `scaleMode: "zero"` (sin decirlo, este) el porcentaje del tramo alcanzado vale para toda la venta del ciclo; con `"progressive"`, cada parte de la venta paga el de su tramo, en orden de hora, y `line.rate` es el porcentaje que resultó. Por debajo del primer tramo se paga `basic`.
- La comisión de productos (`productType`) es un porcentaje (`percent`, con `productPercent`), un valor por unidad vendida (`fixed`, con `productAmount`) o una escala propia (`scale`, con `productScale` y `productScaleMode`; por debajo del primer tramo, nada).
- La comisión extra de un servicio (`services[].extraCommission` de su ficha) es **dinero** y se suma a `line.commission` por cada servicio hecho, en la proporción que no se devolvió. `line.extra` dice cuánto es. No aplica con salario ni renta.
- `POST /team/members` recibe `branchIds` además de `branchId` (la principal, siempre incluida): entra al final del orden de cada una. Vacío responde `422` con `fields.branchIds`. Un dueño queda en todas.
- `payments` lleva `documentType` y `documentNumber` (Colombia) o `routingNumber` (los demás países). `documentNumber` sale enmascarado, como la cuenta. La cuenta lleva solo números, hasta 40; el documento, hasta 25: si no, `422` con `fields.accountNumber` o `fields.documentNumber`. Cambiar un `routingNumber` que ya había pide `X-Step-Up`, igual que la cuenta.
- `PATCH /team/members/:id` con `compensation` responde `422` con `fields.scale`, `fields.productScale` o `fields.productAmount` si la escala está vacía o repite un «desde», o si el valor por unidad no es mayor que cero. También la guarda para un dueño o administrador con `isAlsoBarber`.
- Las deducciones de la renta (`payments.*Deduction`) son un **porcentaje** de la venta de esa cita.
- **Renta**: importa quién tiene el dinero. Lo que entró por la caja de la barbería (tarjeta, enlace, la parte de tarjeta de un pago mixto, lo pagado en línea) es del barbero y la barbería se lo guarda (`line.collectedBy: "shop"`, `line.held`); lo que cobró él en efectivo ya lo tiene (`"barber"`). Su `net` = `held − rent − deductions + adjustmentsTotal`. Además llegan `rentPaid` (lo que pagó de renta en el periodo), `rentPayments` y `balance` = `net + rentPaid` (negativo: debe; positivo: la barbería le debe).

`member`: `{ memberId, name, avatarUrl, payout: "commission" | "rent" | "salary", rules (\| null), rentBase (\| null), salaryBase (\| null), services, serviceSales, productSales, serviceCommission, productCommission, tips, salary, rent, deductions, adjustments: adjustment[], adjustmentsTotal, net, lines }`
`rules` (solo comisión): `{ type: "commission" | "scale", basic, recurring, walkIn, noPreference, newClient, scale: [{ from, percent }], scaleMode, productType, productPercent, productAmount, productScale, productScaleMode }`, en porcentajes salvo `productAmount`, que es dinero; una regla `null` usa la básica.
`line`: `{ appointmentId, date, client, service, rule: "walkIn" | "noPreference" | "newClient" | "recurring" | "basic", rate (\| null), sale, commission, extra, tip, deduction }`. La regla sale de quién trajo al cliente, de la más específica a la menos: sin cita → sin preferencia → cliente nuevo → cliente que repite → básica. Un cliente es nuevo una sola vez: con la etiqueta «nuevo», solo su primera cita cobrada del periodo paga como `newClient`; las siguientes, como `recurring`.
`adjustment`: `{ id, kind: "bonus" | "deduction" | "advance" | "shortage" | "loan", amount, note, createdAt, createdBy, closureId?, loanId? }`. El bono suma; el descuento, el adelanto, el faltante de caja (`shortage`, con el cierre de donde sale) y la cuota de préstamo restan. La cuota (`loan`, id `loan:<préstamo>:<n>`) la pone el sistema en cada ciclo: no se crea ni se borra por `/payroll/adjustments`.
**Ventas de mostrador**: las de `POST /sales` con `sellerId` comisionan para esa persona como producto (`productSales`, `productCommission`; `counterSales` = cuántas), con la misma base que un producto en una cita.
**Ciclo de pago** (Configuración › Nómina): semanal desde el día de la semana; **quincenal = del día elegido a 14 días después y de ahí al día anterior del mes siguiente** (con el día 1: del 1 al 15 y del 16 a fin de mes, como se paga en Colombia y México); mensual desde el día del mes (`src/features/payroll/payCycle.ts`). La pantalla abre en el ciclo en curso.
**Propinas por medio de pago**: `line.tipCash` es la parte de la propina que se dejó en efectivo (la de tarjeta, enlace o la parte de tarjeta de un pago mixto entró por la caja de la barbería). `member.tipsCash` y `member.tipsCard` las suman. Si Configuración › Nómina tiene `cashTipsPaidOut: true` (la barbería entrega en caja, cada día, la propina en efectivo), `member.tipsPaidOut` = `tipsCash` y se resta del neto para no pagarla dos veces; con renta no aplica (lo del efectivo ya es suyo).
**Bolsa de propinas** (Configuración › Nómina, `tipPool: { enabled, percent, split: "hours" \| "equal" }`): cada empleado (no el de renta) aporta `percent` de sus propinas (`tipPoolGiven`) y la bolsa se reparte entera por minutos de turno del periodo o en partes iguales (`tipPoolReceived`; lo que sobra de redondear va al último).
`net` = `serviceCommission + productCommission + tips − tipsPaidOut − tipPoolGiven + tipPoolReceived + salary − rent − deductions + adjustmentsTotal`. **Positivo**: la barbería le paga. **Negativo**: el barbero (de renta) le debe a la barbería.
`run`: `{ id, status: "approved" | "paid", approvedAt, approvedBy, paidAt, paidBy, method, reference } | null` (`null` = abierto). `history`: `[{ at, actor, event: "approved" | "paid" | "reopened", reason }]`.

| Método | Ruta | Notas |
|---|---|---|
| GET | `/payroll?branchId&from=AAAA-MM-DD&to=AAAA-MM-DD&memberId?&range?` | `{ from, to, weeks, run, history, members: member[] }` con los barberos de la sucursal en su orden de calendario; aprobado o pagado, la foto fija. Con `memberId`, solo esa persona («Lo que llevo» / «Mi negocio» del barbero). `422` si el rango es inválido, va al revés o pasa de 62 días. Con `range=free` (dos fechas libres, solo consulta) cuenta los ajustes de los periodos que caben enteros en ellas. Con `branchId=all` («Todas las sucursales», solo consulta): una fila por persona y forma de pago con `branchIds`, cada línea con `branchId`, `run: null`, y el salario y la renta contados una sola vez; `403` si no es el dueño, `409 mixed_currency` si las sucursales cobran en monedas distintas. Aprobar y ajustar con `all` responde `422`. |
| POST | `/payroll/adjustments` | `{ branchId, from, to, memberId, kind, amount, note }` → `201 adjustment`. `422` con `fields` (valor ≤ 0, motivo corto, persona que no existe); `409` si el periodo ya está aprobado. |
| DELETE | `/payroll/adjustments/:id` | `204`. `409` si el periodo ya está aprobado; `404`. |
| GET | `/payroll/loans?branchId&memberId?` | `{ items: [{ id, memberId, amount, installments, startDate, note, createdAt, createdBy, cancelledAt }] }`. El barbero ve solo los suyos. |
| POST | `/payroll/loans` | `{ branchId, memberId, amount, installments (1–24), startDate?, note }`. Dueño o administrador. El dinero se entrega aparte; se descuenta en cuotas iguales (la última con el redondeo), una por ciclo desde el de `startDate`. `201`. `409` si ese ciclo ya está aprobado. |
| POST | `/payroll/loans/:id/cancel` | Deja de cobrar desde el ciclo en curso (las cuotas ya descontadas quedan). `200 loan`. |
| POST | `/payroll/runs` | `{ branchId, from, to }`: aprueba el periodo y guarda la foto. `201 run`. `409` si ya estaba aprobado o `409 overlap` si se cruza con otro periodo aprobado (pagaría dos veces el mismo trabajo). |
| POST | `/payroll/rent-payments` | `{ branchId, memberId, amount, method, date?, note? }`: un pago de renta de un barbero de renta. `201`. `422` si la persona no paga renta, el valor no es mayor que cero o falta el medio. Se cuenta en el periodo de su `date` aunque la nómina esté aprobada. |
| DELETE | `/payroll/rent-payments/:id` | `204`. `404`. |
| POST | `/payroll/runs/:id/pay` | `{ method, reference? }` → `run` pagado. `409` si ya estaba pagado. |
| POST | `/payroll/runs/:id/reopen` | `{ reason }` (5+ caracteres): vuelve a abierto y queda en `history`. `204`. `409` si ya está pagado (se corrige con un ajuste en el siguiente periodo); `422` sin motivo. |

**Comprobante** (`/nomina/comprobante?miembro&sucursal&desde&hasta`, sin el marco de la app): lo que suma, lo que resta y lo que recibe una persona en un periodo, con el estado del pago, desde `GET /payroll?…&memberId`. «Imprimir o guardar PDF» usa la impresión del navegador; «Enviar por WhatsApp» abre el chat con el resumen (enlace `wa.me`, sin plantilla). No es nómina electrónica.

### Del barbero

Lo suyo además de la nómina del periodo. El barbero pide siempre lo propio (el servidor ignora `memberId`); el dueño y el
administrador, el de cualquiera con `memberId`; recepción, `403`. Con renta, `member` trae además `deductionRates`
(`{ walkIn, noPreference, newClient }`, el % de la venta por cada tipo de cliente), `chairExpenses` (`{ fixed, variable,
total }`: los gastos de su silla en el rango, los fijos llevados a los días) y `profit` (ventas + propinas − renta −
deducciones − gastos de su silla: «Lo que te queda»).

| Método | Ruta | Notas |
|---|---|---|
| GET | `/payroll/rent-statement?branchId&memberId?&cycles=8` | Solo renta (`409 not_rent` si no). Los últimos `cycles` ciclos de pago (hasta 26): `{ memberId, name, rows: [{ from, to, status: "open" \| "approved" \| "paid", held, rent, deductions, adjustments, paid, paidOut, balance, running }], payments, balance }`. `balance` del ciclo = su saldo de nómina + lo que pagó de renta − `paidOut` (lo que la barbería ya le transfirió al pagar un ciclo a su favor); `running` lo arrastra. Negativo: debe. |
| GET | `/payroll/certificate?branchId&memberId?&from&to` | Certificado de ingresos, hasta un año; `to` se recorta a hoy. `{ memberId, name, generatedAt, from, to, payout, rows: [{ month, from, to, services, sales, tips, adjustments, costs, earned }], totals }`. Comisión y salario: `sales` = comisiones + salario y `earned` = `sales + tips + adjustments`. Renta: `sales` = lo vendido, `costs` = renta + deducciones + gastos de su silla y `earned` = `profit`. `422` si el rango pasa de un año o va al revés. |
| GET | `/payroll/goals?branchId&memberId?` | La meta del ciclo en curso: `{ cycle: { from, to }, goal: { serviceSales, productSales, rebookRate, setBy, setAt } \| null, progress: { serviceSales, productSales, rebookRate, visits }, nextTier: { percent, from, missing, currentPercent } \| null }`. `rebookRate`: % de sus citas cobradas del ciclo cuyo cliente dejó otra cita en los 7 días siguientes. `nextTier` solo en escala. |
| PUT | `/payroll/goals` | `{ branchId, memberId, serviceSales?, productSales?, rebookRate? }` (vacío o `null` = no se mide; todo `null` quita la meta). Dueño o administrador. Devuelve lo mismo que el GET. `422` con `fields`. |
| GET | `/payroll/disputes?branchId&memberId?&status?` | «Esto no cuadra»: `{ items: [{ id, memberId, memberName, from, to, appointmentId, appointmentLabel, appointmentAt, message, createdAt, status: "open" \| "answered", answer, answeredBy, answeredAt }] }`, del más nuevo. |
| POST | `/payroll/disputes` | Solo el barbero, sobre lo suyo: `{ branchId, from, to, appointmentId?, message }` (10–500). `201`. `422` si la cita no es suya o falta el mensaje; `409` si ya hay uno abierto por lo mismo. |
| POST | `/payroll/disputes/:id/answer` | `{ answer }` (5+). Dueño o administrador. `409` si ya tiene respuesta. |

**Certificado** (`/mi-pago/certificado?sucursal&miembro&rango=thisYear|lastYear|last12`, sin el marco): mes por mes, para
imprimir, guardar en PDF o bajar en CSV. Es un resumen de ingresos, no un certificado tributario oficial.

## Configuración (`/settings`)

Dos formas, y nada más: **documentos** (un objeto por sección, se lee y se guarda entero) y
**listas** (registros que se crean, editan y borran uno a uno).

| Método | Ruta | Qué hace |
|---|---|---|
| `GET` | `/settings/:section` | El documento de la sección. |
| `PUT` | `/settings/:section` | Lo reemplaza y devuelve el guardado. `422` con `fieldErrors` si algo no cuadra. |
| `GET` | `/settings/lists/:list` | Todos los registros de la lista (sin paginar: son pocos). |
| `POST` | `/settings/lists/:list` | Crea uno. `201`. |
| `PATCH` | `/settings/lists/:list/:id` | Edita uno. |
| `DELETE` | `/settings/lists/:list/:id` | Borra uno. `204`. |
| `POST` | `/settings/gateways/test` | `{ provider, publicKey, secretKey? }`: prueba las claves de una pasarela (sin `secretKey`, la guardada de la que tiene esa clave pública). `200 { ok, message }`. |
| `POST` | `/account/delete` | Elimina la cuenta. Cuerpo `{ confirmation }`. `204`. |

Secciones (`:section`): `business` (zona horaria, horario por día, festivos por motivo, enlaces), `booking`
(reglas de la reserva en línea, política de cancelación, portal del cliente), `pricing` (precios
por nivel, redondeo), `tips` (propinas sugeridas), `cardFee` (recargo por tarjeta), `commissions`
(qué se descuenta antes de comisionar), `payrollCycle` (cada cuánto y desde qué día se paga),
`notifications` (`toggles` por `destinatario.evento.canal` y `thresholds`),
`company` (razón social, moneda, contacto) y `billing` (plan y datos de facturación).

Listas (`:list`): `branches`, `closures`, `taxGroups`, `devices`, `gateways`.

**Cada sucursal cobra con lo suyo.** Una barbería puede tener sucursales en Estados Unidos y en
Colombia, así que la moneda, el impuesto y la pasarela son de la sucursal, no del negocio:

- `branches[]` lleva `currency`, `taxGroupId` (su impuesto: el estatal, el IVA…; `null` = sin
  impuesto) y `gatewayId` (con qué pasarela cobra en línea; `null` = solo se paga en la barbería).
  `pricing.currency` es solo la moneda con la que nace una sucursal nueva.
- Un servicio o producto con `taxGroupId` usa ese impuesto (`"none"` = exento); con `null`, el de la
  sucursal donde se cobra. Una cuenta con tasas distintas se grava con su tasa media ponderada.
  `pricing.taxInclusive` dice si los precios ya traen el impuesto (se informa, no se suma).
- `gateways[]`: `{ id, provider: "stripe" | "square" | "wompi" | "bold" | "mercadopago", name,
  publicKey, hasSecret, connected }`. Los métodos que ofrece la reserva salen del proveedor:
  tarjeta y billetera en todos; PSE y Nequi en Wompi y Bold; PSE en Mercado Pago.

Reglas que el cliente da por hechas:

- `booking.links` (enlace de reserva, del portal, del kiosco y el widget) lo pone el servidor: un
  `PUT` que lo traiga se ignora.
- `gateways` nunca devuelve la clave secreta: responde `hasSecret`. Un `PATCH` sin `secretKey`
  conserva la que había; el proveedor no cambia al editar. Las claves deben tener la forma del
  proveedor (`pk_`/`sk_` en Stripe, `pub_`/`prv_` en Wompi…): si no, `422`.
- `devices` tampoco devuelve su clave de acceso: responde `hasAuthKey`.
- `billing` solo acepta los datos de facturación; el plan y el medio de pago no se cambian por aquí.
- `cardFee` exige nombre cuando está encendido; `closures` exige `endDate >= startDate`; un
  `taxGroup` necesita al menos una tasa con nombre.
- `DELETE /settings/lists/branches/:id` responde `409 conflict` si es la última sucursal o si
  todavía tiene equipo activo. Borrar un `taxGroup` o una `gateway` que una sucursal usa también da `409`,
  igual que un `taxGroup` que lleve un servicio o producto.
- `POST /account/delete` responde `422` si `confirmation` no es exactamente el nombre de la empresa.

**Horario por sucursal.** `branches[].hours` es `{ "0": { open, close } | null, …, "6": … }` («0» domingo, horas
«HH:mm»; `null` = cerrado ese día). Un día abierto necesita cerrar después de abrir (`422` en `fields.hours`). Una
sucursal sin él (datos viejos) usa `business.openTime`/`closeTime` de lunes a sábado; esos dos campos quedan como el
horario con el que nace una sucursal nueva. La reserva en línea no ofrece horas fuera del horario de la sede (aunque el
barbero trabaje) ni los días que cierra; la página de la sede publica ese horario, y la ocupación de Métricas › Barberos
se mide contra él (turnos de 45 minutos), ya no contra diez sillas fijas por día.

**Cupones** (lista `coupons`): `{ id, code, type: "percent" | "amount", value, description, firstVisitOnly,
minAppointments, validFrom, validTo, serviceIds, maxUses, perClient, active, uses }`. `code` de 3 a 20 letras o números
(se guarda en mayúsculas y sin espacios; repetido `422`); `uses` lo cuenta el servidor. Valen en la reserva
(`/booking/promo`, `/booking/reservations`) y en la caja: `POST /coupons/check { code, clientId, branchId, serviceIds }`
dice si vale (mismo `422 promo_invalid` con `details.problem`) y `POST /appointments/:id/checkout` con `coupon` lo
aplica en lugar del descuento a mano (`payment.coupon`, el descuento en `payment.discount`) y anota el uso.

**Marketing** (sección `marketing`): `{ referral: { enabled, reward, maxPerReferrer }, automations: { birthday: { enabled },
thanks: { enabled, delayHours }, review: { enabled, delayHours } } }`. Los mensajes automáticos van por la misma cola con
sus valores ya listos: `thanks` (plantilla `cliente_gracias`) a las `delayHours` del cobro de la primera visita;
`reviewRequest` (`cliente_resena`, con el enlace de Google Maps del negocio o, sin él, el de la reserva) tras cada visita
cobrada, a todos, como mucho una vez cada 30 días por cliente; `birthday` (`cliente_cumpleanos`) el día del cumpleaños
en la zona de su sede, solo con permiso de promociones, en la franja legal, una vez al año y contando para el tope
mensual (la cola del servidor lo trata como marketing).

**Paquete por país.** Colombia, México y Estados Unidos traen sus valores (`src/features/settings/countryPack.ts`,
compartido por la app y el backend):

| | Moneda | Zonas | Identificación fiscal | Impuesto habitual | Pasarelas |
|---|---|---|---|---|---|
| CO | COP | `America/Bogota` | NIT con dígito de verificación (`900123456-8`) | IVA 19 % | Wompi, Bold, Mercado Pago |
| MX | MXN | 7 (Ciudad de México, Monterrey, Cancún…) | RFC del SAT (`BDE240115AB1`) | IVA 16 % | Stripe, Mercado Pago |
| US | USD | 7 (Nueva York, Chicago, Denver, Phoenix…) | EIN (`12-3456789`) | — (depende del estado) | Stripe, Square |

- `branches[].country` guarda el código (`CO`, `MX`, `US`); los nombres que ya había («Estados Unidos») se siguen
  entendiendo. Con uno de los tres, `taxId` debe tener la forma de su país o es `422` en `fields.taxId` (vacío vale).
- `business.holidays` son **motivos**, no fechas (`new-year`, `independence`, `holy-thursday`…): cada sede cierra el
  de su país (la independencia de una sede de Colombia es el 20 de julio y la de una de EE. UU. el 4). Los festivos de
  Colombia siguen la Ley 51 de 1983 (Ley Emiliani y Semana Santa); los de EE. UU. son los federales y cierran también
  el día observado; los de México, los del art. 74 de la Ley Federal del Trabajo. Ese día la reserva no ofrece horas.

**Reserva en línea** (sección `booking`): `windowDays` (1 a 365, por defecto 42) es hasta cuándo se reserva; pasado ese
día no hay horas y reservar o reagendar responde `422`. `surge: { enabled, occupancy, increaseType, increase }` sube el
precio de los días cuya ocupación llega al tope: el catálogo trae `surge: { type, increase, days } | null` y el servidor
lo cobra igual. No toca las citas creadas en recepción ni las que se reagendan. `waitlist.acceptMinutes` es el plazo de
quien recibe un hueco: al vencer se avisa a los siguientes. `GET /waitlist` trae `offer: { start, expiresAt } | null`.

Los permisos por rol no están aquí: viven en Equipo.

## Reserva en línea (`/booking`)

**Texto del consentimiento según el país.** El permiso de promociones y el aviso de privacidad salen de
`src/features/legal/consent.ts`, según el país de la sede: Colombia (Ley 1581 de 2012: autorización previa, expresa e
informada, responsable, finalidades y derechos), Estados Unidos (TCPA: consentimiento escrito, no es condición de
compra, frecuencia, tarifas y STOP), México (LFPDPPP: finalidad secundaria voluntaria y derechos ARCO) y uno general.
Cada texto lleva su versión (`co-2026-10`…), que el servidor guarda con la aceptación (`marketingConsent.version` y
`country`) como prueba; la sede viaja en `POST /booking/customers` como `branchId` y cada sede del catálogo trae
`country`. Es texto de producto escrito a partir de esas normas: debe revisarlo un abogado de cada país antes de
producción.

**Hora de la sede.** Las horas viajan como hora local de la sucursal sin zona (`2026-10-20T10:30:00`), y la zona es la de
la sucursal (`timezone` en Configuración › Sucursales; si no tiene, la del negocio). «Hoy», las horas que ya pasaron, la
antelación mínima, las condiciones de cancelación y el instante de cada recordatorio se calculan con esa zona, no con
la de quien reserva ni la del servidor (`src/lib/time/zoned.ts`). Cada cita del cliente trae `timeZone`: el `.ics` la
usa en `DTSTART;TZID=…`, el enlace de Google en `ctz` y el de Outlook pone la hora con su desfase.

La cara pública de la barbería: la abre el cliente desde el enlace, la tablet del local o el widget
del sitio (`/reservar` en la app). **No lleva la sesión de la app.** El cliente se identifica con
su celular y un código (WhatsApp o SMS). El código se manda a cualquier número y la respuesta no
dice si es cliente: el perfil (correo, personas, tarjetas, saldo) solo sale al verificarlo. Al
verificar recibe un token propio que viaja en `x-booking-token`; todo lo que actúa en su nombre
(crear el perfil, la propuesta, reservar, cobrar una tarjeta guardada, la lista de espera, «Mis
citas») toma al cliente de ese token, nunca de un id del cuerpo. Sin token válido responde `403
booking_session` (nunca `401`, que cerraría la sesión de quien esté dentro de la app en el mismo
navegador). Límites: 5 códigos por celular cada 10 minutos y 5 intentos fallidos por código (`429`).

**Mensajes al cliente.** Al reservar, el servidor programa por cada cita la confirmación (WhatsApp,
con «Confirmo» / «Reprogramar») y los recordatorios a las horas de Configuración (24 h y 2 h por defecto), solo los que aún estén en el
futuro. Reprogramar los mueve (y avisa del cambio); cancelar anula los pendientes. Al cancelar, la hora se ofrece a la lista de espera: hasta 3 clientes de ese día cuya franja la incluye (mismo barbero si lo pidieron y servicio que quepa) reciben `kind: slotFreed` con `offer: { start, barberId, branchId }`; el primero que reserva se la queda. En el mock quedan
en `db.booking.outbox` (`{ appointmentId, to, channel, kind: confirmation|rescheduled|reminder24h|reminder2h|reminder, hoursBefore?, sendAt, status }`);
el backend real los entrega con su proveedor (WhatsApp Business / SMS). El `.ics` de la confirmación
trae sus propias alarmas (`VALARM` el día antes y 2 h antes).

| Método | Ruta | Qué hace |
|---|---|---|
| `GET` | `/booking/shop` | La barbería: nombre, logo, moneda por defecto, `taxInclusive`, anticipación mínima, franjas, política de cancelación (`cancelHours`, `lateFeePercent`, `maxCancellations`, `policy`: HTML del editor o texto plano, con códigos `<<…>>`), propinas, formas de pago, `cardFee` (el recargo por tarjeta encendido en Configuración, o `null`), `deposit` (`{ percent }` si la barbería pide anticipo para pagar en el local, o `null`) y sedes con su horario de hoy, su `currency`, su `taxPercent` y sus `onlineMethods` (`card`, `wallet`, `pse`, `nequi`: lo que deja su pasarela; vacío = solo pago en la barbería). Sale de Configuración. |
| `GET` | `/booking/branches/:id` | El perfil de una sede: `description`, dirección completa, `phone`, `mapsUrl`, `gallery`, `hours` (siete entradas, `opensAt`/`closesAt` nulos si ese día cierra), número de barberos y los `closures` que vienen. La descripción, dirección y teléfono son los de Configuración › Sucursales; el horario de cada día sale del equipo que trabaja ese día. `404` si no existe o está inactiva. |
| `GET` | `/booking/catalog?branchId` | Lo reservable en la sede: servicios públicos y activos, barberos visibles con lo que cobra cada uno por servicio (`prices`), galería y valoración, y productos visibles y vendibles. Cada servicio y producto trae `taxPercent`: la tasa con la que se cobra en esa sede. |
| `GET` | `/booking/availability?branchId&date&serviceIds&barberId&exclude` | Las horas libres del día, `{ time, barberIds }`. Sin `barberId`, cualquier barbero que haga todos los servicios. `exclude` es la cita que se está moviendo. Respeta horario, citas, bloqueos, cierres y anticipación mínima. |
| `GET` | `/booking/alternatives?branchId&date&serviceIds&barberId` | Cuando el barbero no tiene horas: hasta 3 barberos que hacen todos los servicios, saben de lo mismo (al menos una habilidad que cubre lo pedido o que comparten con el elegido) y tienen horas, `{ barberId, skills, date, times }`; sin eso no se recomiendan. Se ordenan por quién tiene hora ese día, luego por parecido (habilidades que cubren lo pedido ×3, las compartidas con el elegido ×2, menos la distancia de nivel). Si no tienen ese día, traen su próximo día libre (hasta 7). Las habilidades del equipo se leen en servicios (`SKILL_SERVICES`). |
| `GET` | `/booking/earliest?branchId&serviceIds&barberId` | «Lo antes posible»: el primer hueco desde hoy (hasta 14 días) `{ slot: { date, time, barberId } \| null }`. Sin `barberId`, el primer barbero libre que haga todo. |
| `POST` | `/booking/waitlist` | Con token. `{ branchId, date, serviceIds, barberId, window: morning\|afternoon\|evening\|any }` → `201 { id, date, window }`. Se apunta en la lista de espera del Calendario: una entrada con el día y la franja (mañana hasta las 12, tarde 12–18, noche desde las 18; «noche» solo si la sede cierra después de las 18). |
| `DELETE` | `/booking/waitlist/:id` | Con token. Salir de la lista. `404` si la entrada no existe o es de otro cliente. |
| `PATCH` | `/booking/me/cards/:id` | Con token. `{ holder, expMonth, expYear }` → `200` el perfil (`BookingCustomer`) con sus tarjetas al día. Solo cambia titular y vencimiento: el número queda en la pasarela. `422` si el titular tiene menos de 3 letras o el vencimiento ya pasó; `404` si la tarjeta no es suya. |
| `DELETE` | `/booking/me/cards/:id` | Con token. Quita una tarjeta guardada → `200` el perfil con la lista al día. Pagar después con ese `savedCardId` da `422 card_invalid`. `404` si la tarjeta no es suya. |
| `GET` | `/booking/me/suggestion` | Con token. | La próxima visita según su frecuencia (FOV): `{ suggestion: { everyDays, lastVisitAt, dueDate, isOverdue, usualTime, branchId, serviceIds, options[{ start, barberId, sameBarber }] } }`, o `suggestion: null` si aún no tiene ritmo. El día es la última visita + `everyDays`; la hora, la mediana de sus citas; con su barbero si tiene hueco en 10 días, si no con cualquiera. |
| `POST` | `/booking/customers` | Con el token de un celular nuevo. Crea el cliente `{ firstName, lastName, email, marketing }`; el celular es el verificado. Guarda el permiso de promociones con fecha (`marketingConsent`). La misma sesión pasa a ser la del cliente. `201`. |
| `POST` | `/booking/promo` | Token opcional (para saber si es su primera visita). `{ code, appointments, branchId?, serviceIds? }` → el cupón, o `422 promo_invalid` con `problem` (`unknown`, `firstVisitOnly`, `minAppointments`, `notYet`, `expired`, `exhausted`, `usedByClient`, `services`). Los cupones son los de Configuración › Cupones; `shop.welcomePromo` es el de bienvenida que la reserva aplica sola al cliente nuevo. Cada uso al reservar queda anotado. |
| `POST` | `/booking/reservations` | Con token. Reserva y cobra. Cuerpo: `branchId`, `items[]` (`guestId` o `guestName`+`guestRelation`, `serviceIds`, `barberId` o `null` = sin preferencia, `start` y, opcional, `visitId`: las partes de una misma visita —un servicio separado para otro barbero u otra hora— comparten ese id y quedan anotadas «Visita en N partes» en la agenda), `products[]`, `tipId`, `promoCode`, `method` (`card`, `wallet`, `pse`, `nequi`, `shop`, `credit`; los en línea, solo si la pasarela de la sede los tiene: si no, `422`) y `card` (el token de la pasarela: `{ token, brand, last4, expMonth, expYear, name, save }`) o `savedCardId` (una tarjeta guardada). **El número y el CVC nunca viajan a este servidor**: se escriben en los campos de la pasarela, que devuelve el token (`src/features/payments/gateway.ts`; simulada, `tok_sim_ok_…` o `tok_sim_decline_…` para la tarjeta de prueba rechazada `4000 0000 0000 0002`). Un `card` con `number`, `cvc`, `cvv` o `pan` se rechaza con `422 raw_card_rejected`; un token que no es de la pasarela, `422 card_invalid`. `save` guarda solo marca, últimos 4 y vencimiento, que vuelven en `customer.cards`. Lo mismo vale para `/booking/packages/buy` y `/booking/gift-cards`. `201` con el recibo. Los totales traen `fee` y `feeName`: el recargo por tarjeta, sobre el subtotal, solo con `card` o `wallet`. `utm` (opcional, `{ source, medium, campaign }` del enlace) queda en la reserva. `useReward: true` usa una cortesía de la membresía (`customer.loyalty: { every, progress, available, rewardServiceId, rewardName, rewardValue }`, de Ajustes › Reservas › Membresía): se descuenta `rewardValue` de los servicios (`totals.reward`) y queda una menos. `referencePhotos` (opcional, hasta 3): las fotos del corte que quiere, cada una como data URL JPEG/PNG/WebP de hasta ~1,5 MB (el celular las reduce a 1024 px); quedan en la cita (`referencePhotos`) y el barbero la ve en el panel del Calendario; si no es una imagen válida, `422`. Con `giftCode`, la tarjeta de regalo paga primero (`totals.gift`; `total` es lo que queda) y lo que sobra queda en ella; si cubre todo, `payment.method` es `gift`. Una misma persona (quien reserva o cada invitado) no puede tener dos citas que se crucen: `409 conflict`. Con `method: "shop"` y `customer.depositRequired` (cliente nuevo o con inasistencias, según Ajustes › Reservas › Anticipo), hay que mandar `card` o `savedCardId`: se cobra el anticipo (el porcentaje de subtotal + impuesto) y `payment` queda `pending` con `paid` = anticipo; sin tarjeta, `422 card_required`. |
| `POST` | `/booking/phone/check` | `{ phone }` → `{ returning, token, customer }`. Sin código. Cliente nuevo: `{ returning: false, token, customer: null }`; ese `token` solo sirve para `POST /booking/customers` (su ficha), que lo convierte en una **sesión sin código** de ese cliente. Cliente de siempre: `customer` sin lo sensible (`email` vacío, sin `cards` pero con `hasSavedCards`, `credit` 0, sin `packages` ni `loyalty`) y un `token` **sin código**. Con la sesión sin código se reserva y se paga (tarjeta nueva, billetera, PSE, Nequi, en la barbería), se apunta y sale de la lista de espera, se aplica un cupón, se agregan nota y fotos y se deja fija la reserva recién hecha, y se compran paquetes y tarjetas de regalo con tarjeta nueva. Responden `403 booking_session` hasta verificar el código (`otp/verify`, que devuelve el perfil completo y la sesión verificada): cobrar una tarjeta guardada (`savedCardId`), pagar con saldo a favor, usar paquetes o la cortesía (se ignoran), «Mis citas» (`/me/appointments`, mover, cancelar, calificar) y editar o quitar tarjetas. `POST /booking/customers` con la sesión de un celular nuevo cuyo número ya es de un cliente devuelve solo su vista sin código. Un número bloqueado responde `{ returning: true, token: null, customer: null }` y lo sabe tras el código. `429 rate_limited` tras 20 consultas en 10 minutos desde el mismo origen. |
| `POST` | `/booking/otp/request` | `{ phone }` → `{ sentTo, channel }` (enmascarado), igual para cualquier número. `429 rate_limited` tras 5 en 10 minutos. |
| `POST` | `/booking/otp/verify` | `{ phone, code }` → `{ status: "known", token, customer }`, `{ status: "new", token, customer: null }` o `{ status: "blocked", token: null, customer: null }`. `422 otp_invalid` con `attemptsLeft`; `429 otp_locked` tras 5 fallos (hay que pedir otro). |
| `POST` | `/booking/appointments/:id/repeat` | Con token. Deja la cita fija: `{ everyWeeks: 1–4, count: 1–6 }` → `201 { created: BookedAppointment[], skipped: [fecha] }`. Las próximas con el mismo barbero a la misma hora (o la más cercana ese día, ±1 h); sin hueco, se salta. Entran como serie (`seriesId`, `repeat`), se pagan en la barbería y llevan sus recordatorios. |
| `GET` | `/booking/barbers/:id/reviews?limit` | Reseñas públicas del barbero: `{ items: [{ id, clientName («Marcela G.»), rating, comment, createdAt, sample }], total }`, de la más nueva. El `rating`/`reviews` del catálogo salen de aquí (con `ratingSample`). Las de ejemplo (`sample: true`) existen solo en la demo (`VITE_SAMPLE_DATA`, encendido por defecto) y **nunca se mezclan con las reales**: con la primera reseña de un cliente, el barbero muestra solo las suyas. Sin reseñas, `reviews: 0` y la reserva no muestra calificación. |
| `POST` | `/booking/appointments/:id/review` | Con token. `{ rating: 1–5, comment? }` → `201`. Solo citas que ocurrieron (`409 not_completed`) y una vez (`409 already_reviewed`). La cita trae `review: { rating } \| null`. |
| `POST` | `/booking/packages/buy` | Sesión. `{ packageId, savedCardId? \| card? }` → `201 { package: { id, name, serviceId, remaining, total, expiresAt }, paidWith }`; `404` si ya no se vende, `422 card_required`. Los paquetes a la venta vienen en `GET /booking/shop` (`packages`) y los del cliente en su perfil (`packages`, solo vigentes y con visitas). En `POST /booking/reservations`, `usePackages: true` paga con una visita cada servicio cubierto (al precio del barbero asignado) y lo devuelve en `totals.prepaid`. |
| `POST` | `/booking/gift-cards/check` | `{ code }` → `{ code, balance }`; `404 gift_invalid`, `422 gift_empty`. El código no distingue mayúsculas ni guiones. |
| `POST` | `/booking/gift-cards` | Con token. Comprar una tarjeta de regalo `{ amount (10–500), recipientName, recipientContact, message?, card \| savedCardId }` → `201 { code, amount, sentTo, paidWith }`. El código le llega a quien la recibe por WhatsApp: entra a la cola como `giftCard` (plantilla `tarjeta_regalo`, de servicio) con su nombre, quien la regala, el saldo y el código. Recepción la reenvía con `POST /customers/:id/gift-cards/:code/resend`; la ficha muestra en `giftCards[].sent` si salió o falló. |
| `POST` | `/booking/events` | Público, anónimo: `{ sessionId, step, surface: link\|widget\|preview, source }` → `204`. Un evento por paso al que llega la sesión; la vista previa del panel no cuenta. |
| `GET` | `/booking/funnel?days` | Con la sesión de la app (es del dueño). `{ days, demo, started, bookings, conversion, steps: [{ step, sessions, rate }], sources: [{ source, sessions, bookings }] }`. Sin datos reales, `demo: true` con un embudo de ejemplo. |
| `GET` | `/booking/me/appointments` | Con token: `{ upcoming, past, reservations }`. |
| `PATCH` | `/booking/appointments/:id` | Con token: `{ start, barberId }`. `409 too_late` dentro del plazo de cambio; `409 conflict` si la hora ya no está. |
| `POST` | `/booking/appointments/:id/cancel` | Con token: `{ refundTo: "card" \| "credit" }` → `{ appointment, fee, refund, refundTo }`. `409 limit` al llegar a `maxCancellations`. |
| `POST` | `/booking/reservations/:id/details` | Con token. Nota y fotos para el barbero con la reserva ya hecha: `{ notes?, referencePhotos? (hasta 3, data URL) }` → `{ saved: true }`. Se suman a las de sus citas. `404` si la reserva no es del cliente. |
| `POST` | `/booking/reservations/:id/receipt` | `{ channel: "email" \| "sms", to }` → `{ channel, to }`. |

Reglas que el cliente da por hechas:

- Las citas se crean en la agenda con `source: "online"` y `createdBy: "Reserva en línea"`: aparecen
  en el Calendario. Una cita para un invitado va a nombre de quien reserva con la nota «Para Santi
  (Hijo)», y el invitado nuevo queda guardado en la ficha del cliente.
- Sin preferencia, el servidor asigna el primer barbero libre en el orden del calendario; dos citas
  de la misma reserva a la misma hora nunca caen en el mismo barbero.
- El total lo calcula el servidor con `src/features/booking/pricing.ts` (el mismo módulo que usa la
  pantalla): descuento sobre servicios y productos, impuesto sobre lo comprado ya descontado y
  propina aparte, sobre los servicios.
- `shop` no se ofrece si la barbería lo apaga o si el cliente es «solo en línea» (`onlineOnly`).
  `credit` solo si el saldo a favor cubre el total. `402 card_declined` si el banco rechaza.
- Cancelar dentro del plazo (`cancelHours` antes) es gratis y devuelve todo lo pagado; después se
  descuenta `lateFeePercent` del precio de la cita. `refundTo: "credit"` deja el reembolso como
  saldo a favor al instante.
- Errores al reservar: «Ese horario acaba de ser tomado…», «El barbero no está disponible a esa
  hora…» (`409 conflict`) y «Esa hora ya no se puede reservar» si quedó dentro de la anticipación.
- En la demo: `+57 320 217 2738` es un cliente que vuelve, `+57 300 999 9999` está bloqueado, el
  código es `246810` y la tarjeta `4000 0000 0000 0002` se rechaza.

## Feedback de campañas (`/feedback`)

`POST /feedback` → `200 { "ok": true }`. Guarda el comentario en la hoja de la campaña activa.

```json
{
  "campaignId": "rediseno-barberlytics-2026-09",
  "campaign": "Rediseño de Barberlytics",
  "page": "/dashboard",
  "pageLabel": "Métricas",
  "section": "Calendario y agenda",
  "comment": "Falta la vista semanal",
  "user": "Ana Ruiz",
  "email": "ana@barberia.co",
  "role": "Administrador",
  "type": "bug",
  "canContact": true,
  "attachments": ["1AbCdEfGhIjKlMnOpQrStUv"],
  "timestamp": "2026-09-29T15:00:00.000Z"
}
```

| Código | Cuándo |
|---|---|
| `422 validation_error` | El comentario no tiene entre 5 y 1000 caracteres, o el cuerpo no cuadra con el esquema. |
| `404 not_found` | `campaignId` no es el de la campaña activa (o no hay ninguna). |
| `403 forbidden` | Petición desde otro origen. |
| `503 server` | El servidor no tiene configurada la cuenta de Google. |
| `502 server` | No se pudo escribir en la hoja. |

- `type` es `improvement` (por defecto), `bug` o `idea`. `page` vale `-` si la persona desmarcó
  «incluir la página». `attachments` son ids de Drive, hasta 4, obtenidos antes con la subida:

  `POST /feedback/attachments` con `{ campaignId, name, mimeType, size }` → `{ ok, uploadUrl }`.
  Acepta `image/png` e `image/jpeg` (5 MB) y `video/webm` y `video/mp4` (30 MB). El navegador hace
  `PUT uploadUrl` con los bytes —van directo a Drive, no pasan por la función— y recibe `{ id }`.
  Contesta `422` si el tipo o el tamaño no valen, `404` si la campaña no está abierta y `503` si
  falta `FEEDBACK_DRIVE_FOLDER_ID`.
- En producción lo atiende la función de Vercel `api/feedback` (ver `docs/FEEDBACK_LOOP.md`); en
  desarrollo, el mock.
- Endpoints de administración, con `Authorization: Bearer <FEEDBACK_ADMIN_KEY>`:
  `POST /feedback/activate` crea y comparte la hoja de la campaña activa; `POST|GET /feedback/analyze`
  resume con Claude los comentarios nuevos (el cron de Vercel lo llama cada viernes).
- `user`, `email` y `role` los manda el cliente; no son una identidad verificada.
- `POST /feedback/search` guarda una pregunta que el buscador de la doc no resolvió: `{ question, reason: "unanswered" | "unhelpful",
  shown?, device: "phone" | "desktop" }` → `204`. `503` sin configurar, `429` al pasar de diez por minuto (ver `docs/PREGUNTAS_BUSCADOR.md`).

## Pendientes de contrato

Hoy el shell muestra notificaciones y novedades de demostración. Cuando existan `GET /notifications` y `GET /news`, se inyectan por `ShellConfig` en `src/app/layouts/AppLayout.tsx` sin tocar el shell.
