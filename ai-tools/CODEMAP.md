# Mapa del código de producto

Generado con `npm run codemap` desde `src/`. No se edita a mano. Las piezas del sistema de diseño están en `ai-tools/CATALOG.md`; aquí está lo que se construyó con ellas.

Cada línea: archivo — qué es · lo que exporta · `llama:` endpoints · `piezas:` componentes del sistema que usa · `usa:` otros módulos. Ve directo al archivo que necesitas; no leas carpetas enteras.

## Rutas

De `src/app/router.tsx`.

- `/login` → LoginPage
- `/change-number/:token` → LoginPage
- `/nomina/comprobante` → PayslipPage
- `/facturacion/factura/:id` → InvoicePage
- `/nomina/hoja` → PayrollReportPage
- `/mi-pago/certificado` → IncomeCertificatePage
- `/metricas` → MetricsPage
- `/dashboard` → Navigate
- `/calendario` → CalendarPage
- `/clientes` → ClientsEntryRedirect
- `/clientes/lista` → BookPage
- `/clientes/seguimiento` → FollowUpsPage
- `/clientes/barberos` → BarbersPage
- `/clientes/metricas` → RetentionPage
- `/clientes/retencion` → RetentionRedirect
- `/clientes/fidelizacion` → LegacyLoyaltyRedirect
- `/clientes/campanas` → LegacyLoyaltyRedirect
- `/clientes/satisfaccion` → LegacyLoyaltyRedirect
- `/clientes/:id` → BookProfilePage
- `/clientes-2/*` → FormerClients2Redirect
- `/fidelizacion` → LoyaltyRootRedirect
- `/fidelizacion/metricas` → LoyaltySummaryPage
- `/fidelizacion/satisfaccion` → SatisfactionPage
- `/fidelizacion/momentos` → LoyaltyMomentsPage
- `/fidelizacion/campanas` → CampaignsPage
- `/fidelizacion/campanas/:campaignId` → CampaignPage
- `/servicios` → ServicesPage
- `/servicios/orden` → ServiceOrderPage
- `/servicios/:id` → ServiceProfilePage
- `/productos` → ProductsPage
- `/productos/:id` → ProductProfilePage
- `/transacciones` → TransactionsPage
- `/gastos` → ExpensesPage
- `/nomina` → PayrollPage
- `/mi-pago` → MyPayPage
- `/mi-cartera` → MyPortfolioPage
- `/usuarios` → TeamHomePage
- `/usuarios/lista` → Navigate
- `/usuarios/miembros/:id` → MemberProfilePage
- `/usuarios/nuevo` → MemberWizardPage
- `/usuarios/horarios` → WorkHoursPage
- `/usuarios/niveles` → LevelsPage
- `/usuarios/orden` → BarberOrderPage
- `/usuarios/fila` → LineupPage
- `/usuarios/ausencias` → AbsencesPage
- `/configuracion` → SettingsPage
- `/configuracion/:seccion` → SettingsSectionPage
- `/403` → ForbiddenPage
- `/planes` → PlansPage
- `/planes/pago/:id` → PlanPaymentPage
- `/reservar` → BookingPage
- `/reservar/confirmar` → ConfirmAppointmentPage
- `/reservar/anticipo` → DepositPayPage
- `/recibo/:token` → PublicReceiptPage
- `/kiosco` → KioskPage
- `/turnos` → TurnBoardPage
- `/legal` → LegalPage
- `/legal/:slug` → LegalPage
- `/ayuda/*` → HelpApp
- `/docs/*` → React.Suspense
- `*` → NotFoundPage

## Endpoints simulados

Lo que responde MSW hoy.

- `PUT /me/language` · src/mocks/auth/accountHandlers.ts
- `GET /me/calendar-feed` · src/mocks/auth/accountHandlers.ts
- `POST /me/calendar-feed` · src/mocks/auth/accountHandlers.ts
- `DELETE /me/calendar-feed` · src/mocks/auth/accountHandlers.ts
- `POST /me/push-devices` · src/mocks/auth/accountHandlers.ts
- `DELETE /me/push-devices/:id` · src/mocks/auth/accountHandlers.ts
- `POST /me/profile` · src/mocks/auth/accountHandlers.ts
- `DELETE /me/import-offer` · src/mocks/auth/accountHandlers.ts
- `POST /me/company` · src/mocks/auth/accountHandlers.ts
- `GET /team/members/:id/password` · src/mocks/auth/accountHandlers.ts
- `POST /team/members/:id/password` · src/mocks/auth/accountHandlers.ts
- `DELETE /team/members/:id/password` · src/mocks/auth/accountHandlers.ts
- `GET /shop` · src/mocks/booking/handlers.ts
- `GET /branches/:id` · src/mocks/booking/handlers.ts
- `GET /catalog` · src/mocks/booking/handlers.ts
- `GET /availability` · src/mocks/booking/handlers.ts
- `GET /alternatives` · src/mocks/booking/handlers.ts
- `GET /earliest` · src/mocks/booking/handlers.ts
- `POST /waitlist` · src/mocks/booking/handlers.ts
- `DELETE /waitlist/:id` · src/mocks/booking/handlers.ts
- `PATCH /me/cards/:id` · src/mocks/booking/handlers.ts
- `DELETE /me/cards/:id` · src/mocks/booking/handlers.ts
- `GET /me/suggestion` · src/mocks/booking/handlers.ts
- `POST /customers` · src/mocks/booking/handlers.ts
- `POST /promo` · src/mocks/booking/handlers.ts
- `POST /reservations` · src/mocks/booking/handlers.ts
- `POST /phone/check` · src/mocks/booking/handlers.ts
- `POST /otp/request` · src/mocks/booking/handlers.ts
- `POST /otp/verify` · src/mocks/booking/handlers.ts
- `GET /me/appointments` · src/mocks/booking/handlers.ts
- `PATCH /appointments/:id` · src/mocks/booking/handlers.ts
- `POST /events` · src/mocks/booking/handlers.ts
- `GET /funnel` · src/mocks/booking/handlers.ts
- `POST /packages/buy` · src/mocks/booking/handlers.ts
- `POST /gift-cards/check` · src/mocks/booking/handlers.ts
- `POST /gift-cards` · src/mocks/booking/handlers.ts
- `GET /barbers/:id/reviews` · src/mocks/booking/handlers.ts
- `POST /appointments/:id/review` · src/mocks/booking/handlers.ts
- `POST /appointments/:id/repeat` · src/mocks/booking/handlers.ts
- `POST /appointments/:id/cancel` · src/mocks/booking/handlers.ts
- `POST /reservations/:id/details` · src/mocks/booking/handlers.ts
- `POST /reservations/:id/receipt` · src/mocks/booking/handlers.ts
- `POST /appointments/:id/deposit` · src/mocks/calendar/deposits.ts
- `DELETE /appointments/:id/deposit` · src/mocks/calendar/deposits.ts
- `GET /booking/deposit` · src/mocks/calendar/deposits.ts
- `POST /booking/deposit/pay` · src/mocks/calendar/deposits.ts
- `GET /calendar/catalog` · src/mocks/calendar/handlers.ts
- `GET /calendar/day` · src/mocks/calendar/handlers.ts
- `GET /calendar/appointments` · src/mocks/calendar/handlers.ts
- `GET /calendar/rhythm` · src/mocks/calendar/handlers.ts
- `GET /calendar/month` · src/mocks/calendar/handlers.ts
- `POST /appointments/series/preview` · src/mocks/calendar/handlers.ts
- `POST /appointments` · src/mocks/calendar/handlers.ts
- `POST /appointments/group` · src/mocks/calendar/handlers.ts
- `PATCH /appointments/:id` · src/mocks/calendar/handlers.ts
- `POST /appointments/:id/waitlist` · src/mocks/calendar/handlers.ts
- `POST /appointments/:id/checkout` · src/mocks/calendar/handlers.ts
- `POST /appointments/:id/split` · src/mocks/calendar/handlers.ts
- `POST /visits/checkout` · src/mocks/calendar/handlers.ts
- `GET /appointments/:id/refund-params` · src/mocks/calendar/handlers.ts
- `POST /appointments/:id/refund` · src/mocks/calendar/handlers.ts
- `POST /appointments/:id/void-payment` · src/mocks/calendar/handlers.ts
- `POST /clients/:id/notes` · src/mocks/calendar/handlers.ts
- `PATCH /clients/:id/notes/:noteId` · src/mocks/calendar/handlers.ts
- `POST /clients/:id/conduct` · src/mocks/calendar/handlers.ts
- `DELETE /clients/:id/conduct/:reportId` · src/mocks/calendar/handlers.ts
- `DELETE /clients/:id/notes/:noteId` · src/mocks/calendar/handlers.ts
- `POST /blocks` · src/mocks/calendar/handlers.ts
- `GET /calendar/blocks` · src/mocks/calendar/handlers.ts
- `POST /blocks/:id/approve` · src/mocks/calendar/handlers.ts
- `PATCH /blocks/:id` · src/mocks/calendar/handlers.ts
- `DELETE /blocks/:id` · src/mocks/calendar/handlers.ts
- `GET /waitlist` · src/mocks/calendar/handlers.ts
- `POST /waitlist` · src/mocks/calendar/handlers.ts
- `DELETE /waitlist/:id` · src/mocks/calendar/handlers.ts
- `POST /sales` · src/mocks/calendar/handlers.ts
- `GET /devices/status` · src/mocks/calendar/payments.ts
- `POST /appointments/:id/payment-link` · src/mocks/calendar/payments.ts
- `GET /payment-links/:token` · src/mocks/calendar/payments.ts
- `GET /customers-v2` · src/mocks/customers/book.ts
- `GET /customers-v2/upcoming` · src/mocks/customers/book.ts
- `GET /customers-v2/:id` · src/mocks/customers/book.ts
- `GET /customers-v2/follow-ups` · src/mocks/customers/followUps.ts
- `POST /customers-v2/follow-ups/batch` · src/mocks/customers/followUps.ts
- `PATCH /customers-v2/follow-ups/:clientId` · src/mocks/customers/followUps.ts
- `POST /customers-v2/follow-ups/:clientId/contact` · src/mocks/customers/followUps.ts
- `GET /customers-v2/:clientId/follow-up` · src/mocks/customers/followUps.ts
- `GET /customers-v2/open-moments` · src/mocks/customers/followUps.ts
- `GET /customers-v2/follow-ups/results` · src/mocks/customers/followUps.ts
- `GET /customers-v2/follow-ups/moments` · src/mocks/customers/followUps.ts
- `GET /customers-v2/touches/summary` · src/mocks/customers/followUps.ts
- `GET /customers-v2/:clientId/touches` · src/mocks/customers/followUps.ts
- `GET /customers-v2/follow-ups/rules` · src/mocks/customers/followUps.ts
- `PUT /customers-v2/follow-ups/rules` · src/mocks/customers/followUps.ts
- `POST /customers/:id/guests` · src/mocks/customers/guests.ts
- `PATCH /customers/:id/guests/:guestId` · src/mocks/customers/guests.ts
- `DELETE /customers/:id/guests/:guestId` · src/mocks/customers/guests.ts
- `POST /customers/:id/guests/:guestId/convert` · src/mocks/customers/guests.ts
- `GET /customers` · src/mocks/customers/handlers.ts
- `GET /customers/:id` · src/mocks/customers/handlers.ts
- `POST /customers` · src/mocks/customers/handlers.ts
- `PATCH /customers/:id` · src/mocks/customers/handlers.ts
- `DELETE /customers/:id` · src/mocks/customers/handlers.ts
- `GET /customers/import` · src/mocks/customers/import.ts
- `GET /customers/import/resumable` · src/mocks/customers/import.ts
- `GET /customers/import/template` · src/mocks/customers/import.ts
- `POST /customers/import/analyze` · src/mocks/customers/import.ts
- `PUT /customers/import/:id/mapping` · src/mocks/customers/import.ts
- `PUT /customers/import/:id/decisions` · src/mocks/customers/import.ts
- `POST /customers/import/:id/preview` · src/mocks/customers/import.ts
- `POST /customers/import/:id/start` · src/mocks/customers/import.ts
- `POST /customers/import/:id/chunk` · src/mocks/customers/import.ts
- `GET /customers/import/:id/report` · src/mocks/customers/import.ts
- `POST /customers/import/:id/undo` · src/mocks/customers/import.ts
- `DELETE /customers/import/:id` · src/mocks/customers/import.ts
- `GET /customers/tags` · src/mocks/customers/loyalty.ts
- `POST /customers/tags` · src/mocks/customers/loyalty.ts
- `PUT /customers/:id/tags` · src/mocks/customers/loyalty.ts
- `GET /customers/:id/cuts` · src/mocks/customers/loyalty.ts
- `POST /customers/:id/cuts` · src/mocks/customers/loyalty.ts
- `PATCH /customers/:id/cuts/:cutId` · src/mocks/customers/loyalty.ts
- `DELETE /customers/:id/cuts/:cutId` · src/mocks/customers/loyalty.ts
- `GET /customers/referrals/check` · src/mocks/customers/loyalty.ts
- `GET /customers/:id/messages` · src/mocks/customers/messageLog.ts
- `GET /customers/:id/payments` · src/mocks/customers/payments.ts
- `GET /customers-v2/portfolio` · src/mocks/customers/portfolio.ts
- `GET /customers/:id/export` · src/mocks/customers/privacy.ts
- `POST /customers/:id/erase` · src/mocks/customers/privacy.ts
- `POST /customers/:id/privacy-requests` · src/mocks/customers/privacy.ts
- `GET /privacy-requests` · src/mocks/customers/privacy.ts
- `POST /privacy-requests/:id/done` · src/mocks/customers/privacy.ts
- `POST /customers/:id/gift-cards/:code/resend` · src/mocks/customers/relationship.ts
- `POST /customers/messages/check` · src/mocks/customers/relationship.ts
- `GET /customers/:id/relationship` · src/mocks/customers/relationship.ts
- `POST /customers/:id/messages` · src/mocks/customers/relationship.ts
- `PATCH /customers/:id/consent` · src/mocks/customers/relationship.ts
- `GET /customers-v2/retention` · src/mocks/customers/retention.ts
- `GET /customers/:id/next-visit` · src/mocks/customers/rhythm.ts
- `GET /customers/reactivation` · src/mocks/customers/rhythm.ts
- `POST /customers/reactivation` · src/mocks/customers/rhythm.ts
- `GET /customers-v2/satisfaction` · src/mocks/customers/satisfaction.ts
- `GET /customers-v2/:id/satisfaction` · src/mocks/customers/satisfaction.ts
- `GET /customers-v2/satisfaction/settings` · src/mocks/customers/satisfaction.ts
- `PUT /customers-v2/satisfaction/settings` · src/mocks/customers/satisfaction.ts
- `PATCH /customers-v2/satisfaction/:id/recovery` · src/mocks/customers/satisfaction.ts
- `GET /expenses/categories` · src/mocks/expenses/handlers.ts
- `POST /expenses/categories` · src/mocks/expenses/handlers.ts
- `DELETE /expenses/categories/:id` · src/mocks/expenses/handlers.ts
- `GET /expenses` · src/mocks/expenses/handlers.ts
- `POST /expenses` · src/mocks/expenses/handlers.ts
- `PATCH /expenses/:id` · src/mocks/expenses/handlers.ts
- `POST /expenses/:id/end` · src/mocks/expenses/handlers.ts
- `DELETE /expenses/:id` · src/mocks/expenses/handlers.ts
- `GET /expenses/payables` · src/mocks/expenses/payables.ts
- `POST /expenses/:id/payments` · src/mocks/expenses/payables.ts
- `DELETE /expenses/:id/payments/:paymentId` · src/mocks/expenses/payables.ts
- `GET /expenses/suppliers` · src/mocks/expenses/suppliers.ts
- `POST /expenses/suppliers` · src/mocks/expenses/suppliers.ts
- `PATCH /expenses/suppliers/:id` · src/mocks/expenses/suppliers.ts
- `DELETE /expenses/suppliers/:id` · src/mocks/expenses/suppliers.ts
- `GET /front-desk/devices` · src/mocks/frontDesk/handlers.ts
- `POST /front-desk/devices` · src/mocks/frontDesk/handlers.ts
- `POST /front-desk/devices/:id/code` · src/mocks/frontDesk/handlers.ts
- `DELETE /front-desk/devices/:id` · src/mocks/frontDesk/handlers.ts
- `GET /front-desk/queue` · src/mocks/frontDesk/handlers.ts
- `POST /front-desk/queue` · src/mocks/frontDesk/handlers.ts
- `POST /front-desk/queue/:id/call` · src/mocks/frontDesk/handlers.ts
- `POST /front-desk/queue/:id/leave` · src/mocks/frontDesk/handlers.ts
- `POST /kiosk/pair` · src/mocks/frontDesk/handlers.ts
- `GET /kiosk/me` · src/mocks/frontDesk/handlers.ts
- `GET /kiosk/board` · src/mocks/frontDesk/handlers.ts
- `POST /kiosk/lookup` · src/mocks/frontDesk/handlers.ts
- `POST /kiosk/check-in` · src/mocks/frontDesk/handlers.ts
- `POST /kiosk/queue` · src/mocks/frontDesk/handlers.ts
- `POST /auth/otp/request` · src/mocks/handlers.ts
- `POST /auth/otp/verify` · src/mocks/handlers.ts
- `POST /auth/password/verify` · src/mocks/handlers.ts
- `POST /auth/change-number/:token` · src/mocks/handlers.ts
- `POST /auth/sessions/revoke-others` · src/mocks/handlers.ts
- `POST /auth/step-up/request` · src/mocks/handlers.ts
- `POST /auth/step-up/verify` · src/mocks/handlers.ts
- `POST /auth/signup/code` · src/mocks/handlers.ts
- `POST /auth/signup` · src/mocks/handlers.ts
- `POST /auth/unlock/request` · src/mocks/handlers.ts
- `POST /auth/unlock/verify` · src/mocks/handlers.ts
- `POST /support/tickets` · src/mocks/handlers.ts
- `POST /auth/oauth` · src/mocks/handlers.ts
- `POST /auth/recovery/request` · src/mocks/handlers.ts
- `GET /auth/backup-email` · src/mocks/handlers.ts
- `POST /auth/backup-email` · src/mocks/handlers.ts
- `POST /auth/backup-email/verify` · src/mocks/handlers.ts
- `DELETE /auth/backup-email` · src/mocks/handlers.ts
- `GET /auth/me` · src/mocks/handlers.ts
- `POST /auth/logout` · src/mocks/handlers.ts
- `POST /feedback` · src/mocks/handlers.ts
- `POST /feedback/attachments` · src/mocks/handlers.ts
- `PUT /feedback/attachments/upload/:id` · src/mocks/handlers.ts
- `GET /dashboard/summary` · src/mocks/handlers.ts
- `GET /metrics/${tab}` · src/mocks/handlers.ts
- `GET /metrics/insights` · src/mocks/handlers.ts
- `GET /users` · src/mocks/handlers.ts
- `GET /users/:id` · src/mocks/handlers.ts
- `POST /users` · src/mocks/handlers.ts
- `PATCH /users/:id` · src/mocks/handlers.ts
- `DELETE /users/:id` · src/mocks/handlers.ts
- `GET /company/branding` · src/mocks/handlers.ts
- `PUT /company/branding` · src/mocks/handlers.ts
- `GET /inventory` · src/mocks/inventory/handlers.ts
- `POST /inventory/movements` · src/mocks/inventory/handlers.ts
- `PATCH /inventory/:productId` · src/mocks/inventory/handlers.ts
- `GET /inventory/:productId/movements` · src/mocks/inventory/handlers.ts
- `GET /legal/acceptances` · src/mocks/legal/handlers.ts
- `POST /legal/dpa/accept` · src/mocks/legal/handlers.ts
- `GET /customers/groups` · src/mocks/marketing/campaigns.ts
- `POST /customers/groups` · src/mocks/marketing/campaigns.ts
- `DELETE /customers/groups/:id` · src/mocks/marketing/campaigns.ts
- `POST /campaigns/preview` · src/mocks/marketing/campaigns.ts
- `POST /campaigns` · src/mocks/marketing/campaigns.ts
- `GET /campaigns` · src/mocks/marketing/campaigns.ts
- `GET /campaigns/insights` · src/mocks/marketing/campaigns.ts
- `GET /campaigns/:id` · src/mocks/marketing/campaigns.ts
- `POST /campaigns/:id/cancel` · src/mocks/marketing/campaigns.ts
- `POST */api/coupons/check` · src/mocks/marketing/coupons.ts
- `POST */api/messages/dispatch` · src/mocks/messages/handlers.ts
- `GET */api/appointments/:id/messages` · src/mocks/messages/handlers.ts
- `POST */api/appointments/:id/simulate-reply` · src/mocks/messages/handlers.ts
- `POST */api/messages/:id/retry` · src/mocks/messages/handlers.ts
- `POST */api/appointments/:id/messages` · src/mocks/messages/handlers.ts
- `POST */api/booking/confirm` · src/mocks/messages/handlers.ts
- `GET /messages/balance` · src/mocks/messages/messaging.ts
- `GET /messages` · src/mocks/messages/messaging.ts
- `POST /messages/test` · src/mocks/messages/messaging.ts
- `GET /notifications` · src/mocks/notifications/handlers.ts
- `POST /notifications/read` · src/mocks/notifications/handlers.ts
- `GET /onboarding` · src/mocks/onboarding/handlers.ts
- `GET /payroll/rent-statement` · src/mocks/payroll/barber.ts
- `GET /payroll/certificate` · src/mocks/payroll/barber.ts
- `GET /payroll/goals` · src/mocks/payroll/barber.ts
- `PUT /payroll/goals` · src/mocks/payroll/barber.ts
- `GET /payroll/disputes` · src/mocks/payroll/barber.ts
- `POST /payroll/disputes` · src/mocks/payroll/barber.ts
- `POST /payroll/disputes/:id/answer` · src/mocks/payroll/barber.ts
- `GET /payroll` · src/mocks/payroll/handlers.ts
- `POST /payroll/adjustments` · src/mocks/payroll/handlers.ts
- `GET /payroll/loans` · src/mocks/payroll/handlers.ts
- `POST /payroll/loans` · src/mocks/payroll/handlers.ts
- `POST /payroll/loans/:id/cancel` · src/mocks/payroll/handlers.ts
- `DELETE /payroll/adjustments/:id` · src/mocks/payroll/handlers.ts
- `POST /payroll/rent-payments` · src/mocks/payroll/handlers.ts
- `DELETE /payroll/rent-payments/:id` · src/mocks/payroll/handlers.ts
- `POST /payroll/runs` · src/mocks/payroll/handlers.ts
- `POST /payroll/runs/:id/pay` · src/mocks/payroll/handlers.ts
- `POST /payroll/runs/:id/reopen` · src/mocks/payroll/handlers.ts
- `GET /places` · src/mocks/places.ts
- `GET /products` · src/mocks/products/handlers.ts
- `PUT /products/activation` · src/mocks/products/handlers.ts
- `GET /products/:id` · src/mocks/products/handlers.ts
- `POST /products` · src/mocks/products/handlers.ts
- `PATCH /products/:id` · src/mocks/products/handlers.ts
- `DELETE /products/:id` · src/mocks/products/handlers.ts
- `POST /product-categories` · src/mocks/products/handlers.ts
- `PATCH /product-categories/:id` · src/mocks/products/handlers.ts
- `PUT /product-categories/:id/products` · src/mocks/products/handlers.ts
- `DELETE /product-categories/:id` · src/mocks/products/handlers.ts
- `POST /register/:id/shortage` · src/mocks/register/handlers.ts
- `GET /register` · src/mocks/register/handlers.ts
- `POST /register/movements` · src/mocks/register/handlers.ts
- `POST /register/close` · src/mocks/register/handlers.ts
- `GET /reports/goal` · src/mocks/reports/goals.ts
- `PUT /reports/goal` · src/mocks/reports/goals.ts
- `GET /reports/income` · src/mocks/reports/income.ts
- `GET /reports/menu` · src/mocks/reports/menu.ts
- `GET /reports/week` · src/mocks/reports/week.ts
- `GET /payroll/review` · src/mocks/review/checks.ts
- `GET /register/review` · src/mocks/review/checks.ts
- `GET /services` · src/mocks/services/handlers.ts
- `PUT /services/order` · src/mocks/services/handlers.ts
- `PUT /services/activation` · src/mocks/services/handlers.ts
- `GET /services/:id` · src/mocks/services/handlers.ts
- `POST /services` · src/mocks/services/handlers.ts
- `PATCH /services/:id` · src/mocks/services/handlers.ts
- `DELETE /services/:id` · src/mocks/services/handlers.ts
- `PUT /services/:id/team` · src/mocks/services/handlers.ts
- `GET /service-resources` · src/mocks/services/handlers.ts
- `POST /service-resources` · src/mocks/services/handlers.ts
- `PATCH /service-resources/:id` · src/mocks/services/handlers.ts
- `DELETE /service-resources/:id` · src/mocks/services/handlers.ts
- `POST /service-categories` · src/mocks/services/handlers.ts
- `PATCH /service-categories/:id` · src/mocks/services/handlers.ts
- `DELETE /service-categories/:id` · src/mocks/services/handlers.ts
- `GET /settings/lists/:list` · src/mocks/settings/handlers.ts
- `POST /settings/lists/:list` · src/mocks/settings/handlers.ts
- `PATCH /settings/lists/:list/:id` · src/mocks/settings/handlers.ts
- `DELETE /settings/lists/:list/:id` · src/mocks/settings/handlers.ts
- `GET /settings/branches/:id/summary` · src/mocks/settings/handlers.ts
- `POST /settings/branches/:id/status` · src/mocks/settings/handlers.ts
- `POST /settings/gateways/test` · src/mocks/settings/handlers.ts
- `POST /account/delete` · src/mocks/settings/handlers.ts
- `GET /settings/:section/branches` · src/mocks/settings/handlers.ts
- `DELETE /settings/:section` · src/mocks/settings/handlers.ts
- `GET /settings/:section` · src/mocks/settings/handlers.ts
- `PUT /settings/:section` · src/mocks/settings/handlers.ts
- `GET /plans` · src/mocks/settings/plan.ts
- `GET /plans/payments/:id` · src/mocks/settings/plan.ts
- `POST /plans/payments/:id/resolve` · src/mocks/settings/plan.ts
- `GET /plan/state` · src/mocks/settings/plan.ts
- `POST /plan/payments` · src/mocks/settings/plan.ts
- `POST /plan/cards/:id/default` · src/mocks/settings/plan.ts
- `DELETE /plan/cards/:id` · src/mocks/settings/plan.ts
- `GET /team/skills` · src/mocks/team/bankOptions.ts
- `GET /team/bank-options` · src/mocks/team/bankOptions.ts
- `GET /team/members/:id/reputation` · src/mocks/team/barberHome.ts
- `GET /team/members/:id/due-clients` · src/mocks/team/barberHome.ts
- `GET /team/members/:id/review-candidates` · src/mocks/team/barberHome.ts
- `POST /team/members/:id/review-requests` · src/mocks/team/barberHome.ts
- `PUT /team/levels/:id/rules` · src/mocks/team/careers.ts
- `GET /team/levels/progress` · src/mocks/team/careers.ts
- `POST /team/members/:id/promote` · src/mocks/team/careers.ts
- `GET /team/members/:id/payout-changes` · src/mocks/team/careers.ts
- `POST /team/members/:id/payout-change` · src/mocks/team/careers.ts
- `DELETE /team/payout-changes/:id` · src/mocks/team/careers.ts
- `GET /team/members` · src/mocks/team/handlers.ts
- `GET /team/members/:id` · src/mocks/team/handlers.ts
- `POST /team/members` · src/mocks/team/handlers.ts
- `PATCH /team/members/:id` · src/mocks/team/handlers.ts
- `DELETE /team/members/:id` · src/mocks/team/handlers.ts
- `PUT /team/activation` · src/mocks/team/handlers.ts
- `GET /team/levels` · src/mocks/team/handlers.ts
- `POST /team/levels` · src/mocks/team/handlers.ts
- `PATCH /team/levels/:id` · src/mocks/team/handlers.ts
- `DELETE /team/levels/:id` · src/mocks/team/handlers.ts
- `GET /team/order` · src/mocks/team/handlers.ts
- `PUT /team/order` · src/mocks/team/handlers.ts
- `GET /team/schedule` · src/mocks/team/handlers.ts
- `PUT /team/schedule/override` · src/mocks/team/handlers.ts
- `DELETE /team/schedule/override` · src/mocks/team/handlers.ts
- `POST /team/members/remind` · src/mocks/team/memberActions.ts
- `POST /team/members/deactivate` · src/mocks/team/memberActions.ts
- `POST /team/members/import` · src/mocks/team/memberActions.ts
- `GET /team/members/:id/bank` · src/mocks/team/memberActions.ts
- `GET /me/permissions` · src/mocks/team/rolePermissions.ts
- `GET /team/role-permissions` · src/mocks/team/rolePermissions.ts
- `PUT /team/role-permissions/:role` · src/mocks/team/rolePermissions.ts
- `POST /me/delete` · src/mocks/team/rolePermissions.ts
- `PUT /team/schedule/weekday` · src/mocks/team/scheduleHandlers.ts
- `POST /team/schedule/impact` · src/mocks/team/scheduleHandlers.ts
- `POST /team/schedule/copy-week` · src/mocks/team/scheduleHandlers.ts
- `GET /team/schedule/plans` · src/mocks/team/scheduleHandlers.ts
- `POST /team/schedule/plans` · src/mocks/team/scheduleHandlers.ts
- `DELETE /team/schedule/plans/:id` · src/mocks/team/scheduleHandlers.ts
- `GET /team/schedule/templates` · src/mocks/team/scheduleHandlers.ts
- `POST /team/schedule/templates` · src/mocks/team/scheduleHandlers.ts
- `DELETE /team/schedule/templates/:id` · src/mocks/team/scheduleHandlers.ts
- `GET /team/schedule/closures` · src/mocks/team/scheduleHandlers.ts
- `PUT /team/schedule/holidays` · src/mocks/team/scheduleHandlers.ts
- `POST /team/schedule/closures` · src/mocks/team/scheduleHandlers.ts
- `PUT /team/schedule/closures/:id` · src/mocks/team/scheduleHandlers.ts
- `DELETE /team/schedule/closures/:id` · src/mocks/team/scheduleHandlers.ts
- `POST /team/schedule/closures/impact` · src/mocks/team/scheduleHandlers.ts
- `GET /team/schedule/log` · src/mocks/team/scheduleHandlers.ts
- `GET /team/shifts` · src/mocks/team/shifts.ts
- `POST /team/shifts/cover` · src/mocks/team/shifts.ts
- `POST /team/shifts/assign` · src/mocks/team/shifts.ts
- `POST /team/shifts/swap` · src/mocks/team/shifts.ts
- `POST /team/shifts/requests/:id/:action` · src/mocks/team/shifts.ts
- `DELETE /team/shifts/requests/:id` · src/mocks/team/shifts.ts
- `GET /team/clock/me` · src/mocks/team/timeClock.ts
- `POST /team/clock` · src/mocks/team/timeClock.ts
- `GET /team/timesheet` · src/mocks/team/timeClock.ts
- `GET /team/lineup/turn` · src/mocks/team/workforce.ts
- `GET /team/home` · src/mocks/team/workforce.ts
- `GET /team/members/:id/performance` · src/mocks/team/workforce.ts
- `GET /team/absences` · src/mocks/team/workforce.ts
- `POST /team/absences` · src/mocks/team/workforce.ts
- `POST /team/absences/:id/:decision` · src/mocks/team/workforce.ts
- `DELETE /team/absences/:id` · src/mocks/team/workforce.ts
- `GET /transactions/unpaid` · src/mocks/transactions/handlers.ts
- `GET /transactions` · src/mocks/transactions/handlers.ts
- `POST /analyze` · src/mocks/transactions/import.ts
- `PUT /:id/mapping` · src/mocks/transactions/import.ts
- `PUT /:id/decisions` · src/mocks/transactions/import.ts
- `POST /:id/preview` · src/mocks/transactions/import.ts
- `POST /:id/start` · src/mocks/transactions/import.ts
- `POST /:id/chunk` · src/mocks/transactions/import.ts
- `GET /payments` · src/mocks/transactions/ledger.ts
- `POST /transactions/:id/receipt-link` · src/mocks/transactions/receipts.ts
- `GET /receipts/:token` · src/mocks/transactions/receipts.ts

## App · `src/app`

Router, providers, layout, navegación y páginas de error.

### chat

- **index.ts** — Al cerrar sesión, las conversaciones se van con ella. · `chatStore`, `clearChatOnLogout`, `AppChatLabels`, `AppClipperOptions`, `createAppChatBackend` · usa: @/features/clipper, @/help/chat, @/help/content, @/lib/chat

### components

- **AppShellSkeleton.tsx** · `AppShellSkeleton` · piezas: Skeleton · usa: @/lib/utils
- **ClientsEntryRedirect.tsx** — Dónde vive cada pestaña de Clientes que abre la entrada del menú. · `CLIENTS_FOLLOW_UPS_PATH`, `CLIENTS_LIST_PATH`, `ClientsEntryRedirect`
- **CopyReportButton.tsx** — «Copiar informe»: el detalle técnico al portapapeles, para mandárselo a soporte. · `CopyReportButton` · piezas: Button · usa: @/app/i18n, @/icons/glyphs, @/lib/copyText, @/lib/errorReport
- **FormerClients2Redirect.tsx** — «Clientes 2» fue la dirección del módulo de clientes mientras convivió con el anterior. · `FormerClients2Redirect`
- **PageLoader.tsx** — La espera de página completa (rutas perezosas, resolución de sesión): la silueta de la pantalla que se está a… · `PageLoader`
- **RouteError.tsx** — Límite de error de las rutas: atrapa lo que reviente al renderizar una página (o al cargarla en diferido) y l… · `RouteError` · piezas: Button · usa: @/app/i18n, @/lib/api, @/lib/query
- **RouteMotion.tsx** — En pantalla chica, abrir una ficha entra de lado como cualquier página de dentro. · `RouteMotion` · piezas: slideInnerPage · usa: @/lib/viewport
- **RouteSkeleton.tsx** · `RouteSkeleton` · piezas: AgendaGridSkeleton, Card, LoadingRegion, Skeleton, SkeletonCards, SkeletonChart, SkeletonDetail, SkeletonList, SkeletonMetricRow, SkeletonTable · usa: @/lib/utils
- **bootSnapshot.ts** — La foto del skeleton de arranque. · `BOOT_SNAPSHOT_PREFIX`, `BootRect`, `BootSnapshot`, `bootSnapshotKey`, `saveBootSnapshot`
- **routeDirection.ts** — De la lista a la ficha se avanza; de la ficha a su módulo se vuelve. · `RouteSpot`, `routeDirection`
- **routeWidth.ts** — Las pantallas que ocupan todo el ancho del marco en vez de centrarse a 1140 px (ver `AppLayout`). · `isFullWidthRoute`

### i18n/book

- **book.en.ts** · `bookEn`
- **book.es.ts** — Clientes (antes «Clientes 2»): etapa, relación, ritmo y condición de cada cliente (docs/CLIENTES_REDISENO.md). · `bookEs`
- **loyalty.en.ts** — Loyalty: the menu module with what clients think, moments, campaigns and their settings. · `loyaltyEn`
- **loyalty.es.ts** — Fidelización: el módulo del menú con lo que opinan, los momentos, las campañas y su configuración. · `loyaltyEs`
- **satisfaction.en.ts** — Clients › Satisfaction: the survey after each visit and what we do with the bad ones. · `satisfactionEn`
- **satisfaction.es.ts** — Clientes › Satisfacción: la encuesta después de cada visita y qué se hace con las malas. · `satisfactionEs`

### i18n/booking

- **en.ts** — Online booking in English. · `bookingEn`
- **es.ts** — La reserva en línea: lo que lee el cliente de la barbería, no quien la administra. · `bookingEs`
- **variants.en.ts** — Open schedule, Conversation and the version picker, in English. · `bookingVariantsEn`
- **variants.es.ts** — Las otras dos maneras de reservar (Agenda y Conversación) y el selector de versión de la vista previa. · `bookingVariantsEs`

### i18n/calendar

- **calendar.en.ts** — Calendario: la agenda, la cita, el cobro y sus avisos. · `calendarEn`
- **calendar.es.ts** — Calendario: la agenda, la cita, el cobro y sus avisos. · `calendarEs`
- **checkout.en.ts** · `calendarCheckoutEn`
- **checkout.es.ts** — El cobro de la caja en dos pasos (`features/calendar/checkout`): la cuenta y cómo paga. · `calendarCheckoutEs`
- **create.en.ts** · `calendarCreateEn`
- **create.es.ts** — Las propuestas de «Crear cita» (`features/calendar/createAppointment`). · `calendarCreateEs`
- **dayPanel.en.ts** · `calendarDayPanelEn`
- **dayPanel.es.ts** — El panel del día (Semana y Mes) y la marca de día suave o pesado (`features/calendar/dayPanel`, `dayWeight`). · `calendarDayPanelEs`
- **hours.en.ts** · `calendarHoursEn`
- **hours.es.ts** — El horario de trabajo: el drawer del calendario y el editor de turno que comparte con Equipo › Horas de traba… · `calendarHoursEs`
- **panel.en.ts** · `calendarPanelEn`
- **panel.es.ts** — Las versiones del panel de una cita (docs/investigacion-modulos/panel-de-cita.md): el selector para compararl… · `calendarPanelEs`
- **timeOff.en.ts** · `calendarTimeOffEn`
- **timeOff.es.ts** — Ausencias y bloqueos en la agenda (`features/calendar/timeOff`): la lista, la revisión y el alta. · `calendarTimeOffEs`

### i18n/campaigns

- **campaigns.en.ts** — Campaigns (Loyalty), in English. · `campaignsEn`
- **campaigns.es.ts** — Los textos de Campañas (Fidelización). · `campaignsEs`

### i18n/customers

- **customers.en.ts** — Clients: profile, form, notes, groups, privacy and formulas. · `customersEn`
- **customers.es.ts** — Clientes: la ficha, el alta, las notas, los grupos, la privacidad y sus fórmulas. · `customersEs`

### i18n

- **en.ts** — Inglés de la aplicación. · `appEn`
- **es.ts** — El diccionario **de la aplicación**, no el del sistema de diseño. · `appEs`
- **index.ts** — El diccionario de esta aplicación, listo para `<LocaleProvider messages={…} loadMessages={…}>`. · `APP_MESSAGES`, `loadAppMessages`, `APP_MESSAGE_LOADER`, `appEs` · usa: @/i18n
- **types.ts** — Toda clave de la aplicación, sacada de su diccionario español. · `AppMessageKey`, `AppMessageCatalog`
- **useAppT.ts** — `t()` con las claves de esta aplicación autocompletadas, más las del sistema: una pantalla dice tanto "users.… · `useAppT` · usa: @/i18n

### i18n/expenses

- **categories.en.ts** — Las categorías de un gasto. · `expenseCategoriesEn`
- **categories.es.ts** — Las categorías de un gasto. · `expenseCategoriesEs`

### i18n/frontDesk

- **frontDesk.en.ts** — Front desk: the walk-in queue (Calendar), kiosks (Settings) and the kiosk screen. · `frontDeskEn`
- **frontDesk.es.ts** — Recepción: la fila sin cita (Calendario), los kioscos (Configuración) y la pantalla del kiosco. · `frontDeskEs`

### i18n/legal

- **legal.en.ts** · `legalEn`
- **legal.es.ts** — Los documentos legales (`/legal`), la aceptación del acuerdo de encargo y los enlaces del registro. · `legalEs`

### i18n/metrics

- **goal.en.ts** — La meta de ingresos del mes. · `monthGoalEn`
- **goal.es.ts** — La meta de ingresos del mes. · `monthGoalEs`
- **metrics.en.ts** — Métricas del negocio. · `metricsEn`
- **metrics.es.ts** — Métricas del negocio. · `metricsEs`

### i18n/notifications

- **notifications.en.ts** — Los avisos de la campana, en inglés. · `notificationsEn`
- **notifications.es.ts** — Los avisos de la campana. · `notificationsEs`

### i18n/payroll

- **payroll.en.ts** — Nómina y Mi pago. · `payrollEn`
- **payroll.es.ts** — Nómina y Mi pago. · `payrollEs`

### i18n/receipt

- **receipt.en.ts** · `receiptEn`
- **receipt.es.ts** — El recibo público: lo que ve el cliente y los accesos del equipo a su enlace. · `receiptEs`

### i18n/review

- **review.en.ts** — La revisión antes de cerrar la caja o aprobar la nómina. · `reviewEn`
- **review.es.ts** — La revisión antes de cerrar la caja o aprobar la nómina. · `reviewEs`

### i18n/settings

- **branches.en.ts** — Branches: detail, per-branch settings, “All” and adding one from the header. · `branchesEn`
- **branches.es.ts** — Sucursales: su ficha, los ajustes propios de cada una, «Todas» y el alta desde la cabecera. · `branchesEs`
- **messaging.en.ts** — Messages to clients: text balance, the sent log and the preview. · `messagingEn`
- **messaging.es.ts** — Los mensajes a los clientes: el saldo de SMS, el historial y la vista previa. · `messagingEs`
- **plan.en.ts** — The shop's plan with Barberlytics: plans, payment, cards, invoices and the expired notice. · `planEn`
- **plan.es.ts** — El plan de la barbería con Barberlytics: planes, pago, tarjetas, facturas y el aviso de vencido. · `planEs`

### i18n/shell

- **account.en.ts** · `accountEn`
- **account.es.ts** — Menú, cuenta y entrada: buscador, Mi cuenta, sucursal al entrar, primeros pasos y avisos del navegador. · `accountEs`
- **brandPages.en.ts** — Brand identity, the error and permission pages, and the session check. · `brandPagesEn`
- **brandPages.es.ts** — Identidad de marca (Personalización y Ajustes), las páginas de error y de permiso, y la carga de la sesión. · `brandPagesEs`

### i18n/transactions

- **transactions.en.ts** — Transacciones y la caja: las cuentas, su detalle, las devoluciones y el cierre. · `transactionsEn`
- **transactions.es.ts** — Transacciones y la caja: las cuentas, su detalle, las devoluciones y el cierre. · `transactionsEs`

### layouts

- **AddBranchFlow.tsx** — Agregar una sucursal desde la cabecera: primero se dice que nace vacía, luego sus datos básicos (las fotos y… · `AddBranchFlowProps`, `AddBranchFlow` · piezas: ConfirmDialog, FormDrawer · usa: @/app/i18n, @/features/settings, @/lib/api
- **AgentButton.tsx** — El agente de IA en la cabecera de todas las pantallas: solo su orbe, con el nombre en el tooltip. · `AgentButton` · piezas: Button, ClipperOrb, Tooltip, TooltipContent, TooltipTrigger, useRailVisible · usa: @/app/i18n, @/lib/viewport
- **AppLayout.tsx** · `AppLayout` · piezas: AdminShell, AiSparkGlyph, BARBERLYTICS_DEFAULT_LOGO, ChatPanel, ChatProvider, ChatScreen, ChatVoiceMode, ClipperIcon, CommentsToggle, PageHeaderExtrasProvider, RailAgentProvider, ShellMenuRow, useComments · usa: @/features/access, @/features/account, @/features/auth, @/features/branches, @/features/branding, @/features/calendar, @/features/clipper, @/features/comments, @/features/feedback, @/features/legal, @/features/onboarding, @/features/personalization, @/features/plans, @/features/settings, @/features/team, @/help/HelpGuidesDrawer, @/help/content, @/i18n, @/i18n/localized, @/icons, @/icons/glyphs, @/icons/iconTypes, @/lib/api, @/lib/chat, @/lib/viewport, @/themes
- **BusinessFormats.tsx** — El formato de hora y el inicio de semana que manda en la sucursal activa (Configuración › Negocio), aplicados… · `BusinessFormats` · usa: @/features/branches, @/features/settings, @/i18n
- **EntryFlow.tsx** — Lo que se pregunta al entrar, de a una cosa: a quien trabaja en varias sucursales, en cuál está hoy; a una cu… · `EntryFlow` · piezas: Avatar, AvatarFallback, AvatarImage, Button, ModalShell, SelectableRow, Text · usa: @/app/i18n, @/features/access, @/features/auth, @/features/branches, @/features/onboarding, @/features/plans, @/features/settings

- **lazyPages.ts** — Cada pantalla se carga en diferido: el primer render solo trae el shell. · `DashboardPage`, `CalendarPage`, `CampaignsPage`, `CampaignPage`, `BookPage`, `FollowUpsPage`, `RetentionPage`, `BarbersPage`, `RetentionRedirect`, `LoyaltySummaryPage`, `LoyaltyMomentsPage`, `SatisfactionPage`, `BookProfilePage`, `ServicesPage`, `ServiceProfilePage`, `ServiceOrderPage`, `ProductsPage`, `ProductProfilePage`, `TransactionsPage`, `ExpensesPage`, `PayrollPage`, `MyPayPage`, `MyPortfolioPage`, `MemberProfilePage`, `MemberWizardPage`, `WorkHoursPage`, `LevelsPage`, `BarberOrderPage`, `LineupPage`, `AbsencesPage`, `MetricsPage`, `TeamHomePage`, `DocsApp`, `BookingPage`, `LegalPage`, `TurnBoardPage`, `KioskPage`, `ConfirmAppointmentPage`, `DepositPayPage`, `HelpApp`, `SettingsPage`, `SettingsSectionPage`, `SectionPlaceholderPage`, `PublicReceiptPage`, `PlansPage`, `PlanPaymentPage`, `InvoicePage`, `PayslipPage`, `PayrollReportPage`, `IncomeCertificatePage`
- **navigation.ts** — El árbol con los rótulos ya traducidos. · `buildAppNavigation`, `withSettings`, `APP_NAVIGATION`, `findActiveNavId`, `showsLegalFooter` · usa: @/features/access, @/features/settings, @/icons
- **notifications.ts** — Reintentar un mensaje que falló: vuelve a la cola para salir ya. · `useRetryMessage`, `useNotifications`, `useMarkNotificationsRead`, `ShellNotificationDeps`, `toShellNotifications` · llama: POST /messages/${id}/retry, GET /notifications, POST /notifications/read · usa: @/features/notifications, @/features/team, @/lib/api
- **providers.tsx** — Los providers globales, en el orden en que dependen unos de otros: la caché de datos primero, el idioma y el… · `AppProviders` · piezas: ThemaToaster, TooltipProvider, TruncationTooltip · usa: @/features/auth, @/i18n, @/lib/query, @/themes
- **router.tsx** · `router` · usa: @/features/access, @/features/auth, @/features/loyalty, @/features/sections
- **versionCheck.ts** — El archivo de arranque que publica un `index.html`: lleva su huella, así que cambia con cada versión. · `entryOf`, `useNewVersionNotice`

### pages

- **ForbiddenPage.tsx** · `ForbiddenPage` · piezas: Button, EmptyState · usa: @/app/i18n
- **NotFoundPage.tsx** · `NotFoundPage` · piezas: Button, EmptyState · usa: @/app/i18n

### search

- **PersonPhoto.tsx** — La foto de una persona en un resultado, con las medidas del recuadro de los demás: los nombres quedan alinead… · `PersonPhoto` · piezas: Avatar, AvatarFallback, AvatarImage, initialsOf
- **appSearch.ts** — El buscador de la aplicación: el mismo motor de texto de la documentación (raíces, sinónimos, palabras a medi… · `AppSearchGroup`, `AppSearchDoc`, `AppSearchHelp`, `AppSearchInput`, `AppSearch`, `isQuestion`, `createAppSearch` · usa: @/lib/help, @/lib/search
- **appSearchDocs.tsx** — Las pantallas del menú de quien mira, las que cuelgan de ellas, toda la configuración y el centro de ayuda. · `SearchContext`, `screenDocs`, `settingDocs`, `customerDocs`, `teamDocs`, `serviceDocs`, `productDocs` · usa: @/features/access, @/features/customers, @/features/customers2, @/features/loyalty, @/features/products, @/features/services, @/features/team, @/i18n, @/icons
- **searchWords.ts** — Cómo le dice la gente a cada pantalla y a cada ajuste. · `SCREEN_WORDS`, `SETTING_WORDS`, `SHOP_SYNONYMS`, `ACTION_WORDS`, `KIND_WORDS`
- **useAppSearch.tsx** — El buscador de la cabecera. · `useAppSearch` · usa: @/features/access, @/features/calendar, @/features/customers2, @/features/products, @/features/services, @/features/team, @/help/content, @/i18n, @/icons, @/lib/help
- **useAppointmentSearch.tsx** — Las citas en el buscador de la cabecera, con el mismo motor de la agenda: por cliente, celular, barbero, serv… · `AppointmentSearch`, `useAppointmentSearch` · piezas: calendarLocale · usa: @/features/access, @/features/calendar, @/i18n
- **useSearchShortcut.ts** — Además de ⌘K, una sola tecla abre el buscador cuando nadie está escribiendo. · `useSearchShortcut` · piezas: openGlobalSearch · usa: @/lib/letterShortcut

## Dominios · `src/features`

Una carpeta por dominio: pantalla, tipos, api, queries.

### access

- **AccessContext.tsx** — Lo monta el layout de la app con el rol efectivo (el propio o el de «Ver como»). · `AccessProvider`, `RequireArea`, `RoleHome`
- **access.ts** — Todo lo de la sucursal o solo lo suyo (su columna, sus clientes, sus cifras). · `AccessScope`, `AccessMember`, `Access`, `TEAM_ROLES`, `isBarberRole`, `ROLE_HOME`, `teamRoleFromSession`, `canViewAs`, `DEMO_MEMBER`, `buildAccess`, `AccessArea`, `canOpen` · usa: @/features/team
- **mobileTabs.ts** — Las pestañas de abajo en el teléfono: la app de iOS y Android y la web por debajo de 1024 px calculan las mis… · `MobileTabId`, `MobileTab`, `MOBILE_TABS`, `hasOwnTab`, `MAX_MOBILE_TABS`, `mobileTabsFor`, `MoreEntry`, `moreEntriesFor` · usa: @/features/team, @/i18n/localized
- **useAccess.ts** · `AccessContext`, `useAccess`
- **viewAs.ts** · `readViewAs`, `writeViewAs` · usa: @/features/team

### account

- **AccountDataCard.tsx** — Los datos de quien entró, solo para leer: los cambia quien administra el equipo. · `AccountDataCard` · piezas: Button · usa: @/app/i18n, @/features/auth, @/features/settings, @/features/team
- **BrowserNoticesCard.tsx** — Encender los avisos en este navegador; si no se puede, dice por qué. · `BrowserNoticesCard` · usa: @/app/i18n, @/features/settings, @/lib/api
- **CalendarFeedCard.tsx** — La agenda propia en Google, Apple u Outlook, por un enlace secreto que se puede apagar. · `CalendarFeedCard` · piezas: Button, ConfirmDialog, Field, Input, LoadingRegion, SkeletonForm, Text · usa: @/app/i18n, @/features/settings, @/icons/glyphs, @/lib/api, @/lib/copyText
- **accountApi.ts** — Apple y el resto del sistema abren `webcal://`; Google lo recibe por su propia página. · `CalendarFeed`, `useCalendarFeed`, `useCalendarFeedActions`, `appleCalendarUrl`, `googleCalendarUrl`, `pushApi` · llama: GET /me/calendar-feed, POST /me/calendar-feed, DELETE /me/calendar-feed, POST /me/push-devices, DELETE /me/push-devices/${encodeURIComponent(id)} · usa: @/lib/api
- **browserNotices.ts** — Si esta persona los tiene encendidos aquí. · `NoticeSupport`, `noticeSupport`, `useBrowserNotices`, `turnOnNotices`, `turnOffNotices`, `releaseDevice`, `playNoticeSound`, `BrowserNotice`, `freshNotices`, `useAnnounceNotices` · usa: @/features/auth
- **useAccountLanguage.ts** — El idioma viaja con la cuenta: al entrar se pone el guardado y, cuando la persona lo cambia (en Mi cuenta o e… · `useAccountLanguage` · usa: @/app/i18n, @/features/auth, @/i18n

### auth

- **AuthProvider.tsx** — Sesión de la aplicación. · `AuthProviderProps`, `AuthProvider` · usa: @/lib/api
- **ChangeNumberPanel.tsx** — Cambiar el celular con el que se entra, desde el enlace del correo. · `ChangeNumberPanelProps`, `ChangeNumberPanel` · piezas: Button, Heading, Label, PhoneInput, Text · usa: @/app/i18n, @/icons, @/icons/glyphs, @/lib/api
- **CompanyPanel.tsx** — Quien trabaja en más de una barbería elige a cuál entra; solo al iniciar sesión. · `CompanyPanel` · piezas: Avatar, AvatarFallback, AvatarImage, Badge, Button, Heading, SelectableRow, Text · usa: @/app/i18n, @/features/team, @/icons, @/icons/glyphs, @/lib/api
- **LockedPanel.tsx** — Tras varios códigos fallidos seguidos el celular queda bloqueado un rato (crece si se repite). · `LockedPanelProps`, `LockedPanel` · piezas: Alert, AlertDescription, AlertTitle, Button, Heading, InputOtp, Label, Text · usa: @/app/i18n, @/icons, @/icons/glyphs, @/lib/api
- **LoginForm.tsx** · `LoginFormProps`, `LoginForm` · piezas: Alert, AlertDescription, AlertTitle, Button, Field, Heading, Input, InputOtp, Label, PhoneInput, Separator, Text · usa: @/app/i18n, @/icons, @/icons/glyphs, @/lib/api
- **LoginHeroImage.tsx** — La foto de portada del login, servida desde `public/`. · `LOGIN_HERO_IMAGE`, `LoginHeroImage`
- **LoginPage.tsx** — Entrada a la aplicación en dos mitades. · `LoginPage` · piezas: BarberlyticsLogo, Enter, Foil, Grain, HairCanvas, Halo, Heading, Text, Vignette · usa: @/app/i18n, @/i18n, @/lib/utils, @/themes
- **PasswordStep.tsx** — Recepción entra con la contraseña de su ficha. · `PasswordStepProps`, `PasswordStep` · piezas: Button, Field, Heading, Input, Text · usa: @/app/i18n, @/icons, @/icons/glyphs
- **RecoveryPanel.tsx** — Olvidé mi número: se escribe el correo registrado y el celular llega allí. · `RecoveryPanelProps`, `RecoveryPanel` · piezas: Alert, AlertDescription, AlertTitle, Button, Heading, Input, Label, Separator, Text · usa: @/app/i18n, @/icons, @/icons/glyphs, @/lib/api
- **RequireAuth.tsx** — Guarda de ruta. · `RequireAuthProps`, `RequireAuth` · usa: @/app/components, @/app/i18n
- **SignupPanel.tsx** · `SignupPanelProps`, `SignupPanel` · piezas: Button, Checkbox, Heading, Input, NumberField, PHONE_COUNTRIES, PhoneInput, Select, SelectContent, SelectItem, SelectTrigger, SelectValue, Text · usa: @/app/i18n, @/features/branches, @/features/legal, @/features/settings, @/icons, @/icons/glyphs, @/lib/api
- **StepUpHost.tsx** — El diálogo que pide el código cuando el servidor responde `step_up_required`. · `StepUpHost` · piezas: Alert, AlertDescription, Button, Field, Input, ModalShell · usa: @/app/i18n, @/lib/api
- **SupportTicketPanel.tsx** — De dónde viene la persona: prellena lo que ya se sabe. · `TicketContext`, `SupportTicketPanelProps`, `SupportTicketPanel` · piezas: Button, Heading, Input, PhoneInput, Text, Textarea · usa: @/app/i18n, @/icons, @/icons/glyphs, @/lib/api
- **api.ts** · `authApi` · llama: POST /auth/otp/request, POST /auth/otp/verify, POST /auth/password/verify, POST /auth/change-number/${encodeURIComponent(token)}, POST /me/company, POST /me/profile, PUT /me/language, DELETE /me/import-offer, POST /auth/sessions/revoke-others, POST /auth/oauth, GET /auth/me, POST /auth/logout, POST /auth/recovery/request, GET /auth/backup-email, POST /auth/backup-email, POST /auth/backup-email/verify, DELETE /auth/backup-email, POST /auth/signup, POST /auth/signup/code, POST /auth/unlock/request, POST /auth/unlock/verify, POST /support/tickets · usa: @/features/legal, @/lib/api
- **authContext.ts** · `AuthContextValue`, `AuthContext`
- **authErrors.ts** — Pinta en su campo los errores `fields` del servidor. · `applyServerFieldErrors` · usa: @/lib/api
- **authFailure.ts** — El backend bloquea un celular tras varios intentos fallidos con `429` + `details.reason: "locked"`. · `isLockedError`, `attemptsLeftFrom`, `retryAfterFrom` · usa: @/lib/api
- **authFormParts.tsx** — Etiqueta, control y mensaje de error enlazados por `id`. · `FieldControlProps`, `AuthField`, `FormErrorAlert`, `BackButton` · piezas: Alert, AlertDescription, AlertTitle, Button, Label, Text · usa: @/icons, @/icons/glyphs
- **backupEmailQueries.ts** — El correo de respaldo de quien tiene la sesión. · `backupEmailKeys`, `useBackupEmailQuery`, `useBackupEmailMutations`
- **device.ts** — «Chrome en macOS», a partir del agente del navegador. · `deviceLabel`, `deviceInfo`
- **entry.ts** — Lo que se muestra solo al entrar, no al recargar: elegir la sucursal, la bienvenida de una cuenta nueva y ofr… · `EntryMark`, `markEntry`, `readEntry`, `clearEntry`
- **loginMethod.ts** — Con qué se identifica esta persona al entrar: se elige una vez y el navegador lo recuerda. · `LoginMethod`, `readLoginMethod`, `rememberLoginMethod`
- **phoneLabel.ts** — «+573001234567» → «+57 300 123 4567», para decir a qué número se envió el código. · `describePhone` · piezas: formatNational, parseE164
- **providers.ts** — Pide al proveedor (Google Identity Services, MSAL para Outlook) la credencial con la que el backend abre la s… · `requestProviderCredential` · usa: @/lib/api
- **stepUp.ts** · `stepUpToken`, `clearStepUp`, `stepUpApi` · llama: POST /auth/step-up/request, POST /auth/step-up/verify · usa: @/lib/api
- **timezones.ts** — Zonas IANA de cada país que ofrece `PhoneInput`; la primera es la más poblada. · `COUNTRY_TIMEZONES`, `describeTimezone`, `timezonesFor`
- **tokenStorage.ts** — Dónde vive el token de acceso en el navegador. · `TokenStorage`, `sessionTokenStorage`, `createMemoryTokenStorage`
- **types.ts** — Celular en E.164 tal como lo emite `PhoneInput`, completo según el país: un celular de Colombia tiene 10 dígi… · `userRoleSchema`, `UserRole`, `phoneSchema`, `authUserSchema`, `AuthUser`, `accountCompanySchema`, `AccountCompany`, `sessionSchema`, `Session`, `otpChannelSchema`, `OtpChannel`, `otpRequestSchema`, `OtpRequest`, `OTP_LENGTH`, `otpVerifySchema`, `OtpVerify`, `EmailOtpRequest`, `EmailOtpVerify`, `PasswordLogin`, `authProviderSchema`, `AuthProvider`, `recoveryRequestSchema`, `RecoveryRequest`, `signupRequestSchema`, `SignupRequest`, `SignupPlan`, `signupSetupSchema`, `SignupSetup`, `signupResultSchema`, `SignupResult`, `backupEmailSchema`, `BackupEmail`, `backupEmailRequestSchema`, `BackupEmailRequest`, `backupEmailVerifySchema`, `BackupEmailVerify`, `ticketReasonSchema`, `TicketReason`, `supportTicketSchema`, `SupportTicketRequest`, `supportTicketResponseSchema`, `SupportTicketResponse`, `AuthStatus` · piezas: parseE164
- **useAuth.ts** — El usuario autenticado; lanza si se usa fuera de una ruta protegida. · `useAuth`, `useCurrentUser`
- **useCountdown.ts** — Una cuenta regresiva en segundos: `start(n)` la arranca (desde un evento, nunca al pintar) y `left` dice cuán… · `useCountdown`, `formatCountdown`

### barber

- **MyPortfolioPage.tsx** — «Mi cartera» (docs/BARBERO_VISTA.md, fase 1): el barbero ve sus clientes como un ciclo —cuántos llegan a cada… · `MyPortfolioPage` · piezas: Button, CompositionDonut, DrawerShell, EmptyState, JourneyLoop, ListItem, ListItemGroup, LoadingRegion, MetricCard, PageHeader, Skeleton, SkeletonChartArea, SkeletonList · usa: @/app/i18n, @/features/access, @/features/customers, @/features/customers2, @/i18n, @/icons/glyphs, @/lib/query, @/lib/viewport
- **portfolioModel.ts** — Las cuentas de «Mi cartera», sin JSX: el camino de sus clientes por etapas (con la etapa donde más se le pier… · `RETURNED_ORDER`, `PathStep`, `pathOf`, `ScoreRow`, `scorecardOf`, `activeShareOf` · usa: @/features/customers2
- **portfolioTypes.ts** · `portfolioSchema`, `Portfolio` · usa: @/features/customers2
- **queries.ts** — La cartera del barbero que entró; con `barberId` (dueño o administrador), la de ese barbero. · `usePortfolioQuery` · llama: GET /customers-v2/portfolio${barberId ? `?barbero=${encodeURIComponent(barberId)}` : ""} · usa: @/lib/api

### booking

- **BookingAppearance.tsx** — Las páginas que ve el cliente fuera de la reserva (confirmar la cita, pagar el anticipo), con su apariencia. · `BookingAppearance` · usa: @/app/i18n, @/i18n
- **BookingFlow.tsx** · `BookingFlowProps`, `BookingFlow` · piezas: Grain, Halo, PortalContainerProvider, ThemaToaster · usa: @/app/i18n, @/lib/query, @/lib/utils
- **BookingPage.tsx** — «Agendamiento online»: la reserva que ve el cliente de la barbería. · `BookingPage` · piezas: Badge, Button, CommentLayer, CommentsPanel, CommentsProvider, CommentsToggle, Grain, SegmentedControl, Text · usa: @/app/i18n, @/i18n, @/icons, @/icons/glyphs, @/lib/comments, @/themes
- **ConfirmAppointmentPage.tsx** — Lo ve el cliente: con la apariencia y el idioma que eligió la barbería para la reserva. · `ConfirmAppointmentPage` · llama: POST /booking/confirm · piezas: EmptyState, Text · usa: @/app/i18n, @/i18n, @/icons/glyphs, @/lib/api
- **DepositPayPage.tsx** — Lo ve el cliente: con la apariencia y el idioma que eligió la barbería para la reserva. · `DepositPayPage` · piezas: Button, EmptyState, Heading, Spinner, Text · usa: @/app/i18n, @/features/calendar, @/i18n, @/icons/glyphs, @/lib/api
- **api.ts** — Contrato de la reserva en línea; ver docs/API_CONTRACT.md. · `bookingApi` · llama: GET /booking/shop, GET /booking/branches/${branchId}, GET /booking/catalog, GET /booking/availability, GET /booking/alternatives, GET /booking/earliest, POST /booking/waitlist, DELETE /booking/waitlist/${id}, GET /booking/me/suggestion, POST /booking/customers, PATCH /booking/me/cards/${id}, DELETE /booking/me/cards/${id}, POST /booking/promo, POST /booking/reservations, POST /booking/phone/check, POST /booking/otp/request, POST /booking/otp/verify, GET /booking/me/appointments, PATCH /booking/appointments/${id}, GET /booking/barbers/${barberId}/reviews, POST /booking/appointments/${id}/review, POST /booking/events, GET /booking/funnel, POST /booking/packages/buy, POST /booking/gift-cards/check, POST /booking/gift-cards, POST /booking/appointments/${id}/repeat, POST /booking/appointments/${id}/cancel, POST /booking/reservations/${reservationId}/details, POST /booking/reservations/${reservationId}/receipt · usa: @/lib/api
- **bookingFormat.ts** — Una fecha como «AAAA-MM-DDTHH:mm». · `dayKeyOf`, `toStart`, `parseStart`, `clockMinutes`, `BookingFormatters`, `useBookingFormat`, `buildIcs`, `CalendarProvider`, `calendarUrl`, `downloadIcs`, `initialsOf`, `isTodayOver`, `firstBookableDay`, `isSameDayAs`, `formatPhone`, `DayHours`, `OpenState`, `openStateOf`, `WEEK_ORDER` · usa: @/i18n, @/lib/time
- **bookingState.ts** — El recorrido de la reserva como datos: en qué paso está, quién reserva, la cita que se está armando y las que… · `BookingStep`, `BookingPerson`, `DraftItem`, `WaitlistEntry`, `BookingState`, `PendingProfile`, `BookingAction`, `initialBookingState`, `previousPartIndex`, `needsCardBuyer`, `bookingReducer`, `PROGRESS_STEPS`, `ProgressStep`, `progressSteps`, `progressIndex`, `personName`, `defaultBranchId`
- **funnel.ts** — Dónde se abre la reserva: el enlace público, el widget en su sitio o la vista previa del panel. · `BookingSurface`, `BookingUtm`, `utmFrom`, `useFunnelTracking`
- **pricing.ts** — Los cupones con los que nace la demo; la barbería crea los suyos en Configuración › Cupones. · `TipKind`, `TipOption`, `Promo`, `PROMOS`, `OwnedPackageLike`, `coverByPackages`, `PromoProblem`, `PromoContext`, `normalizePromoCode`, `findPromo`, `promoDiscount`, `tipAmount`, `CardFeeRule`, `TotalsInput`, `Totals`, `chargesCardFee`, `computeTotals`, `depositOf`, `feeLabel`, `CancellationInput`, `CancellationTerms`, `cancellationTerms`, `renderPolicy`, `Surge`, `withSurge` · usa: @/features/branches, @/lib/richText
- **queries.ts** — Claves jerárquicas: reservar o cancelar invalida la disponibilidad y «Mis citas» sin tocar el catálogo. · `bookingKeys`, `CODE_REUSE_MS`, `useBookingShopQuery`, `useBranchDetailQuery`, `useBookingCatalogQuery`, `AvailabilityParams`, `useAvailabilityQuery`, `useAlternativesQuery`, `useEarliestQuery`, `useJoinWaitlistMutation`, `useLeaveWaitlistMutation`, `useVisitSuggestionQuery`, `useCheckPhoneMutation`, `useRequestCodeMutation`, `useRecentCode`, `useVerifyCodeMutation`, `useCreateCustomerMutation`, `useUpdateCardMutation`, `useRemoveCardMutation`, `useReserveMutation`, `useRepeatMutation`, `useBarberReviewsQuery`, `useReviewMutation`, `useBuyPackageMutation`, `useBuyGiftMutation`, `useBookingFunnelQuery`, `useMyAppointmentsQuery`, `useRescheduleMutation`, `useCancelMutation`, `useReservationDetailsMutation`, `useSendReceiptMutation`
- **rebookLink.ts** — El enlace para que el cliente reagende él mismo: la barbería se lo manda desde la agenda (por SMS o correo) c… · `RebookPrefill`, `buildRebookLink`, `readRebookLink`, `prefillAsLastVisit`
- **types.ts** — El contrato de la reserva en línea (docs/API_CONTRACT.md, «Reserva en línea»). · `tipOptionSchema`, `bookingRulesSchema`, `bookingBranchSchema`, `BookingBranch`, `bookingShopSchema`, `BookingShop`, `branchDetailSchema`, `BranchDetail`, `bookingServiceSchema`, `BookingService`, `bookingBarberSchema`, `BookingBarber`, `bookingProductSchema`, `BookingProduct`, `surgeSchema`, `bookingCatalogSchema`, `BookingCatalog`, `bookingGuestSchema`, `BookingGuest`, `lastVisitSchema`, `LastVisit`, `savedCardSchema`, `SavedCard`, `SavedCardInput`, `ownedPackageSchema`, `OwnedPackage`, `bookingCustomerSchema`, `BookingCustomer`, `visitSuggestionSchema`, `VisitSuggestion`, `suggestionResponseSchema`, `phoneCheckSchema`, `PhoneCheck`, `otpSentSchema`, `OtpSent`, `slotSchema`, `Slot`, `availabilitySchema`, `Availability`, `alternativeSchema`, `Alternative`, `alternativesSchema`, `Alternatives`, `earliestSchema`, `Earliest`, `barberReviewSchema`, `BarberReview`, `barberReviewsSchema`, `reviewSavedSchema`, `packagePurchasedSchema`, `PackagePurchased`, `PackagePurchaseInput`, `giftCheckSchema`, `GiftCheck`, `giftPurchasedSchema`, `GiftPurchased`, `GiftPurchaseInput`, `funnelSchema`, `BookingFunnel`, `waitlistWindowSchema`, `WaitlistWindow`, `waitlistJoinedSchema`, `WaitlistJoined`, `WaitlistInput`, `bookedStatusSchema`, `BookedStatus`, `bookedAppointmentSchema`, `BookedAppointment`, `repeatResultSchema`, `RepeatResult`, `totalsSchema`, `payMethodSchema`, `PayMethod`, `reservationSchema`, `Reservation`, `myAppointmentsSchema`, `MyAppointments`, `otpVerifySchema`, `OtpVerify`, `cancelResultSchema`, `CancelResult`, `receiptSentSchema`, `ReceiptSent`, `NewCustomerInput`, `ReservationItemInput`, `ReservationInput`, `RescheduleInput` · usa: @/features/payments, @/features/settings, @/lib/booking
- **useBookingAppearance.ts** — Pone la apariencia que eligió la barbería para la reserva (Configuración › Reserva online › Apariencia): fuer… · `useBookingAppearance` · usa: @/i18n, @/lib/booking, @/themes
- **useBookingEngine.ts** — El motor de la reserva, sin interfaz: la barbería, el catálogo de la sede, el estado (quién reserva, el carri… · `useBookingEngine`
- **useBookingTotals.ts** — Lo que vale una cita: con barbero elegido (o, sin preferencia, el que la agenda asigna a esa hora), su precio… · `itemPrice`, `fromPrice`, `itemDuration`, `packageCoverage`, `activeBranch`, `shopAt`, `useBookingTotals`, `DraftOrderLine`, `draftOrderLines` · usa: @/features/branches
- **versions.ts** — Las maneras de reservar que se pueden ver en la vista previa. · `BookingVersion`, `BOOKING_VERSIONS`, `isBookingVersion`, `HIDDEN_BOOKING_VERSIONS`, `DEFAULT_BOOKING_VERSION`, `isOfferedBookingVersion`
- **visit.ts** — Quién va a la cita: una misma persona no puede estar en dos sillas a la vez. · `personKey`, `BusyRange`, `busyRanges`, `overlapsBusy`, `CartGroup`, `cartGroups`, `visitPartOf`

### booking/comments

- **ReviewerNameDialog.tsx** — Se pide una vez, al abrir los comentarios: es la firma de lo que esa persona escribe en la hoja. · `ReviewerNameDialog` · piezas: Button, Field, Input, ModalShell · usa: @/app/i18n
- **commentEvents.ts** — Los comentarios de revisión se guardan como un registro de acciones, no como el estado final: cada comentario… · `COMMENT_ACTIONS`, `CommentAction`, `MAX_COMMENT_BODY`, `commentEventSchema`, `CommentEvent`, `commentEventsRequestSchema`, `reduceEvents`, `CommentActor`, `newEventId`, `diffThreads`, `FreshThreads`, `freshThreadIds`
- **useSharedComments.ts** — Quién comenta. · `MAX_REVIEWER_NAME`, `useReviewer`, `useSharedComments`

### booking/flow

- **AddCard.tsx** — Las tarjetas que suman algo a la reserva («Agregar otra cita», «Agregar productos»): secundarias, sin botón,… · `AddCard` · piezas: ActionTile, IconTile · usa: @/icons
- **AgendaCover.tsx** — La portada de la reserva: `CoverHero` del sistema con la foto de la barbería y el ancho de columna de los pas… · `AgendaCover`, `AgendaCoverTitle` · piezas: CoverHero, CoverTitle
- **AlternativeBarbers.tsx** — Cuando el barbero elegido no tiene horas ese día: otros que hacen los mismos servicios, ordenados por cuánto… · `AlternativeBarbers` · piezas: Avatar, AvatarFallback, AvatarImage, Badge, Button, Heading, Text · usa: @/app/i18n, @/icons, @/lib/utils
- **AppointmentCard.tsx** — Una cita como la lee el cliente, la misma en el resumen, en la confirmación y en «Mis citas». · `AppointmentCardData`, `AppointmentCard` · piezas: Avatar, AvatarFallback, AvatarImage, Button, IconTile, Text · usa: @/app/i18n, @/icons, @/lib/utils
- **AppointmentDetailSheet.tsx** — «Ver detalle»: la cita como una ficha — el día grande, la hora de inicio a fin, y debajo qué, con quién, para… · `AppointmentDetailSheet` · piezas: Avatar, AvatarFallback, AvatarImage, Badge, Button, Heading, IconTile, Text · usa: @/app/i18n, @/icons
- **BarberProfileDrawer.tsx** — El perfil de un barbero: quién es, sus trabajos y lo que cobra por cada servicio. · `BarberProfileDrawer`, `BarberAvatar`, `BarberProfileBody` · piezas: Avatar, AvatarFallback, AvatarImage, Button, Chip, Heading, Rating, Text · usa: @/app/i18n, @/icons
- **BookingContext.ts** — Lo que comparten los pasos de la reserva: el estado, la barbería, el catálogo de la sede elegida, los formato… · `BookingLayout`, `BookingFlowValue`, `BookingFlowProvider`, `useBookingFlow`
- **BookingHeader.tsx** — La cabecera de la reserva: quién es la barbería (solo la marca, sin la sede), volver y cuánto falta. · `BookingHeader` · piezas: Button, Progress, Text · usa: @/app/i18n, @/icons, @/lib/utils
- **BookingOverlay.tsx** — Las ventanas de la reserva (elegir sede, barbero o servicios, el perfil de un barbero, los productos, cambiar… · `BookingOverlayProps`, `BookingOverlay` · piezas: Dialog, DialogContent, DialogDescription, DialogTitle, DrawerShell · usa: @/lib/utils
- **BookingSheet.tsx** — Las decisiones cortas de la reserva (cambiar de sede, para quién es, cancelar, enviar el recibo): en celular,… · `BookingSheet`
- **BookingSkeletons.tsx** — La reserva entera antes de tener la barbería: la cabecera, el título del paso y sus tarjetas. · `ServiceCardsSkeleton`, `BookingFlowSkeleton`, `AppointmentCardsSkeleton`, `WelcomeSkeleton`, `TimeWindowsSkeleton`, `BarberOffersSkeleton`, `PickerFieldSkeleton`, `BranchProfileSkeleton`, `SiteServicesSkeleton`, `SiteTeamSkeleton`, `NoticeCardSkeleton` · piezas: LoadingRegion, Skeleton · usa: @/i18n, @/lib/utils
- **BookingSummaryAside.tsx** — En monitor, la reserva que se va armando queda a la derecha todo el tiempo: la sede, cada cita y el total. · `BookingSummaryAside` · piezas: Heading, IconTile, NumberField, Text · usa: @/app/i18n, @/icons
- **BranchChange.tsx** — La sede de la reserva, en el resumen: dónde será y un botón para cambiarla. · `BranchChange` · piezas: Alert, AlertDescription, Button, IconTile, OptionTile, Text · usa: @/app/i18n, @/icons
- **BranchProfileSheet.tsx** — El perfil de una sede, para decidir dónde reservar: fotos, si está abierta ahora, cómo llegar, el horario de… · `BranchProfileSheet`, `BranchProfileBody` · piezas: Alert, AlertDescription, Avatar, AvatarFallback, AvatarImage, Badge, Button, Heading, IconTile, Text · usa: @/app/i18n, @/icons, @/lib/utils
- **CalendarSheet.tsx** — «Agregar al calendario»: se elige cuál. · `CalendarSheet` · piezas: Chip, IconTile, ListItem, ListItemGroup, Text · usa: @/app/i18n, @/icons
- **CancelDialog.tsx** — Cancelar, con las cuentas a la vista antes de confirmar: si todavía es gratis, hasta cuándo; si no, cuánto se… · `CancelDialog` · piezas: Alert, AlertDescription, Button, OptionTile, Spinner, Text · usa: @/app/i18n, @/icons, @/icons/glyphs, @/lib/api
- **CardBrandMark.tsx** — La marca de la red como se reconoce de un vistazo: el nombre en su estilo o, en Mastercard, los dos círculos. · `CardBrandMark`, `CardBrandTile` · usa: @/lib/utils
- **CardForm.tsx** — Una tarjeta nueva: la tarjeta dibujada arriba refleja lo que se escribe y marca dónde va cada dato (el CVC la… · `CardForm` · piezas: Checkbox, Field, Input, Text · usa: @/app/i18n, @/lib/utils
- **CardPreview.tsx** — La tarjeta dibujada mientras se escribe, como en las apps de pago: el número se va llenando, se reconoce la m… · `CardField`, `CardPreview` · usa: @/app/i18n, @/lib/utils
- **ChatTrigger.tsx** — «Agenda con Clipper»: el botón de IA (secundario) de la primera pantalla que lleva a Clipper con la voz ya ab… · `ChatTrigger` · piezas: AIButton · usa: @/app/i18n
- **CheckoutRecap.tsx** — En el cierre, los productos que se lleva: junto a la cita, en la parte de arriba del panel. · `CheckoutProducts`, `CheckoutSummary`, `OrderEstimate` · piezas: Text · usa: @/app/i18n, @/icons
- **ConfirmedActions.tsx** — Lo que se hace con la cita ya confirmada: enviar el recibo, agregarla al calendario, dejarla fija y ver su de… · `ConfirmedActions` · piezas: ActionTile, IconTile · usa: @/app/i18n, @/icons
- **ConfirmedBarberNote.tsx** — Nota y foto para el barbero, ya con la cita confirmada: se escriben aquí y se mandan a la reserva. · `ConfirmedBarberNote` · piezas: Button, Field, Text, Textarea · usa: @/app/i18n, @/icons
- **ConsentFields.tsx** — El permiso de promociones y el aviso de privacidad con el texto del país de la sede: la casilla empieza sin m… · `ConsentFieldsProps`, `ConsentFields` · piezas: Checkbox, Collapsible, CollapsibleContent, CollapsibleTrigger, Label, Text · usa: @/app/i18n, @/icons, @/icons/glyphs, @/lib/utils
- **EarliestSlot.tsx** — «Lo antes posible»: deshabilitado por requerimiento de diseño. · `EarliestSlot`
- **GalleryViewer.tsx** — La galería a pantalla completa: la foto ocupa el dispositivo, se pasa con el dedo (o con las flechas y el tec… · `GalleryViewer` · piezas: Button, Carousel, CarouselContent, CarouselItem, Dialog, DialogContent, DialogDescription, DialogTitle, Text · usa: @/app/i18n, @/icons, @/lib/utils
- **GiftCardField.tsx** — Usar una tarjeta de regalo: se valida el código en el servidor y su saldo paga primero. · `GiftCardField` · piezas: Button, Chip, Field, Input, Text · usa: @/app/i18n, @/lib/api
- **HeldCards.tsx** — Las citas ya apartadas, cada una en su tarjeta (y su «Editar»): la hoja de «las que ya apartaste» (Agenda y P… · `HeldCards` · piezas: Button · usa: @/app/i18n, @/icons
- **InPlaceIdentity.tsx** — El celular y la ficha (`AgendaIdentity`, sin código salvo el número bloqueado) resueltos en su sitio o dentro… · `InPlaceIdentity`
- **ManageSignIn.tsx** — Entrar a «Mis citas»: el celular y un código por SMS. · `ManageSignIn` · piezas: Button, Field, InputOtp, PhoneInput, Spinner, Text · usa: @/app/i18n, @/lib/api
- **MembershipPerk.tsx** — La membresía del cliente, en el pago: cada tantas visitas gana un servicio de cortesía. · `MembershipPerk` · piezas: ProgressRing, Switch, Text · usa: @/app/i18n, @/icons, @/lib/utils
- **NewCardSheet.tsx** — Agregar una tarjeta en su propia hoja, como el catálogo de productos o el perfil del barbero: la tarjeta dibu… · `NewCardSheet` · piezas: Button · usa: @/app/i18n, @/icons
- **NextToPart.tsx** — Al separar un servicio, lo natural es encadenarlo: justo después (o justo antes) de la otra parte de la visit… · `NextToPart` · piezas: Button, IconTile, Text · usa: @/app/i18n, @/icons
- **OrderSummary.tsx** — «Tu orden»: lo comprado, el descuento, el impuesto, la propina, los cargos (recargo por tarjeta) y el total,… · `OrderLine`, `OrderSummary` · piezas: Separator, Text · usa: @/app/i18n
- **PackagesToggle.tsx** — En el pago: si sus paquetes cubren algo de esta reserva, lo dice y deja usarlos o guardarlos para otra vez. · `PackagesToggle` · piezas: Switch, Text · usa: @/app/i18n, @/icons
- **PayIdentity.tsx** — El código: llega solo al celular que escribió en la portada. · `CodeGate`, `PayIdentity`, `CardBuyerIdentity` · piezas: Button, Field, InputOtp, PhoneInput, Spinner, Text · usa: @/app/i18n, @/icons, @/lib/api
- **PaymentPanel.tsx** — El botón que cobra: dice exactamente lo que va a pasar («Pagar $64»). · `PayButton`, `PaymentPanel`, `PaymentSheets` · piezas: Alert, AlertDescription, AlertTitle, Button, Heading, ModalShell, OptionTile, Spinner, Text · usa: @/app/i18n, @/icons, @/lib/api, @/lib/utils
- **PersonPicker.tsx** — La hoja de «¿Para quién más?»: la gente ya ligada a su perfil (su hijo, su pareja, un amigo que trajo antes)… · `PersonSheet`, `PersonPicker` · piezas: Avatar, AvatarFallback, Button, Chip, Field, Heading, Input, ListItem, ListItemGroup, Text · usa: @/app/i18n, @/icons
- **PhotoStrip.tsx** — Una tira de fotos que se recorre arrastrando —con el dedo o con el mouse— o con las flechas, sin tener que ab… · `PhotoStrip` · piezas: Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious · usa: @/app/i18n, @/icons, @/lib/utils
- **PickedProducts.tsx** — Lo que ya va en la reserva, se haya sumado desde el carrusel o desde el catálogo completo: una fila por produ… · `PickedProducts` · piezas: IconTile, NumberField, Text · usa: @/app/i18n, @/icons
- **ProductCard.tsx** — Un producto de la tienda, con su foto y el botón para sumarlo; ya en la reserva, el mismo hueco se vuelve un… · `ProductCard` · piezas: Button, IconTile, NumberField, Text · usa: @/app/i18n, @/icons, @/lib/utils
- **ProductCatalogDrawer.tsx** — Toda la tienda de la sede, ordenada como en el módulo de Productos: por categoría (Styling, Barba, Cuidado…),… · `ProductCatalogDrawer` · piezas: Button, Chip, EmptyState, Heading, Input, Text · usa: @/app/i18n, @/icons
- **PromoField.tsx** — El cupón: se valida en el servidor y, si aplica, queda como un chip que se puede quitar, con lo que ahorra. · `PromoField` · piezas: Button, Chip, Field, Input, Text · usa: @/app/i18n, @/lib/api
- **QuickActions.tsx** — Lo que se puede hacer además de reservar (ver tus citas, llamar, paquetes, regalar), para que no compita con… · `QuickAction`, `QuickActions` · piezas: IconTile, Text · usa: @/icons, @/lib/utils
- **ReceiptView.tsx** — El recibo de una reserva: número, lo cobrado por cita y producto, y con qué se pagó. · `ReceiptView` · piezas: Badge, Heading, Text · usa: @/app/i18n
- **ReferencePhotoField.tsx** — «Agregar foto del corte que quieres»: hasta tres imágenes de referencia que le llegan al barbero con la cita… · `ReferencePhotoField` · piezas: Button, Text · usa: @/app/i18n, @/icons
- **RepeatSheet.tsx** — «Fijar la cita»: cada cuánto y cuántas más, con las fechas que quedarían a la vista antes de confirmar (mismo… · `RepeatSheet` · piezas: Alert, AlertDescription, AlertTitle, Button, Spinner, Text · usa: @/app/i18n, @/icons, @/lib/api, @/lib/utils
- **RescheduleDrawer.tsx** — Cambiar la hora sin llamar: las horas libres para el mismo barbero (o para cualquiera, si lo prefiere) y un b… · `RescheduleDrawer` · piezas: Alert, AlertDescription, Button, Label, Spinner, Switch, Text, TimeSlotPicker · usa: @/app/i18n, @/icons, @/lib/api, @/lib/useResetOnChange
- **ReservedHairBurst.tsx** · `ReservedHairBurst` · piezas: HairBurst
- **ReviewSheet.tsx** — Calificar una cita que ya pasó: las estrellas (obligatorias) y un comentario opcional. · `ReviewSheet` · piezas: Button, Field, Rating, Textarea · usa: @/app/i18n, @/lib/api
- **SavedCardPicker.tsx** — Cómo paga con tarjeta: las que ya guardó (marca, •••• últimos 4, vence), la nueva que acaba de agregar y «Agr… · `NEW_CARD`, `SavedCardPicker` · piezas: Badge, Button, Input, Text · usa: @/app/i18n, @/icons, @/icons/glyphs, @/lib/utils
- **SavedCardSheets.tsx** — Editar una tarjeta guardada: solo el titular y el vencimiento, que es lo que la pasarela deja cambiar del tok… · `EditSavedCardSheet`, `RemoveSavedCardSheet` · piezas: Button, Field, Input, Spinner, Text · usa: @/app/i18n, @/icons, @/lib/api
- **ScheduleParts.tsx** — «¿Qué día y a qué hora?» y el día que se mira: el título del calendario, el mismo en todas las experiencias. · `ScheduleHeading`, `CallCard` · piezas: Button, IconTile, Text · usa: @/app/i18n, @/icons
- **SendReceiptDialog.tsx** — Un canal: se marca y, marcado, muestra a dónde va. · `ChannelCard`, `SendReceiptDialog` · piezas: Button, Checkbox, Field, Input, PhoneInput, Spinner, Text · usa: @/app/i18n, @/icons, @/lib/api, @/lib/useResetOnChange, @/lib/utils
- **SeparateServicesSwitch.tsx** — «Cada servicio con su barbero u hora»: con dos o más servicios, en vez de ir seguidos con el mismo barbero, c… · `SeparateServicesSwitch` · piezas: Switch, Text · usa: @/app/i18n
- **ShopBrand.tsx** — La marca de la barbería en la reserva: la misma pieza del menú lateral de la app. · `ShopBrand` · piezas: BrandSlot
- **StepLayout.tsx** — El molde de cada paso: título que dice qué se decide aquí, el contenido y un pie pegado abajo con el botón pr… · `StepLayout` · piezas: Heading, Text · usa: @/lib/utils
- **VisitGroup.tsx** — Las partes de una misma visita (un servicio separado para otro barbero u otra hora), juntas y unidas por una… · `VisitGroup` · piezas: Button, Text · usa: @/app/i18n, @/icons
- **VisitPartNote.tsx** — Al armar una parte de una visita, un `TicketCard` del sistema: qué parte es («2 de 3»), de qué servicio, qué… · `VisitPartNote` · piezas: Button, Text, TicketCard · usa: @/app/i18n, @/icons
- **WaitlistCard.tsx** — La lista de espera: siempre a mano, haya horas o no —puede que ninguna de las libres le sirva—. · `WaitlistCard` · piezas: ActionTile, Button, Heading, IconTile, SegmentedControl, Text · usa: @/app/i18n, @/icons
- **WaitlistSignIn.tsx** — La lista de espera en Paso a paso, igual que en la Agenda: sabiendo quién es, la tarjeta para apuntarse; si n… · `WaitlistSignIn` · piezas: Button · usa: @/app/i18n, @/icons
- **WindowAlternatives.tsx** — El barbero elegido tiene horas ese día, pero no en todas las franjas: en la que le falta (mañana, tarde o noc… · `WindowAlternatives` · piezas: Avatar, AvatarFallback, AvatarImage, Button, Heading, Text · usa: @/app/i18n, @/lib/utils
- **asideSlot.ts** — Lo que va al pie del cierre: con panel lateral se lleva a él (`portal`) y la página queda sin barra; sin pane… · `AsideSlotProvider`, `useAsideFooter`
- **bookingSkin.ts** — Con qué cara se pintan los pasos: «guided» (Paso a paso) o «agenda» (la de Agenda en lista: foto arriba con e… · `BookingSkin`, `BookingSkinContext`, `useBookingSkin`
- **bookingToast.ts** — Los avisos de la reserva salen dentro de su propia pantalla (el marco del celular, la tablet o el monitor de… · `BOOKING_TOASTER_ID`, `toast`
- **cardToken.ts** — La tarjeta nueva, lista para el cobro: la pasarela la convierte en token y solo eso viaja al servidor. · `newCardToken` · usa: @/app/i18n, @/features/payments
- **cardValidation.ts** — La tarjeta escrita a mano: cómo se agrupa mientras se teclea y qué le falta para poder cobrarse. · `digitsOf`, `groupCard`, `groupExpiry`, `CardBrand`, `cardBrandOf`, `brandFromName`, `cvcLengthOf`, `CardValues`, `savedCardExpiry`, `firstUsableCard`, `expiryOk`, `cardErrors`, `isCardComplete`, `isCvcComplete`
- **consentPack.ts** — El texto del consentimiento para la sede por la que entra el cliente (o la primera), en su idioma. · `useConsentPack`, `useConsentBranchId` · usa: @/features/legal, @/i18n
- **drawerFit.ts** — El drawer de abajo se limita por defecto al alto de la ventana (`100dvh`). · `DRAWER_FIT_STYLE`, `overlayKind`, `HIDE_SCROLLBAR`
- **missingData.ts** — Lo que falta para seguir, dicho en un toast, además del error en su campo. · `toastMissing`, `cardMissing` · usa: @/app/i18n
- **referencePhoto.ts** — La foto de referencia del corte, preparada en el celular antes de subirla: se reduce a 1024 px por el lado la… · `MAX_PHOTO_SIDE`, `MAX_REFERENCE_PHOTOS`, `MAX_PHOTO_CHARS`, `PHOTO_PATTERN`, `fitWithin`, `prepareReferencePhoto`
- **stepWidth.ts** — El ancho de lectura de un paso: la columna del contenido, no la de la barra del pie, que va de lado a lado. · `STEP_WIDTH`
- **usePaymentController.ts** — El cobro de la reserva, sin la pantalla alrededor: la propina, los descuentos, cómo se paga, la tarjeta y el… · `usePaymentController`, `PaymentController` · usa: @/app/i18n, @/icons/glyphs, @/lib/api
- **useSavedCardManager.tsx** — Editar y quitar tarjetas desde el selector, igual en Pagar y en Regalar: las dos hojas, qué queda elegido des… · `useSavedCardManager`
- **versionSwitch.ts** — De qué experiencia se llegó con la voz pedida, o `null`. · `SwitchToChatProvider`, `useSwitchToChat`, `requestVoiceOnArrival`, `peekVoiceOnArrival`, `clearVoiceOnArrival`
- **waitlist.ts** — El nombre de cada franja de la lista de espera, para la tarjeta y su confirmación. · `WINDOW_KEYS` · usa: @/app/i18n

### booking/preview

- **DemoHints.tsx** — Los datos para probar la demo, agrupados: los celulares de cada tipo de cliente y el código, las tarjetas, y… · `DemoHints` · piezas: Button, Popover, PopoverContent, PopoverTrigger, Text · usa: @/app/i18n, @/icons, @/lib/utils
- **DemoSite.tsx** — Un sitio de barbería de ejemplo con el widget puesto: el botón flotante abajo a la derecha abre la reserva en… · `DemoSite` · piezas: Avatar, AvatarFallback, AvatarImage, Button, Grain, Halo, Heading, IconTile, Text, agentPanelTransition · usa: @/app/i18n, @/icons, @/lib/utils
- **DeviceFrame.tsx** · `PreviewDevice`, `DeviceFrame` · piezas: Text · usa: @/icons, @/lib/utils
- **portalSlot.tsx** — Pinta `children` dentro del nodo de `usePortalNode`, esté donde esté. · `PortalContent`, `PortalSlot`
- **usePortalNode.ts** — Un nodo del DOM propio y estable: lo que se pinta en él con `createPortal` sigue en el mismo lugar del árbol… · `usePortalNode`

### booking/steps

- **BarberStep.tsx** — El barbero: «Sin preferencia» primero —es el que más horas abre— y luego cada uno con su foto, su nivel, lo q… · `BarberStep` · piezas: Alert, AlertDescription, Avatar, AvatarFallback, AvatarImage, Button, IconTile, MagicCard, SelectMark, Text · usa: @/app/i18n, @/icons, @/lib/utils
- **BlockedStep.tsx** — El número está bloqueado por la barbería: no se explica por qué, se ofrece el teléfono. · `BlockedStep` · piezas: Button, EmptyState · usa: @/app/i18n, @/icons
- **BranchStep.tsx** — La sede, con foto: se reconoce el local antes que la dirección. · `BranchStep` · piezas: Alert, AlertDescription, Button, IconTile, MagicCard, SelectMark, Text · usa: @/app/i18n, @/icons, @/lib/utils
- **ConfirmedStep.tsx** — Hecho. · `ConfirmedStep` · piezas: Badge, Button, Heading, Text · usa: @/app/i18n, @/icons, @/lib/utils
- **GiftStep.tsx** — Regalar una tarjeta: el monto, para quién (nombre y WhatsApp, a donde le llega el código) y un mensaje; se pa… · `GiftStep` · piezas: Button, Field, Heading, IconTile, Input, NumberField, PhoneInput, Spinner, Text, Textarea · usa: @/app/i18n, @/icons, @/lib/api
- **ManageStep.tsx** — «Mis citas»: lo que viene (cambiar la hora o cancelar, con la política a la vista), lo que ya pasó (volver a… · `ManageStep` · piezas: Button, EmptyState, IconTile, ListItem, ListItemGroup, Rating, StatusBadge, Text, ThemaTabs · usa: @/app/i18n, @/icons
- **PackagesStep.tsx** — Paquetes prepagados: N visitas de un servicio por menos de lo que valen sueltas. · `PackagesStep` · piezas: Badge, Button, Heading, IconTile, MagicCard, SelectMark, Spinner, Text · usa: @/app/i18n, @/icons, @/lib/api, @/lib/utils
- **PaymentStep.tsx** — Pagar: la propina para el barbero, un cupón y cómo se paga. · `PaymentStep` · piezas: Text · usa: @/app/i18n
- **PhoneStep.tsx** — La puerta: el celular. · `PhoneStep`
- **ProfileStep.tsx** — Quien reserva por primera vez: lo justo para su ficha en la barbería. · `ProfileStep` · piezas: Button, Field, Input, PhoneInput, Spinner, Text · usa: @/app/i18n, @/icons, @/lib/api
- **ReviewStep.tsx** — El carrito: cada cita en su tarjeta (con cambiar y quitar), sumar otra —para la misma persona otro día o para… · `ReviewStep` · piezas: Button, Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious, Collapsible, CollapsibleContent, CollapsibleTrigger, EmptyState, Heading, RichText, Text · usa: @/app/i18n, @/icons, @/lib/utils
- **ServicesStep.tsx** — Los servicios: varios en la misma cita (corte + barba), con foto, cuánto duran y desde cuánto. · `ServicesStep` · piezas: Badge, Button, Chip, EmptyState, IconTile, MagicCard, SelectMark, Text · usa: @/app/i18n, @/hooks/useDragScroll, @/icons, @/lib/utils
- **TimeStep.tsx** — Cuándo: el día en una tira y solo las horas libres de ese día, para el barbero elegido o para cualquiera. · `TimeStep` · piezas: Avatar, AvatarFallback, AvatarImage, Button, DayStrip, EmptyState, IconTile, Text, TimeSlotPicker · usa: @/app/i18n, @/icons
- **VerifyStep.tsx** — El código que llegó al celular. · `VerifyStep` · piezas: Button, Field, InputOtp, Spinner, Text · usa: @/app/i18n, @/icons, @/lib/api
- **WaitlistedStep.tsx** — El final de quien no apartó hora pero se apuntó en la lista de espera: la certeza de que quedó apuntado, en q… · `WaitlistedStep` · piezas: Button, Heading, IconTile, Text · usa: @/app/i18n, @/icons, @/lib/utils
- **WelcomeStep.tsx** — El cliente que vuelve, pensado para el pulgar: arriba su ritmo; en medio, lo de siempre en una fila y las hor… · `WelcomeStep` · piezas: Avatar, AvatarFallback, AvatarImage, Button, Heading, IconTile, MagicCard, SelectMark, Text · usa: @/app/i18n, @/icons, @/lib/utils
- **useWelcomeData.ts** — Lo que necesita la bienvenida del cliente que vuelve: su última visita (servicios, barbero, sede y precio), l… · `useWelcomeData`, `WelcomeData`

### booking/steps/entry

- **CoverEntry.tsx** — Entrada «Portada»: la foto de la barbería arriba, como la vitrina, y encima una tarjeta con su marca y el cel… · `CoverEntry` · piezas: Heading, Text · usa: @/app/i18n, @/lib/utils
- **EntryShortcuts.tsx** — El atajo de la entrada que no pasa por el código: ver las citas que ya tiene. · `EntryShortcuts` · usa: @/app/i18n
- **PhoneEntryParts.tsx** — El campo del celular, igual en los tres diseños. · `PhoneEntryField`, `PhoneEntryActions` · piezas: Button, Field, PhoneInput, Spinner, Text · usa: @/app/i18n, @/icons
- **ShopBranchesCard.tsx** — Las sedes en la portada, agrupadas en una sola tarjeta: el logo de la barbería, dónde queda y a qué hora atie… · `ShopBranchesCard` · piezas: ActionTile, Button, IconTile, Text · usa: @/app/i18n, @/icons
- **usePhoneEntry.ts** — Lo que comparten los diseños de la entrada: el celular y su validación. · `usePhoneEntry`, `PhoneEntry` · usa: @/app/i18n, @/lib/api

### booking/variants/agenda

- **AgendaBarberField.tsx** — «¿Con quién?» en la Agenda, debajo de lo que se va a hacer: el mismo campo y la misma ventana que la sede. · `AgendaBarberField` · piezas: Badge, Button, Text · usa: @/app/i18n
- **AgendaBoard.tsx** — El tablero de la Agenda: sede, servicios y barbero arriba, como campos que abren su lista; el día en una tira… · `AgendaBoard` · piezas: Alert, AlertDescription, Button, DayStrip, EmptyState, Text · usa: @/app/i18n, @/icons, @/lib/utils
- **AgendaBranchField.tsx** — La sede en la Agenda: el mismo campo que los servicios (foto del local, nombre y dirección) y la lista de sed… · `AgendaBranchField` · piezas: Button, IconTile, Text · usa: @/app/i18n, @/icons
- **AgendaCart.tsx** — Las citas apartadas, una por fila: quién, qué, con quién y cuándo, con cambiar y quitar. · `AgendaCartLines`, `AgendaCartBar` · piezas: Avatar, AvatarFallback, AvatarImage, Button, IconTile, Text · usa: @/app/i18n, @/icons, @/lib/utils
- **AgendaCheckout.tsx** — Una parte del cierre: número, título y lo que va dentro. · `CheckoutSection`, `CheckoutFooter`, `AgendaCheckout` · piezas: Button, Heading, IconTile, Text · usa: @/app/i18n, @/icons
- **AgendaFlow.tsx** — Agenda: la reserva que parte del «¿cuándo?». · `AgendaFlow` · piezas: Button · usa: @/app/i18n, @/icons, @/lib/utils
- **AgendaHeader.tsx** — La cabecera de la agenda: la barbería, «Agenda con Clipper», entrar como cliente (no hace falta para mirar ho… · `AgendaHeader` · piezas: Button, Text · usa: @/app/i18n, @/icons, @/lib/utils
- **AgendaIdentity.tsx** — Primera vez: lo justo para su ficha. · `ProfileForm`, `AgendaIdentity` · piezas: Alert, AlertDescription, AlertTitle, Button, Field, Input, InputOtp, PhoneInput, Spinner, Text · usa: @/app/i18n, @/icons, @/lib/api
- **AgendaLanes.tsx** — Las horas del día sin pensar en quién: `TimeSlotGroups` del sistema, con las caras de quienes pueden a la der… · `TimeWindows` · piezas: Avatar, AvatarFallback, AvatarGroup, AvatarImage, TimeSlotGroups · usa: @/app/i18n, @/icons
- **AgendaPicker.tsx** — Se abre donde se siente nativa en cada pantalla: en celular y en el widget sube desde abajo, al alcance del p… · `PickerField`, `PickerOverlay`, `PickerRow` · piezas: Button, IconTile, SelectableRow, Text · usa: @/app/i18n, @/icons, @/lib/utils
- **AgendaProductField.tsx** — Lo que se lleva de la tienda en la Agenda: el mismo campo y la misma ventana que los servicios. · `AgendaProductField` · piezas: ActionTile, Button, IconTile, NumberField, Text · usa: @/app/i18n, @/icons
- **AgendaSelectCheckout.tsx** — «Confirma tu cita» en la Agenda: solo lo de la cita. · `AgendaSelectCheckout`, `AgendaSelectPay` · piezas: Button, IconTile, Text · usa: @/app/i18n, @/icons
- **AgendaSelectFields.tsx** — Las preguntas de la Agenda, en filas y de a una: dónde, qué y con quién. · `AgendaSelectFields` · piezas: Button, Text · usa: @/app/i18n, @/icons, @/lib/utils
- **AgendaServicePicker.tsx** — «Qué te vas a hacer» en la Agenda: un campo que se lee como un select —lo elegido, cuánto dura y desde cuánto… · `AgendaServiceField` · piezas: Badge, Button, EmptyState, Text · usa: @/app/i18n
- **HeldAppointments.tsx** — Las citas ya apartadas mientras se arma otra: una tarjeta que dice cuántas hay y cuándo es la última, y al to… · `HeldAppointments` · piezas: IconTile, Text · usa: @/app/i18n, @/icons
- **agendaModel.ts** — Las cuentas de la agenda, sin interfaz: qué horas tiene cada barbero el día que se mira, cómo se reparten en… · `DayWindow`, `DAY_WINDOWS`, `windowOf`, `defaultServiceId`, `ableBarbers`, `TimeOption`, `timesByWindow`, `windowAlternatives`
- **useInlineLists.ts** — ¿Las listas se abren en su sitio? Fuera del celular y el widget: debajo de su fila, en vez de en una hoja o u… · `useInlineLists`

### booking/variants/chat

- **BookingVoice.tsx** — Hablar con Clipper: el modo voz de la app (las ondas, «Di lo que necesitas y haz una pausa…») como una llamad… · `BookingVoice` · piezas: ChatVoiceMode · usa: @/app/i18n, @/i18n, @/lib/chat
- **ChatCardSheets.tsx** — Las hojas de la tarjeta que abre la conversación: tarjeta nueva o el CVC de una guardada. · `ChatCardSheets` · piezas: Button, Input, Text · usa: @/app/i18n, @/icons
- **ChatFlow.tsx** — Conversación: se reserva hablando con el asistente de la barbería, como por WhatsApp. · `ChatFlow` · piezas: Button, ChatComposer, ChatMarkdown, ChatQuestionCard, ChatThinking, ChatUserMessage, ClipperOrb, Heading, IconTile, Text · usa: @/app/i18n, @/icons, @/lib/api, @/lib/utils
- **ChatHome.tsx** — La portada de Clipper, antes del chat: su orbe (un poste de barbería hecho esfera, con el gradiente de IA) so… · `ChatHome` · piezas: BorderBeam, Button, ChatComposer, ClipperOrb, Heading, Text · usa: @/app/i18n, @/icons, @/lib/utils
- **chatCard.ts** — `canSave`: sin perfil no se ofrece guardarla. · `ChatCardSheet`, `CardKit`, `useChatNewCard`, `ChatCardController` · usa: @/app/i18n
- **chatCheckout.ts** — Lo que la conversación le presta al cobro: cómo hablar, el estado al día y a dónde volver. · `CheckoutKit`, `adjustmentRows`, `useChatCheckout` · usa: @/app/i18n, @/lib/api
- **chatExtras.ts** — Lo que se suma a la reserva después de apartar: productos de la tienda (cada uno con su cantidad, − 1 + en la… · `ExtrasKit`, `useChatExtras` · usa: @/app/i18n, @/lib/chat
- **chatIdentity.ts** — Quién es, conversando: el celular (solo números) al empezar. · `IdentityKit`, `useChatIdentity` · usa: @/app/i18n, @/features/legal, @/lib/api
- **chatIntents.ts** — Lo que se pide «de pasada» en cualquier momento de la conversación, como se le hablaría a una persona: volver… · `ChatAside`, `detectAside`, `IntentsKit`, `useChatIntents` · usa: @/app/i18n
- **chatKit.ts** — Lo que se pide desde la cabecera de la conversación. · `ChatReplyId`, `ChatTurn`, `Message`, `MessageInput`, `Expecting`, `PaymentEvent`, `TYPING_MS`, `DAYS_OFFERED`, `PHONE_DIGITS`, `EMAIL`, `RELATIONS`, `reducedMotion`, `capitalize`, `firstName`, `nextId`, `activeQuestionTurn`, `isKnownAnswer`, `Handlers` · usa: @/app/i18n, @/lib/chat
- **chatProfiles.ts** — Si lo escrito pide conocer a un barbero o una sede antes de elegir. · `looksLikeDetail`, `ProfilesKit`, `useChatProfiles` · usa: @/app/i18n, @/lib/api
- **chatQuestions.ts** — Las preguntas de la conversación como datos: lo que se lee (las opciones y su detalle) y lo que significa cad… · `QuestionKind`, `BookingQuestion`, `QuestionEntry`, `makeQuestion`, `matchOption`, `matchOptionLoosely`, `orderLine` · usa: @/lib/chat
- **chatReceipt.ts** — Lo que se va armando: a dónde va el recibo y qué falta que escriba. · `ReceiptPlan`, `ReceiptStep`, `isReceiptStep`, `ReceiptKit`, `createChatReceipt` · usa: @/app/i18n, @/lib/api, @/lib/chat
- **parseBookingText.ts** — Lo que se entiende de una frase del cliente en la conversación: qué se quiere hacer, con quién, qué día y a q… · `ChatIntent`, `ParsedRequest`, `parseBookingText`, `phoneFromText`, `codeFromText`
- **spokenNumbers.ts** — Cambia por cifras los celulares, códigos y horas dichos con palabras; lo demás queda igual. · `numberWordsToDigits`
- **useChatBooking.ts** — La conversación de la reserva. · `useChatBooking`, `ChatEngine` · usa: @/app/i18n, @/i18n, @/lib/api, @/lib/chat
- **useVoiceBridge.ts** — De qué experiencia llega la voz: Paso a paso pide quién eres; el resto, qué quieres hacer. · `VoiceOrigin`, `useVoiceBridge` · usa: @/app/i18n, @/i18n, @/lib/chat
- **voiceReply.ts** — El texto de Clipper como se dice en una llamada: «Dime tu número» en vez de «Escríbeme tu número», y las fech… · `VoiceReplyLabels`, `forVoice`, `fromVoice`, `matchSpokenOption`, `saysOnlyOption`, `voiceReplyFromTurns` · usa: @/lib/chat

### branches

- **ActiveBranchProvider.tsx** — La sucursal activa de toda la app. · `ActiveBranchProviderProps`, `ActiveBranchProvider`
- **AllBranchesNotice.tsx** — Con «Todas» en la cabecera, una pantalla que trabaja una sucursal a la vez dice cuál se está viendo. · `AllBranchesNoticeProps`, `AllBranchesNotice` · piezas: Text · usa: @/app/i18n
- **activeBranch.ts** — El id con el que el selector de la cabecera dice «Todas las sucursales». · `ALL_BRANCHES_ID`, `ActiveBranch`, `ActiveBranchContext`, `useActiveBranchId`, `useAllBranches`, `readsAllBranches`, `allBranchesParam` · piezas: useShellConfig
- **branchHours.ts** — Domingo = "0" … sábado = "6", como `Date#getDay`. · `WEEKDAY_KEYS`, `WeekdayKey`, `WEEK_ORDER`, `DayHours`, `WeekHours`, `defaultWeekHours`, `parseWeekHours`, `weekdayOf`, `hoursOnDate`, `fitsInHours`, `openMinutes`, `openDuringHour`, `applyToOpenDays`
- **branches.ts** — Las sucursales del negocio. · `BRANCHES`, `DEFAULT_BRANCH_ID`
- **initialBranch.ts** · `rememberInitialBranch`, `readInitialBranch`, `forgetInitialBranch`, `rememberActiveBranch`, `readActiveBranch`
- **tax.ts** — En un servicio o producto, «no lleva impuesto» (ni el de la sucursal). · `NO_TAX_GROUP`, `TaxedLine`, `linePercent`, `blendedPercent`, `taxOn`, `CartTotals`, `cartTotals`
- **useBranchClock.ts** — El reloj de una sede, al minuto. · `BranchClock`, `useBranchClock` · usa: @/features/settings, @/lib/time
- **useBranchCurrency.ts** — La moneda de la sucursal activa (la de la cabecera). · `useBranchCurrency`, `useBranchCountry` · usa: @/features/settings
- **useBranchMoney.ts** — Cómo se escribe el dinero en un campo de la sucursal activa: el símbolo de su moneda («$», «€») y cuántos dec… · `useCurrencyInput`, `useBranchToday` · usa: @/features/settings, @/i18n, @/lib/time
- **useBranches.ts** — Las sucursales activas de Configuración, en la forma que espera el shell. · `toCompany`, `useBranches` · usa: @/features/settings

### branding

- **BrandIdentitySettings.tsx** — Ajuste «Identidad de marca»: la empresa sube su logo y su nombre, y el menú lateral los encaja con `BrandSlot… · `LogoUpload`, `BrandIdentitySettings` · piezas: Alert, AlertDescription, Button, Card, Field, FormSection, Heading, Input, LoadingRegion, Skeleton, SkeletonForm, Text, UploadZone, logoShape · usa: @/app/i18n, @/icons, @/lib/query
- **BrandLogoSection.tsx** — «Logo» dentro de Personalización: el isologo actual, la puerta para cambiarlo y, si la barbería subió uno, vo… · `BrandLogoSectionProps`, `BrandLogoSection` · piezas: BrandSlot, Button, Text · usa: @/app/i18n, @/icons
- **BrandMenuPreview.tsx** — El menú lateral en miniatura, con los tokens del modo pedido: cuadro del rail y fila del panel. · `BrandMenuPreview` · piezas: BrandSlot, Text · usa: @/themes
- **api.ts** — Contrato de identidad de la empresa; ver docs/API_CONTRACT.md. · `brandingApi` · llama: GET /company/branding, PUT /company/branding · usa: @/lib/api
- **logoFile.ts** — Alto mínimo de un PNG/JPG/WebP para que se vea nítido a 32px en pantallas retina. · `MIN_RASTER_HEIGHT`, `LogoFile`, `readLogoFile`, `logoQualityWarning`
- **queries.ts** · `brandingKeys`, `useBrandingQuery`, `useSaveBranding` · usa: @/features/booking, @/lib/api
- **types.ts** — Identidad de la empresa; ver docs/API_CONTRACT.md → `/company/branding`. · `brandingSchema`, `Branding`, `BrandingInput`, `LOGO_ACCEPT`, `LOGO_MAX_MB`, `BRAND_NAME_MAX`
- **useLogoEditor.tsx** — Elegir un logo pasa siempre por el recortador: cuadrado, con zoom y giro, y la vista previa del menú real en… · `AppliedLogo`, `UseLogoEditorOptions`, `LogoEditor`, `useLogoEditor` · piezas: ImageCropDialog · usa: @/app/i18n

### calendar

- **AppointmentDrawer.tsx** — El panel de una cita. · `AppointmentDrawerProps`, `AppointmentDrawer` · piezas: IconTile, calendarLocale, formatClock · usa: @/app/i18n, @/i18n, @/icons, @/lib/utils
- **BarberTodayEarnings.tsx** — «Hoy ganas»: la pregunta diaria del barbero, en la fila de la agenda y también en el celular. · `BarberTodayEarnings` · piezas: LoadingRegion, Skeleton, Text · usa: @/app/i18n, @/features/payroll, @/icons/glyphs
- **BlockOptionsDialog.tsx** — Lo que se hace al tocar un bloqueo, para quien agenda sin las reglas de la casa (dueño, administrador, recepc… · `BlockOptionsDialogProps`, `BlockOptionsDialog` · piezas: ActionTile, IconTile, ModalShell, Text · usa: @/app/i18n, @/icons/glyphs
- **BlockScopeDialog.tsx** — Un bloqueo que se repite: antes de cambiarlo o quitarlo, a qué días va. · `BlockScopeDialogProps`, `BlockScopeDialog` · piezas: ActionTile, IconTile, ModalShell · usa: @/app/i18n, @/icons/glyphs
- **BranchClockLabel.tsx** — La hora de la sede que se mira: la agenda se lee con ella aunque quien la abre esté en otra ciudad. · `BranchClockLabel` · piezas: Badge, Tooltip, TooltipContent, TooltipTrigger, formatClock · usa: @/app/i18n, @/features/branches, @/i18n
- **CalendarAgendaView.tsx** · `CalendarAgendaViewProps`, `CalendarAgendaView` · piezas: Button, EmptyState, IconTile, LazyListSentinel, ListItem, ListItemGroup, RowContextMenu, ScheduleColorDot, ScheduleMarkers, SectionHeader, Text, atMinutes, formatClock, formatClockRange, minutesOfDay, parseClock, scheduleColorProps, useLazyRows · usa: @/app/i18n, @/i18n, @/icons/glyphs, @/lib/utils, @/lib/viewport
- **CalendarAssistantDrawer.tsx** — El asistente del día: lo que la agenda pide mirar, como tarjetas de IA del sistema con su acción, y un campo… · `CalendarAssistantDrawerProps`, `CalendarAssistantDrawer` · piezas: AIButton, AIInsightCard, AIPanel, EmptyState, Field, LoadingRegion, SkeletonList, Textarea, formatClock, useCompactViewport · usa: @/app/i18n, @/i18n
- **CalendarDayView.tsx** — La vista Día: la rejilla por barbero con lo que se puede hacer desde ella —agendar en un hueco, abrir una cit… · `CalendarDayViewProps`, `CalendarDayView` · piezas: Button, EmptyState, ResourceDayGrid, calendarLocale, hoursWithBlocks, minutesOfDay, parseClock · usa: @/app/i18n, @/i18n, @/icons/glyphs, @/lib/utils
- **CalendarFilters.tsx** — El control de filtros de la agenda: qué citas se miran —en qué estado están, de qué servicio son y qué tipo d… · `ServiceFilterOption`, `ResourceFilterOption`, `ClientTypeFilterOption`, `CalendarFilterSelection`, `CalendarFiltersProps`, `CalendarFilters` · piezas: Button, DrawerShell, FilterHostContext, FilterPanel, FilterPanelSwitch, MultiSelect, ScheduleColorDot, Text · usa: @/app/i18n, @/icons/glyphs
- **CalendarMonthView.tsx** · `CalendarMonthViewProps`, `CalendarMonthView` · piezas: ActionMenu, MonthOccupancyGrid, MonthSkeleton, Select, SelectContent, SelectItem, SelectSeparator, SelectTrigger, SelectValue, Text · usa: @/app/i18n, @/i18n, @/lib/query, @/lib/utils
- **CalendarPage.tsx** — El rato libre más corto que se marca al ver solo los huecos. · `CalendarPageProps`, `CalendarPage` · piezas: AgendaGridSkeleton, Breadcrumbs, ConfirmDialog, DataListActionRail, LoadingRegion, ScreenHeaderActions, ShellHeaderSlot, ShellRailSlot, SkeletonList, Text, atMinutes, formatClock, formatClockRange, minutesOfDay, parseClock, useActionsPlacement, usePageHeaderExtras · usa: @/app/i18n, @/features/access, @/features/branches, @/features/frontDesk, @/features/services, @/features/team, @/i18n, @/icons/glyphs, @/lib/api, @/lib/query, @/lib/utils, @/lib/viewport
- **CalendarToolbar.tsx** — La barra del calendario y, a la vez, su cabecera: no hay título encima —las migas ya dicen dónde estás— para… · `CalendarToolbarProps`, `CalendarToolbar` · piezas: Button, DropdownMenu, DropdownMenuContent, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuShortcut, DropdownMenuTrigger, PeriodStepper, calendarLocale · usa: @/app/i18n, @/hooks/useFoldToFit, @/i18n, @/icons/glyphs, @/lib/utils
- **CalendarViewOptions.tsx** — Cómo se ve la agenda, separado de qué se ve (eso es `CalendarFilters`). · `CalendarViewOptionsProps`, `CalendarViewOptions` · piezas: Button, DrawerShell, FilterCountDot, Popover, PopoverContent, PopoverTrigger, SegmentedControl, SettingsBlock, SettingsRow, SettingsSwitch, Tooltip, TooltipContent, TooltipTrigger, scheduleColorProps · usa: @/app/i18n, @/icons/glyphs, @/lib/utils
- **CalendarWeekBarberView.tsx** — La vista Semana cuando se mira a un solo barbero: su semana como agenda, una columna por día y las horas haci… · `CalendarWeekBarberViewProps`, `CalendarWeekBarberView` · piezas: AgendaGridSkeleton, ResourceDayGrid · usa: @/app/i18n, @/i18n, @/lib/query, @/lib/utils
- **CalendarWeekView.tsx** — La vista Semana: una fila por barbero y una columna por día, con cuánto de su jornada tiene reservado y cuánt… · `CalendarWeekViewProps`, `CalendarWeekView` · piezas: Button, Progress, Table, TableBody, TableCell, TableHead, TableHeader, TableRow, Text, WeekTableSkeleton · usa: @/app/i18n, @/i18n, @/lib/query, @/lib/utils
- **CheckoutDrawer.tsx** — Cobrar, con la cara del panel de la cita: el avance de la cita arriba y una tarjeta teñida con «Cobrar US$ …»… · `CheckoutDrawerProps`, `CheckoutDrawer` · piezas: Button, Field, ModalShell, NumberField, PanelCard, PanelFooter, PanelHeadLine, SegmentedControl, Spinner, Stepper, formatClock, useCompactViewport · usa: @/app/i18n, @/features/branches, @/icons
- **CheckoutPrice.tsx** — El precio de una línea del cobro. · `CheckoutPrice` · piezas: Button, NumberField · usa: @/app/i18n, @/features/branches, @/icons/glyphs
- **CollectionsDrawer.tsx** — La lista de cobros, con la cara de «Crear cita»: la tarjeta teñida con lo que falta por cobrar del día (y lo… · `CollectionsDrawerProps`, `CollectionsDrawer` · piezas: Button, EmptyState, ListItem, ListItemGroup, PanelBox, PeriodStepper, TaskCard, ThemaTabs, calendarLocale, formatClock, useCompactViewport · usa: @/app/i18n, @/hooks/useRootFontScale, @/i18n, @/icons/glyphs, @/lib/query, @/lib/utils
- **ConnectionNotice.tsx** — La agenda no se está actualizando: primero en voz baja, junto a la hora; si el corte pasa de dos minutos, un… · `ConnectionNotice` · piezas: Badge · usa: @/app/i18n, @/icons
- **CreateAppointmentDrawer.tsx** — Crear cita, en el panel que empuja la agenda, con la cara de «Arma la cita» (`createAppointment/CreateCardsBo… · `CreateAppointmentDraft`, `CreateAppointmentInitial`, `CreatePreview`, `CreateAppointmentDrawerProps`, `CreateAppointmentDrawer` · usa: @/app/i18n, @/features/customers
- **DayWeightBadge.tsx** · `DayWeightBadgeProps`, `DayWeightBadge` · piezas: Badge, Text, Tooltip, TooltipContent, TooltipTrigger · usa: @/app/i18n, @/icons/glyphs, @/lib/utils
- **GapsDrawer.tsx** — Los huecos del día en un panel junto a la agenda, con la cara de «Crear cita»: la tarjeta teñida con el tiemp… · `GapsDrawerProps`, `GapsDrawer` · piezas: Badge, Button, EmptyState, ListItem, ListItemGroup, SegmentedControl, Select, SelectContent, SelectItem, SelectTrigger, SelectValue, TaskPanel, Text, formatClock, formatClockRange, useCompactViewport · usa: @/app/i18n, @/icons/glyphs
- **GuestField.tsx** — «¿Para quién es la cita?»: el cliente o uno de sus invitados. · `GuestFieldProps`, `GuestField` · piezas: Button, PickerField · usa: @/app/i18n, @/icons
- **QuickSaleDrawer.tsx** — Venta de producto: para quien se lleva una cera sin tener cita. · `QuickSaleDrawerProps`, `QuickSaleDrawer` · piezas: Button, Chip, Field, ListItem, ListItemGroup, NumberField, PanelBox, PickerField, SearchField, TaskPanel, Text · usa: @/app/i18n, @/features/access, @/features/branches, @/icons/glyphs, @/lib/query
- **ReflowBanner.tsx** — La franja que acompaña a un plan de reacomodo mientras se ve en la agenda: cuántas citas se corren, cuánto, s… · `ReflowBannerProps`, `ReflowBanner` · piezas: AttentionStrip, Button, formatClock · usa: @/app/i18n, @/icons/glyphs
- **TeamPicker.tsx** — A quién se ve en la agenda: los que trabajan ese día, todo el equipo, o los barberos que se marquen —uno o va… · `TeamPickerProps`, `TeamPicker` · piezas: Button, Checkbox, Popover, PopoverContent, PopoverTrigger, Tooltip, TooltipContent, TooltipTrigger · usa: @/app/i18n, @/icons/ThemaIcon, @/icons/glyphs, @/lib/utils
- **ToolbarCountButton.tsx** — Un acceso de la barra de la agenda en solo icono, con cuántos hay en la esquina: su nombre va en el tooltip. · `ToolbarCountButtonProps`, `ToolbarCountButton` · piezas: Button, FilterCountDot, Tooltip, TooltipContent, TooltipTrigger · usa: @/lib/utils
- **WaitlistButton.tsx** — Abre y cierra la lista de espera. · `WaitlistButton` · usa: @/app/i18n, @/icons/glyphs
- **WaitlistDrawer.tsx** — La lista de espera: quién espera un hueco, para qué servicio, con quién y en qué franjas le sirve. · `WaitlistDrawerProps`, `WaitlistDrawer` · piezas: Badge, Button, ConfirmDialog, DatePicker, EmptyState, Field, ListItem, ListItemGroup, ScheduleCarryGhost, SearchableSelect, Select, SelectContent, SelectItem, SelectTrigger, SelectValue, Text, formatClock, useCompactViewport, useScheduleCarry · usa: @/app/i18n, @/i18n, @/icons/glyphs, @/lib/query, @/lib/search
- **WalkInSaleDrawer.tsx** — Venta sin cita: registrar un servicio que ya se hizo sin agendar —quién vino, qué se hizo, con quién y cuándo… · `WalkInSaleDrawerProps`, `WalkInSaleDrawer` · piezas: DatePicker, Field, PickerField, TaskPanel, TimePicker, atMinutes, formatClock, minutesOfDay · usa: @/app/i18n, @/features/team, @/i18n, @/icons, @/lib/query
- **WorkHoursDrawer.tsx** — «Horario de trabajo» sin salir del calendario (docs/WORK_HOURS_RESEARCH.md), con la cara de los demás paneles… · `WorkHoursDrawerProps`, `WorkHoursDrawer` · piezas: Button, DayStrip, EmptyState, ListItem, ListItemGroup, LoadingRegion, PeriodStepper, SegmentedControl, Select, SelectContent, SelectItem, SelectTrigger, SelectValue, ShiftWeekCompact, SkeletonList, TaskCard, Text, calendarLocale, formatClock · usa: @/app/i18n, @/features/access, @/features/team, @/i18n, @/icons/glyphs, @/lib/utils
- **agendaLive.ts** — La agenda se mira todo el día y la cambian varias personas: se pide sola cada minuto y al volver a la pestaña. · `REFRESH_MS`, `RETRY_REFRESH_MS`, `OUTAGE_ALERT_MS`, `isStruggling`, `agendaLive`, `WAITLIST_REFRESH_MS`, `waitlistLive`, `keepStale` · usa: @/lib/api
- **api.ts** — Contrato del calendario; ver docs/API_CONTRACT.md. · `calendarApi` · llama: GET /calendar/catalog, GET /calendar/day, GET /calendar/appointments, GET /calendar/month, GET /calendar/rhythm, POST /appointments, POST /appointments/group, POST /appointments/series/preview, POST /booking/gift-cards/check, POST /appointments/${id}/refund, POST /appointments/${id}/void-payment, PATCH /customers/${clientId}, PATCH /appointments/${id}, POST /appointments/${id}/checkout, POST /appointments/${id}/split, POST /visits/checkout, POST /clients/${clientId}/notes, PATCH /clients/${clientId}/notes/${noteId}, DELETE /clients/${clientId}/notes/${noteId}, POST /clients/${clientId}/conduct, DELETE /clients/${clientId}/conduct/${reportId}, POST /blocks, DELETE /blocks/${id}, PATCH /blocks/${id}, GET /calendar/blocks, POST /blocks/${id}/approve, GET /waitlist, POST /waitlist, POST /appointments/${appointmentId}/waitlist, DELETE /waitlist/${id}, POST /sales · usa: @/features/transactions, @/lib/api
- **appointmentActions.ts** — El icono y el texto de cada acción de una cita, los mismos en botones y menús. · `ACTION_ICON` · usa: @/icons/glyphs
- **appointmentInsights.ts** — Las sugerencias de una cita: lo que conviene saber antes de atender, sacado del historial del cliente y de la… · `InsightTone`, `InsightAction`, `AppointmentInsight`, `NO_SHOW_RISK_RATE`, `appointmentInsights` · usa: @/app/i18n
- **appointmentLabels.ts** — Cómo se dice cada acción de una cita. · `ACTION_LABEL` · usa: @/app/i18n
- **appointmentPlaybook.ts** — Qué toca hacer con una cita según dónde va: la acción principal, las que la acompañan y las que quedan en el… · `AppointmentStage`, `AppointmentActionId`, `AppointmentPlaybook`, `appointmentStage`, `AppointmentPermissions`, `PlaybookOptions`, `appointmentPlaybook`, `previousStatus`
- **barberMenu.tsx** — Lo que se puede hacer con un barbero desde la agenda. · `BarberMenuHandlers`, `barberMenuActions` · usa: @/icons/glyphs
- **bookingText.ts** — Con qué se abre el alta. · `BookingDraft`, `ParsedBooking`, `parseBookingText` · piezas: atMinutes
- **calendarAccess.ts** — Lo que el rol deja hacer en el calendario, decidido una vez desde `useAccess()` y repartido por el `ModelCont… · `CalendarAccess`, `FULL_CALENDAR_ACCESS`, `followsAgendaRules`, `calendarAccess`, `canRemoveBlock`, `canEditBlock`, `scopeCatalog`, `scopeDay`, `waitlistInScope` · usa: @/features/access
- **calendarCardDefaults.ts** — Qué cuenta cada tarjeta de la agenda. · `CalendarCardPrefs`, `CalendarCardPref`, `DEFAULT_CARD_PREFS`
- **calendarCardPrefs.ts** — Las preferencias de la tarjeta y cómo cambiarlas; cualquier pantalla que las use se entera. · `DEFAULT_CARD_PREFS`, `CalendarCardPref`, `CalendarCardPrefs`, `setCalendarCardPref`, `resetCalendarCardPrefs`, `useCalendarCardPrefs`
- **calendarColumnWidths.ts** — El ancho de cada columna de barbero en la vista Día, cuando alguien lo ajusta desde el borde de la cabecera. · `CalendarColumnWidths`, `parseColumnWidths`, `withColumnWidth`, `setCalendarColumnWidth`, `resetCalendarColumnWidths`, `useCalendarColumnWidths` · piezas: clampColumnWidth
- **calendarContextActions.tsx** — El clic derecho de la agenda: lo que se puede hacer con una cita o un bloqueo sin abrirlos. · `AppointmentContextHandlers`, `appointmentContextActions`, `blockContextActions` · usa: @/icons/glyphs
- **calendarDensity.ts** — Cuánto ocupa cada media hora en la rejilla del día. · `DEFAULT_DENSITY`, `DENSITY_OPTIONS`, `setCalendarDensity`, `useCalendarDensity` · piezas: SCHEDULE_DENSITIES
- **calendarFormat.ts** — Dinero de la sucursal activa, en su moneda y con la convención del idioma activo. · `useMoney`, `useOpenKey`, `clockLabel` · piezas: atMinutes, formatClock, parseClock · usa: @/features/branches, @/i18n
- **calendarModel.ts** — Del dominio a lo que se ve: convierte barberos y citas en recursos y eventos de la rejilla, decide el siguien… · `Translate`, `ModelContext`, `CalendarColorBy`, `CALENDAR_COLOR_BY`, `parseLocal`, `toLocalIso`, `appointmentStart`, `appointmentEnd`, `findClient`, `attendeeName`, `guestToRepeat`, `findBarber`, `priceFor`, `notOfferedBy`, `servicesOf`, `servicesPrice`, `servicesMinutes`, `workingHoursOn`, `applyDayHours`, `isWorkingOn`, `teamIds`, `visibleBarbers`, `teamOnDay`, `PAST_BOOKING_GRACE_HOURS`, `earliestBooking`, `isActive`, `isUnpaid`, `statusTone`, `clientTypeTone`, `CLIENT_TYPE_ORDER`, `JOURNEY`, `NextStep`, `nextStep`, `appointmentWarning`, `LATE_AFTER_MINUTES`, `lateMinutes`, `durationLabel`, `nextFreeMinute`, `clashingAppointments`, `clashingBlocks`, `PlacementProblem`, `placementProblem`, `placementReason`, `blockClashes`, `barberLoad`, `toResource`, `closedBadge`, `STAGES`, `AppointmentStage`, `appointmentStage`, `STAGE_TONE`, `STAGE_FILL`, `stageBadge`, `AgendaFilters`, `isUnconfirmed`, `appointmentClientType`, `matchesFilters`, `hasFilters`, `productCount`, `appointmentTotal`, `serviceCategories`, `categoryTone`, `serviceColor`, `appointmentCategory`, `FIRST_VISIT_MAX_VISITS`, `isFirstVisit`, `appointmentMarkers`, `cardMarkers`, `isFlexible`, `appointmentGroups`, `visitContinuations`, `serviceSlots`, `linkedOf`, `newLinkId`, `toEvent`, `blockToEvent`, `appointmentRange`, `historyTitle`, `historyChange`, `historyLabel`, `monthKey` · piezas: atMinutes, formatClock, formatClockRange, minutesOfDay, parseClock, rangesOverlap, workingMinutes · usa: @/app/i18n, @/i18n/translate
- **calendarPeriod.ts** — Moverse por la agenda: cuánto salta cada vista y cómo se escribe lo que se mira. · `stepDate`, `periodRange`, `periodLabel`, `STEP_LABELS`, `stepLabels` · usa: @/app/i18n, @/i18n, @/lib/utils
- **calendarRailActions.tsx** — Lo que se puede hacer desde el calendario, declarado una vez con su peso. · `CalendarRailHandlers`, `CalendarQuickFilter`, `CalendarRailFilters`, `calendarRailActions` · usa: @/app/i18n, @/icons/glyphs
- **calendarShared.tsx** — El avatar de un cliente: su foto o sus iniciales. · `AppointmentStatusBadge`, `ClientTypeBadge`, `PersonAvatar`, `ClientAvatar`, `ServiceThumb`, `ProductThumb`, `DetailRow` · piezas: Avatar, AvatarFallback, AvatarImage, Badge, IconTile, StatusBadge, initialsOf · usa: @/app/i18n, @/icons/glyphs
- **checkoutMath.ts** — Las cuentas del cobro, sin interfaz: cuánto es una propina sugerida, cuánto recarga la tarjeta y cuánto se de… · `TipChoice`, `CardSurcharge`, `FALLBACK_TIPS`, `TipKind`, `TipRules`, `TipView`, `tipView`, `tipAmount`, `surchargeAmount`, `changeDue`, `AppointmentBill`, `PriceOverrides`, `discountAmount`, `equalParts`, `alignPrices`, `appointmentBill`, `sumBills`, `splitAcross`, `pendingPrepaid`, `prepaidRefundTo` · usa: @/features/branches
- **dayBrief.ts** — Lo que el día pide mirar, en pocas líneas: quién va tarde, a quién le sobra agenda, quién ya no da abasto y a… · `BriefLine`, `IDLE_LOAD`, `FULL_LOAD`, `dayBrief`, `WaitlistMatch`, `waitlistMatch` · piezas: atMinutes, minutesOfDay, workingMinutes · usa: @/app/i18n
- **dayWeight.ts** — Si un día suele ser suave o pesado, según el historial de la barbería: el promedio de citas de ese día de la… · `DayWeightLevel`, `HEAVY_FROM`, `LIGHT_UNTIL`, `DayWeight`, `dayWeightOf`, `bookedShare`
- **deposit.ts** — Pedir un anticipo desde la cita y pagarlo desde el enlace (docs/API_CONTRACT.md, «Calendario › Anticipo»). · `DepositChannel`, `DepositRequestInput`, `publicDepositSchema`, `PublicDeposit`, `depositApi`, `useDepositActions` · llama: POST /appointments/${appointmentId}/deposit, DELETE /appointments/${appointmentId}/deposit, GET /booking/deposit, POST /booking/deposit/pay · usa: @/lib/api
- **freeSlots.ts** — Los ratos libres de un día como tarjetas que se tocan para agendar: la vista Día y la semana de una persona. · `FREE_SLOT_PREFIX`, `freeSlotEvents`
- **gapsModel.ts** — Los huecos del día: los ratos libres de cada barbero dentro de su jornada, desde ahora. · `DayGap`, `DayGapsOptions`, `DEFAULT_MIN_GAP_MINUTES`, `dayGaps`, `GapsSummary`, `gapsSummary` · piezas: atMinutes, minutesOfDay, parseClock
- **linkModel.ts** — Una cita y el grupo en el que queda; `null`, suelta. · `LinkChange`, `linkCandidates`, `linkChanges`, `unlinkChanges`
- **messages.ts** — Los mensajes de una cita (confirmación, recordatorios, hueco liberado, y lo que el equipo manda desde su pane… · `messageKindSchema`, `MessageKind`, `MESSAGE_KIND_KEYS`, `messageChannelSchema`, `MessageChannel`, `MESSAGE_CHANNEL_KEYS`, `messageDeliverySchema`, `messageStatusKey`, `appointmentMessageSchema`, `AppointmentMessage`, `replyIntentSchema`, `ReplyIntent`, `appointmentReplySchema`, `AppointmentReply`, `REPLY_INTENT_KEYS`, `SendChannel`, `SendToClientInput`, `messagesApi`, `useSimulateReply`, `useAppointmentMessages`, `useSendToClient`, `useMessageDispatcher` · llama: GET /appointments/${appointmentId}/messages, POST /appointments/${appointmentId}/messages, POST /appointments/${appointmentId}/simulate-reply, POST /messages/dispatch · usa: @/app/i18n, @/lib/api
- **periodLens.ts** — Lo que dicen los filtros en la semana y el mes, donde no hay tarjetas que apagar: cada día cambia su cifra. · `PeriodMode`, `PeriodLens`, `PeriodLensInput`, `periodLens`, `DayMeasure`, `DayFigure`, `dayFigure`, `PeriodDay`, `PeriodSummary`, `periodSummary`
- **pickerOptions.tsx** — Los servicios del catálogo. · `serviceOptions`, `barberOptions`, `useClientOption` · usa: @/app/i18n
- **pulseModel.ts** — En qué va cada cita ahora mismo y cuánto dinero lleva la jornada. · `PULSE_FOCUSES`, `PulseFocus`, `pulseGroup`, `DayPulse`, `dayPulse`
- **queries.ts** — Claves jerárquicas: invalidar `days()` refresca cualquier día abierto sin tocar el catálogo, y `month()` se r… · `calendarKeys`, `useCatalogQuery`, `useDayQuery`, `useRangeQuery`, `useMonthQuery`, `useRhythmQuery`, `useWaitlistQuery`, `useRestrictClient`, `useRefundAppointment`, `useVoidPayment`, `useSeriesPreview`, `useCreateAppointment`, `useCreateAppointmentGroup`, `useUpdateAppointment`, `useCheckoutAppointment`, `useSplitBill`, `useCheckoutVisit`, `useAddClientNote`, `useUpdateClientNote`, `useRemoveClientNote`, `useReportConduct`, `useRemoveConduct`, `useUpdateBlock`, `useCreateBlock`, `useBlocksQuery`, `useApproveBlock`, `useRemoveBlock`, `useAddToWaitlist`, `useReturnToWaitlist`, `useRemoveFromWaitlist`, `useCreateSale` · usa: @/features/team
- **reflowModel.ts** — Reacomodar la cola de un barbero cuando algo se alarga: la cita que viene después se corre hasta donde termin… · `ReflowMove`, `ReflowPlan`, `isMovable`, `reflowPlan`, `planShiftMinutes`, `moveStart` · piezas: atMinutes, minutesOfDay, parseClock
- **resourceModel.ts** — Lo que la agenda necesita de un recurso (el de Servicios trae más). · `AgendaResource`, `ResourceCandidate`, `ResourceCatalog`, `ResourceUse`, `ResourceClash`, `ResourceDay`, `resourceUses`, `resourceClashes`, `resourceDay`, `ResourceConflict`, `resourceConflict`, `resourceReason`, `resourceSelected`, `toggleResource` · piezas: formatClock
- **saleParts.tsx** — El icono de un campo sin foto: apagado mientras está vacío, de color cuando ya tiene algo. · `FieldIcon` · piezas: IconTile · usa: @/icons/glyphs
- **searchModel.ts** — El texto buscable de cada cita, armado una vez por lista. · `normalizeSearch`, `SearchIndexEntry`, `SearchIndexInput`, `buildSearchIndex`, `MAX_SEARCH_RESULTS`, `SearchResult`, `searchAppointments` · piezas: formatClock · usa: @/lib/search
- **slotSuggestions.ts** — Los huecos que conviene ofrecer para una cita: dónde cabe el servicio y, de esos sitios, cuáles dejan la agen… · `SlotSuggestion`, `SuggestSlotsOptions`, `SUGGESTION_STEP_MINUTES`, `suggestSlots` · piezas: atMinutes, minutesOfDay, parseClock · usa: @/app/i18n
- **types.ts** — El contrato del calendario (docs/API_CONTRACT.md, «Calendario»): lo que el backend manda y lo que la pantalla… · `workingRangeSchema`, `WorkingRange`, `barberSchema`, `Barber`, `clientTypeSchema`, `ClientType`, `noteKindSchema`, `NoteKind`, `clientNoteSchema`, `ClientNote`, `conductReasonSchema`, `ConductReason`, `conductReportSchema`, `ConductReport`, `clientGuestSchema`, `ClientGuest`, `clientSchema`, `Client`, `serviceSchema`, `Service`, `productSchema`, `Product`, `catalogSchema`, `CalendarCatalog`, `appointmentStatusSchema`, `AppointmentStatus`, `appointmentSourceSchema`, `repeatRuleSchema`, `RepeatRule`, `paymentMethodSchema`, `PaymentMethod`, `historyEntrySchema`, `HistoryEntry`, `paymentSchema`, `Payment`, `PaymentPart`, `onlineSettlementSchema`, `OnlineSettlement`, `refundItemSchema`, `RefundItem`, `refundSchema`, `Refund`, `depositRequestSchema`, `DepositRequest`, `productLineSchema`, `ProductLine`, `appointmentSchema`, `Appointment`, `blockCategorySchema`, `BlockCategory`, `blockRepeatSchema`, `BlockRepeat`, `blockDaySchema`, `BlockDay`, `BlockScope`, `BlockOccurrence`, `timeBlockSchema`, `TimeBlock`, `calendarDaySchema`, `CalendarDay`, `TargetDay`, `monthDaySchema`, `calendarMonthSchema`, `calendarRangeSchema`, `CalendarRange`, `CalendarMonth`, `dayRhythmSchema`, `DayRhythm`, `waitlistWindowSchema`, `WaitlistWindow`, `waitlistEntrySchema`, `WaitlistEntry`, `waitlistSchema`, `saleSchema`, `Sale`, `appointmentInputSchema`, `AppointmentInput`, `seriesProblemSchema`, `SeriesProblem`, `seriesPreviewSchema`, `SeriesPreview`, `SeriesPreviewInput`, `ClientRestriction`, `PrepaidDecision`, `AppointmentPatch`, `SplitBillInput`, `SplitBillResult`, `CheckoutInput`, `CheckoutWallet`, `blockInputSchema`, `BlockInput`, `WaitlistInput`, `SaleInput`, `NoteInput`, `ConductInput`, `CalendarView`, `CALENDAR_VIEWS`, `TeamFilter`, `STATUS_KEYS`, `CLIENT_TYPE_KEYS`, `REPEAT_KEYS`, `BLOCK_CATEGORY_KEYS`, `BLOCK_REPEAT_KEYS`, `PAYMENT_METHOD_KEYS`, `NOTE_KIND_KEYS`, `CONDUCT_REASON_KEYS` · usa: @/app/i18n
- **useAgendaOffline.ts** — Si alguna consulta de la agenda que está en pantalla no logra actualizarse. · `useAgendaOffline`
- **useCalendarShortcuts.ts** — Los atajos de una letra del calendario, los de cualquier calendario rápido: C crea una cita, T vuelve a hoy,… · `CalendarShortcutHandlers`, `useCalendarShortcuts` · usa: @/lib/letterShortcut
- **useCalendarState.ts** — Lo que se puede ver a solas en la rejilla: las ausencias (vacaciones, incapacidades) o los bloqueos. · `TimeOffKind`, `TIME_OFF_KINDS`, `TimeOffShown`, `toDateKey`, `fromDateKey`, `useCalendarState`
- **useDayRollover.ts** — A medianoche (la de la sede) cambia el día con la agenda abierta. · `useDayRollover` · usa: @/app/i18n, @/i18n
- **useOccupancyNotice.ts** — El día pasó el tope de ocupación de «precio por alta demanda»: se dice una sola vez por fecha y sucursal, y s… · `useOccupancyNotice` · usa: @/app/i18n, @/i18n
- **waitlistModel.ts** — Las cuentas de la lista de espera, sin interfaz: las leen la web y la app. · `WAITLIST_WINDOWS`, `WINDOW_KEYS`, `canReturnToWaitlist`, `WAITLIST_ZONE`, `waitlistEventId`, `waitlistIdOf`, `dayKeyOf`, `waitlistRanges`, `waitsOn`, `fitsWindow`, `fitsGap`, `groupWaitlist`, `waitlistWhen` · piezas: minutesOfDay · usa: @/app/i18n
- **weekBarberModel.ts** — Una serie sale en varios días: cada columna necesita su propio id para no arrastrarlas todas a la vez. · `WeekDay`, `blockColumnId`, `weekDaysOf`, `weekAppointments`, `WeekGridOptions`, `weekEvents`, `weekResources`, `weekHours` · piezas: hoursWithBlocks, minutesOfDay, parseClock
- **weekModel.ts** — Las cuentas de la vista Semana, sin interfaz. · `WEEK_DAYS`, `weekStartOf`, `WeekCell`, `weekCell`

### calendar/appointmentPanel

- **AdjustPage.tsx** — Precio y duración de la cita, como una página del panel: un precio por servicio (el acordado; con el de lista… · `AdjustPage` · piezas: Button, Field, NumberField, PanelFooter, Spinner · usa: @/app/i18n, @/features/branches, @/lib/api, @/lib/query
- **AfterVisit.tsx** — La cita ya cerrada —cobrada, o que no se atendió—. · `AfterVisitProps`, `AfterVisit` · piezas: Button, IconTile, PanelCard, PanelFooter, Popover, PopoverAnchor, PopoverContent, Text, formatClock · usa: @/app/i18n, @/features/access, @/icons, @/icons/glyphs, @/lib/query
- **AppointmentFields.tsx** · `AppointmentFieldsProps`, `AppointmentFields` · piezas: Button, PickerField, TimeSlotPicker, calendarLocale, formatClock · usa: @/app/i18n, @/i18n
- **BarberRequest.tsx** — «Comentarios y foto del corte»: lo que llega con la cita para el barbero, como una tarjeta más de la cita, de… · `BarberRequestProps`, `BarberRequestField` · piezas: Button, Field, PanelBox, Text, Textarea · usa: @/app/i18n, @/features/booking, @/icons
- **BlockClientPage.tsx** — Bloquear al cliente desde su cita, como una página del panel: qué cambia, el motivo y un solo botón. · `BlockClientPage` · piezas: Button, PanelFooter, Text · usa: @/app/i18n, @/features/customers, @/lib/query
- **CareAlerts.tsx** · `CareAlerts` · piezas: Badge, Text, Tooltip, TooltipContent, TooltipTrigger · usa: @/app/i18n, @/icons/glyphs, @/lib/utils
- **ClientConduct.tsx** — El aviso con el último reporte (y cuántos hay): en el resumen del cliente y en su página. · `ConductAlert`, `ConductSection`, `ConductPage` · piezas: Alert, AlertDescription, AlertTitle, Button, Chip, ConfirmDialog, Field, PanelBox, PanelFooter, Text, Textarea · usa: @/app/i18n, @/i18n, @/icons/glyphs, @/lib/query
- **ClientField.tsx** · `ClientFieldProps`, `ClientField` · piezas: Button, PickerList, Text · usa: @/app/i18n, @/icons, @/lib/search
- **ClientHighlights.tsx** · `ClientHighlights` · piezas: IconTile, ListItem, ListItemGroup · usa: @/app/i18n, @/i18n, @/icons/glyphs
- **ClientHistory.tsx** — Los saltos entre visitas como en producción: puntos unidos y los días encima; el último, el de hoy. · `VisitGaps`, `LoyaltyFacts`, `UpcomingVisits`, `VisitList` · piezas: Button, LoadingRegion, PanelBox, SkeletonList, Text, formatClock · usa: @/app/i18n, @/features/customers, @/i18n, @/lib/utils
- **ClientPage.tsx** — La fila del cliente: tipo, visita de la membresía y ritmo; lleva a su página. · `ClientSummaryRow`, `Fact`, `ClientPageContentProps`, `ClientPageContent` · piezas: Button, PanelBox, ProgressRing, Stat, Stepper, Text, ThemaTabs · usa: @/app/i18n, @/i18n, @/lib/utils
- **ClosedMoney.tsx** — El dinero de una cita que no se atendió: lo que se pagó por adelantado (con qué, su referencia y cuándo) y qu… · `ClosedMoney` · piezas: Button, PanelBox, PanelQuestion, Popover, PopoverContent, PopoverTrigger, Text · usa: @/app/i18n, @/features/transactions, @/i18n, @/lib/query
- **ConfirmationBadge.tsx** · `ConfirmationBadge` · piezas: StatusBadge, Tooltip, TooltipContent, TooltipTrigger · usa: @/app/i18n
- **DepositPage.tsx** — Pedir un anticipo, como una página del panel: cuánto (con atajos de 30 %, 50 % o todo) y por dónde va el enla… · `DepositPage`, `DepositStatus` · piezas: Button, Field, Input, NumberField, PanelBox, PanelFooter, PhoneInput, Spinner, Text · usa: @/app/i18n, @/features/booking, @/features/branches, @/icons/glyphs, @/lib/api, @/lib/query
- **HistoryTimeline.tsx** — La visita contada con horas reales: lo hecho, lo que va ahora y lo que falta. · `HistoryTimeline` · piezas: Text, Timeline, TimelineItem, formatClock · usa: @/app/i18n, @/i18n
- **NextVisitBooker.tsx** · `NextVisitBooker` · piezas: Button, PanelBox, PanelBoxHead, PanelFooter, SegmentedControl, Switch, Text, TimeSlotPicker, calendarLocale, formatClock · usa: @/app/i18n, @/features/booking, @/i18n, @/icons, @/lib/query
- **PanelBody.tsx** — El cuerpo del panel de una cita («Tarjeta + Arma la cita», la que eligió el usuario el 2026-10-18; las demás… · `PanelBodyProps`, `PanelPage`, `AppointmentPanelBody` · piezas: PanelCard, PanelFooter, Popover, PopoverAnchor, PopoverContent · usa: @/app/i18n, @/features/customers, @/icons/glyphs
- **PanelParts.tsx** — Las piezas del panel de una cita: las etiquetas del cliente, las alertas, la membresía, las fotos del corte y… · `ClientTags`, `CriticalAlerts`, `LoyaltyStrip`, `ReferencePhotos`, `ActionButtonProps`, `ActionButton`, `MenuExtra`, `MoreActionsMenu` · piezas: ActionMenu, Alert, AlertDescription, AlertTitle, Button, ProgressRing, Tag, Text · usa: @/app/i18n, @/icons/glyphs, @/lib/utils
- **PanelShared.tsx** — El avance arriba (como en el panel de siempre) con la hora real de cada paso, y el bloque de las citas enlaza… · `PanelStepper`, `LinkedField`, `LinkPickerField` · piezas: Button, Stepper, formatClock · usa: @/app/i18n, @/icons
- **PinSeries.tsx** · `PinSeries` · piezas: Alert, AlertDescription, AlertTitle, Button, PanelBox, Text, calendarLocale, formatClock · usa: @/app/i18n, @/i18n, @/icons, @/lib/api, @/lib/utils
- **ReceiptAutoClose.tsx** — Cuánto se queda a la vista el recibo recién cobrado. · `AUTO_CLOSE_SECONDS`, `ReceiptAutoCloseProps`, `ReceiptAutoClose` · piezas: Button, Progress, Text · usa: @/app/i18n
- **ReceiptPage.tsx** — El recibo de la cita cobrada, dentro del panel y con la cara del de la reserva en línea: el número y el día,… · `ReceiptPage` · piezas: Badge, Button, Heading, PanelBox, PanelFooter, Text, calendarLocale · usa: @/app/i18n, @/features/booking, @/features/payments, @/features/receipt, @/i18n, @/icons
- **RefundPage.tsx** · `RefundPage` · piezas: Button, Field, NumberField, PanelBox, PanelFooter, SegmentedControl, SelectableRow, Text · usa: @/app/i18n, @/features/branches, @/features/transactions, @/icons/glyphs, @/lib/query
- **RefundResult.tsx** — Cómo quedó la devolución: cuánto, su referencia, a dónde fue, por qué y quién la hizo. · `RefundResultProps`, `RefundResult` · piezas: Button, Heading, PanelBox, PanelFooter, Text · usa: @/app/i18n, @/features/transactions, @/i18n
- **SendReceiptPage.tsx** — Enviar el recibo, como una página del panel: lo cobrado línea por línea en el texto, y Correo y SMS para marc… · `SendReceiptPage` · piezas: calendarLocale · usa: @/app/i18n, @/features/receipt, @/i18n, @/lib/query
- **SendToClient.tsx** — Mandarle al cliente su recibo o el enlace para reagendar, como el recibo de la reserva en línea: Correo y SMS… · `SendToClientProps`, `SendToClient` · piezas: Button, Field, Input, PanelFooter, PhoneInput, Spinner, Text · usa: @/app/i18n, @/features/booking, @/icons, @/lib/api
- **SourceLine.tsx** — De dónde salió la cita y cuándo: «Reservó en línea hace 2 días». · `SourceLine` · piezas: Text, calendarLocale · usa: @/app/i18n, @/i18n, @/icons
- **StageParts.tsx** — El titular del momento y su línea: «Va 12 min tarde · Llámalo o escríbele». · `StageHeading`, `TicketSummary`, `PanelHeaderActions`, `QuickTilesProps`, `Tile`, `QuickTiles`, `TileRow` · piezas: Button, ClipperIcon, Heading, PanelBox, Popover, PopoverContent, PopoverTrigger, Text, Tooltip, TooltipContent, TooltipTrigger, formatClock · usa: @/app/i18n, @/features/booking, @/icons, @/lib/utils
- **StatusConfirm.tsx** — Confirmar que se cancela la cita o que no asistió, en un popover junto al botón que lo pidió: un modal encima… · `ClosingAction`, `ConfirmContent`, `PrepaidChoice`, `StatusConfirmContent`, `VoidSaleContent` · piezas: Button, Input, PopoverDescription, PopoverHeader, PopoverTitle · usa: @/app/i18n, @/lib/query
- **WalletReturnRow.tsx** — Al devolver una cuenta pagada en parte con lo suyo (saldo, sesión de paquete, cortesía): marcar para que vuel… · `WalletReturnRow` · piezas: SelectableRow, Text · usa: @/app/i18n, @/icons/glyphs
- **WriteMenu.tsx** — El menú de canales bajo lo que lo abre (un atajo o un botón). · `LinkMenu` · piezas: DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger
- **adjustRules.ts** — Lo que puede durar una cita, en minutos (lo mismo que acepta el servidor). · `DURATION_LIMITS`, `isValidDuration`, `adjustable`
- **appointmentAgent.ts** — El foco que el panel de una cita le pasa a Clipper al abrirlo. · `topicOf`, `AppointmentAgentInput`, `appointmentAgentFocus` · piezas: formatClock · usa: @/app/i18n, @/lib/chat
- **bookingStyle.tsx**
- **clientHighlightsModel.ts** — Lo primero que se lee de un cliente en «Sobre {nombre}», en el orden en que importa: si cumple, si se está pe… · `ClientTab`, `HighlightTone`, `ClientHighlight`, `OVERDUE_FACTOR`, `HighlightsInput`, `clientHighlights` · usa: @/features/customers
- **clientVisits.ts** — Cuántos saltos entre visitas se pintan: los más recientes. · `GAPS_SHOWN`, `BarberLoyalty`, `completedVisits`, `upcomingVisits`, `lastVisitOf`, `visitGaps`, `barberLoyalty`, `useClientVisits` · usa: @/features/customers
- **confirmation.ts** — Si el cliente confirmó que viene, en una palabra para el badge junto al título de la cita, y cómo (para su to… · `ConfirmationKind`, `ConfirmationState`, `confirmationOf` · usa: @/app/i18n
- **panelHooks.ts** — Abre el panel de Clipper hablando de esta cita y este cliente. · `useAskClipper`, `PanelPages`, `usePanelPages` · usa: @/app/i18n, @/i18n, @/lib/chat
- **panelLogic.ts** — Las etiquetas que van pegadas al nombre (SevenRooms, Mariana Tek): las que se calculan solas a partir de dato… · `TagTone`, `ClientTag`, `clientTags`, `clockRelation`, `restActions`, `mainAction`, `QuickId`, `quickActions`, `showsRequest`, `StageTitle`, `stageTitle`, `TRACK`, `trackIndexOf`, `isClosed` · usa: @/app/i18n
- **pinPlan.ts** — Una fecha: la misma hora si está libre; si no, la más cercana (a igual distancia, la más temprana). · `PinStop`, `pinDates`, `planStop`, `bookableStops` · piezas: isWorkingAt, minutesOfDay
- **prepaidHint.ts** — Lo que hay que saber antes de decidir: cuánto pagó por adelantado y a dónde volvería. · `prepaidHint`
- **sendTarget.ts** — A quién se manda algo desde el panel: la cita (donde queda el mensaje) y su correo y celular, ya puestos y ed… · `SendTarget`, `targetOf`
- **useAppointmentModel.ts** — Lo que todas las versiones del panel de una cita saben de ella: quién es, qué se hace, cuánto vale, qué alert… · `AppointmentHandlers`, `LOYALTY_EVERY`, `AppointmentModel`, `WriteDraft`, `WriteLink`, `StepTimes`, `useAppointmentModel` · piezas: formatClock · usa: @/app/i18n
- **useFreeSlots.ts** — Las horas libres de un barbero en un día, para el selector de día y hora: pide la agenda de ese día y apaga l… · `FreeSlots`, `useFreeSlots` · piezas: isWorkingAt, minutesOfDay
- **walletAmount.ts** — Lo que usó a su favor un pago, en dinero. · `walletAmountOf`
- **writeChannels.tsx** — Por dónde escribirle al cliente: SMS si hay celular, correo si lo dejó. · `MenuLink`, `writeMenu` · usa: @/app/i18n, @/icons/glyphs

### calendar/appointmentTabs

- **AppointmentLinkSection.tsx** — Lo que el panel de una cita necesita para sus citas enlazadas. · `AppointmentLinkProps`, `AppointmentLinkSectionProps`, `AppointmentLinkSection`, `LinkPickerProps`, `LinkPicker` · piezas: Button, ListItem, ListItemGroup, SearchableSelect, Text · usa: @/app/i18n, @/icons/glyphs, @/lib/search
- **AppointmentMessages.tsx** — Lo que se habló con el cliente sobre la cita, como una tarjeta más: lo que respondió al mensaje y los mensaje… · `AppointmentMessagesProps`, `AppointmentMessages` · piezas: Button, DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, LoadingRegion, PanelBox, SkeletonText, Text, Tooltip, TooltipContent, TooltipTrigger · usa: @/app/i18n, @/i18n, @/icons/glyphs, @/lib/api
- **AppointmentNotesTab.tsx** — Notas: las del cliente filtradas por tipo —Notas, Medicamento, Alergias— con chips y su contador, el formular… · `AppointmentNotesTabProps`, `AppointmentNotesTab` · piezas: Button, DrawerSection, EmptyState, Field, Select, SelectContent, SelectItem, SelectTrigger, SelectValue, Text, Textarea · usa: @/app/i18n, @/features/customers, @/icons/glyphs, @/lib/query

### calendar/checkout

- **AddMenu.tsx** — Lo que el botón «Agregar» suma a la cuenta. · `AddKind`, `AddMenu` · piezas: Button, DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger · usa: @/icons/glyphs
- **BarberSwitch.tsx** — Quién hizo el servicio: el nombre con su flecha; al tocarlo, los barberos de la sucursal. · `BarberSwitchProps`, `BarberSwitch` · piezas: Button, DropdownMenu, DropdownMenuContent, DropdownMenuLabel, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuTrigger · usa: @/app/i18n, @/icons/glyphs
- **BillSection.tsx** — Las citas que se cobran juntas: las de su visita y las que se sumaron desde «Agregar» (y, si se quiere, se en… · `VisitSection`, `ServicesSection`, `ProductsSection`, `GiftSaleField`, `DiscountField` · piezas: ActionTile, Button, Chip, Field, IconTile, Input, ListItem, ListItemGroup, NumberField, PanelBox, PanelBoxHead, SegmentedControl, Switch, Text · usa: @/features/branches, @/icons/glyphs
- **CardProcessing.tsx** — Mientras el datáfono contesta: cuánto se pasa y en cuál. · `CardProcessing` · piezas: Heading, PanelCard, Spinner, Text
- **CheckoutBills.tsx** · `CheckoutBill` · piezas: Button, SearchableSelect · usa: @/icons/glyphs
- **CouponField.tsx** — Canjear un cupón de la barbería en la caja: se escribe el código, el servidor dice si vale para este cliente… · `CouponField`, `SavedCoupons` · piezas: Button, IconTile, Input, PanelBox, PanelBoxHead, Text · usa: @/features/marketing, @/icons/glyphs, @/lib/api
- **OrderCard.tsx** — «Tu orden», como en la reserva: una línea por cita y por producto, y las cuentas. · `OrderCard` · piezas: Heading, PanelBox, Separator, Text
- **PayLink.tsx** — Correo y SMS, como el recibo, o copiarlo para mandarlo por otro lado. · `ShareLink`, `LinkWaiting` · piezas: Alert, AlertDescription, Button, PanelBox, Spinner, Text · usa: @/app/i18n, @/icons, @/lib/query
- **PaySection.tsx** · `PayMethods` · piezas: Alert, AlertDescription, Button, Chip, Field, IconTile, Input, NumberField, PanelBox, SegmentedControl, Select, SelectContent, SelectItem, SelectTrigger, SelectValue, SelectableRow, Text · usa: @/features/branches, @/features/payments, @/icons, @/icons/glyphs
- **SplitPage.tsx** — Separar la cuenta: se marca qué servicios y productos pasan a la nueva (de un producto, cuántas unidades) y s… · `SplitPageProps`, `SplitPage` · piezas: Button, PanelBox, PanelFooter, SelectableRow, Spinner, Text · usa: @/icons/glyphs
- **WalletSection.tsx** — «A su favor» en el cobro: la cortesía de su membresía (si el servicio de premio va en la cuenta), una sesión… · `WalletSection` · piezas: NumberField, PanelBox, Switch, Text · usa: @/features/branches, @/icons/glyphs
- **addOptions.tsx** — Lo que se puede sumar al cobro desde «Agregar», como opciones del buscador: servicios, productos y otras cita… · `serviceOptions`, `productOptions`, `visitOptions` · usa: @/lib/search
- **allocate.ts** — Reparte `parts` entre cuentas de `dues` (lo que cobra cada cita). · `AllocatedPayment`, `allocateParts`, `paymentOf`
- **payLines.ts** — Cómo se reparte un cobro entre formas de pago, sin interfaz. · `PayMode`, `LineMethod`, `PayLinkRef`, `PayLine`, `cents`, `equalLines`, `linesTotal`, `giftOf`, `mixedLines`, `LinesPayment`, `paymentOfLines`
- **payments.ts** — Se pregunta al elegir tarjeta, cada vez: un datáfono se apaga entre un cobro y otro. · `useDeviceStatus`, `usePayLink`, `useCheckPayLink`, `CardProblem`, `cardProblemOf` · llama: GET /devices/status, POST /appointments/${appointmentId}/payment-link, GET /payment-links/${token} · usa: @/lib/api
- **useCheckout.ts** — Cómo paga: efectivo, tarjeta, link, tarjeta de regalo, mixto (dos formas) o en partes. · `PayChoice`, `DiscountType`, `GiftSaleDraft`, `UseCheckoutOptions`, `useCheckout`, `CheckoutController` · usa: @/app/i18n, @/features/branches, @/features/customers, @/features/marketing, @/features/payments, @/features/settings, @/lib/query

### calendar/clientNotes

- **ClientNotes.tsx** — Las notas de un cliente, iguales en la cita y en su ficha: el filtro por tipo (chips con su contador) y la li… · `MIN_NOTE_LENGTH`, `NoteKindChipsProps`, `NoteKindChips`, `ClientNoteListProps`, `ClientNoteList` · piezas: Button, Chip, ConfirmDialog, Field, RowActionsMenu, Select, SelectContent, SelectItem, SelectTrigger, SelectValue, Text, Textarea · usa: @/app/i18n, @/features/customers, @/i18n, @/icons/glyphs, @/lib/query

### calendar/compact

- **AgendaWindow.tsx** — Las ventanas de la agenda. · `AgendaWindowProps`, `AgendaWindow`, `PanelSubpage` · piezas: Button, PanelSubpage, SidePanelShell, useCompactViewport · usa: @/i18n, @/icons
- **CompactHeader.tsx** — La cabecera de la agenda por debajo de 1024 px: una fila con el día y, debajo, de quién es la agenda que se m… · `CompactHeaderProps`, `CompactHeader` · piezas: Button, Chip, PeriodStepper, ScreenMenu, calendarLocale · usa: @/app/i18n, @/i18n, @/icons/glyphs, @/lib/utils
- **CompactWeek.tsx** — Un día de la semana, ya sumado: lo que en escritorio es una columna de la tabla. · `CompactWeekDay`, `CompactWeek` · piezas: ListItem, ListItemGroup, Progress, Text · usa: @/app/i18n, @/i18n, @/lib/utils
- **MonthPanel.tsx** — El mes desplegado bajo la fecha. · `MonthPanelProps`, `MonthPanel` · piezas: Calendar, Collapsible, CollapsibleContent
- **compactActions.tsx** — Las dos que tienen su botón junto a la fecha; las demás van en «Más acciones». · `FILTERS_ACTION`, `VIEW_OPTIONS_ACTION`, `CompactActionsInput`, `compactActions` · usa: @/app/i18n, @/icons/glyphs
- **edgeToEdge.ts** — Deshace el margen del marco (AdminShell) para que la rejilla llegue a los bordes y al final de la pantalla: e… · `EDGE_TO_EDGE`
- **monthRoom.ts** — Al elegir un día el mes sigue abierto, salvo en una pantalla baja: allí se guarda para que se vea la agenda. · `keepsMonthOpen`
- **useDaySwipe.ts** — Deslizar de lado para pasar de día, como en la app. · `useDaySwipe`
- **usePanelTrail.ts** — De dónde se vino, para que «Atrás» y «Cancelar» vuelvan un nivel en el teléfono: del cobro a la cita, de la c… · `usePanelTrail`
- **usePhone.ts** — Un teléfono: la agenda usa columnas más angostas. · `usePhone` · usa: @/hooks/useMediaQuery
- **wrapButton.ts** — En pantalla chica, el botón de abajo pasa a dos líneas cuando su texto no cabe: cortado no se sabe qué hace. · `WRAP_BUTTON`

### calendar/createAppointment

- **ClientPicker.tsx** — Elegir el cliente en su sitio, como en «Crear cita»: buscar por nombre, celular o correo y tocarlo; sin busca… · `ClientPickerProps`, `ClientPicker` · piezas: Button, PickerList · usa: @/app/i18n, @/icons
- **CreateCardsBody.tsx** · `CreateCardsBody` · piezas: Button, PickerField, TaskCard · usa: @/app/i18n, @/icons
- **GroupPeople.tsx** — Las demás personas que se agendan a la vez: tocar una la abre para cambiarla; la cruz la quita. · `GroupPeople` · piezas: Badge, Button, IconTile, ListItem, PanelBox, PanelQuestion · usa: @/app/i18n, @/icons
- **NewClientPage.tsx** — Crear un cliente sin salir de la cita o de la venta: una página del panel que, al guardar, vuelve con él eleg… · `NewClientPageProps`, `NewClientPage` · piezas: Button, PanelFooter, Spinner · usa: @/app/i18n, @/features/customers
- **NewGuestPage.tsx** — Agregar un invitado sin salir de la cita: una página del panel que, al guardar, vuelve con él elegido. · `NewGuestPageProps`, `NewGuestPage` · piezas: Button, PanelFooter, Spinner · usa: @/app/i18n, @/features/customers, @/lib/query
- **SeriesPreview.tsx** — Lo que va a pasar con una cita que se repite, antes de guardarla: cuántas quedan y qué fechas se omiten, con… · `SeriesPreview` · piezas: Alert, AlertDescription, AlertTitle, Text, calendarLocale · usa: @/app/i18n, @/i18n, @/icons
- **barberPrice.ts** — Lo que cobra un barbero por lo elegido: su precio en Equipo o, sin él, el de la carta. · `barberPrice`
- **createBody.ts** — Lo que recibe cada propuesta de «Crear cita»: el motor, la sucursal (para las horas libres) y crear un client… · `CreateBodyProps`
- **createGroup.ts** — Lo elegido para una persona. · `CreatePerson`, `MissingField`, `blankPerson`, `missingOf`, `servicesOf`, `personPrice`, `PersonInputOptions`, `personInput`, `heldAppointments`, `rejectedIndex`
- **createModel.ts** — Lo que sale del buscador de clientes: sin «sin cita previa» ni bloqueados, por nombre, celular o correo; sin… · `matchClients`, `useWhenLabel`, `groupTimes` · piezas: calendarLocale, formatClock · usa: @/app/i18n, @/i18n, @/lib/search
- **createSummary.tsx** — Lo que casi nunca se toca: sin cita previa, repetir y la nota para el barbero. · `ExtrasCard` · piezas: DatePicker, Field, PanelBox, Select, SelectContent, SelectItem, SelectTrigger, SelectValue, Switch, Text, Textarea · usa: @/app/i18n, @/i18n
- **createTime.tsx** — Por qué no se puede a esa hora (pisa otra cita o un recurso completo), justo debajo de las horas. · `TimeChooserProps`, `TimeChooser`, `TimeProblems`, `SuggestedSlots` · piezas: Alert, AlertDescription, AvatarGroup, Chip, DayStrip, EmptyState, LoadingRegion, Skeleton, Text, TimeSlotGroups, formatClock, minutesOfDay · usa: @/app/i18n, @/i18n, @/icons, @/icons/glyphs
- **daySlots.ts** — Cada cuánto se ofrece una hora. · `SLOT_STEP_MINUTES`, `FreeTime`, `freeTimes`, `windowOf` · piezas: atMinutes, isWorkingAt
- **useCreateClosing.tsx** — El cierre de la tarea: el total y la duración, y «Agendar · Hoy · 3:00 p. · `useCreateClosing` · usa: @/app/i18n, @/icons
- **useCreateDraft.ts** — El motor de «Crear cita», el mismo para todas las propuestas: lo que se ha elegido (cliente, servicios, barbe… · `CreateAppointmentInitial`, `CreatePreview`, `CreateAppointmentDraft`, `CreateDraftOptions`, `CreateDraft`, `CreatePerson`, `MissingField`, `useCreateDraft` · piezas: atMinutes, formatClockRange, isWorkingAt, minutesOfDay · usa: @/app/i18n, @/lib/api, @/lib/query
- **useDaySlots.ts** — Las horas libres de un día para varios barberos a la vez, como la reserva en línea: por cada hora, quiénes pu… · `DaySlots`, `useDaySlots`

### calendar/dayPanel

- **DayPanel.tsx** — El día de un vistazo, en el panel de la derecha, sin dejar la Semana o el Mes: si suele ser pesado o suave, c… · `DayPanelProps`, `DayPanel` · piezas: Badge, Button, PanelBox, Progress, SkeletonFor, Stat, Tabs, TabsContent, TabsList, TabsTrigger, Text · usa: @/app/i18n, @/features/team, @/i18n, @/icons/glyphs, @/lib/query, @/lib/utils
- **DayPanelLists.tsx** · `DayAppointments`, `DayClients`, `DayBlocks`, `DayAbsences` · piezas: Button, EmptyState, IconTile, ListItem, ListItemGroup, Select, SelectContent, SelectItem, SelectTrigger, SelectValue, StatusBadge, atMinutes, formatClockRange, parseClock · usa: @/app/i18n, @/features/team, @/icons/glyphs
- **dayPanelModel.ts** — Lo que el panel del día cuenta, sin interfaz. · `DayClient`, `clientsOf`, `DayClientOrder`, `arrangeClients`, `absencesOn` · usa: @/features/team

### calendar/timeOff

- **BarberField.tsx** — De quién es la ausencia o el bloqueo, como el barbero en «Crear cita»: un campo con su foto que abre la lista… · `BarberField` · piezas: PickerField · usa: @/app/i18n
- **BlockDaysField.tsx** — Los días de un bloqueo personalizado: cuáles de la semana y, si no son iguales, a qué horas cada uno. · `BlockDaysFieldProps`, `BlockDaysField` · piezas: SettingsSwitch, Text, TimePicker, ToggleGroup, ToggleGroupItem, calendarLocale · usa: @/app/i18n, @/features/branches, @/features/team, @/i18n
- **BlockForm.tsx** — Crear o editar un bloqueo: una franja del barbero que deja de estar disponible —almuerzo, reunión, capacitaci… · `BlockFormProps`, `BlockForm` · piezas: Button, DatePicker, Field, PanelFooter, Select, SelectContent, SelectItem, SelectTrigger, SelectValue, SettingsSwitch, Text, Textarea, TimePicker, parseClock · usa: @/app/i18n, @/i18n, @/icons, @/lib/api, @/lib/query
- **TimeOffDays.tsx** — Los días que pide una ausencia, uno por fila: si suele ser pesado, cuántas citas hay que mover y cómo queda e… · `TimeOffDaysProps`, `TimeOffDays` · piezas: Accordion, AccordionContent, AccordionItem, AccordionTrigger, ListItem, ListItemGroup, PanelQuestion, Text, calendarLocale · usa: @/app/i18n, @/features/team, @/i18n, @/lib/utils
- **TimeOffDrawer.tsx** — Abrir «Agregar» ya puesto: el tipo, de quién, o el bloqueo que se edita (desde la columna del barbero o la ag… · `TimeOffAdd`, `TimeOffFocus`, `TimeOffDrawerProps`, `TimeOffDrawer` · piezas: Button, DateRangePicker, Input, PanelFooter, SegmentedControl, Text, useCompactViewport · usa: @/app/i18n, @/features/team, @/icons, @/lib/query
- **TimeOffList.tsx** — La lista de ausencias y bloqueos: el estado arriba, y debajo cuántas hay con un solo botón «Filtros» al lado. · `TimeOffListProps`, `TimeOffList` · piezas: Badge, Button, EmptyState, FilterPanel, FilterPanelSelect, IconTile, ListItem, ListItemGroup, PanelQuestion, SegmentedControl, Text, calendarLocale · usa: @/app/i18n, @/features/team, @/i18n, @/icons/glyphs
- **TimeOffReview.tsx** — Revisar una solicitud antes de aprobarla. · `AbsenceReview`, `BlockReview` · piezas: Button, Input, PanelFooter, PanelHeadLine, Text, calendarLocale · usa: @/app/i18n, @/features/team, @/i18n, @/icons/glyphs, @/lib/query
- **TimeOffStatusBadge.tsx** · `TimeOffStatusBadge` · piezas: StatusBadge · usa: @/app/i18n, @/features/team
- **pendingAbsences.ts** — Las ausencias por aprobar de un día, rayadas en la columna de quien las pide: todavía no bloquean la agenda. · `pendingAbsenceEvents` · usa: @/features/team
- **timeOffFilters.ts** — La lista de «Ausencias y bloqueos» sin interfaz: junta las dos cosas en un mismo tipo de fila, por fecha, y l… · `TimeOffKindFilter`, `TimeOffStatusTab`, `TimeOffWhen`, `TimeOffBooked`, `TimeOffFilters`, `NO_FILTERS`, `TIME_OFF_FILTER_KINDS`, `TimeOffRow`, `timeOffRows`, `filterTimeOff`, `countFilters` · usa: @/features/team
- **timeOffModel.ts** — Una ausencia como la ve la agenda (la de Equipo trae más campos). · `TimeOffAbsence`, `daysOf`, `DayCoverage`, `coverageFor`, `isShortHanded`, `ABSENCE_BLOCK_PREFIX`, `isAbsenceBlock`, `blockAppliesOn`, `isBlockSeries`, `blockInputOf`, `singleDayBlock`, `seriesFrom`, `TimeOffPreview`, `previewSpanOn`
- **usePlacedPreview.ts** — Pasa a la agenda lo que se está armando y recuerda si ya cambió frente a lo que venía puesto (el tipo solo no… · `usePlacedPreview`

### catalog

- **BranchAvailability.tsx** — En el formulario: un interruptor por sucursal y «Activar en todas». · `BranchAvailabilityFieldProps`, `BranchAvailabilityField`, `BranchAvailabilityCardProps`, `BranchAvailabilityCard` · piezas: Badge, Button, InfoCard, Switch, Text · usa: @/app/i18n
- **CatalogGalleryCard.tsx** — Las fotos de una ficha del catálogo. · `CatalogGalleryCard` · piezas: InfoCard · usa: @/app/i18n, @/features/booking
- **CatalogGalleryField.tsx** — Cuántas fotos caben además de la principal: las mismas que admite el servidor. · `MAX_GALLERY_PHOTOS`, `CatalogGalleryFieldProps`, `CatalogGalleryField` · piezas: Button, Field · usa: @/app/i18n, @/features/booking, @/icons/glyphs
- **CatalogHomeSkeleton.tsx** — Una tarjeta del pulso tal como se verá: título, icono y tono; la cifra es la que espera. · `PulseSlot`, `AttentionSkeleton`, `CatalogHomeSkeletonProps`, `CatalogHomeSkeleton` · piezas: FilterTiles, LoadingRegion, MetricSummary, Skeleton, SkeletonTable
- **CatalogPhotoField.tsx** — La foto de una ficha del catálogo —un servicio, un producto—: la miniatura como se verá en la lista, el botón… · `CatalogPhotoFieldProps`, `CatalogPhotoField` · piezas: Button, Field, IconTile, ImageCropDialog · usa: @/app/i18n, @/icons/glyphs
- **CategoriesDrawer.tsx** — Las categorías de un catálogo —servicios, productos— en un solo panel: la lista con su buscador y cuántos reg… · `CategoryVisibility`, `CatalogCategory`, `CategoryDraft`, `CategoriesDrawerMessages`, `CategoriesDrawerProps`, `CategoryChange`, `CategoriesDrawer` · piezas: Button, ConfirmDialog, DrawerShell, EmptyState, Field, IconTile, Input, ListItem, RowActionsMenu, SearchField, Switch, Text, Textarea · usa: @/app/i18n, @/i18n, @/icons/glyphs, @/lib/api, @/lib/search, @/lib/viewport
- **CategoryContents.tsx** — Un servicio, un combo o un producto visto desde su categoría. · `CategoryItem`, `CategoryContentsProps`, `CategoryContents`, `CategoryPickerProps`, `CategoryPicker` · piezas: Badge, EmptyState, ListItem, SearchField, SelectableRow, Text · usa: @/app/i18n, @/lib/search
- **TaxGroupField.tsx** — Con qué impuesto se cobra: el de la sucursal, ninguno, o uno de Configuración › Impuestos. · `TaxGroupFieldProps`, `TaxGroupField` · piezas: Field, Select, SelectContent, SelectItem, SelectSeparator, SelectTrigger, SelectValue · usa: @/app/i18n, @/features/branches
- **catalogAccess.ts** — Qué deja hacer el rol con un catálogo —servicios o productos— y si ve sus cifras de negocio. · `CatalogKind`, `CatalogAccess`, `catalogAccess` · usa: @/features/access
- **catalogSort.ts** — El orden de una lista del catálogo por la columna que se toca. · `CatalogSort`, `SortValue`, `SortValues`, `nextCatalogSort`, `sortCatalog`
- **sortableCells.tsx** — Las mismas celdas, con el encabezado de cada columna convertido en el botón que la ordena. · `SortableCellsOptions`, `sortableCells` · piezas: SortOnlyHeader
- **useCatalogTax.ts** — El impuesto de un servicio o producto, tal como llega del servidor. · `CatalogTax`, `TaxOption`, `CatalogTaxTexts`, `useCatalogTax` · usa: @/app/i18n, @/features/branches, @/features/settings, @/i18n
- **useManagedBranches.ts** — Las sucursales que maneja quien mira: todas para el dueño y, para los demás, las de su ficha de equipo. · `useManagedBranches` · usa: @/features/access, @/features/branches, @/features/team

### clipper

- **clipperBackend.ts** — Clipper con modelo detrás del chat. · `ClipperBackendContext`, `ClipperBackendOptions`, `sendClipperFeedback`, `resetClipperAvailability`, `toModelMessages`, `createClipperBackend` · usa: @/lib/api, @/lib/chat
- **proposals.ts** — Las propuestas de Clipper (docs/API_CONTRACT.md, «Clipper»): mover, crear o cancelar una cita, bloquear un ra… · `Translate`, `ProposalContext`, `Proposer`, `ProposalError`, `PROPOSERS`, `ProposalName`, `isProposalName`, `proposalSummary`, `runClipperAction` · usa: @/app/i18n, @/features/calendar, @/i18n, @/lib/chat
- **tools.ts** — Lo que hace cada herramienta de Clipper (el catálogo está en `src/lib/clipper/toolCatalog.ts`). · `ClipperToolContext`, `weekOf`, `TOOL_LABEL_KEYS`, `isToolName`, `runClipperTool` · llama: GET /reports/week, GET /customers/${id}/next-visit, GET /customers/reactivation, GET /reports/menu, GET /team/lineup/turn · usa: @/features/calendar, @/features/customers, @/features/payroll, @/features/review, @/features/transactions, @/help/content, @/lib/api, @/lib/chat, @/lib/clipper, @/lib/help

### clipper/evals

- **questions.ts** — El conjunto de evaluación de Clipper (informe 11, P0 «Evaluaciones y registro»): preguntas como las hace el e… · `EvalVariant`, `EvalExpect`, `EvalQuestion`, `CLIPPER_EVALS` · usa: @/lib/clipper

### comments

- **PlatformComments.tsx** — Los comentarios de revisión en toda la plataforma, los mismos de la reserva en línea: el botón va en la cabec… · `PlatformCommentsProvider`, `PlatformCommentLayer`, `PlatformCommentsPanel` · piezas: CommentLayer, CommentsPanel, CommentsProvider, SidePanelShell, useComments · usa: @/features/booking, @/lib/comments

### customers

- **BlockReasonField.tsx** — El motivo de un bloqueo: obligatorio y corto. · `BlockReasonField` · piezas: Field, Textarea · usa: @/app/i18n
- **CustomerBlockDialog.tsx** — Bloquear a un cliente, con su motivo, o desbloquearlo. · `CustomerBlockDialogProps`, `CustomerBlockDialog` · piezas: ConfirmDialog, FormDrawer · usa: @/app/i18n, @/lib/query
- **CustomerBulkWhatsAppDialog.tsx** — Escribirles a varios por WhatsApp (desde un aviso o una selección): un texto con `{nombre}`, la lista con a q… · `CustomerBulkWhatsAppDialogProps`, `CustomerBulkWhatsAppDialog` · piezas: Button, Field, LoadingRegion, ModalShell, Select, SelectContent, SelectItem, SelectTrigger, SelectValue, SkeletonList, SkeletonText, Text, Textarea · usa: @/app/i18n, @/icons/glyphs, @/lib/api
- **CustomerFormDrawer.tsx** — Crear o editar un cliente sin salir de donde se está. · `CustomerFormDrawerProps`, `CUSTOMER_FORM_ID`, `CustomerFormDrawer`, `CustomerFormBodyProps`, `CustomerFormBody` · piezas: Alert, AlertDescription, Button, Collapsible, CollapsibleContent, CollapsibleTrigger, DatePicker, Field, FormDrawer, Input, PhoneInput, Select, SelectContent, SelectItem, SelectTrigger, SelectValue, Switch, Text, fromIsoDate, toIsoDate · usa: @/app/i18n, @/features/branches, @/icons/glyphs, @/lib/api, @/lib/utils
- **CustomerFormulasTab.tsx** — `startAdding`: abre ya con el panel de una fórmula nueva («Anotar fórmula» desde otra pestaña de la ficha). · `CustomerFormulasTab` · piezas: Button, ConfirmDialog, DrawerShell, EmptyState, IconTile, InfoCard, ListItem, ListItemGroup, LoadingRegion, SkeletonList · usa: @/app/i18n, @/i18n, @/icons/glyphs, @/lib/api, @/lib/query
- **CustomerGroupsBar.tsx** — Los grupos guardados de Clientes: cada uno es un filtro con nombre («VIP con cera», «Le toca volver de Instag… · `CustomerGroupsBarProps`, `CustomerGroupsBar` · piezas: Button, Input, LoadingRegion, Skeleton · usa: @/app/i18n, @/features/marketing, @/icons/glyphs, @/lib/api, @/lib/utils
- **CustomerGuests.tsx** · `CustomerGuestsTab` · piezas: Alert, AlertDescription, Button, ConfirmDialog, DrawerShell, EmptyState, Field, FormDrawer, IconTile, Input, ListItem, ListItemGroup, PhoneInput, RowActionsMenu, StatusBadge · usa: @/app/i18n, @/features/branches, @/i18n, @/icons/glyphs, @/lib/api, @/lib/query
- **CustomerHistoryTabs.tsx** · `CustomerAppointmentsTab`, `CustomerPaymentsTab`, `CustomerProductsTab` · piezas: Badge, EmptyState, IconTile, ListItem, ListItemGroup, StatusBadge, Table, TableBody, TableCell, TableHead, TableHeader, TableRow, TableShell · usa: @/app/i18n, @/i18n, @/icons/glyphs
- **CustomerImportDrawer.tsx** — Traer los clientes de otro software sin pedírselos a soporte: se sube el Excel o el CSV, se revisa qué column… · `CustomerImportDrawerProps`, `CustomerImportDrawer` · piezas: DrawerShell, Stepper, ThemaTabs · usa: @/app/i18n
- **CustomerLoyalty.tsx** — El último corte: la fórmula en una línea y sus fotos, para repetirlo igual. · `LastCutCard`, `CustomerTags`, `ReferralCard` · piezas: Badge, Button, InfoCard, MultiSelect, PanelField, Text · usa: @/app/i18n, @/i18n, @/icons/glyphs, @/lib/api
- **CustomerNextVisit.tsx** — Cuándo le toca volver según su frecuencia, y los huecos reales con su barbero (a su hora de siempre) para age… · `CustomerNextVisit` · piezas: Button, InfoCard, LoadingRegion, Skeleton, Text · usa: @/app/i18n, @/i18n, @/icons/glyphs, @/lib/utils
- **CustomerNoteDrawer.tsx** — Una nota nueva del cliente: qué tipo es —una alergia no se lee igual que una preferencia— y el texto. · `CustomerNoteDrawerProps`, `CustomerNoteDrawer` · piezas: Alert, AlertDescription, Field, FormDrawer, Textarea, ThemaTabs · usa: @/app/i18n, @/features/calendar, @/icons/glyphs, @/lib/api
- **CustomerOverview.tsx** — El resumen de un cliente: lo que hay que saber antes de atenderle arriba —alergias, medicamentos y la actitud… · `CustomerOverviewProps`, `CustomerOverview`, `CustomerConductAlert`, `CustomerContactCard`, `ReliabilityBar`, `CustomerNotes` · piezas: Alert, AlertDescription, AlertTitle, Button, InfoCard, MetricCard, Stat, StatusBadge, Text, goldCss · usa: @/app/i18n, @/features/calendar, @/features/team, @/i18n, @/icons/glyphs
- **CustomerPhotoField.tsx** — La foto del cliente: cómo se verá, subirla con recorte redondo y quitarla. · `CustomerPhotoFieldProps`, `CustomerPhotoField` · piezas: Button, Field, ImageCropDialog · usa: @/app/i18n, @/icons/glyphs
- **CustomerPlaceFields.tsx** — País, estado y ciudad: cada uno abre el siguiente, y cambiar uno vacía los de abajo. · `CustomerPlace`, `CustomerPlaceFields` · piezas: Field, Input, SearchableSelect · usa: @/app/i18n
- **CustomerPrivacy.tsx** — Los datos del cliente y sus derechos, en su ficha: el permiso aparte para anotar alergias y medicamentos (dat… · `CustomerPrivacy`, `HealthConsentRow`, `RequestItem` · piezas: Badge, Button, ConfirmDialog, Field, InfoCard, LoadingRegion, ModalShell, Select, SelectContent, SelectItem, SelectTrigger, SelectValue, SkeletonList, Text, Textarea · usa: @/app/i18n, @/features/legal, @/i18n, @/icons/glyphs, @/lib/api
- **CustomerRelationship.tsx** — Lo que el cliente tiene a su favor: cuánto le falta para la cortesía de la membresía, sus paquetes, el saldo… · `CustomerWallet`, `CustomerContactLog`, `MarketingConsentRow`, `GiftSent`, `ReviewList`, `ConsentLeaf` · piezas: Badge, Button, ConfirmDialog, InfoCard, LoadingRegion, ProgressRing, SkeletonList, Text · usa: @/app/i18n, @/features/calendar, @/features/legal, @/features/team, @/i18n, @/icons/glyphs, @/lib/api, @/lib/utils
- **CustomerTagDialog.tsx** — Poner o quitar una etiqueta a los clientes marcados, de una vez. · `CustomerTagDialog` · piezas: Field, FormDrawer, Input, ThemaTabs · usa: @/app/i18n, @/lib/api
- **CustomerWhatsAppDialog.tsx** — Escribirle a un cliente por WhatsApp sin copiar ni pegar: se elige para qué, se ajusta el texto y se abre Wha… · `CustomerWhatsAppDialogProps`, `CustomerWhatsAppDialog` · piezas: Alert, AlertDescription, Field, FormDrawer, Select, SelectContent, SelectItem, SelectTrigger, SelectValue, Textarea · usa: @/app/i18n, @/i18n, @/icons/glyphs, @/lib/api
- **FormulaDrawer.tsx** — Anotar una fórmula: primero el servicio (corte, barba, color, cejas, tratamiento u otro) en tarjetas, luego s… · `FormulaDrawer` · piezas: DrawerSection, FormDrawer, SingleSelect, Text, Textarea · usa: @/app/i18n, @/features/booking, @/icons/glyphs, @/lib/api
- **FormulaFieldInput.tsx** — Un campo de la fórmula con la pieza que le va: segmentos para pocas opciones cortas, desplegable para una lis… · `FormulaFieldInput` · piezas: Field, Input, MultiSelect, SegmentedControl, SingleSelect · usa: @/app/i18n
- **GuestForm.tsx** — Los dos datos de un invitado: su nombre y qué es del cliente. · `GuestFieldsProps`, `GuestFields` · piezas: Field, Input · usa: @/app/i18n
- **PrivacyRequestsDrawer.tsx** — Todas las solicitudes de datos de la barbería, las abiertas primero: qué pidió cada cliente y hasta cuándo ha… · `PrivacyRequestsDrawer` · piezas: DrawerShell, LoadingRegion, SkeletonList, Text, ThemaTabs · usa: @/app/i18n
- **api.ts** — Contrato de clientes; ver docs/API_CONTRACT.md. · `customersApi` · llama: GET /customers, GET /customers/${id}, POST /customers, PATCH /customers/${id}, DELETE /customers/${id}, POST /clients/${id}/notes, POST /customers/${id}/guests, PATCH /customers/${id}/guests/${guestId}, POST /customers/${id}/guests/${guestId}/convert, DELETE /customers/${id}/guests/${guestId} · usa: @/features/calendar, @/lib/api
- **customerAccess.ts** · `useCustomerPermissions` · usa: @/features/access
- **customerLabels.ts** — El celular se enseña a medias —prefijo y los cuatro últimos— como en producción: alcanza para reconocer a qui… · `maskPhone`, `SOURCE_KEYS` · usa: @/app/i18n
- **customerPermissions.ts** — Si quien mira puede ver a ese cliente: todo, o solo los suyos. · `isOwnCustomer`, `canSeeCustomer`, `CustomerPermissions`, `customerPermissions` · usa: @/features/access
- **customersShared.tsx** — Las piezas chicas del módulo de clientes: el segmento con su color y su icono, y el avatar. · `SegmentBadge`, `CustomerAvatar` · piezas: Avatar, AvatarFallback, AvatarImage, Badge, initialsOf · usa: @/app/i18n
- **customersUtils.ts** — Un color por momento de la relación: del más valioso al que ya no está. · `SEGMENT_STYLE`, `APPOINTMENT_STATUS_BADGE`, `branchName`, `daysSince`, `formatAgo`, `downloadCsv` · usa: @/features/branches, @/features/payroll, @/icons/glyphs
- **formulaFields.ts** — Las fórmulas del cliente: cómo se le hace cada servicio para repetirlo igual, sea corte, barba, color, cejas… · `FORMULA_SERVICES`, `FormulaService`, `FormulaFieldKind`, `FormulaField`, `isLiteralOption`, `FORMULA_FIELDS`, `SERVICE_KEYS`, `fieldLabelKey`, `optionLabelKey`, `MULTI_SEPARATOR`, `splitMulti` · usa: @/app/i18n
- **formulaIcons.ts** — El icono de cada servicio: el de las tarjetas para elegirlo y el de sus campos en la ficha. · `SERVICE_ICONS` · usa: @/icons/glyphs
- **groupFilter.ts** — Cuántos días antes del cumpleaños entra en «cumple esta semana». · `BIRTHDAY_WINDOW_DAYS`, `UNRELIABLE_MISSES`, `ALERT_IDS`, `CustomerAlertId`, `GroupCustomer`, `BOOK_FILTER_KEYS`, `BookFilterKey`, `GroupFilters`, `EMPTY_FILTERS`, `usesBookFilters`, `usesListFilters`, `daysToBirthday`, `ALERT_MATCHERS`, `matchesGroup`, `isEmptyFilter`, `sameFilters` · usa: @/lib/conditions
- **importApi.ts** — Importar clientes por pasos. · `IMPORT_CHUNK`, `IMPORT_MAX_MB`, `IMPORT_MAX_ROWS`, `IMPORT_ACCEPT`, `CustomerImport`, `ImportCounts`, `ImportHistory`, `ImportMappingResult`, `ImportSample`, `ImportInvalidReason`, `ImportReview`, `analyzeImport`, `saveImportMapping`, `saveImportPrefix`, `startImport`, `importChunk`, `importTemplate`, `importReport`, `useImportReview`, `useImportHistory`, `useResumableImports`, `useRefreshImports`, `useDiscardImport`, `useUndoImport` · llama: POST /customers/import/analyze, GET /customers/import/template, GET /customers/import, GET /customers/import/resumable · usa: @/features/customers2, @/lib/api
- **importColumns.ts** — Qué columna del archivo es cada dato: se adivina por el nombre de la cabecera (en español o inglés, con o sin… · `IMPORT_FIELDS`, `ImportField`, `ColumnMap`, `guessColumns`, `toIsoDate`, `ImportRow`, `rowFrom`
- **loyalty.ts** · `CutInput`, `loyaltyApi`, `useTagCatalog`, `useBulkTags`, `useSetTags`, `useCustomerCuts`, `useCutActions` · llama: GET /customers/tags, POST /customers/tags, PUT /customers/${id}/tags, GET /customers/${id}/cuts, POST /customers/${id}/cuts, PATCH /customers/${id}/cuts/${cutId}, DELETE /customers/${id}/cuts/${cutId} · usa: @/lib/api
- **loyaltyModel.ts** — Lo que la barbería recuerda y premia de cada cliente (docs/API_CONTRACT.md, «Clientes › Cortes, etiquetas y r… · `CUSTOMER_SOURCES`, `customerSourceSchema`, `CustomerSource`, `cutFormulaSchema`, `CutFormula`, `cutRecordSchema`, `CutRecord`, `referralSummarySchema`, `ReferralSummary`, `EMPTY_FORMULA`, `formulaLine`
- **newCustomerPrefill.ts** — El país de una sucursal (como lo guarda su ficha: código o nombre) en la lista del campo de celular. · `phoneCountryOf`, `prefillFromSearch` · piezas: PHONE_COUNTRIES
- **overdue.ts** · `OverdueFacts`, `isOverdue`
- **phoneRule.ts** — Un celular que se puede guardar: 10 dígitos justos en esos tres países; en los demás, 8 o más. · `isValidCustomerPhone` · piezas: PHONE_COUNTRIES, parseE164
- **places.ts** — Sin país, los países; con país, sus estados; con los dos, sus ciudades. · `PlaceScope`, `usePlaces` · llama: GET /places · usa: @/lib/api
- **privacy.ts** — Los derechos del cliente sobre sus datos (docs/API_CONTRACT.md, «Clientes › Datos y privacidad»): la copia de… · `PRIVACY_REQUEST_TYPES`, `PRIVACY_CHANNELS`, `PrivacyRequestType`, `PrivacyChannel`, `PRIVACY_TYPE_KEYS`, `PRIVACY_CHANNEL_KEYS`, `privacyRequestSchema`, `PrivacyRequest`, `privacyApi`, `usePrivacyRequests`, `useLogPrivacyRequest`, `useClosePrivacyRequest`, `downloadJson`, `useExportCustomerData`, `useEraseCustomer` · llama: GET /privacy-requests${query ? `?${query}` : ""}, POST /customers/${clientId}/privacy-requests, POST /privacy-requests/${id}/done, GET /customers/${clientId}/export?channel=${channel}, POST /customers/${clientId}/erase · usa: @/lib/api
- **queries.ts** — Su nombre también se lee en la agenda. · `customerKeys`, `useCustomersQuery`, `useCustomerQuery`, `useCreateCustomer`, `useUpdateCustomer`, `useSetCustomerBlocked`, `useDeleteCustomer`, `useAddCustomerNote`, `useAddGuest`, `useUpdateGuest`, `useConvertGuest`, `useRemoveGuest` · usa: @/features/calendar
- **relationship.ts** — El historial completo de avisos: además, a dónde se mandó (`null` sin permiso de contacto) y de qué sucursal. · `customerMessageSchema`, `CustomerMessage`, `relationshipSchema`, `CustomerRelationship`, `sendBlockSchema`, `SendBlock`, `BulkCheck`, `MarketingConsent`, `HealthConsent`, `MESSAGE_PURPOSES`, `MessagePurpose`, `isPromotional`, `whatsappLink`, `relationshipApi`, `useCustomerRelationship`, `useCustomerMessages`, `useLogMessage`, `useSetMarketingConsent`, `useSetHealthConsent`, `useBulkSendCheck`, `useResendGiftCard` · llama: GET /customers/${id}/relationship, GET /customers/${id}/messages, POST /customers/${id}/messages, PATCH /customers/${id}/consent, POST /customers/${id}/gift-cards/${encodeURIComponent(code)}/resend, POST /customers/messages/check · usa: @/features/calendar, @/lib/api
- **relationshipHoldings.ts** — Lo que un cliente tiene con la barbería y todavía puede usar: membresía, paquetes, saldo, cupones y tarjetas… · `holdingsSchema`, `RelationshipHoldings`
- **rhythm.ts** — Se le puede escribir: aceptó promociones, no se le escribió hace poco, tiene celular y hay hueco que ofrecer. · `NextVisit`, `ReactivationCandidate`, `skipReasonSchema`, `SkipReason`, `canReactivate`, `useNextVisit`, `useReactivationCandidates`, `useApproveReactivation` · llama: GET /customers/${customerId}/next-visit, GET /customers/reactivation, POST /customers/reactivation · usa: @/lib/api
- **types.ts** — En qué momento de la relación está un cliente. · `customerSegmentSchema`, `CustomerSegment`, `customerSchema`, `Customer`, `customersResponseSchema`, `CustomersResponse`, `customerAppointmentStatusSchema`, `CustomerAppointmentStatus`, `customerAppointmentSchema`, `CustomerAppointment`, `customerPaymentSchema`, `CustomerPayment`, `guestVisitSchema`, `GuestVisit`, `customerGuestSchema`, `CustomerGuest`, `customerProductSchema`, `CustomerProduct`, `customerDetailSchema`, `CustomerDetail`, `BLOCK_REASON_MAX`, `BlockChange`, `customerInputSchema`, `CustomerInput`, `EMPTY_CUSTOMER_INPUT`, `GuestInput`, `GUEST_NAME_MIN`, `GUEST_NAME_MAX`, `GUEST_RELATION_MAX`, `GUEST_LASTNAME_MAX`, `GuestConvertInput`, `guestConvertedSchema`, `GuestConverted`, `SEGMENT_KEYS`, `SEGMENT_HINT_KEYS`, `APPOINTMENT_STATUS_KEYS`, `APPOINTMENT_SOURCE_KEYS`, `PAYMENT_METHOD_KEYS`, `splitName`, `inputFromDetail`, `duplicateFrom` · usa: @/app/i18n, @/features/calendar
- **whatsappTemplates.ts** — El texto de partida para cada propósito; «libre» arranca con el saludo. · `PURPOSE_KEYS`, `TemplateContext`, `templateBody` · usa: @/app/i18n

### customers/customerImport

- **ImportColumnsStep.tsx** — Qué columna es cada dato: llega adivinado y se corrige aquí, viendo cómo queda el primer cliente. · `ImportColumnsStep`, `ImportCountryStep` · piezas: Alert, AlertDescription, Button, Field, PHONE_COUNTRIES, PanelFooter, Select, SelectContent, SelectItem, SelectTrigger, SelectValue, Text · usa: @/app/i18n, @/i18n, @/lib/api
- **ImportFigures.tsx** — Las mismas categorías antes, durante y después de importar: así las cifras de un paso cuadran con las del otr… · `ImportFigures` · piezas: PanelBox, Text · usa: @/app/i18n, @/i18n
- **ImportFileStep.tsx** — El primer paso: subir el archivo, bajar la plantilla o seguir con una importación que quedó a medias. · `ImportFileStep` · piezas: Button, ConfirmDialog, ListItem, ListItemGroup, RowActionsMenu, Text, UploadProgress, UploadZone · usa: @/app/i18n, @/i18n, @/icons/glyphs, @/lib/api
- **ImportHistoryView.tsx** — Todas las importaciones de la empresa: quién, cuándo, en qué sucursal y qué pasó con cada fila. · `ImportHistoryView` · piezas: Badge, ConfirmDialog, EmptyState, ListItem, ListItemGroup, RowActionsMenu, Text · usa: @/app/i18n, @/i18n, @/lib/api, @/lib/query
- **ImportLoadStep.tsx** — La carga y su resultado: avanza por tandas, se puede parar y seguir, y al final se baja lo que no entró. · `ImportLoadStep` · piezas: Alert, AlertDescription, Button, PanelFooter, Text, UploadProgress · usa: @/app/i18n, @/i18n, @/icons/glyphs, @/lib/api
- **ImportReviewStep.tsx** — Qué va a pasar antes de guardar a nadie: cuántos entran, cuáles no y por qué. · `ImportReviewStep` · piezas: Accordion, AccordionContent, AccordionItem, AccordionTrigger, Alert, AlertDescription, Button, PanelFooter, SkeletonPanel, Table, TableBody, TableCell, TableHead, TableHeader, TableRow, Text · usa: @/app/i18n, @/i18n, @/icons/glyphs, @/lib/api
- **importLabels.ts** — Los nombres de cada dato, motivo y estado de una importación, y lo que se lee de ella sin pintar nada. · `FIELD_KEYS`, `REASON_KEYS`, `STATUS_KEYS`, `COUNT_KEYS`, `COUNT_ORDER`, `leftOut`, `columnMapOfImport`, `isMapReady`, `ImportStep`, `stepOfStatus`, `STEP_INDEX` · usa: @/app/i18n
- **useImportFiles.ts** — Bajar la plantilla y el Excel con lo que no entró, en el idioma de quien lo pide. · `useImportFiles` · usa: @/app/i18n, @/i18n, @/lib/api
- **useImportRun.ts** — La carga de una importación de clientes, por tandas (`useChunkRun`). · `useImportRun` · usa: @/lib/import

### customers/engine

- **engine.ts** — Las visitas completadas, de la más vieja a la más nueva. · `completedOf`, `stageOf`, `rhythmOf`, `ConditionThresholds`, `thresholdsOf`, `conditionAt`, `conditionOf`, `crossesOn`, `relationshipOf`, `isNewToBarber`, `clientStateOf`
- **followUp.ts** — Por qué alguien entra en la cola, en el orden en que duele no hacerlo. · `FollowUpReason`, `FOLLOW_UP_REASONS`, `MomentReason`, `MOMENT_REASONS`, `isMomentReason`, `FollowUpScope`, `FOLLOW_UP_SCOPES`, `RECOVERY_REASONS`, `quietOf`, `inFollowUpScope`, `RHYTHM_REASONS`, `LeftOutReason`, `UNRELIABLE_MISSES`, `UNRELIABLE_DAYS`, `BIRTHDAY_DAYS`, `MAX_BIRTHDAY_DAYS`, `ANNIVERSARY_DAYS`, `ANNIVERSARY_MILESTONES`, `FIRST_THANKS_DAYS`, `MAX_FIRST_THANKS_DAYS`, `FIRST_THANKS_WINDOW`, `EXPIRING_DAYS`, `MAX_EXPIRING_DAYS`, `ExpiringKind`, `EXPIRING_KINDS`, `VISIT_MILESTONE_DAYS`, `VISIT_MILESTONES`, `VISIT_MILESTONE_EVERY`, `UNRELIABLE_MISSES_OPTIONS`, `UNRELIABLE_DAYS_OPTIONS`, `FollowUpChannel`, `FollowUpAssignee`, `FollowUpAction`, `FOLLOW_UP_ACTIONS`, `DISCOUNT_OPTIONS`, `MAX_DISCOUNT_PCT`, `CREDIT_OPTIONS`, `MAX_CREDIT_AMOUNT`, `AFTER_DAYS_OPTIONS`, `MAX_AFTER_DAYS`, `FollowUpPlay`, `OfferStep`, `MAX_NEXT_OFFERS`, `offerFor`, `PlaySender`, `PLAY_SENDERS`, `PlayReason`, `PLAY_REASONS`, `DEFAULT_PLAYS`, `isPlayReason`, `playOf`, `baseSenderOf`, `reasonEnteredAt`, `isPlayDue`, `FollowUpRules`, `ExpiringRules`, `FirstThanksRules`, `BirthdayRules`, `AnniversaryRules`, `VisitMilestoneRules`, `PlayDefaults`, `DEFAULT_PLAY_DEFAULTS`, `MomentScheduleRules`, `QuietRules`, `UnreliableRules`, `DEFAULT_EXPIRING`, `DEFAULT_FIRST_THANKS`, `DEFAULT_BIRTHDAY`, `DEFAULT_ANNIVERSARY`, `DEFAULT_VISIT_MILESTONE`, `DEFAULT_QUIET`, `QUIET_HOURS`, `DEFAULT_UNRELIABLE`, `DEFAULT_FOLLOW_UP_RULES`, `anniversaryOf`, `followUpReasonOf`, `missesIn`, `ExpiringItem`, `expiringOf`, `otherReasonOf`, `visitMilestoneOf`, `isFirstThanksDue`, `firstVisitOf`, `keepsBooked`, `leftOutReasonOf`, `channelOf`, `assigneeOf`, `isHeldOut`, `MAX_MESSAGE_LENGTH`, `MESSAGE_FIELDS`, `offerActionOf`, `MessageField`, `fillMessage`
- **followUpCases.ts** — Lo que el cliente contestó o cómo fue la llamada. · `FollowUpResponse`, `FOLLOW_UP_RESPONSES`, `FollowUpCaseStatus`, `FOLLOW_UP_CASE_STATUSES`, `CaseContact`, `CaseVisit`, `FollowUpCase`, `followUpCasesOf`, `FollowUpTask`, `CALL_BACK_AFTER_DAYS`, `followUpTaskOf`
- **retention.ts** — La cohorte: primera visita completada entre hace 180 y hace 90 días; cada uno tuvo 90 días para volver. · `COHORT_ENTRY_FROM_DAYS`, `COHORT_ENTRY_TO_DAYS`, `OBSERVE_DAYS`, `RESULTS_WINDOW_DAYS`, `cohortWindowOf`, `inCohort`, `ReturnedTo`, `RETURNED_TO`, `returnedToOf`, `returnedAfter`, `BarberStats`, `barberStatsOf`, `SWITCH_RECENT_DAYS`, `SWITCH_WARN_SHARE`, `SWITCH_WARN_MARGIN`, `SWITCH_WARN_MIN`, `BarberSwitch`, `barberSwitchOf`, `COHORT_RETURN_DAYS`, `CohortReturnDays`, `RETENTION_MONTHS`, `DEFAULT_RETENTION_MONTHS`, `RetentionMonths`, `YEAR_VALUE_DAYS`, `SMALL_SAMPLE`, `returnedWithin`, `stateAt`, `BookHealth`, `healthOf`, `yearValueOf`, `isStuck`, `MonthWindow`, `monthsBack`, `MAX_RANGE_MONTHS`, `monthsBetween`, `monthKeyOf`
- **rules.ts** — Etapa por visitas completadas (BL-131). · `STAGE_RETAINED_AT`, `STAGE_REPEAT_AT`, `STAGE_VIP_AT`, `RHYTHM_MIN_VISITS`, `RHYTHM_GAPS`, `RHYTHM_TRIM_FACTOR`, `DUE_AT`, `LATE_AT`, `SLIPPING_AFTER_LATE_DAYS`, `LOST_AFTER_LATE_DAYS`, `LOST_CAP_DAYS`, `LEARNING_LATE_DAYS`, `LEARNING_LOST_DAYS`, `EscalationRules`, `DEFAULT_ESCALATION`, `FollowUpEscalation`, `SLIPPING_AFTER_OPTIONS`, `LOST_AFTER_OPTIONS`, `LOST_CAP_OPTIONS`, `SLIPPING_AFTER_RANGE`, `LOST_AFTER_RANGE`, `LOST_CAP_RANGE`, `DEFAULT_FOLLOW_UP_ESCALATION`, `escalationOf`, `EARN_AFTER`, `SWITCHES_TO_LOSE`, `SWITCH_WINDOW`, `NEW_TO_BARBER_SHOP_VISITS`, `NEW_TO_BARBER_MAX_WITH`
- **types.ts** — Si pidió barbero: lo pidió por nombre, no le importó, o no se sabe (importado o histórico). · `VisitPreference`, `VisitStatus`, `EngineVisit`, `ClientStage`, `ConditionKind`, `ClientCondition`, `ClientRelationship`, `NextAppointment`, `ClientState`

### customers2

- **ActionHeadline.tsx** — «Lo que toca ahora»: el icono con su tono, la acción en grande y su porqué. · `ActionTone`, `ActionHeadline` · piezas: IconTile, Text
- **BookConditionsDrawer.tsx** — Armar las condiciones de un grupo de clientes («visitas al menos 5 y sin cita»), con cuántos cumplen a la vis… · `BookConditionsDrawerProps`, `BookConditionsDrawer`, `BookConditionsEntry` · piezas: AppliedFilter, Button, ConditionBuilder, DrawerShell, FilterPanelAction, describeConditions, newRule · usa: @/app/i18n, @/i18n, @/icons/glyphs, @/lib/conditions
- **BookFiltersPanel.tsx** — El valor del filtro que no filtra; el del sistema. · `ANY`, `BookFiltersPanelProps`, `BookFiltersPanel`, `PanelSelect` · piezas: AppliedFilter, FILTER_ANY, FilterPanel, FilterPanelSelect, FilterPanelSwitch · usa: @/app/i18n, @/features/customers
- **BookListDialogs.tsx** — Qué ventana de la lista está abierta: una a la vez. · `BookListDialog`, `BookListDialogs` · piezas: ConfirmDialog · usa: @/app/i18n, @/features/customers, @/lib/api
- **BookPage.tsx** — «Clientes 2»: la lista del módulo nuevo (docs/CLIENTES_REDISENO.md §4.1), en prueba junto a la actual. · `BookPage` · piezas: AttentionCenter, Button, DataListBlock, FilterSortHeader, ListItem, LoadingRegion, MetricDial, MetricRing, MetricSummary, ScreenActions, SkeletonAttentionCenter, SkeletonTable, SortOnlyHeader, Tooltip, TooltipContent, TooltipTrigger, sharedBy · usa: @/app/i18n, @/features/access, @/features/calendar, @/features/customers, @/features/marketing, @/features/team, @/i18n, @/icons/glyphs, @/lib/query, @/lib/viewport
- **BookProfileActions.tsx** — Lo que se hace con un cliente desde su ficha de «Clientes 2», en la barra flotante como en el resto del produ… · `BookProfileActions` · piezas: ConfirmDialog, ScreenActions, ScreenHeaderActions · usa: @/app/i18n, @/features/calendar, @/features/customers, @/hooks/useMediaQuery, @/icons/glyphs, @/lib/api
- **BookProfilePage.tsx** — La ficha del cliente (docs/CLIENTES_REDISENO.md §4.5.1): por pestañas —resumen (lo que pide actuar ya), métri… · `BookProfilePage` · piezas: Alert, AlertDescription, AlertTitle, Breadcrumbs, Button, EmptyState, LoadingRegion, PageHeader, ShellHeaderSlot, SkeletonDetail, ThemaTabs · usa: @/app/i18n, @/features/calendar, @/features/customers, @/i18n, @/icons/glyphs, @/lib/api, @/lib/query
- **BookProfilePeek.tsx** — El vistazo de un cliente desde la lista, en un cajón normal (no a pantalla completa): quién es y cómo está, l… · `BookProfilePeekProps`, `BookProfilePeek` · piezas: Alert, AlertDescription, AlertTitle, Button, DrawerShell, Tooltip, TooltipContent, TooltipTrigger · usa: @/app/i18n, @/features/access, @/features/calendar, @/features/customers, @/icons/glyphs, @/lib/query
- **CaseComplaint.tsx** — «Primero, su queja» en el panel del caso: calificó mal una visita y nadie la ha cerrado (Fidelización › Satis… · `CaseComplaint`, `ComplaintDetails` · piezas: Button, DrawerSection, Rating, StatusBadge, Text · usa: @/app/i18n, @/features/loyalty, @/i18n, @/icons/glyphs
- **ClientLoyaltySections.tsx** — Lo de Fidelización en el panel del caso de un momento, en vez de sus seguimientos por ritmo: - **Lo que tiene… · `ClientLoyalty`, `ClientHoldingsSection` · piezas: Badge, DrawerSection, ListItemGroup, LoadingRegion, Progress, SkeletonList, Text · usa: @/app/i18n, @/features/calendar, @/features/customers, @/i18n, @/icons/glyphs
- **Customers2Shell.tsx** — La vista de Métricas en la URL (`?seccion=`). · `METRICS_SECTION_PARAM`, `Customers2Tab`, `Customers2Shell` · piezas: ModuleShell · usa: @/app/i18n, @/features/access, @/lib/viewport
- **FilterSheetRow.tsx** — Los filtros de un tablero en pantalla chica: una fila que dice de qué son las cifras y un botón «Filtros» con… · `FilterSheetRow`, `FilterField` · piezas: FilterPanel, Text · usa: @/app/i18n
- **FollowUpCaseDrawer.tsx** — El seguimiento de un cliente (docs/SEGUIMIENTO_REDISENO.md), para verlo y actuar sin salir de la tabla: - **C… · `FollowUpCaseDrawerProps`, `FollowUpCaseDrawer`, `MoveSpec` · piezas: ActionFooter, DrawerSection, DrawerShell, LoadingRegion, SkeletonList · usa: @/app/i18n, @/features/access, @/features/customers, @/i18n, @/icons/glyphs
- **FollowUpCaseSections.tsx** — En qué punto está: el estado en grande, qué sigue y el camino contactado → respondió → volvió. · `CaseNow`, `MoveView`, `CaseMoves`, `CaseWorks`, `CaseRounds` · piezas: Badge, Collapsible, CollapsibleContent, CollapsibleTrigger, DrawerSection, IconTile, PanelCard, PanelCardHead, Progress, StatusBadge, Stepper, Text, Timeline, TimelineItem · usa: @/app/i18n, @/features/calendar, @/i18n, @/icons/glyphs, @/lib/utils
- **FollowUpCaseSignals.tsx** — «Antes de escribirle»: lo de Fidelización que cambia cómo se le busca. · `CaseSignals` · piezas: DrawerSection, Text · usa: @/app/i18n, @/icons/glyphs, @/lib/utils
- **FollowUpGeneralTab.tsx** — «General»: los ajustes de todo el seguimiento, con la misma forma que «Por motivo». · `FollowUpGeneralTab`, `QuietFields` · piezas: Button, SegmentedControl, SettingsBlock, SettingsIndex, SettingsRow, SettingsSwitch, SingleSelect, Switch, ToggleGroup, ToggleGroupItem · usa: @/app/i18n, @/features/customers
- **FollowUpMessageCard.tsx** — El mensaje del motivo: un solo texto que se edita como se quiera. · `FollowUpMessageCard`, `FollowUpMessageSection` · piezas: Button, DrawerShell · usa: @/app/i18n, @/features/customers, @/icons/glyphs
- **FollowUpMetrics.tsx** — La pestaña «Métricas» de Seguimiento, como la de la ficha del cliente: arriba las cifras que dicen si el segu… · `FollowUpMetricsProps`, `FollowUpMetrics`, `MetricsKpis` · piezas: EmptyState, HeatmapMatrix, InfoCard, MetricRing, MetricRow, useChartPalette · usa: @/app/i18n, @/features/calendar, @/features/customers, @/i18n
- **FollowUpMetricsBoard.tsx** — La vista «Seguimiento» de Métricas: si el seguimiento trae de vuelta a los clientes, con qué y con quién. · `FollowUpMetricsBoard` · piezas: BarListSkeleton, Button, FilterPanelSelect, LoadingRegion, SingleSelect, SkeletonTable · usa: @/app/i18n, @/features/customers, @/features/team, @/lib/query, @/lib/viewport
- **FollowUpMomentDetail.tsx** — Un momento con toda su regla, como un motivo: si está activo, cuándo entra (días antes del cumpleaños, los hi… · `MomentDetailProps`, `MomentDetail` · piezas: SettingsBlock, SettingsRow, SettingsSwitch, ToggleGroup, ToggleGroupItem · usa: @/app/i18n, @/features/customers
- **FollowUpMotiveParts.tsx** — El detalle de un motivo o de un momento: la misma tarjeta, la misma cabecera y las mismas secciones en el mis… · `MotiveCard`, `MotiveHeader`, `MotiveSendProps`, `MotiveSendSections` · piezas: Badge, Button, SettingsBlock, SettingsRow, Switch · usa: @/app/i18n, @/features/customers, @/features/settings, @/icons/glyphs
- **FollowUpOverview.tsx** — Lo de arriba de Seguimiento, como en la Lista: tres cifras de cómo va (cuántos volvieron tras el contacto, lo… · `FollowUpOverviewProps`, `FollowUpOverview`, `FollowUpNumbers` · piezas: AttentionCenter, MetricRing, MetricSummary · usa: @/app/i18n, @/features/calendar, @/features/customers, @/i18n, @/icons/glyphs
- **FollowUpPlayDetail.tsx** — Todo lo de un motivo en un solo sitio: cuándo entra (y, en los que se puede, si entra), qué se le manda —con… · `PlayDetailProps`, `PlayDetail` · piezas: SettingsBlock, SettingsRow · usa: @/app/i18n, @/features/customers, @/i18n
- **FollowUpQueue.tsx** — `?pausados=1`: la misma tabla, con los pausados en vez de los que tocan hoy. · `PAUSED_PARAM`, `FollowUpQueueProps`, `FollowUpQueue` · piezas: Button, DataListBlock, EmptyState, ListItem, ScreenActions, StatusBadge, sharedBy · usa: @/app/i18n, @/features/calendar, @/features/customers, @/i18n, @/icons/glyphs, @/lib/viewport
- **FollowUpQueueFilters.tsx** — La fecha de la tanda, a la vista en la cabecera de la tabla: el rango de la última visita. · `QueueDateFilterProps`, `QueueDateFilter`, `QueueFiltersPanelProps`, `QueueFiltersPanel`, `PanelSwitch` · piezas: Button, DateRangePicker, FilterPanel, FilterPanelSwitch · usa: @/app/i18n, @/features/customers, @/icons/glyphs
- **FollowUpReplyDialog.tsx** — Anotar lo que contestó un cliente (o varios marcados) al mensaje: una sola acción en vez de una por respuesta. · `FollowUpReplyDialogProps`, `FollowUpReplyDialog` · piezas: Chip, FormDrawer, Label, OptionTile, Text, Textarea · usa: @/app/i18n, @/icons/glyphs
- **FollowUpResults.tsx** — «Resultados» (docs/SEGUIMIENTO_REDISENO.md): las mismas personas de «Por hacer» después del contacto, cada un… · `FollowUpResultsProps`, `FollowUpResults` · piezas: DataListBlock, EmptyState, ListItem, ScreenActions, StatusBadge, sharedBy · usa: @/app/i18n, @/features/calendar, @/features/customers, @/i18n, @/icons/glyphs, @/lib/viewport
- **FollowUpReturnCharts.tsx** — Las dos tarjetas lado a lado: la de responsables pide más ancho. · `RETURN_CHARTS_GRID`, `ChannelReturns`, `OwnerReturns` · piezas: Button, ChartLegend, InfoCard, SegmentDonut · usa: @/app/i18n, @/i18n, @/lib/utils
- **FollowUpReviewDrawer.tsx** — Revisar los mensajes antes de enviarlos, a uno o a varios: el dueño lee cada mensaje que va a salir y ve a qu… · `FollowUpReviewDrawer` · piezas: AIButton, AiGeneratedBadge, Alert, AlertDescription, Button, DrawerSection, FormDrawer, ListItem, ListItemGroup · usa: @/app/i18n, @/features/customers, @/i18n, @/icons/glyphs, @/lib/api, @/lib/viewport
- **FollowUpRuleFields.tsx** — «Qué se le manda»: en la retícula, la fila de la acción y, debajo, la de lo que pide (el porcentaje, el servi… · `ActionPicker`, `OfferStepField`, `QuickNumberFieldProps`, `QuickNumberField`, `SenderField` · piezas: Button, NumberField, SegmentedControl, Select, SelectContent, SelectItem, SelectTrigger, SelectValue, SettingsRow, SingleSelect · usa: @/app/i18n, @/features/calendar, @/features/customers, @/icons/glyphs
- **FollowUpRules.tsx** — El cajón de las reglas, montado una vez por pantalla de Clientes. · `FollowUpRulesHost`, `FollowUpRulesActions` · piezas: DataListActionRail, ScreenHeaderActions, ShellRailSlot, useActionsPlacement · usa: @/app/i18n, @/features/access
- **FollowUpRulesDrawer.tsx** — Las reglas del seguimiento en un cajón, como Fidelización › Configurar, abierto desde cualquier lugar de Clie… · `FollowUpRulesDrawer` · piezas: Button, SettingsDrawer, SettingsIndex · usa: @/app/i18n, @/features/customers, @/icons/glyphs, @/lib/api
- **FollowUpsPage.tsx** — Seguimiento de «Clientes 2» (docs/SEGUIMIENTO_REDISENO.md): un caso por cliente y dos vistas. · `FollowUpsPage`, `FollowUpWorkspaceSkeleton`, `FollowUpWorkspace` · piezas: Alert, AlertDescription, LoadingRegion, SegmentedControl, SkeletonAttentionCenter, SkeletonTable · usa: @/app/i18n, @/features/customers, @/features/team, @/i18n, @/icons/glyphs, @/lib/query, @/lib/useUrlState, @/lib/viewport
- **PeekLensCard.tsx** — La tarjeta de arriba del vistazo y sus cajitas de cifras, según el lente (`peekLens.ts`): la misma forma —cab… · `PeekLensCardProps`, `PeekLensCard` · piezas: PanelCard, PanelCardHead, Stat · usa: @/app/i18n, @/features/calendar, @/features/customers, @/i18n, @/lib/utils
- **api.ts** — Contrato de «Clientes 2»; ver docs/API_CONTRACT.md. · `RetentionScope`, `openMomentsSchema`, `OpenMoments`, `upcomingSchema`, `UpcomingAppointments`, `bookApi` · llama: GET /customers-v2, GET /customers-v2/open-moments, GET /customers-v2/upcoming, GET /customers-v2/${id}, GET /customers-v2/follow-ups?branchId=${encodeURIComponent(branchId)}&scope=${scope}, POST /customers-v2/follow-ups/batch, PATCH /customers-v2/follow-ups/${clientId}, POST /customers-v2/follow-ups/${clientId}/contact, GET /customers-v2/follow-ups/rules, PUT /customers-v2/follow-ups/rules, GET /customers-v2/retention?${params.toString()}, GET /customers-v2/follow-ups/results?scope=${scope}, GET /customers-v2/${clientId}/follow-up, GET /customers-v2/${clientId}/touches, GET /customers-v2/follow-ups/moments${query ? `?${query}` : ""}, GET /customers-v2/touches/summary${query ? `?${query}` : ""} · usa: @/features/customers, @/lib/api
- **bookConditions.ts** — El valor de «cómo llegó» para quien no lo dijo. · `UNKNOWN_SOURCE`, `BOOK_CONDITION_TYPES`, `BookConditionId`, `barberOf`, `matchesBookConditions` · usa: @/lib/conditions
- **bookListActions.tsx** — Las acciones de la lista de «Clientes 2», con el mismo modelo que la barra flotante: las de la pantalla (crea… · `BookListHandlers`, `bookListActions` · usa: @/app/i18n, @/features/customers, @/icons/glyphs
- **bookModel.ts** — Lo que la lista de «Clientes 2» hace con sus filas, sin JSX: los filtros que viven en la URL, los motivos de… · `STAGES`, `CONDITIONS`, `RESTRICTIONS`, `RESTRICTION_KEYS`, `STAGE_KEYS`, `STAGE_HINT_KEYS`, `CONDITION_KEYS`, `CONDITION_HINT_KEYS`, `TodayReason`, `TODAY_REASONS`, `QUEUE_REASONS`, `REASON_KEYS`, `REASON_HINT_KEYS`, `reasonOf`, `EXPERIENCES`, `Experience`, `GOOD_EXPERIENCE_MIN`, `EXPERIENCE_KEYS`, `experienceOf`, `MomentFilter`, `MOMENT_FILTERS`, `BookFilters`, `NO_FILTERS`, `PARAM`, `UNKNOWN_SOURCE`, `barberOf`, `parseFilters`, `paramValue`, `matches`, `countByExperience`, `countByMoment`, `toGroupFilters`, `fromGroupFilters`, `SORT_KEYS`, `BookSortKey`, `BookSort`, `SORT_PARAM`, `DIR_PARAM`, `parseSort`, `nextSort`, `sortRows`, `PANEL_KEYS`, `hasFilters`, `countByStage`, `countByCondition`, `countByReason`, `expectedIsPast`, `rhythmLabel`, `shareOf`, `tagCountsOf`, `bookCsvRows` · usa: @/app/i18n, @/features/customers, @/lib/conditions
- **bookShared.tsx** — De la barbería o del barbero que se la ganó; con el nombre de pila para que quepa en la fila. · `StageBadge`, `ConditionBadge`, `RelationshipBadge`, `StateMarks`, `RestrictionBadges`, `CountedOption` · piezas: StatusBadge · usa: @/app/i18n, @/icons/glyphs
- **bookStyle.ts** — El color y el icono de cada condición, y el nombre de cada barbero: lo que comparten la lista, el vistazo y l… · `BadgeVariant`, `CONDITION_STYLE`, `useBarberNames` · usa: @/icons/glyphs
- **clientLoyaltyModel.ts** — Con menos toques cerrados que esto no se dice qué le funciona. · `MIN_DECIDED`, `loyaltyRowsOf`, `LoyaltyWay`, `loyaltyWaysOf`, `LoyaltyVerdict`, `LoyaltyInsight`, `loyaltyInsightOf`, `loyaltyWayKey`, `LoyaltyHoldings`, `holdingsOf`, `hasHoldings` · usa: @/app/i18n, @/features/customers
- **contactLog.ts** — Lo que se le escribió o se le llamó: sus avisos y su seguimiento en una sola lista, y sus filtros. · `CONTACT_CHANNEL_KEYS`, `ContactChannel`, `CONTACT_TYPE_KEYS`, `ContactType`, `ContactEntry`, `ContactFilters`, `NO_CONTACT_FILTERS`, `contactLogOf`, `filterContacts`, `contactTypesOf` · usa: @/app/i18n, @/features/calendar, @/features/customers
- **followUpCaseModel.ts** — Con menos de dos seguimientos cerrados no se puede decir qué le funciona. · `MIN_DECIDED`, `CALL_AFTER_DAYS`, `GIVE_UP_AFTER`, `RoundWithContacts`, `roundsWithContacts`, `FollowUpWay`, `wayOf`, `WayRow`, `InsightVerdict`, `CaseInsight`, `caseInsightOf`, `MoveId`, `MoveWhy`, `Move`, `MovesInput`, `nextMovesOf` · usa: @/features/customers
- **followUpDefaults.ts** — Lo que se ajusta por defecto: quién firma, si sale solo, si deja decir «aún no» y a los cuántos días se manda. · `DefaultField`, `defaultOf`, `differingCount`, `setDefault`, `alignAll`
- **followUpDraft.ts** — Los marcadores del borrador, con los que la plantilla de la app se manda como ejemplo. · `DRAFT_TOKENS`, `DraftGroup`, `draftKeyOf`, `draftGroupsOf`, `DraftValues`, `fillDraft`, `DraftRequest`, `requestDraft` · usa: @/lib/api
- **followUpGeneralSections.tsx** — Las tres partes de General: una lista y, al tocar una, su página en el cajón. · `GENERAL_SECTIONS`, `GeneralSectionId`, `GENERAL_SECTION_META` · usa: @/icons/glyphs
- **followUpModel.ts** — Por qué se le llama en vez de escribirle: lo dice la fila, así nadie se pregunta por qué no hay mensaje. · `CallWhy`, `callWhyOf`, `CALL_WHY_KEYS`, `messageKeyOf`, `senderFor`, `tidyText`, `firstName`, `signerOf`, `LEFT_OUT_KEYS`, `OUTCOME_KEYS`, `CALL_OUTCOMES`, `worthOf`, `PAUSE_DAYS`, `pauseUntil`, `FOLLOW_UP_ACTION_KEYS`, `milestoneLabel`, `expiringLabel`, `MessageValues`, `fieldValuesOf`, `defaultTemplateOf`, `baseMessageOf`, `contextLineOf`, `messageTemplateOf`, `renderMessage`, `followMessage` · usa: @/app/i18n, @/features/customers
- **followUpMoments.ts** — Los momentos de las reglas: no salen del ritmo sino de una fecha o de sus faltas. · `MomentId`, `MOMENT_IDS`, `LoyaltyMomentId`, `LOYALTY_MOMENT_IDS`, `momentEnterText`, `momentIncluded` · usa: @/app/i18n
- **followUpQueueCells.tsx** — La línea bajo el nombre: su ritmo y cuándo vino por última vez. · `TASK_VARIANT`, `REASON_VARIANT`, `QueueTableInput`, `useDescribeQueueItem`, `useTaskWhy`, `QUEUE_FIT_MIN_WIDTH`, `useQueueTable` · piezas: FilterSortHeader, StatusBadge · usa: @/app/i18n, @/features/calendar, @/features/customers, @/i18n, @/lib/utils
- **followUpQueueModel.ts** — «Recepción» en el filtro de Responsable: la fila sin barbero. · `DESK`, `QUEUE_TASKS`, `TASK_KEYS`, `DUE_BUCKETS`, `DueBucket`, `DUE_KEYS`, `TICKET_TIERS`, `TicketTier`, `TICKET_KEYS`, `RHYTHMS`, `RhythmBucket`, `RHYTHM_KEYS`, `VISIT_BUCKETS`, `VisitBucket`, `VISIT_KEYS`, `CONSENTS`, `ConsentFilter`, `QueueFilters`, `NO_QUEUE_FILTERS`, `QUEUE_PARAM`, `QUEUE_PANEL_KEYS`, `parseQueueFilters`, `assigneeOf`, `dueBucketOf`, `rhythmBucketOf`, `visitBucketOf`, `TicketCuts`, `ticketCutsOf`, `ticketTierOf`, `QueueContext`, `matchesQueue`, `crossedToday`, `hasQueueFilters`, `panelFilterCount`, `countBy`, `QUEUE_SORT_KEYS`, `QueueSortKey`, `QueueSort`, `QUEUE_SORT_PARAM`, `QUEUE_DIR_PARAM`, `parseQueueSort`, `nextQueueSort`, `sortQueue` · usa: @/app/i18n, @/features/customers
- **followUpResultsCells.tsx** — Lo que contestó, con las palabras de su canal: al mensaje «Confirmó», a la llamada «Agendó». · `ResultsTableInput`, `useResponseLabel`, `useStatusDetail`, `useResultsTable` · piezas: FilterSortHeader, SortOnlyHeader, StatusBadge · usa: @/app/i18n, @/features/calendar, @/features/customers, @/i18n
- **followUpResultsModel.ts** — El estado como se lee en pantalla: el apartado para medir es su propio grupo, no «esperando». · `ShownStatus`, `SHOWN_STATUSES`, `STATUS_KEYS`, `STATUS_CHIP_KEYS`, `STATUS_VARIANT`, `shownStatusOf`, `REPLIES`, `REPLY_KEYS`, `withSuggestion`, `RESULT_CHANNELS`, `ResultChannel`, `ResultsFilters`, `RESULTS_PARAM`, `parseResultsFilters`, `resultAssigneeOf`, `matchesResultExceptStatus`, `matchesResult`, `hasResultsFilters`, `ResultsSummary`, `summaryOf`, `windowDayOf`, `RESULTS_SORT_KEYS`, `ResultsSortKey`, `ResultsSort`, `RESULTS_SORT_PARAM`, `RESULTS_DIR_PARAM`, `parseResultsSort`, `nextResultsSort`, `sortResults`, `CaseMode`, `caseModeOf` · usa: @/app/i18n
- **followUpRulesSummary.tsx** — El color de cada motivo, de lo más leve a lo más grave, y el de cada momento. · `REASON_TONE`, `MOMENT_ICON` · usa: @/icons/glyphs
- **followUpRulesText.ts** — El interruptor de cada momento dentro de las reglas. · `MOMENT_INCLUDE`, `withOwnSenders`, `summaryOf`, `actionLabelOf`, `includedOf`, `momentSummaryOf`, `nextStepOf` · usa: @/app/i18n, @/features/customers
- **followUpShared.tsx** — Las vistas «Por hacer» · «Resultados» de Seguimiento: las dos tablas las llevan en su cabecera, entre el busc… · `FollowUpViewProps`
- **followUpTypes.ts** — Lo que devuelve `/customers-v2/follow-ups` (docs/API_CONTRACT.md, «Clientes 2 › Seguimiento»). · `followUpReasonSchema`, `FollowUpReasonId`, `leftOutReasonSchema`, `LeftOutReasonId`, `callOutcomeSchema`, `CallOutcome`, `followUpActionSchema`, `OfferStepInput`, `FollowUpPlayInput`, `PlayReasonId`, `followUpRulesSchema`, `FollowUpRulesInput`, `queueTaskSchema`, `QueueTask`, `queueComplaintSchema`, `QueueComplaint`, `queueItemSchema`, `QueueItem`, `leftOutItemSchema`, `LeftOutItem`, `followUpBatchSchema`, `FollowUpBatch`, `followUpsResponseSchema`, `FollowUpsResponse`, `batchResultSchema`, `BatchResult`, `followUpContactSchema`, `FollowUpContact`, `followUpRoundSchema`, `FollowUpRound`, `clientFollowUpSchema`, `ClientFollowUp`, `caseStatusSchema`, `CaseStatus`, `resultCaseSchema`, `ResultCase`, `followUpResultsSchema`, `FollowUpResults` · usa: @/features/customers
- **historyModel.ts** — Cómo le fue a la vuelta contra el ritmo que tenía entonces. · `GapTone`, `HistoryEntry`, `historyOf`, `HistoryStatus`, `HistoryFilters`, `HISTORY_PAGE`, `EMPTY_HISTORY_FILTERS`, `localDay`, `filterHistory`, `groupByMonth`, `BarberStats`, `barberStatsOf` · usa: @/features/customers
- **journey.ts** — Los hitos del cliente, del más viejo al más nuevo, y al final cómo está hoy y su próxima cita. · `JourneyEventKind`, `JourneyEvent`, `journeyOf`, `VisitGap`, `gapsOf`, `Predictability`, `predictabilityOf`, `ForecastMark`, `uniqueByDay`, `Forecast`, `forecastOf`, `spendByMonth`, `BarberVisit`, `lastBarberVisits`, `requestStreakOf` · usa: @/features/customers
- **nextAction.ts** — La siguiente mejor acción con un cliente, en su ficha de «Clientes 2». · `NextActionId`, `NextAction`, `NextActionInput`, `nextActionOf`, `NEXT_ACTION_KEYS`, `followUpLinkOf` · usa: @/app/i18n, @/features/customers, @/features/loyalty
- **peekLens.ts** — El «lente» del vistazo de un cliente: con la misma tarjeta y las mismas cajitas, qué se cuenta de él según su… · `PeekLensId`, `PeekFactId`, `PeekStatId`, `PeekLens`, `PeekLensInput`, `peekLensOf`
- **profileStats.ts** — Las cifras de la ficha de Clientes 2, todas de las mismas visitas que la línea de tiempo (no del historial de… · `ProfileStats`, `profileStatsOf`
- **queries.ts** — Los casos: por defecto los de Seguimiento (recuperar); los momentos son de Fidelización. · `bookKeys`, `useRetentionQuery`, `useFollowUpResultsQuery`, `useBookQuery`, `useOpenMomentsQuery`, `useBookClientQuery`, `useFollowUpsQuery`, `useClientFollowUpQuery`, `useClientTouchesQuery`, `useMomentImpactQuery`, `useTouchSummaryQuery`, `useApproveBatch`, `usePauseFollowUp`, `useLogContact`, `useDiscardFollowUp`, `useFollowUpRulesQuery`, `useSaveFollowUpRules`, `useShopEscalation` · usa: @/features/customers
- **retentionTypes.ts** — Lo que devuelve `/customers-v2/retention` (docs/API_CONTRACT.md). · `returnedToSchema`, `ReturnedToId`, `bookBucketSchema`, `BookBucket`, `funnelStageSchema`, `FunnelStage`, `retentionPersonSchema`, `RetentionPerson`, `retentionReportSchema`, `RetentionReport`, `RetentionBarber`, `RetentionCohort`, `RetentionFunnelStep`
- **rowOpen.tsx** — Cómo se abre una fila de clientes. · `rowOpen` · usa: @/lib/utils
- **touches.ts** — Lo que le hicimos a un cliente y lo que pasó después (docs/FIDELIZACION.md). · `TOUCH_WINDOW_DAYS`, `touchKindSchema`, `TouchKind`, `loyaltyTouchKindSchema`, `LoyaltyTouchKind`, `touchSchema`, `Touch`, `clientTouchesSchema`, `ClientTouches`, `promoResponseSchema`, `PromoResponse`, `MIN_PROMOS_TO_IGNORE`, `PromoAnswer`, `promoAnswerOf`, `touchedClientSchema`, `TouchedClient`, `touchSummarySchema`, `TouchSummary`, `TouchSummaryFilters`, `NO_TOUCH_FILTERS`, `touchSummaryParams`, `AttributableVisit`, `broughtByOf`, `MOMENT_GOAL_IDS`, `MomentGoalId`, `MOMENT_GOALS`, `isMomentGoal`, `GoalVisit`, `MomentOutcome`, `momentOutcomeOf`, `MomentTouch`, `momentImpactSchema`, `MomentImpact`, `momentsImpactSchema`, `momentImpactOf`, `TouchOutcome`, `TouchLogRow`, `TouchLog`, `touchLogOf`
- **touchesLabels.ts** — Cómo responde a las promociones, en el orden del filtro. · `PROMO_ANSWERS`, `PROMO_ANSWER_KEYS`, `TOUCH_KIND_KEYS` · usa: @/app/i18n
- **types.ts** — Lo que devuelve `/customers-v2` (docs/API_CONTRACT.md, «Clientes 2»): cada cliente con el estado que calcula… · `stageSchema`, `BookStage`, `conditionKindSchema`, `BookConditionKind`, `restrictionSchema`, `BookRestriction`, `clientStateSchema`, `BookClientState`, `bookExperienceSchema`, `BookExperience`, `momentReasonSchema`, `bookRowSchema`, `BookRow`, `bookBarberSchema`, `BookBarber`, `shopNumbersSchema`, `ShopNumbers`, `bookResponseSchema`, `BookResponse`, `bookVisitSchema`, `BookVisit`, `PaidMeans`, `bookDetailSchema`, `BookDetail`
- **useBookConditionFields.ts** — Los datos de un cliente por los que se puede poner una condición, con sus valores y su nombre en la lista. · `BookConditionFieldsInput`, `useBookConditionFields` · usa: @/app/i18n, @/features/customers
- **useClientBrief.ts** — Lo que toca hacer con el cliente, con su título y su explicación. · `BookClientBriefProps`, `useClientBrief` · usa: @/app/i18n, @/features/customers
- **useClientLoyalty.ts** — Lo que le funciona de Fidelización (momentos y campañas), para sumarlo a lo de sus seguimientos; `null` mient… · `useClientLoyaltyInsight`, `useLoyaltyWayName` · usa: @/app/i18n
- **useDiscardConfirm.tsx** — Descartar del seguimiento pide confirmación antes (uno o varios), desde la cola, Resultados o el panel del ca… · `useDiscardConfirm` · piezas: ConfirmDialog · usa: @/app/i18n
- **useFollowUpActions.ts** — A quién se le hace algo: basta con su id y su nombre (para el aviso). · `FollowUpTarget`, `FollowUpActions`, `useFollowUpActions` · usa: @/app/i18n, @/i18n, @/lib/api
- **useFollowUpGift.ts** — El catálogo de lo que se puede regalar: los servicios y los productos activos de la sede. · `GiftCatalog`, `useGiftCatalog`, `usePlayLine` · usa: @/app/i18n, @/features/calendar, @/features/customers, @/features/products, @/features/services, @/features/team
- **useFollowUpPreview.ts** — El mensaje que le llegaría a cada uno, tal como se lee en la vista previa (y tal como se guarda). · `usePreviewOf` · usa: @/app/i18n, @/features/customers, @/i18n
- **useFollowUpRulesAction.tsx** — `?reglas=1`: el cajón de las reglas abierto. · `RULES_PARAM`, `useRulesParam`, `useFollowUpRulesAction` · usa: @/app/i18n, @/features/access, @/icons/glyphs
- **useWayLabel.ts** — El nombre de una forma de buscarlo: lo que llevaba el mensaje, o «Llamada» / «Mensaje». · `useWayLabel` · usa: @/app/i18n
- **visitKeys.ts** — Cómo llegó y cómo pagó cada visita, en palabras: lo comparten el historial y los gráficos de la ficha. · `SOURCE_KEYS`, `METHOD_KEYS`, `PAID_MEANS`, `PAID_MEANS_KEYS`, `paidMeansOf` · usa: @/app/i18n
- **visitStats.ts** — El periodo de la pestaña: un rango de fechas con sus dos extremos opcionales. · `VisitPeriod`, `ALL_TIME`, `defaultPeriod`, `VisitFilters`, `defaultVisitFilters`, `inPeriod`, `scopeVisits`, `filterVisits`, `monthlyOf`, `DAY_SLOTS`, `DaySlot`, `slotOf`, `weekdayOf`, `weekGridOf`, `favoriteSlotOf`, `ServiceStats`, `serviceStatsOf`, `VisitTotals`, `totalsOf`, `countBy`
- **whatWorksModel.ts** — «Qué funciona» (reunión con Gilbert del 2026-12-01): de los casos que ya se cerraron, qué acción trae de vuel… · `WorkAction`, `MIN_SAMPLE`, `WorkRow`, `WorkGroup`, `whatWorksOf`, `RateRow`, `FollowUpMetrics`, `followUpMetricsOf`

### customers2/retention

- **BarberOverview.tsx** — Lo de arriba de «Por barbero», como en la Lista: tres cifras de la barbería (los nuevos que vuelven con su ba… · `BarberOverviewProps`, `BarberOverview` · piezas: AttentionCenter, MetricRing, MetricSummary · usa: @/app/i18n, @/features/calendar, @/features/customers, @/i18n, @/icons/glyphs, @/lib/viewport
- **BarberSection.tsx** — «Por barbero»: la cartera de cada uno —los clientes que se ganó, qué parte sigue viniendo, cuántos se le está… · `BarberSection` · piezas: DataListBlock, FilterPanel, FilterSortHeader, ListItem, SortOnlyHeader · usa: @/app/i18n, @/features/calendar, @/features/customers, @/i18n, @/icons/glyphs, @/lib/utils, @/lib/viewport
- **BookPulse.tsx** — «La clientela hoy»: el 100 % del libro, no solo quien pasa por la agenda, en un mosaico. · `BookPulse` · piezas: InfoCard, MetricCard, SparklineChart · usa: @/app/i18n, @/features/calendar, @/i18n, @/lib/utils
- **ClientelaSection.tsx** — «Clientela», la primera vista de Métricas: la clientela entera leída como la pestaña Métricas de la ficha lee… · `ClientelaSection`, `ClientelaSkeleton` · piezas: BarChart, CompositionDonut, DashboardParts, DashboardSection, InfoCard, LoadingRegion, MetricRing, MetricRow, SkeletonChart, SkeletonMetricRow, WaffleChart, goldCss, useChartClick, useChartPalette · usa: @/app/i18n, @/features/calendar, @/features/customers, @/i18n, @/icons/glyphs
- **CohortCards.tsx** — Las cohortes en el teléfono: el mismo mapa sin deslizar de lado. · `CohortCards` · piezas: HeatmapLegend, InfoCard, bandForValue · usa: @/app/i18n, @/i18n, @/lib/utils
- **CohortSection.tsx** — «¿Vuelven los nuevos?»: el mapa de calor de cohortes a todo el ancho (`HeatmapExplorer`, con pantalla complet… · `CohortSection` · piezas: ChartCard, FAVORABILITY_BANDS, HeatmapExplorer, InfoCard, SegmentDonut, SegmentedControl, SingleSelect · usa: @/app/i18n, @/features/customers, @/i18n, @/lib/useUrlState, @/lib/utils, @/lib/viewport
- **ConditionDonut.tsx** — La clientela por condición en un anillo, con los colores de «Su ritmo y lo que viene» de la ficha. · `ConditionDonut` · piezas: SegmentDonut · usa: @/app/i18n, @/features/calendar, @/i18n, @/lib/utils
- **MetricsFilterCard.tsx** — Los filtros de Métricas en escritorio, iguales en todas las vistas: una tarjeta con el título a la izquierda… · `MetricsFilterCard`, `MetricsFilterCardLoading` · piezas: FilterBar, LoadingRegion, Skeleton · usa: @/app/i18n
- **MetricsFiltersBar.tsx** — Cambia uno o varios filtros de una vez (`null` lo quita): varios cambios seguidos de la URL se pisarían. · `OnMetricsFilter`, `MetricsFiltersControls`, `MetricsFilterFields`, `MetricsAppliedFilters` · piezas: Button, FilterPanel, SingleSelect · usa: @/app/i18n, @/features/customers, @/icons/glyphs
- **MetricsMenu.tsx** — La vista de Métricas: un selector, el primero de la tarjeta de filtros. · `MetricsMenu` · piezas: SingleSelect · usa: @/app/i18n, @/lib/viewport
- **RetentionAdvice.tsx** — «Lo que toca ahora» de la clientela, con la misma forma que el de la ficha: la acción en grande con su porqué… · `RetentionAdvice` · piezas: Button, IconTile · usa: @/app/i18n, @/features/calendar, @/i18n, @/icons/glyphs
- **RetentionBarberLoyalty.tsx** — Lo de Fidelización en la cartera del barbero, para que la cartera no se le vaya: cómo lo califican sus client… · `BarberLoyalty` · piezas: DrawerSection, LoadingRegion, SkeletonList · usa: @/app/i18n, @/features/access, @/features/calendar, @/features/loyalty, @/i18n, @/icons/glyphs, @/lib/utils
- **RetentionPage.tsx** — `fixed`: la pestaña «Por barbero» (`/clientes/barberos`) muestra solo esa vista, sin el menú de Métricas. · `RetentionPage`, `BarbersPage`, `RetentionRedirect` · piezas: Button, Card, DashboardSection, DateRangePicker, EmptyState, LoadingRegion, Popover, PopoverContent, PopoverTitle, PopoverTrigger, SingleSelect, SkeletonCards, SkeletonList, SkeletonMetricRow, SkeletonTable · usa: @/app/i18n, @/features/customers, @/i18n, @/icons/glyphs, @/lib/query, @/lib/utils, @/lib/viewport
- **RetentionPanels.tsx** — Lo que muestra el drawer: las personas de una cifra o la cartera de un barbero. · `RetentionPanel`, `RetentionPanels` · piezas: DetailDrawer, DetailHero, DetailTabs, DrawerSection, ListItem, ListItemGroup · usa: @/app/i18n, @/features/calendar, @/features/customers, @/i18n, @/icons/glyphs, @/lib/utils
- **StageLoop.tsx** — «El camino del cliente» como un ciclo (reunión con Gilbert: «hay dos loops, el happy path y el negativo; que… · `StageLoop` · piezas: InfoCard, JourneyLoop · usa: @/app/i18n, @/i18n
- **barberTableModel.ts** — Desde cuántos clientes suyos una cartera se lee «3 o más». · `EARNED_MANY_AT`, `ACTIVE_MOST_AT`, `EARNED_BUCKETS`, `EarnedBucket`, `ACTIVE_BUCKETS`, `ActiveBucket`, `YES_NO`, `YesNo`, `KEEP_BUCKETS`, `KeepBucket`, `BarberFilters`, `NO_BARBER_FILTERS`, `BARBER_PARAM`, `BARBER_SORT_PARAM`, `BARBER_PANEL_KEYS`, `parseBarberFilters`, `earnedBucketOf`, `activeBucketOf`, `atRiskOf`, `firstTimersOf`, `keepBucketOf`, `needsAttention`, `matchesBarber`, `countBarbers`, `panelBarberFilterCount`, `parseBarberSort`
- **clientelaModel.ts** — Un grupo de personas con su etiqueta: una barra, una porción o una cifra que se abre. · `PeopleBucket`, `RHYTHM_BUCKETS`, `RhythmBucketId`, `VISIT_BUCKETS`, `VisitBucketId`, `STAGES`, `VALUE_QUINTILES`, `ValueQuintileId`, `ClientelaNumbers`, `rowsInScope`, `clientelaOf`, `avgYearOf`, `shareOfClients`
- **cohortModel.ts** — Las cohortes de Retención vistas desde otro ángulo. · `COHORT_VIEWS`, `CohortView`, `NO_BARBER`, `CohortFilters`, `NO_COHORT_FILTERS`, `COHORT_PARAM`, `CohortGroup`, `outcomesOf`, `matchesCohortFilters`, `cohortGroupsOf`, `cohortFilterOptionsOf`, `parseCohortView` · usa: @/features/customers
- **metricsFilters.ts** — Los filtros de Métricas (docs/CLIENTES_REDISENO.md §4.3): uno solo en la URL para todas las vistas, así al pa… · `METRICS_FILTER_PARAM`, `MetricsFilterKey`, `MetricsFilters`, `VALUE_TIERS`, `STAGES`, `NO_METRICS_FILTERS`, `parseMetricsFilters`, `foldedCountOf`, `serverFiltersOf`
- **metricsSections.ts** — Las vistas de Métricas, en `?seccion=`. · `METRICS_SECTIONS`, `MetricsSectionId`
- **ratingsCross.ts** — Hasta cuántas estrellas una calificación es mala: la misma regla que pide atención en Satisfacción. · `BAD_RATING_MAX`, `ClientRating`, `RatingBand`, `RATING_BANDS`, `clientRatingsOf`, `barberRatingsOf`, `ratingBandOf`, `ratedBadly`, `BandKeep`, `keepByBandOf`
- **retentionFormat.ts** — Lo que abre una cifra: una o varias listas de personas y, si aplica, adónde llevarlas. · `Drill`, `OpenDrill`, `CONDITION_COLOR`, `usePercent` · piezas: goldCss · usa: @/i18n
- **retentionModel.ts** — Las condiciones en el orden de la barra: de lo sano a lo perdido. · `PULSE_ORDER`, `SECOND_VISIT_TARGET`, `BARBER_GAP_POINTS`, `BARBER_MIN_FIRST_TIMERS`, `valueOf`, `BookPulse`, `COMPARE_OPTIONS`, `CompareWith`, `COMPARE_PARAM`, `parseCompare`, `pulseOf`, `CohortCell`, `cohortCellOf`, `isSmallCohort`, `MatureSummary`, `matureOf`, `FunnelStep`, `FunnelSummary`, `funnelOf`, `BarberRow`, `barberRowsOf`, `switchLimitOf`, `shopKeepRateOf`, `BARBER_SORT_KEYS`, `BarberSortKey`, `BarberSort`, `nextBarberSort`, `sortBarbers`, `AdviceId`, `Advice`, `adviceOf`, `SCOPE_PARAM`, `RetentionScopeParams`, `parseScope` · usa: @/features/customers
- **useRatingsCross.ts** — Las estrellas de cada cliente y de cada barbero, de Satisfacción; vacío mientras llega (nada se pinta en cero… · `RatingsCross`, `useRatingsCross`

### customers2/satisfaction

- **RatingPieces.tsx** — Una cifra de la tarjeta de arriba, en su columna. · `HeroFigure`, `RatingRow`, `RatingRows` · usa: @/app/i18n, @/i18n, @/icons/glyphs, @/lib/utils
- **SatisfactionClientDrawer.tsx** — Todo lo que calificó un cliente, como página del cajón de Satisfacción: sus cifras (ponderado, la última, hac… · `ClientBody` · piezas: Badge, DetailHero, EChart, ListItem, ListItemGroup, PanelQuestion, Rating, StatusBadge, Text · usa: @/app/i18n, @/features/customers, @/i18n, @/icons/glyphs, @/lib/viewport
- **SatisfactionClients.tsx** — Satisfacción por cliente: una fila por cliente con todas sus calificaciones juntas —cuántas, su promedio pond… · `SatisfactionClientsProps`, `SatisfactionClients`, `RatingDots` · piezas: Badge, DataListBlock, EmptyState, ListItem, Rating, SortOnlyHeader · usa: @/app/i18n, @/features/customers, @/i18n, @/lib/utils, @/lib/viewport
- **SatisfactionDrawer.tsx** — Una página del cajón: una respuesta o un cliente con todas las suyas. · `SatisfactionDrawerPage`, `SatisfactionDrawerProps`, `SatisfactionDrawer` · piezas: AiGeneratedBadge, Badge, Button, DetailDrawer, DrawerSection, Field, PanelCard, PanelCardHead, PanelField, Rating, StatusBadge, Text, Textarea · usa: @/app/i18n, @/features/auth, @/features/calendar, @/features/customers, @/i18n, @/icons, @/icons/glyphs, @/lib/api
- **SatisfactionFiltersPanel.tsx** — Los filtros de la tabla, en el panel flotante de siempre: barbero, servicios, lo que menciona, cómo suena el… · `SatisfactionFiltersPanelProps`, `SatisfactionFiltersPanel` · piezas: FilterPanel, MultiSelect, Text · usa: @/app/i18n
- **SatisfactionOverview.tsx** — Lo que más gusta y lo que más molesta, de lo que escriben; tocar un tema filtra las respuestas. · `SatisfactionThemesProps`, `SatisfactionThemes` · piezas: InfoCard, Progress, Text · usa: @/app/i18n, @/i18n
- **SatisfactionPage.tsx** — Fidelización › Satisfacción: los clientes que calificaron, cada uno con todas sus calificaciones juntas (un c… · `SatisfactionPage` · piezas: LoadingRegion, SkeletonTable · usa: @/app/i18n, @/features/access, @/features/loyalty, @/features/team, @/lib/query
- **TrendBadge.tsx** — Hacia dónde va una calificación y cuánto cambió, en una insignia: la misma en la tabla, el cajón y el Resumen. · `TrendBadge` · piezas: Badge · usa: @/app/i18n, @/i18n, @/icons/glyphs
- **clientLabels.ts** — Hacia dónde va un cliente, en palabras y en su color: verde si mejora; si empeora, según cuánto (ver `trendVa… · `TREND_KEYS`, `TREND_DELTA_KEYS`, `TREND_VARIANT`, `DropSeverity`, `LEVEL_GOOD`, `LEVEL_FAIR`, `DROP_MODERATE`, `DROP_SEVERE`, `dropSeverityOf`, `trendVariantOf`, `CLIENT_VIEW_KEYS`, `ratingDropTone` · usa: @/app/i18n
- **clientSatisfaction.ts** — Cada cuántos días una calificación pesa la mitad: la de hace tres meses vale la mitad que la de hoy. · `HALF_LIFE_DAYS`, `TREND_STEP`, `ClientTrend`, `CLIENT_TRENDS`, `weightOf`, `weightedAverageOf`, `trendOf`, `GROUP_TREND_STEP`, `groupTrendOf`, `npsDroppedOf`, `RatingBreakdown`, `breakdownOf`, `byBarber`, `byService`, `ClientSatisfaction`, `clientRowsOf`, `CLIENT_VIEWS`, `ClientView`, `parseClientView`, `matchesClientView`, `CLIENT_SORT_KEYS`, `ClientSortKey`, `ClientSort`, `DEFAULT_CLIENT_SORT`, `sortClientRows`, `parseClientSort`, `nextClientSort`
- **ratingTimeline.ts** — La gráfica de sus calificaciones en el tiempo, una por respuesta (de la más vieja a la más nueva), con la lín… · `useRatingTimeline` · piezas: useChartPalette · usa: @/app/i18n, @/i18n
- **satisfactionLabels.ts** — La disculpa del borrador según lo que le molestó. · `THEME_KEYS`, `SENTIMENT_KEYS`, `APOLOGY_KEYS`, `VIEW_KEYS`, `NPS_GROUP_KEYS`, `NPS_GROUP_VARIANT`, `RECOVERY_KEYS`, `RECOVERY_VARIANT`, `CHANNEL_KEYS`, `STATUS_KEYS`, `COMMENT_KEYS` · usa: @/app/i18n
- **satisfactionModel.ts** — El plazo de las cifras del Resumen, en días: los últimos 90 contra los 90 de antes. · `DEFAULT_PERIOD`, `NpsGroup`, `PROMOTER_MIN`, `PASSIVE_MIN`, `LOW_RATING_MAX`, `npsGroupOf`, `isLow`, `isOpen`, `isOverdue`, `inPeriod`, `datesInPeriod`, `SatisfactionSummary`, `summaryOf`, `deltaOf`, `SENTIMENTS`, `Sentiment`, `sentimentOf`, `SentimentCounts`, `sentimentCountsOf`, `ThemeCount`, `themeCountsOf`, `topThemes`, `BarberSatisfaction`, `barberRowsOf`, `SATISFACTION_VIEWS`, `SatisfactionView`, `parseView`, `matchesView`, `SATISFACTION_STATUSES`, `SatisfactionStatus`, `COMMENT_FILTERS`, `CommentFilter`, `SATISFACTION_CHANNELS`, `SatisfactionFilters`, `NO_SATISFACTION_FILTERS`, `RESPONSE_PARAM`, `SATISFACTION_PARAM`, `panelFilterCount`, `parseFilters`, `writeFilters`, `hasFilters`, `statusOf`, `dayKeyOf`, `matchesFilters`, `SATISFACTION_SORT_KEYS`, `SatisfactionSortKey`, `SatisfactionSort`, `DEFAULT_SORT`, `parseSort`, `nextSort`, `sortResponses`, `mainComplaintOf`
- **satisfactionQueries.ts** — Contrato de Clientes › Satisfacción; ver docs/API_CONTRACT.md. · `satisfactionApi`, `satisfactionKey`, `useSatisfactionQuery`, `clientSatisfactionKey`, `useClientSatisfactionQuery`, `surveySettingsKey`, `useSurveySettingsQuery`, `useSaveSurveySettings`, `useRecoveryMutation` · llama: GET /customers-v2/satisfaction, GET /customers-v2/${encodeURIComponent(id)}/satisfaction, GET /customers-v2/satisfaction/settings, PUT /customers-v2/satisfaction/settings, PATCH /customers-v2/satisfaction/${encodeURIComponent(id)}/recovery · usa: @/lib/api
- **satisfactionTypes.ts** — Lo que se menciona en los comentarios: lo detecta el servidor y sirve para ver qué gusta y qué molesta. · `SATISFACTION_THEMES`, `SatisfactionTheme`, `RECOVERY_STATUSES`, `RecoveryStatus`, `recoverySchema`, `Recovery`, `satisfactionResponseSchema`, `SatisfactionResponse`, `satisfactionReportSchema`, `SatisfactionReport`, `clientSatisfactionSchema`, `ClientSatisfactionReport`, `RecoveryInput`, `SURVEY_DELAY_HOURS`, `SURVEY_REMINDER_DAYS`, `SURVEY_COOLDOWN_DAYS`, `SURVEY_LOW_RATINGS`, `SURVEY_RESPOND_HOURS`, `SURVEY_CHANNELS`, `SURVEY_NOTIFY`, `MAX_SURVEY_MESSAGE`, `surveySettingsSchema`, `SurveySettings`, `DEFAULT_SURVEY_SETTINGS`
- **useClientSatisfaction.ts** — Lo que calificó un cliente, para su ficha (`GET /customers-v2/:id/satisfaction`): las mismas cuentas de Fidel… · `ClientSatisfactionView`, `useClientSatisfaction`, `ThemeMentions`, `mentionsOf` · usa: @/features/access
- **useSatisfactionLine.ts** — La queja sin resolver de un cliente: la mala más reciente que nadie ha cerrado (sin contactar o contactada). · `complaintOf`, `SatisfactionLine`, `useSatisfactionLine` · usa: @/app/i18n, @/i18n

### customers2/v2

- **ConductReportDrawer.tsx** — Reportar la actitud desde la ficha, sin cita: los mismos motivos y reglas que al cerrar una cita en el calend… · `ConductReportDrawer` · piezas: Chip, Field, FormDrawer, Text, Textarea · usa: @/app/i18n, @/features/calendar, @/lib/api
- **ContactLogFilters.tsx** — Canal, tipo y fechas. · `ContactLogFilters` · piezas: DateRangePicker, FilterBar, FilterPanel, SingleSelect · usa: @/app/i18n, @/lib/viewport
- **ContactLogRow.tsx** — Un aviso o un contacto: qué fue, por dónde y a dónde, y en qué quedó. · `ContactLogRow` · piezas: Badge, IconTile, ListItem · usa: @/app/i18n, @/features/calendar, @/features/customers, @/i18n, @/icons/glyphs, @/lib/viewport
- **HistoryFilterControls.tsx** — Los filtros propios del historial de citas: el estado de la visita y «solo con hitos» (la búsqueda la pone la… · `HistoryFilterControls` · piezas: Label, MultiSelect, Switch · usa: @/app/i18n
- **HistoryPane.tsx** — El marco de cada parte del historial de la ficha (citas, barberos, servicios, productos): una tarjeta propia,… · `HistoryPane` · piezas: InfoCard
- **JourneyBarbers.tsx** — «Con quién se corta»: cada barbero que lo atendió (o al que pidió), con su parte de las visitas, cuántas vece… · `JourneyBarbers` · piezas: Badge, BarList, Button, DetailDrawer, ListItem, ListItemGroup, PanelQuestion, SearchField, SegmentedControl · usa: @/app/i18n, @/features/customers, @/i18n, @/icons/glyphs, @/lib/utils
- **JourneyGapChart.tsx** — «Cada cuánto vuelve» con la tarjeta de gráfica del sistema (`ChartCard` + ECharts con su tema): barras en píl… · `GapChart` · piezas: ChartCard, goldCss, useChartPalette · usa: @/app/i18n, @/features/customers, @/i18n
- **JourneyHistory.tsx** — Su historial, visita a visita: los filtros que solo le tocan a él —buscar, estado y «solo con hitos»— en su t… · `JourneyHistory`, `VisitDrawer` · piezas: Badge, Button, DrawerShell, FilterBar, ListItem, ListItemGroup · usa: @/app/i18n, @/i18n, @/icons/glyphs, @/lib/utils
- **JourneyVisitDetail.tsx** — El detalle de una visita, en el cajón que abre su fila del historial: la cita (cuándo, con quién y cómo lo el… · `JourneyVisitDetail` · piezas: Badge, Button, IconTile, PanelField, PanelQuestion · usa: @/app/i18n, @/features/customers, @/i18n, @/icons/glyphs, @/lib/viewport
- **LoyaltyCards.tsx** — Cuánto se le escribe, con su línea de los últimos meses; `chartHeight` la agranda cuando la tarjeta tiene sit… · `MembershipCard`, `InFavorCard`, `BroughtCard`, `WrittenCard` · piezas: MetricCard, MetricRing, SparklineChart, useChartPalette · usa: @/app/i18n, @/i18n
- **MetricsDetailDrawer.tsx** — Lo que se abre al tocar una cifra de Métricas que no es una lista de visitas. · `MetricsDetail`, `MetricsDetailDrawer` · piezas: Badge, DetailDrawer, DetailTabs, EmptyState, ListItem, ListItemGroup, PanelField, SearchField, Text · usa: @/app/i18n, @/features/calendar, @/i18n, @/icons/glyphs, @/lib/search
- **NumbersMosaic.tsx** — El detalle de Métricas, debajo de las 8 cifras de arriba (`ProfileKpiStrip`): aquí no se repite ninguna, va l… · `NumbersMosaic` · piezas: AreaChart, BarChart, CompositionDonut, MetricCard, useChartClick · usa: @/app/i18n, @/features/customers, @/i18n
- **ProfileConduct.tsx** — «Historial de actitud»: cada reporte que dejó el barbero al cerrar una cita, con lo que pasó, su nota, quién… · `ProfileConduct` · piezas: Timeline, TimelineItem · usa: @/app/i18n, @/features/calendar, @/features/customers, @/i18n, @/icons/glyphs
- **ProfileConsents.tsx** — Su permiso de contacto, en Perfil junto a lo que pide sobre sus datos: si acepta que le escribamos promocione… · `ProfileConsents` · piezas: InfoCard, LoadingRegion, SkeletonList · usa: @/app/i18n, @/features/customers
- **ProfileContactLog.tsx** — «Lo que se le escribió», del más nuevo al más viejo: los avisos (por dónde, a dónde y si llegaron) y el segui… · `ProfileContactLog` · piezas: Button, EmptyState, ListItem, ListItemGroup, LoadingRegion, SkeletonList · usa: @/app/i18n, @/features/calendar, @/features/customers, @/i18n, @/icons/glyphs, @/lib/api, @/lib/query
- **ProfileKpiStrip.tsx** — Lo primero de Métricas: las 8 cifras que leen a un cliente sin hacer scroll (reunión con Gilbert del 2026-12-… · `ProfileKpiStrip` · piezas: MetricRing, MetricRow, useChartPalette · usa: @/app/i18n, @/i18n
- **ProfileLoyalty.tsx** — «Fidelidad», con el lenguaje del resumen y de Visitas: a la izquierda lo que tiene a su favor (membresía, paq… · `ProfileLoyalty` · piezas: Badge, Button, InfoCard, InfoCardSkeleton · usa: @/app/i18n, @/features/customers, @/i18n, @/icons/glyphs, @/lib/utils
- **ProfileLoyaltyFeedback.tsx** — «Sus calificaciones» en Fidelidad: lo que respondió en la encuesta después de cada visita (Fidelización › Sat… · `LoyaltyRatings`, `LoyaltyTouches` · piezas: Badge, ListItemGroup, LoadingRegion, SkeletonList · usa: @/app/i18n, @/features/access
- **ProfileMetrics.tsx** — La pestaña Métricas: todas las cifras de la ficha, sobre toda su historia o lo que diga el filtro de arriba (… · `ProfileMetrics` · piezas: CompositionDonut, DashboardParts, DashboardSection, DateRangePicker, FilterBar, FilterPanelSelect, HeatmapChart, MultiSelect, SingleSelect, useChartClick · usa: @/app/i18n, @/i18n, @/lib/viewport
- **ProfileMoment.tsx** — «Su momento y lo que viene» del Resumen: arriba, a lo ancho, su ritmo y lo que viene en una sola gráfica a es… · `MomentTiles` · piezas: InfoCard, ProgressRing · usa: @/app/i18n, @/features/customers, @/i18n, @/lib/utils
- **ProfileNextAction.tsx** — «Lo que toca ahora» con el lenguaje del panel de la cita, en una tarjeta lisa como las demás del perfil (`Pan… · `ProfileNextAction` · piezas: Button, IconTile, LoadingRegion, PanelCard, PanelCardHead, PanelQuestion, SelectableRow, Skeleton, SkeletonList · usa: @/app/i18n, @/features/access, @/features/customers, @/i18n, @/icons/glyphs, @/lib/viewport
- **ProfileOrigin.tsx** — «Cómo llegó»: desde cuándo es cliente, por dónde llegó, quién lo trajo y su sede. · `ProfileOrigin` · piezas: InfoCard, PanelField · usa: @/app/i18n, @/features/customers, @/i18n
- **ProfilePerson.tsx** · `ProfilePerson` · piezas: InfoCardSkeleton · usa: @/app/i18n, @/features/customers
- **ProfilePersonContact.tsx** — «Datos y contacto» del perfil: cómo se le escribe, cuándo cumple años y dónde vive, con los campos del panel,… · `ProfilePersonContact` · piezas: Button, InfoCard, PanelField, PanelQuestion · usa: @/app/i18n, @/features/customers, @/i18n, @/icons/glyphs
- **ProfileSatisfaction.tsx** — «Cómo vive sus visitas» en el Resumen › «Para atenderlo»: su ponderado y hacia dónde va, la última calificaci… · `SatisfactionChairField`, `ProfileSatisfaction`, `ResponseList` · piezas: Badge, ChartCard, DashboardGrid, IconTile, InfoCard, ListItem, ListItemGroup, PanelField, Rating, Skeleton, StatusBadge, Text, useChartClick · usa: @/app/i18n, @/i18n, @/icons, @/icons/glyphs, @/lib/utils
- **ProfileServe.tsx** — «Sus gustos» del Perfil, sacados de sus visitas: con quién se corta más, qué pide y cuándo suele venir. · `ProfileServe` · piezas: InfoCard, PanelField · usa: @/app/i18n, @/i18n
- **ProfileSummary.tsx** — La pestaña Resumen: lo de cada pestaña que pide actuar ya. · `ProfileSummary` · usa: @/app/i18n, @/lib/viewport
- **ProfileSummaryKpis.tsx** — Con cuánta antelación reserva, con su línea de las últimas reservas. · `LeadCard` · piezas: MetricCard, SparklineChart · usa: @/app/i18n
- **ProfileTabbedCard.tsx** — Varias tarjetas de la ficha que miran lo mismo, juntas en una con una pestaña cada una: apiladas ocupaban med… · `ProfileCardTab`, `ProfileTabbedCard`, `ProfileBlockFrame` · piezas: InfoCard, Text, ThemaTabs
- **ProfileTouches.tsx** — «Lo que le mandamos y lo que hizo» (docs/FIDELIZACION.md): una tarjeta por clase —campañas, momentos y seguim… · `ProfileTouchesProps`, `ProfileTouches`, `PromoAnswerBadge`, `TouchRow` · piezas: Badge, DetailDrawer, IconTile, ListItem, ListItemGroup, MetricRing, MetricRow, StatusBadge · usa: @/app/i18n, @/i18n, @/icons
- **ProfileV2.tsx** — La ficha v2 de Clientes 2, por pestañas y sin pestañas dentro de pestañas: - **Resumen** (la que abre): lo de… · `ProfileV2Content` · usa: @/features/customers
- **ProfileV2Tabs.tsx** — Lo que recibe cada pestaña de la ficha. · `ProfileV2TabProps` · usa: @/features/customers
- **ProfileVisits.tsx** · `ProfileVisits` · piezas: DateRangePicker, FilterBar, InfoCard, SearchField, ThemaTabs · usa: @/app/i18n, @/features/customers, @/lib/query, @/lib/viewport
- **RhythmForecast.tsx** — «Su ritmo y lo que viene» en una sola gráfica a escala: de su última visita a «perdido», los tramos del ritmo… · `RhythmForecast` · piezas: Badge, InfoCard, goldCss · usa: @/app/i18n, @/features/customers, @/i18n, @/lib/utils
- **SummaryChair.tsx** — «Para atenderlo» del Resumen, en un solo panel con los campos del panel de la cita: todo lo que hay que tener… · `SummaryChair` · piezas: Badge, IconTile, InfoCard, PanelField, PanelQuestion · usa: @/app/i18n, @/features/calendar, @/features/customers, @/i18n, @/icons
- **SummaryRelationship.tsx** — Lo que el Resumen trae de «Fidelidad», en paneles con los campos del panel de la cita: lo que hay que saber a… · `SummaryRelationship` · piezas: IconTile, InfoCard, InfoCardSkeleton, PanelField · usa: @/app/i18n, @/features/calendar, @/features/customers, @/i18n, @/icons
- **SummaryVisits.tsx** — Su próxima cita y su última visita del Resumen, lado a lado y con forma de agenda: la fecha en una hoja de ca… · `SummaryVisits` · piezas: Badge, InfoCard · usa: @/app/i18n, @/features/customers, @/i18n, @/lib/utils
- **VisitFiltersPopover.tsx** — Los filtros del historial en un solo botón, como en la agenda: barbero, sede, servicios, estado y «solo con h… · `VisitFiltersPopover` · piezas: FilterPanel, FilterPanelSwitch, MultiSelect, SingleSelect · usa: @/app/i18n
- **VisitListDrawer.tsx** — Lo que se abre al tocar una gráfica de Métricas: qué visitas son y qué se ve de cada una. · `VisitList`, `VisitListDrawer` · piezas: Badge, Button, DetailDrawer, DetailTabs, EmptyState, ListItem, ListItemGroup, SearchField, Select, SelectContent, SelectItem, SelectTrigger, SelectValue, Text · usa: @/app/i18n, @/features/customers, @/i18n, @/icons/glyphs, @/lib/search
- **VisitPayments.tsx** — «Pagos»: cada cobro y cada devolución del cliente con la fecha en que pasó. · `VisitPayments` · piezas: Button, IconTile, ListItem, ListItemGroup · usa: @/app/i18n, @/features/transactions, @/i18n, @/icons/glyphs
- **VisitProducts.tsx** — «Productos que se ha llevado»: cada producto con su foto, cuántas unidades y lo que dejó; al tocarlo se abre… · `VisitProducts` · piezas: DetailDrawer, IconTile, ListItem, ListItemGroup, PanelField · usa: @/app/i18n, @/features/customers, @/i18n, @/icons/glyphs
- **VisitServices.tsx** — «Lo que pide»: sus servicios del periodo, con buscador; cada uno con su parte en una barra fina y, al tocarlo… · `VisitServices` · piezas: DetailDrawer, ListItem, ListItemGroup, PanelQuestion, SearchField · usa: @/app/i18n, @/features/customers, @/i18n, @/icons/glyphs
- **broughtBy.ts** — Cómo se dice qué trajo una visita, en corto y en largo. · `BroughtByText`, `useBroughtByText` · usa: @/app/i18n, @/i18n
- **historyChips.ts** — Los chips de los filtros activos del historial de citas (estado y «solo con hitos»), cada uno con su forma de… · `useHistoryChips` · usa: @/app/i18n
- **journeyEventStyle.tsx** — Cada hito del recorrido con su icono, su tono y sus textos: lo comparten la línea de tiempo y el Explorador. · `JourneyTone`, `EVENT_STYLE`, `useJourneyEventText`, `STATUS_STYLE`, `GAP_STYLE` · usa: @/app/i18n, @/i18n, @/icons/glyphs
- **loyaltyNumbers.ts** — Lo que cuentan las cifras de fidelidad: membresía, lo que tiene a favor, a quién trajo y cuánto se le escribe. · `LoyaltyNumbers`, `loyaltyNumbersOf`, `useLoyaltyNumbers` · usa: @/features/customers
- **metricsLists.ts** — Las que ya pasaron (todo menos lo reservado por delante): sobre ellas se cuenta cómo cumple. · `pastOf`, `completedOf`, `reservedAheadOf`, `leadDaysOf`, `rebookOf`, `inMonthOf`, `inSlotOf`
- **metricsScope.ts** — ¿Hay algo filtrado (periodo, barbero, sede o servicios)? Sin nada, la pestaña mira toda su historia tal cual. · `isScoped`, `scopeDetail`, `useVisitBranches` · usa: @/features/branches
- **profileActions.tsx** — El botón pequeño de un dato: «Ver historial», «Agregar», «Anotar fórmula». · `ProfileActionsProvider`, `FieldAction`, `EmptyLine`, `OpenTile` · piezas: Button, EmptyState · usa: @/icons/glyphs
- **profileActionsModel.ts** — Lo que recibe una sección al saltar a ella: la que tiene pestañas abre la suya (ver `LoyaltyActivity`). · `SECTION_JUMP_EVENT`, `PROFILE_SECTIONS`, `ProfileSection`, `VisitsIntent`, `ProfileActions`, `ProfileActionsContext`, `useProfileActions` · usa: @/features/calendar
- **profileTabs.ts** — Las pestañas de la ficha del cliente, en la URL (`?pestana=`). · `PROFILE_TABS`, `ProfileTab`, `FORMER_TABS`, `PROFILE_TAB_KEYS` · usa: @/app/i18n
- **summarySeries.ts** — La línea de antelación: con cuántos días reservó cada una de sus últimas visitas (sin las de sin cita). · `useLeadSeries`
- **summaryShared.tsx** — Abre otra pestaña de la ficha: cada bloque del Resumen lleva a la pestaña de donde sale, con todo el detalle. · `SummaryTabLink`, `SummarySeeTab`, `SummarySection` · piezas: Button, DashboardSection · usa: @/app/i18n, @/icons/glyphs
- **useVisitPayments.ts** — Los pagos de la ficha con los filtros del historial. · `VisitPaymentsState`, `useVisitPayments` · usa: @/app/i18n, @/features/access, @/features/calendar, @/features/transactions

### dashboard

- **DashboardPage.tsx** — El home, como plantilla. · `DashboardPage` · piezas: AttentionAction, AttentionStrip, Badge, Breadcrumbs, Button, DataListBlock, DataListViews, ListItem, MetricCard, MetricDial, MetricRing, PageHeader, Progress, ScreenActions, ShellHeaderSlot, SparklineChart, StatusBadge, Table, TableBody, TableCell, TableHead, TableHeader, TableRow, TableShell, TemplateCatalogDrawer, TemplateTile · usa: @/app/i18n, @/i18n, @/icons/glyphs
- **api.ts** · `dashboardApi` · llama: GET /dashboard/summary · usa: @/lib/api
- **homeTemplate.tsx** — Los datos de la plantilla del home. · `ProcessStatus`, `ProcessRow`, `PROCESS_ROWS`, `offsetToDate`, `formatRowDate`, `STATUS_KEYS`, `processColumns`, `processCells`, `buildTemplates`, `buildTemplateGroups`, `PulseMetric`, `PULSE_METRICS`, `AlertId`, `AlertPreset`, `CLOSING_SOON_DAYS`, `ALERT_PRESETS` · piezas: Progress, StatusBadge · usa: @/app/i18n, @/icons/glyphs
- **queries.ts** · `dashboardKeys`, `useDashboardSummary`
- **types.ts** · `dashboardSummarySchema`, `DashboardSummary`

### expenses

- **ExpenseDrawer.tsx** — El detalle de un gasto, para leerlo: cuánto vale y cuánto pesa al mes, cuándo, a quién se le paga y sus compr… · `ExpenseDrawerProps`, `ExpenseDrawer` · piezas: ActionFooter, Badge, DrawerShell, Text · usa: @/app/i18n, @/i18n, @/icons/glyphs
- **ExpenseFormDrawer.tsx** — Registrar o editar un gasto sin salir de la lista. · `ExpenseFormDrawerProps`, `ExpenseFormDrawer` · piezas: Alert, AlertDescription, Button, CardSelection, Field, FormDrawer, Input, NumberField, Select, SelectContent, SelectItem, SelectTrigger, SelectValue, Textarea · usa: @/app/i18n, @/features/access, @/features/branches, @/features/calendar, @/icons/glyphs, @/lib/api
- **ExpensesPage.tsx** — Los gastos de la sucursal. · `ExpensesPage` · piezas: Button, ConfirmDialog, DataListBlock, EmptyState, ListItem, LoadingRegion, MetricSummary, ModuleShell, ScreenActions, Select, SelectContent, SelectItem, SelectTrigger, SelectValue, Skeleton, SkeletonTable, railFilterAction · usa: @/app/i18n, @/features/access, @/features/branches, @/features/calendar, @/features/team, @/i18n, @/icons/glyphs, @/lib/api, @/lib/csv, @/lib/query, @/lib/viewport
- **IncomeStatementView.tsx** — ¿Cuánto me gané? El mes de la sucursal en un estado de resultados —lo que entró, lo que costó ganarlo y lo fi… · `IncomeStatementViewProps`, `IncomeStatementView` · piezas: Card, InfoCard, LoadingRegion, MetricRow, Progress, Skeleton, SkeletonText, Text · usa: @/app/i18n, @/features/calendar, @/i18n, @/lib/query, @/lib/utils
- **MonthNavigator.tsx** — El mes que se mira en Gastos, con sus flechas: el mismo en la lista, en Por pagar y en el estado de resultado… · `MonthNavigatorProps`, `MonthNavigator` · piezas: Button, Text · usa: @/app/i18n, @/i18n, @/icons/glyphs, @/lib/utils
- **PayablesView.tsx** — Por pagar: los vencimientos de los gastos fijos del mes, agrupados en vencidos, esta semana, más adelante y p… · `PayablesView` · piezas: Button, EmptyState, LoadingRegion, MetricRow, Skeleton, StatusBadge, Text · usa: @/app/i18n, @/features/calendar, @/i18n, @/icons/glyphs, @/lib/api, @/lib/query, @/lib/viewport
- **SuppliersView.tsx** — Gastos › Proveedores: a quién se le paga, con su identificación fiscal y su contacto, cuánto se le paga al me… · `SuppliersView` · piezas: ConfirmDialog, EmptyState, Field, FormDrawer, Input, ListItem, ListItemGroup, LoadingRegion, PageActions, RowActionsMenu, SkeletonList, Text, Textarea · usa: @/app/i18n, @/features/calendar, @/i18n, @/icons/glyphs, @/lib/api, @/lib/query, @/lib/viewport
- **api.ts** — Contrato de gastos; ver docs/API_CONTRACT.md. · `expensesApi` · llama: GET /expenses, POST /expenses, PATCH /expenses/${id}, DELETE /expenses/${id}, POST /expenses/${id}/end, GET /expenses/categories, POST /expenses/categories, DELETE /expenses/categories/${id} · usa: @/lib/api
- **expensesHome.tsx** — La frecuencia de la URL; una que no existe no filtra. · `ALL`, `KindFilter`, `parseKind`, `parseFrequency`, `frequenciesIn`, `parseCategory`, `expensesCsvRows`, `expenseColumns`, `ExpenseCellContext`, `expenseCells` · piezas: Badge · usa: @/app/i18n
- **expensesPulse.tsx** — El resumen del mes mientras llega: los mismos títulos, sin cifras. · `pulseSlots`, `PulseContext`, `pulseItems` · piezas: MetricRing · usa: @/app/i18n
- **expensesShared.tsx** — Las piezas chicas del módulo de gastos: el icono y la insignia por tipo. · `ExpenseGlyph`, `ExpenseKindBadge` · piezas: Badge, IconTile · usa: @/app/i18n, @/icons/glyphs
- **expensesUtils.ts** — Cuántas veces al año se paga cada frecuencia. · `PAYMENTS_PER_YEAR`, `monthlyEquivalent`, `BiggestExpense`, `ExpensesSummary`, `activeInMonth`, `summarizeExpenses`
- **income.ts** · `useIncomeStatement` · llama: GET /reports/income?branchId=${encodeURIComponent(branchId)}&month=${month} · usa: @/lib/api
- **incomeModel.ts** — El estado de resultados del mes de una sucursal y su punto de equilibrio. · `incomeStatementSchema`, `IncomeStatement`, `monthKey`, `shiftMonth`, `changePercent`
- **payables.ts** — Las cuentas por pagar (docs/API_CONTRACT.md, «Gastos › Por pagar»): en qué días de un mes vence cada gasto fi… · `PayableFrequency`, `PayableExpense`, `DUE_SOON_DAYS`, `dueDatesIn`, `PayableStatus`, `payableStatus`
- **payablesQueries.ts** · `payableSchema`, `Payable`, `payablesSchema`, `Payables`, `payablesApi`, `usePayables`, `usePayableActions` · llama: GET /expenses/payables, POST /expenses/${expenseId}/payments, DELETE /expenses/${expenseId}/payments/${paymentId} · usa: @/lib/api
- **queries.ts** — `ownerMemberId`: los gastos de ese barbero de renta; `null`, los de la sucursal. · `expenseKeys`, `useExpensesQuery`, `useCreateExpense`, `useUpdateExpense`, `useEndExpense`, `useRemoveExpense`, `useExpenseCategories`, `useCreateExpenseCategory`
- **suppliers.ts** — Los proveedores (docs/API_CONTRACT.md, «Gastos › Proveedores»): con cuánto se les paga y lo pendiente del mes. · `supplierSchema`, `Supplier`, `SupplierInput`, `useSuppliers`, `useSupplierActions` · llama: GET /expenses/suppliers, POST /expenses/suppliers, PATCH /expenses/suppliers/${id}, DELETE /expenses/suppliers/${id} · usa: @/lib/api
- **types.ts** — Un gasto fijo se repite con una frecuencia; uno variable pasó una vez. · `expenseKindSchema`, `ExpenseKind`, `expenseFrequencySchema`, `ExpenseFrequency`, `expenseCategorySchema`, `ExpenseCategory`, `expensePaymentMethodSchema`, `ExpensePaymentMethod`, `expenseAttachmentSchema`, `ExpenseAttachment`, `MAX_EXPENSE_ATTACHMENTS`, `expenseSchema`, `Expense`, `expensesResponseSchema`, `ExpensesResponse`, `expenseInputSchema`, `ExpenseInput`, `expenseDateOf`, `isEnded`, `emptyExpenseInput`, `inputFromExpense`, `CATEGORY_KEYS`, `customCategorySchema`, `CustomCategory`, `categoriesResponseSchema`, `categoryLabel`, `PAYMENT_METHOD_KEYS`, `EXPENSE_KIND_KEYS`, `FREQUENCY_KEYS` · usa: @/app/i18n

### feedback

- **FeedbackHost.tsx** — Monta la campaña activa sobre la app: añade a cada comentario la campaña, la página y la persona, y lo envía… · `FeedbackHostProps`, `FeedbackHost` · piezas: FeedbackCampaign, FeedbackDialog, publishProcess, updateProcess · usa: @/app/i18n, @/features/auth, @/lib/api
- **api.ts** — `POST /feedback`: en producción lo atiende la función de servidor `api/feedback` (guarda el comentario en la… · `feedbackApi` · llama: POST /feedback, POST /feedback/attachments · usa: @/lib/api
- **buildSubmission.ts** — Arma la fila que se envía: lo que escribió la persona más lo que la app ya sabe (campaña, página, quién). · `SubmissionContext`, `buildSubmission`
- **campaignRegistry.ts** — Las campañas de feedback, como datos planos: sin React, sin alias `@/` y sin nada del navegador, porque las l… · `CampaignSection`, `CampaignDefinition`, `REDESIGN_DEFINITION`, `ACTIVE_CAMPAIGN_DEFINITION`
- **campaigns.ts** — La campaña activa con su recorrido, o `null` si no se está escuchando. · `REDESIGN_CAMPAIGN`, `ACTIVE_FEEDBACK_CAMPAIGN` · piezas: FEEDBACK_LAUNCHER_TARGET
- **pageLabel.ts** — El rótulo de menú de la entrada activa, buscado en los tres niveles. · `findNavLabel`
- **queries.ts** · `useSubmitFeedback`
- **types.ts** — Largo máximo de un comentario; el panel corta ahí y el backend lo vuelve a comprobar. · `FEEDBACK_MAX_LENGTH`, `FEEDBACK_MIN_LENGTH`, `FEEDBACK_MAX_ATTACHMENTS`, `FEEDBACK_TYPES`, `FEEDBACK_NO_PAGE`, `FEEDBACK_ATTACHMENT_LIMITS`, `FeedbackAttachmentType`, `feedbackUploadRequestSchema`, `FeedbackUploadRequest`, `feedbackUploadTicketSchema`, `FeedbackUploadTicket`, `feedbackUploadedFileSchema`, `feedbackSubmissionSchema`, `FeedbackSubmission`, `feedbackReceiptSchema`, `FeedbackReceipt`

### frontDesk

- **KioskDevicesPanel.tsx** · `KioskDevicesPanel` · piezas: Badge, Button, Field, Input, LoadingRegion, Select, SelectContent, SelectItem, SelectTrigger, SelectValue, SkeletonList, Text · usa: @/app/i18n, @/features/branches, @/i18n, @/icons/glyphs, @/lib/api
- **KioskPage.tsx** · `Pairing`, `KioskPage` · piezas: Button, Heading, Input, LoadingRegion, PhoneInput, Skeleton, Text · usa: @/app/i18n, @/i18n, @/icons/glyphs, @/lib/utils
- **TurnBoardPage.tsx** · `TurnBoardPage` · piezas: Heading, LoadingRegion, Skeleton, Text · usa: @/app/i18n, @/i18n
- **WalkInQueueDrawer.tsx** — La fila de quien llega sin cita, en recepción, con la cara de «Crear cita»: la tarjeta teñida con cuántos esp… · `WalkInQueueDrawerProps`, `WalkInQueueDrawer` · piezas: Button, EmptyState, Field, Input, SearchableSelect, Select, SelectContent, SelectItem, SelectTrigger, SelectValue, TaskPanel, Text · usa: @/app/i18n, @/features/calendar, @/icons/glyphs, @/lib/api, @/lib/utils
- **api.ts** — Recepción para el equipo: los kioscos de cada sede (Configuración) y la fila de quien llega sin cita (Calenda… · `kioskDeviceSchema`, `KioskDevice`, `queueEntrySchema`, `QueueEntry`, `queueSchema`, `WalkInQueue`, `JoinQueueInput`, `frontDeskApi`, `useKioskDevices`, `useKioskDeviceActions`, `useWalkInQueue`, `useQueueActions` · llama: GET /front-desk/devices, POST /front-desk/devices, POST /front-desk/devices/${id}/code, DELETE /front-desk/devices/${id}, GET /front-desk/queue, POST /front-desk/queue, POST /front-desk/queue/${id}/call, POST /front-desk/queue/${id}/leave · usa: @/features/calendar, @/lib/api
- **kioskApi.ts** · `kioskToken`, `KioskError`, `KioskInfo`, `KioskAppointment`, `KioskCheckIn`, `KioskJoined`, `TurnBoard`, `kioskApi` · usa: @/lib/api

### legal

- **DpaCard.tsx** — El acuerdo de encargo de datos de la barbería: si se aceptó, quién, cuándo y qué versión; si hay una nueva, s… · `DpaCard` · piezas: Button, IconTile, LoadingRegion, Skeleton, Text · usa: @/app/i18n, @/features/access, @/i18n, @/icons/glyphs, @/lib/api
- **LegalPage.tsx** · `LegalPage` · piezas: Alert, AlertDescription, Badge, BarberlyticsLogo, Heading, PageShell, Text · usa: @/app/i18n, @/i18n, @/icons/glyphs, @/lib/utils
- **acceptances.ts** · `acceptancesSchema`, `LegalAcceptances`, `useLegalAcceptances`, `useAcceptDpa` · llama: GET /legal/acceptances, POST /legal/dpa/accept · usa: @/lib/api
- **consent.ts** — Los textos del consentimiento según el país de la sucursal (docs/API_CONTRACT.md, «Clientes»). · `ConsentCountry`, `ConsentLocale`, `ConsentPack`, `consentCountryOf`, `consentPack`, `consentVersionOf`, `HEALTH_CONSENT_VERSION`, `HealthConsentTexts`, `healthConsentTexts`
- **sendWindow.ts** — Cuándo se puede mandar una promoción, a la hora del cliente (la de la sede). · `SendCountry`, `SendPlace`, `Holiday`, `holidaysOf`, `holidayOn`, `usHolidays`, `mexicanHolidays`, `colombianHolidays`, `isPromoAllowed`, `nextPromoSlot`, `promoWeek`, `ShopQuietRules`, `isShopSendAllowed`, `nextShopSlot`
- **useConsentPack.ts** — El texto del consentimiento para una sucursal de la barbería (su país), en el idioma de la app. · `useBranchConsentPack`, `useHealthConsentTexts` · usa: @/features/settings, @/i18n

### legal/documents

- **dataPolicy.ts** · `DATA_POLICY`
- **dpa.ts** — Acuerdo de encargo de datos (DPA): la barbería es responsable (controller) de los datos de sus clientes y de… · `DPA`
- **index.ts** — Los documentos en el orden en que se listan. · `LEGAL_DOCS`, `legalDocBySlug`, `legalDoc`, `legalHref`, `legalVersion`
- **privacy.ts** — Política de privacidad de Barberlytics. · `PRIVACY`
- **subprocessors.ts** — Los subencargados: los proveedores que tratan datos para dar el servicio. · `SUBPROCESSORS`
- **terms.ts** — Términos de servicio: lo que acepta la barbería (y quien la administra) al registrarse. · `TERMS`
- **types.ts** — Los documentos legales de Barberlytics, como datos: cada uno con su versión (la que se guarda cuando alguien… · `LegalDocId`, `LegalLocale`, `LegalSection`, `LegalDoc`, `LEGAL_ENTITY`, `DRAFT_NOTICE`, `both`, `titled`

### loyalty

- **LoyaltyHeader.tsx** — El marco de las pantallas de Fidelización: migas, título, la tira de pestañas (Satisfacción, Momentos, Campañ… · `LoyaltyShell` · piezas: DataListActionRail, ModuleShell, ScreenHeaderActions, ShellRailSlot, useActionsPlacement · usa: @/app/i18n, @/lib/viewport
- **LoyaltyPages.tsx** — Fidelización › Resumen: el tablero del módulo (`summary/LoyaltySummary`), con «Configurar» en la barra de acc… · `LoyaltySummaryPage`, `LoyaltyMomentsPage` · piezas: ScreenActions · usa: @/app/i18n
- **LoyaltyRedirects.tsx** — `/fidelizacion` (el menú) → la primera pestaña. · `LoyaltyRootRedirect`, `LegacyLoyaltyRedirect`
- **LoyaltySettingsDrawer.tsx** — Fidelización › Configurar: un cajón con dos pestañas, «Encuesta» (cómo sale la encuesta de satisfacción) y «M… · `LoyaltySettingsDrawer` · piezas: SettingsDrawer · usa: @/app/i18n, @/features/customers2, @/lib/api
- **MomentCases.tsx** — Fidelización › Momentos con el molde de Seguimiento: las mismas tres cifras arriba (sobre los casos de la tab… · `MomentCases` · usa: @/app/i18n, @/features/customers2, @/features/team, @/lib/query
- **MomentSettings.tsx** — «Momentos» en Fidelización › Configurar: la lista de los momentos de fidelidad —gracias por la primera, cumpl… · `MomentSettings` · piezas: SettingsBlock, SettingsIndex, SettingsRow · usa: @/app/i18n, @/features/customers2
- **SurveySettingsForm.tsx** — «Encuesta» en Fidelización › Configurar: cuándo y por dónde sale, qué se pregunta, qué cuenta como mala y qui… · `SurveySettingsForm` · piezas: Badge, Input, SegmentedControl, SettingsBlock, SettingsRow, SettingsSwitch, SingleSelect, Textarea, ToggleGroup, ToggleGroupItem · usa: @/app/i18n, @/features/customers2, @/icons/glyphs, @/lib/viewport
- **loyaltyPaths.ts** — Fidelización (docs/FIDELIZACION.md): su propio módulo del menú desde el 2026-12-14. · `LOYALTY_TABS`, `LoyaltyTab`, `LOYALTY_ROOT`, `LOYALTY_PATH`
- **loyaltyRoutes.ts** — La página de una campaña, dentro de Campañas: su detalle, sus cifras y su gente. · `campaignPath`, `SETTINGS_PARAM`, `SETTINGS_TABS`, `SettingsTab`, `parseSettingsTab`, `SETTINGS_FOR`, `useSettingsParam`, `loyaltyRootPath`, `legacyLoyaltyPath`
- **surveySettingsModel.ts** — Los campos que se pueden poner en el mensaje de la encuesta. · `SURVEY_FIELDS`, `SurveyIssues`, `googleLinkMissing`, `surveyIssuesOf`, `surveyValid`, `surveyPreviewOf` · usa: @/app/i18n, @/features/customers2
- **useLoyaltySettingsAction.tsx** — «Configurar» como una acción más de la pantalla (barra flotante o cabecera, según la preferencia), como «Regl… · `useLoyaltySettingsAction`, `useLoyaltyAccess` · usa: @/app/i18n, @/features/access, @/icons/glyphs

### loyalty/summary

- **BroughtDetails.tsx** — Lo que trajimos (en el año o en un mes): cuánto fue de cada cosa y, en su pestaña, quién vino y por qué. · `BroughtDetail`, `StagesDetail`, `PromoDetail` · piezas: Badge, DetailHero, DetailTabs, DistributionBar, ListItem, Text · usa: @/app/i18n, @/features/calendar, @/features/customers, @/features/customers2, @/features/marketing, @/i18n, @/icons/glyphs
- **CampaignsCards.tsx** — Qué campaña funcionó: las que ya salieron, de la que más reservas trajo por mensaje a la que menos. · `CampaignRanking`, `CampaignStageChart`, `CampaignCompare` · piezas: ChartCard, InfoCard, LoadingRegion, Progress, SkeletonList, Text, useChartClick, useChartPalette · usa: @/app/i18n, @/features/customers2, @/features/marketing, @/i18n, @/lib/utils
- **CampaignsDetail.tsx** — Los cajones de las campañas en Métricas: «Qué campaña funcionó» abre una pestaña por campaña con sus cifras (… · `CampaignsDetail`, `CampaignStagesDetail` · piezas: DetailHero, DetailTabs, ListItem, ListItemGroup, StatusBadge, Text · usa: @/app/i18n, @/features/calendar, @/features/customers2, @/features/marketing, @/i18n
- **ClientMap.tsx** — Cada cliente como un punto: a la derecha los que mejoran, a la izquierda los que empeoran, y más arriba cuant… · `ClientMap` · piezas: EChart, useChartClick, useChartPalette · usa: @/app/i18n, @/features/customers2, @/i18n
- **LoyaltyDetailDrawer.tsx** — Lo que abre cada gráfica o cifra del Resumen; `tab`, en qué pestaña empieza cuando se tocó solo una parte. · `NpsView`, `LoyaltyDetail`, `LoyaltyDetailDrawer` · usa: @/app/i18n, @/features/customers2, @/features/marketing, @/i18n
- **LoyaltySummary.tsx** — Fidelización › Métricas: el tablero de si los clientes quieren volver, con el lenguaje de Métricas y de la fi… · `LoyaltySummary` · piezas: Badge, BarList, Button, ChartCard, CompositionDonut, DashboardGrid, DashboardParts, DashboardSection, LoadingRegion, MetricRow, SkeletonChart, SkeletonFilterRow, SparklineChart, useChartClick, useChartPalette · usa: @/app/i18n, @/features/access, @/features/calendar, @/features/customers2, @/features/marketing, @/features/team, @/i18n, @/icons/glyphs, @/lib/query, @/lib/viewport
- **MomentDetail.tsx** — El detalle de «Qué momento funciona»: una pestaña por momento con lo que se escribió. · `MomentDetail` · piezas: DetailHero, DetailTabs, ListItem, ListItemGroup, PanelQuestion, StatusBadge, Text · usa: @/app/i18n, @/features/calendar, @/features/customers2, @/features/marketing, @/i18n
- **MomentsLift.tsx** — Qué momento funciona: cada uno en su renglón, con el punto lleno donde cumplieron su meta los que recibieron… · `MomentsLift` · piezas: InfoCard, LoadingRegion, SkeletonList · usa: @/app/i18n, @/features/customers2, @/features/marketing, @/i18n, @/lib/utils
- **OpinionDetails.tsx** — La pestaña del detalle: la guarda el cajón, para volver a ella al regresar de un cliente o una respuesta. · `OpenInside`, `DetailTabState`, `Rows`, `OpinionMonthDetail`, `StarsDetail`, `NpsDetail`, `SentimentDetail`, `ThemeDetail`, `RecoveryDetail`, `ClientsDetail` · piezas: Badge, Button, DetailHero, DetailTabs, DistributionBar, ListItem, ListItemGroup, PanelQuestion, Rating, Text · usa: @/app/i18n, @/features/customers, @/features/customers2, @/features/marketing, @/i18n, @/icons/glyphs
- **OpinionTrendChart.tsx** — La tendencia de la satisfacción, mes a mes: la calificación, los contentos o el NPS como línea sobre cuántos… · `OpinionTrendChart` · piezas: ChartCard, SegmentedControl, useChartClick, useChartPalette · usa: @/app/i18n, @/features/customers2, @/i18n
- **RecoveryGauge.tsx** — Qué pasó con las malas, como medidor: cuánto va resuelto, cuánto contactado y, en rojo, lo que nadie ha atend… · `RecoveryGauge` · piezas: ChartLegend, InfoCard, SegmentDonut, goldCss · usa: @/app/i18n, @/features/customers2, @/features/marketing, @/i18n
- **SatisfactionHealth.tsx** — Los comentarios repartidos por cómo suenan: dorado a favor, rojo en contra. · `SentimentBar`, `ClientHealthCard`, `SentimentCard` · piezas: ChartLegend, DistributionBar, InfoCard, Rating, WaffleChart, goldCss · usa: @/app/i18n, @/features/customers2, @/features/marketing, @/i18n
- **StarsByMonth.tsx** — Cuántas de cada estrella, mes a mes, como mapa de calor: más color, más respuestas. · `StarsByMonth` · piezas: InfoCard · usa: @/app/i18n, @/features/customers2, @/features/marketing, @/i18n
- **SummaryFilterBar.tsx** — La barra de filtros del Resumen, la misma de Métricas en la ficha: «Filtros» a la izquierda y, a la derecha,… · `SummaryFilterBarProps`, `SummaryFilterBar` · piezas: DateRangePicker, FilterBar, FilterPanelSelect, MultiSelect, SingleSelect · usa: @/app/i18n, @/features/customers2, @/i18n, @/lib/viewport
- **ThemesRadar.tsx** — Lo que más mencionan, como una red: cada punta es un tema, en dorado lo que gusta y en rojo lo que molesta. · `ThemesRadar` · piezas: ChartLegend, EChart, InfoCard, Text, useChartPalette · usa: @/app/i18n, @/features/customers2, @/i18n
- **campaignsSummaryModel.ts** — Lo que Métricas cuenta de las campañas (`CampaignsCards`, `CampaignsDetail`). · `CampaignStage`, `rankedCampaignsOf`, `stagesWithPeopleOf` · usa: @/features/marketing
- **momentsModel.ts** — Por debajo de esto un porcentaje de apartados no dice nada: se muestra, pero no se compara. · `MIN_HELD_SAMPLE`, `LIFT_POINTS`, `MOMENT_ORDER`, `loyaltyMomentsOf`, `MOMENT_GOAL_KEYS`, `MomentVerdict`, `VERDICT_VARIANT`, `liftOfMoment`, `verdictOf` · usa: @/app/i18n, @/features/customers2, @/lib/number
- **opinionView.ts** — La encuesta según los filtros. · `OpinionView`, `opinionViewOf`, `barbersOf`, `servicesOf` · usa: @/features/customers2
- **summaryFilters.ts** — Los filtros del Resumen en la URL, con los mismos nombres que en Satisfacción: así el enlace los conserva. · `SUMMARY_PARAM`, `SummaryFilters`, `NO_SUMMARY_FILTERS`, `dayKeyOf`, `dayDate`, `parseSummaryFilters`, `writeSummaryFilters`, `hasRange`, `hasSummaryFilters`, `touchFiltersOf`, `scopeResponses`, `SummaryWindow`, `windowOf`, `previousWindowOf`, `inWindow`, `monthsOfWindow` · usa: @/features/customers2
- **summaryKinds.ts** — Las tres cosas no son buenas ni malas: van en la escala dorada del tema, por posición, como el anillo que las… · `kindColor`, `KIND_KEYS`, `KIND_TAB_KEYS`, `KIND_GO_KEYS`, `KIND_PATH` · usa: @/app/i18n, @/features/customers2
- **summaryModel.ts** — Cuántos meses mira la encuesta en el tablero: lo que guarda el servidor (180 días). · `OPINION_MONTHS`, `BROUGHT_COMPARE_MONTHS`, `TOUCH_KINDS`, `monthKeyOf`, `lastMonths`, `monthDate`, `OpinionMonth`, `opinionMonthsOf`, `opinionMonthsIn`, `RecoverySplit`, `recoveryOf`, `BroughtMonth`, `broughtIn`, `BroughtTotals`, `broughtTotalsOf`, `broughtByKindOf`, `ClientPoint`, `clientPointsOf`, `BroughtVisit`, `broughtVisitsOf`, `stagePeopleOf`, `promoPeopleOf` · usa: @/features/customers2

### marketing

- **CampaignChartDrawer.tsx** — El cajón de una gráfica de la campaña: una pestaña por parte (el paso del embudo, el día, el resultado, la et… · `CampaignChartDrawer` · piezas: DetailDrawer, ListItemGroup · usa: @/app/i18n, @/features/customers2
- **CampaignCharts.tsx** — De los elegidos a los que pagaron, como embudo: el ancho de cada tramo es cuántos quedan. · `CampaignFunnelChart`, `CampaignDaysChart`, `CampaignResultsCard`, `CampaignStagesCard`, `CampaignRhythmCard`, `CampaignSpeedCard`, `CampaignCouponCard` · piezas: BarList, ChartCard, ChartLegend, DistributionBar, InfoCard, SegmentDonut, Text, WaffleChart, goldCss, useChartClick, useChartPalette · usa: @/app/i18n, @/features/calendar, @/features/customers2, @/i18n, @/lib/utils
- **CampaignDrawer.tsx** — Una campaña por WhatsApp en tres pasos: **Quiénes** (la lista de clientes con los filtros de Clientes; se mar… · `CampaignDrawerProps`, `CampaignDrawer` · piezas: Button, DatePicker, DrawerShell, Field, Input, SingleSelect, Stepper, Text, Textarea, ThemaTabs, TimePicker · usa: @/app/i18n, @/features/customers, @/features/customers2, @/features/settings, @/i18n, @/icons/glyphs, @/lib/api
- **CampaignPage.tsx** — Fidelización › Campañas › una campaña (`/fidelizacion/campanas/:campaignId`): su página, no un cajón, con dos… · `CampaignPage` · piezas: Button, DashboardGrid, EmptyState, LoadingRegion, ModuleShell, ScreenActions, SkeletonDetail, StatusBadge, Text, ThemaTabs, useRailConfirm · usa: @/app/i18n, @/features/loyalty, @/icons/glyphs, @/lib/api, @/lib/query, @/lib/viewport
- **CampaignPeopleTable.tsx** — Las personas de una campaña en su tabla: qué pasó con cada una (pagó, reservó, respondió, no contestó, falló…… · `PeopleView`, `CampaignPeopleTable`, `CampaignPersonItem` · piezas: Badge, DataListBlock, ListItem, StatusBadge · usa: @/app/i18n, @/features/calendar, @/features/customers, @/features/customers2, @/i18n, @/lib/viewport
- **CampaignPreviewCard.tsx** — La vista previa mientras se calcula: el mismo marco con sus etiquetas, las cifras y el mensaje de muestra en… · `CampaignPreviewSkeleton`, `CampaignPreviewCard` · piezas: LoadingRegion, Skeleton, SkeletonText, Text · usa: @/app/i18n, @/i18n
- **CampaignRecipientsStep.tsx** — Paso 1 de la campaña: a quiénes. · `CampaignRecipientsStepProps`, `CampaignRecipientsStep` · piezas: Button, Checkbox, EmptyState, FilterPanel, LoadingRegion, SearchField, SelectableRow, SingleSelect, SkeletonList, Text · usa: @/app/i18n, @/features/customers, @/features/customers2, @/i18n
- **CampaignSections.tsx** — Las tres cifras de la campaña, como las de la pestaña: cuántos reservaron, lo cobrado y el retorno. · `CampaignNumbers`, `CampaignMessage` · piezas: InfoCard, MetricRow, Text · usa: @/app/i18n, @/i18n
- **CampaignsOverviewCards.tsx** — Las tres cifras mientras llegan las campañas: cada tarjeta con su título y su icono. · `CampaignsOverviewSkeleton`, `CampaignTotals`, `CampaignTotalsRow`, `CampaignsOverviewCards` · piezas: MetricRing, MetricRow, MetricSummary · usa: @/app/i18n, @/features/calendar, @/i18n, @/lib/viewport
- **CampaignsPage.tsx** — Fidelización › Campañas (docs/FIDELIZACION.md): arriba tres cifras de lo que dejaron las que ya salieron (cuá… · `CampaignsPage` · piezas: Button, DataListBlock, EmptyState, ListItem, LoadingRegion, ScreenActions, SkeletonTable, StatusBadge · usa: @/app/i18n, @/features/customers2, @/features/loyalty, @/i18n, @/icons/glyphs, @/lib/query, @/lib/useUrlState, @/lib/viewport
- **campaignAudienceModel.ts** — El primer paso de la campaña, «Quiénes»: la lista de clientes con los filtros de Clientes (los mismos de la l… · `AudienceCriteria`, `NO_CRITERIA`, `hasCriteria`, `lastCaseByClient`, `rowsMatching`, `toggleAll` · usa: @/features/customers2, @/lib/search
- **campaignPageModel.ts** — El color de cada resultado: el dorado de la marca, más suave cuanto peor; rojo solo si no le llegó. · `FUNNEL_KEYS`, `resultColor`, `funnelOpacity`, `withAlpha`, `CAMPAIGN_TABS`, `CampaignTab`, `CAMPAIGN_PARAM`, `tabSlugOf`, `parseCampaignTab`, `peopleInStep`, `bookingDayOf`, `peopleOnDay`, `peopleWithResult`, `cumulativeOf`, `RecipientStage`, `STAGE_ORDER`, `StageRow`, `stagesOf`, `peopleInStage`, `RhythmSide`, `peopleOnSide`, `REPLY_SPEEDS`, `ReplySpeed`, `SPEED_KEYS`, `replySpeedOf`, `replySpeedsOf`, `peopleWithSpeed`, `CouponUse`, `couponUseOf`, `CouponSide`, `peopleWithCoupon`, `CampaignChartDetail` · usa: @/app/i18n
- **campaignSchedule.ts** — El día y la hora elegidos como un instante (hora local). · `scheduleOf`, `isPastSchedule`
- **campaignTypes.ts** — Grupos guardados y campañas (docs/API_CONTRACT.md, «Clientes › Grupos y campañas»): un filtro de Clientes con… · `groupFiltersSchema`, `customerGroupSchema`, `CustomerGroup`, `ExcludedCounts`, `campaignPreviewSchema`, `CampaignPreview`, `RESULT_WINDOW_DAYS`, `campaignResultsSchema`, `CampaignResults`, `campaignSchema`, `Campaign`, `CampaignPhase`, `campaignRecipientSchema`, `CampaignRecipient`, `campaignDetailSchema`, `CampaignDetail`, `RateRow`, `campaignInsightsSchema`, `CampaignInsights`, `CampaignTarget`, `CampaignDraft`, `CampaignInput`, `groupsResponseSchema`, `campaignsResponseSchema` · usa: @/features/customers, @/lib/conditions
- **campaigns.ts** — Las peticiones de Campañas y de los grupos guardados. · `campaignsApi`, `useCustomerGroups`, `useGroupActions`, `useCampaigns`, `useCampaignInsights`, `useCampaignDetail`, `useCampaignActions`, `useCampaignPreview` · llama: GET /customers/groups, POST /customers/groups, DELETE /customers/groups/${id}, POST /campaigns/preview, POST /campaigns, GET /campaigns, GET /campaigns/insights, GET /campaigns/${id}, POST /campaigns/${id}/cancel · usa: @/features/customers, @/lib/api
- **campaignsCells.tsx** — La línea bajo el estado: cuándo sale, en qué día de su ventana va o cuándo cerró. · `usePhaseDetail`, `useCampaignsTable` · piezas: Progress, StatusBadge · usa: @/app/i18n, @/features/calendar, @/i18n
- **campaignsModel.ts** — La pestaña Campañas de Clientes, sin React: las vistas de la tabla, las cifras de arriba, el embudo de una ca… · `CAMPAIGN_VIEWS`, `CampaignView`, `VIEW_KEYS`, `PHASE_KEYS`, `PHASE_VARIANT`, `parseView`, `inView`, `sortCampaigns`, `hasResults`, `CampaignsOverview`, `overviewOf`, `FunnelStep`, `funnelOf`, `PERSON_RESULTS`, `PersonResult`, `PERSON_KEYS`, `PERSON_VARIANT`, `personResultOf`, `countByResult`, `notBookedOf`, `RhythmSplit`, `rhythmSplitOf`, `bookedRate`, `MIN_SAMPLE`, `liftOf` · usa: @/app/i18n, @/lib/number
- **coupons.ts** — Los cupones de la barbería vistos desde la caja (docs/API_CONTRACT.md, «Configuración › Cupones»): el servido… · `couponSchema`, `Coupon`, `CouponCheckInput`, `couponsApi`, `couponDiscount` · llama: POST /coupons/check · usa: @/lib/api
- **messagePricing.ts** — Cuánto cuesta un mensaje de marketing por WhatsApp según el país del cliente (docs/API_CONTRACT.md, «Clientes… · `MARKETING_PRICE_USD`, `marketingPriceFor`, `estimateCost` · usa: @/features/legal

### messaging

- **MessageLog.tsx** — Todo lo que se les envió a los clientes, con filtros de canal, tipo y fechas, y de a 50. · `MessageLog` · piezas: Badge, DateRangePicker, EmptyState, FilterBar, FilterPanel, IconTile, InfoCard, ListItem, ListItemGroup, PaginationShell, SingleSelect · usa: @/app/i18n, @/features/calendar, @/features/customers, @/features/customers2, @/i18n, @/icons/glyphs, @/lib/query, @/lib/viewport
- **MessagePreviewDrawer.tsx** — Lo que recibe el cliente en ese aviso, en los dos idiomas y por cada canal, y una prueba para quien lo mira. · `PreviewedEvent`, `MessagePreviewDrawer` · piezas: Field, FormDrawer, SegmentedControl, Text · usa: @/app/i18n, @/features/branches, @/features/settings, @/lib/query
- **MessagesSettings.tsx** — Configuración › Mensajes: los SMS que quedan y todo lo que se le ha enviado a los clientes. · `MessagesSettings`
- **SmsBalanceCard.tsx** — Cuántos SMS quedan este mes y, para el dueño, comprar más. · `SmsBalanceCard` · piezas: Alert, AlertDescription, AlertTitle, Button, FormDrawer, InfoCard, Progress, RadioCardGroup, Text · usa: @/app/i18n, @/features/access, @/features/plans, @/i18n, @/icons/glyphs, @/lib/query
- **clientMessages.ts** — Lo que lee el cliente en cada aviso, en los dos idiomas que manda la plataforma. · `MessageLanguage`, `ClientMessageText`, `MessageSample`, `hasPreview`, `clientMessage`
- **messagingApi.ts** — Los mensajes de todo el negocio: el saldo de SMS, el historial y las pruebas. · `smsPackageSchema`, `SmsPackage`, `smsBalanceSchema`, `SmsBalance`, `LoggedMessage`, `MessageLogFilters`, `TestChannel`, `TestMessageInput`, `useSmsBalance`, `useMessageLog`, `useSendTest` · llama: GET /messages/balance, GET /messages, POST /messages/test · usa: @/features/calendar, @/features/customers, @/lib/api

### metrics

- **MetricsFilters.tsx** — La fila de filtros del tablero: el periodo y el barbero. · `MetricsFilters` · piezas: FilterPanel, FilterPanelAction, FilterPanelSelect, PeriodNavigator, PeriodStepper, SegmentedControl, Select, SelectContent, SelectItem, SelectTrigger, SelectValue, formatPeriodLabel, isCurrentPeriod, shiftPeriod · usa: @/app/i18n, @/i18n, @/icons/glyphs, @/lib/viewport
- **MetricsLoading.tsx** — El tablero de una pestaña de Métricas mientras llega su primera respuesta. · `MetricsLoading` · piezas: Card, ChartCard, LoadingRegion, MetricCard, PanelHeading, Skeleton, SkeletonChartArea, SkeletonTableRows · usa: @/app/i18n, @/icons, @/lib/utils
- **MetricsPage.tsx** — Métricas: cómo le fue a la barbería, en cinco pestañas. · `MetricsPage` · piezas: Breadcrumbs, DashboardParts, PageHeader, ShellHeaderSlot, ThemaTabs · usa: @/app/i18n, @/features/access, @/features/onboarding, @/features/team, @/lib/query, @/lib/utils, @/lib/viewport
- **WeekNarrative.tsx** — «Cómo te fue»: los últimos 7 días contados en palabras para el dueño, con las cifras a la vista. · `WeekNarrative` · llama: GET /reports/week · usa: @/app/i18n, @/features/calendar, @/features/narrative, @/i18n, @/lib/api
- **api.ts** · `metricsApi` · llama: GET /metrics/business, GET /metrics/customers, GET /metrics/barbers, GET /metrics/marketing, GET /metrics/insights · usa: @/lib/api
- **goal.ts** — Poner, cambiar o quitar (`null`) la meta del mes. · `useMonthGoal`, `useSetMonthGoal` · llama: GET /reports/goal?branchId=${encodeURIComponent(branchId)}&month=${month}, PUT /reports/goal · usa: @/lib/api
- **goalModel.ts** — La meta de ingresos del mes de una sucursal y cómo va (docs/API_CONTRACT.md, «Reportes › Meta del mes»). · `monthGoalSchema`, `MonthGoal`
- **metricsFormat.ts** — Una hora del día como la escribe el negocio (Configuración › formato de hora): «5:00 p. · `MetricsFormatters`, `useHourLabel`, `useMetricsFormatters` · usa: @/features/branches, @/i18n
- **metricsTabs.ts** — Las pestañas de Métricas y quién ve cada una. · `METRICS_TABS`, `MetricsTab`, `metricsTabsFor`, `NO_MEMBER` · usa: @/features/team
- **queries.ts** · `metricsKeys`, `useBusinessMetrics`, `useCustomersMetrics`, `useBarbersMetrics`, `useMarketingMetrics`, `useInsightsMetrics`
- **types.ts** — De qué trata la sugerencia; las mismas cuatro del servidor. · `Compared`, `periodGranularitySchema`, `MetricsGranularity`, `incomeLineSchema`, `IncomeLine`, `appointmentStatusSchema`, `AppointmentStatus`, `bookingMethodSchema`, `BookingMethod`, `daypartSchema`, `Daypart`, `paymentMethodSchema`, `PaymentMethod`, `CatalogRow`, `metricsBusinessSchema`, `MetricsBusiness`, `clientTypeSchema`, `ClientType`, `visitFrequencySchema`, `VisitFrequency`, `metricsCustomersSchema`, `MetricsCustomers`, `metricsBarbersSchema`, `MetricsBarbers`, `metricsMarketingSchema`, `MetricsMarketing`, `suggestionGroupSchema`, `SuggestionGroup`, `suggestionTypeSchema`, `suggestionCategorySchema`, `SuggestionCategory`, `metricsInsightsSchema`, `MetricsInsights`, `MetricsParams`, `ALL_BARBERS`, `ALL_BRANCHES`
- **useMetricsFilters.ts** — Lo que decide qué se ve, en la URL: la pestaña, el grano del periodo, la fecha ancla y el barbero. · `useMetricsFilters` · piezas: fromIsoDate, toIsoDate · usa: @/features/access, @/features/branches, @/features/team
- **weekModel.ts** — Los últimos 7 días contados con cifras («Cómo te fue», `/reports/week`). · `weekReportSchema`, `WeekReport`

### metrics/sections

- **AppointmentsSection.tsx** — Las citas del periodo: en qué acabaron, cómo se pagaron y por dónde entraron (tres repartos), y cuándo llegan… · `AppointmentsSection` · piezas: Button, ChartCard, CompositionDonut, DistributionBar, useChartClick, useChartPalette · usa: @/app/i18n
- **CatalogSection.tsx** — Qué se vendió: servicios y productos, por unidades y con su importe al lado. · `CatalogSection` · piezas: BarList, DistributionBar, EmptyState · usa: @/app/i18n
- **MetricsAlerts.tsx** — Lo que del periodo pide una mano: cobros abiertos, cancelaciones y no-shows. · `MetricsAlerts` · piezas: AttentionCenter · usa: @/app/i18n, @/icons/glyphs
- **MetricsPulse.tsx** · `MetricsPulse` · piezas: MetricCard, MetricRing, SparklineChart, useChartPalette · usa: @/app/i18n
- **MonthMoneySection.tsx** — El dinero del mes en Métricas, para quien gestiona: la utilidad (lo que queda después de costos y gastos, del… · `MonthMoneySection` · piezas: Button, LoadingRegion, MetricCard, NumberField, ProgressRing, SectionHeader, Skeleton, Text · usa: @/app/i18n, @/features/branches, @/features/calendar, @/features/expenses, @/i18n, @/icons/glyphs, @/lib/api
- **SalesSection.tsx** — Cuánto se vendió y de dónde salió: la serie del periodo a la izquierda y el desglose del ingreso a la derecha… · `SalesSection` · piezas: BarList, ChartCard, MetricCard, useChartPalette · usa: @/app/i18n
- **TrafficHoursDrawer.tsx** — La lista completa de horas: cuántas citas hubo en cada una. · `TrafficHoursDrawerProps`, `TrafficHoursDrawer` · piezas: BarList, DetailDrawer · usa: @/app/i18n

### metrics/tabs

- **BarbersDashboard.tsx** — Barberos: lo que ganó el equipo y cómo se reparte, con la ocupación, la cancelación y las propinas de cada un… · `BarbersDashboard` · piezas: BarList, ListItem, ListItemGroup, MetricCard, PanelHeading, Table, TableBody, TableCell, TableHead, TableHeader, TableRow, TableShell · usa: @/app/i18n, @/lib/viewport
- **CustomersDashboard.tsx** — Clientes: cuántos vuelven, cuánto deja cada uno, por dónde reservan y qué tipo de cliente llena la agenda. · `CustomersDashboard` · piezas: BarList, CompositionDonut, DistributionBar, MetricCard · usa: @/app/i18n
- **InsightsDashboard.tsx** — IA: un diagnóstico de los últimos tres meses. · `InsightsDashboard` · piezas: AIInsightCard, AttentionCenter, Card, ClipperIcon, HeatmapChart, HeatmapMatrix, MetricCard, MetricDial, PanelHeading · usa: @/app/i18n, @/icons/glyphs, @/lib/viewport
- **MarketingDashboard.tsx** — Marketing: por dónde llegan las reservas en línea (el `utm_source` con que se reservó cada cita), cuánto conv… · `MarketingDashboard` · piezas: BarList, EmptyState, MetricCard · usa: @/app/i18n

### narrative

- **NarrativeCard.tsx** — Un resumen en palabras de unas cifras, con las cifras a la vista para comprobarlo. · `NarrativeCardProps`, `NarrativeCard` · piezas: InfoCard, LoadingRegion, SkeletonText, Text · usa: @/app/i18n, @/i18n, @/icons/glyphs
- **narrative.ts** — Hechos → narración en la app: las cifras ya calculadas van a `/api/narrative`, que las redacta con Claude sin… · `Fact`, `Facts`, `Narrative`, `NarrativeKind`, `useNarrative` · usa: @/lib/api

### notifications

- **notificationModel.ts** — El aviso en palabras, en el idioma de quien lo lee. · `NotificationKind`, `AppNotification`, `notificationListSchema`, `NOTIFICATION_KEYS`, `NotificationTextDeps`, `notificationText`, `failedMessageOf` · usa: @/app/i18n

### onboarding

- **OnboardingChecklist.tsx** — Lo que le falta a la barbería para operar, en orden y con un toque a cada pantalla. · `OnboardingChecklist` · piezas: Button, InfoCard, Progress, Text · usa: @/app/i18n, @/icons/glyphs, @/lib/utils
- **OnboardingShortcut.tsx** — El cohete de la cabecera: devuelve los primeros pasos que se ocultaron con algo pendiente. · `OnboardingButton`, `OnboardingRow` · piezas: Button, ShellMenuRow · usa: @/app/i18n, @/features/access, @/features/branches, @/icons
- **onboarding.ts** — Si los primeros pasos están ocultos; la cabecera y la lista se enteran a la vez. · `OnboardingStepId`, `Onboarding`, `STEP_KEYS`, `useOnboarding`, `setOnboardingHidden`, `useOnboardingHidden` · llama: GET /onboarding · usa: @/app/i18n, @/lib/api

### payments

- **gateway.ts** — El número de prueba que el banco «rechaza» (como `4000 0000 0000 0002` en Stripe). · `DECLINED_TEST_CARD`, `SIMULATED_TOKEN`, `CardFields`, `CardToken`, `CardTokenInput`, `tokenizeCard`
- **transferApps.ts** — Por dónde llega una transferencia según el país de la sede: en Colombia Nequi, Daviplata y Bre-B; en México S… · `TransferVia`, `transferAppsFor`, `transferBrand` · usa: @/features/settings

### payroll

- **DocumentSkeleton.tsx** — Un documento para imprimir (desprendible de pago, certificado de ingresos) mientras llega: los botones de arr… · `DocumentSkeleton` · piezas: LoadingRegion, Skeleton
- **DownloadMenu.tsx** — «Descargar»: Excel, CSV y, si la hay, la hoja para guardar en PDF. · `DownloadMenuProps`, `DownloadMenu` · piezas: Button, DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger · usa: @/app/i18n, @/icons/glyphs, @/lib/csv, @/lib/query, @/lib/xlsx
- **MyPayPage.tsx** — El pago del propio barbero, sobre la nómina recortada a su ficha: - «Lo que llevo» (comisión): cuánto lleva g… · `MyPayPage` · piezas: Alert, AlertDescription, AlertTitle, Button, Card, DataListBlock, EmptyState, ListItem, LoadingRegion, MetricRow, ModuleShell, PageActions, SkeletonMetricRow, SkeletonTable, SkeletonText · usa: @/app/i18n, @/features/access, @/features/calendar, @/features/team, @/i18n, @/icons/glyphs, @/lib/query, @/lib/utils, @/lib/viewport
- **MyPayStatus.tsx** — ¿Ya me pagaron? El estado del periodo dicho al barbero (provisional, aprobado o pagado y con qué), y lo que m… · `MyPayStatusProps`, `MyPayStatus` · piezas: InfoCard, StatusBadge, Text · usa: @/app/i18n, @/i18n, @/icons/glyphs
- **PayNarrative.tsx** — «¿Por qué esta cifra?»: la nómina del barbero contada en palabras, con las mismas cifras que la página (lo qu… · `PayNarrative` · usa: @/app/i18n, @/features/narrative, @/i18n
- **PayPeriodBar.tsx** — Qué periodo de pago se mira, igual en Nómina y en «Lo que llevo»: abre en el ciclo de pago (semana, quincena… · `PayPeriodBarProps`, `PayPeriodBar` · piezas: Button, PageActions, Select, SelectContent, SelectItem, SelectTrigger, SelectValue, Text · usa: @/app/i18n, @/features/period, @/i18n, @/icons/glyphs
- **PayrollAdjustments.tsx** — Lo que no sale de las citas: un bono, un descuento (un faltante de caja, producto que usó) o un adelanto que… · `PayrollAdjustmentsProps`, `PayrollAdjustments` · piezas: Button, ConfirmDialog, Field, Input, NumberField, SegmentedControl, Select, SelectContent, SelectItem, SelectTrigger, SelectValue, Text · usa: @/app/i18n, @/i18n, @/icons/glyphs, @/lib/viewport
- **PayrollLines.tsx** — Las citas cobradas que arman el pago, una por una: el precio, lo que se le quitó, la base, qué regla se aplic… · `PayrollLinesProps`, `PayrollLines` · piezas: Button, ListItem, ListItemGroup, Table, TableBody, TableCell, TableFooter, TableHead, TableHeader, TableRow, Text · usa: @/app/i18n, @/features/branches, @/i18n, @/icons/glyphs, @/lib/viewport
- **PayrollLoans.tsx** — Los préstamos de la persona: se le entregó el dinero y se le descuenta en cuotas iguales, una por ciclo de pa… · `PayrollLoansProps`, `PayrollLoans` · piezas: Button, ConfirmDialog, Field, Input, NumberField, Text · usa: @/app/i18n, @/features/branches, @/features/team, @/i18n, @/icons/glyphs, @/lib/viewport
- **PayrollMemberDrawer.tsx** — Cómo se llega al pago de un barbero: su forma de pago y sus reglas, la cuenta —lo que suma y lo que resta— y… · `PayrollMemberDrawerProps`, `PayrollMemberDrawer` · piezas: ActionFooter, Badge, DrawerShell, Text · usa: @/app/i18n, @/features/branches, @/icons/glyphs
- **PayrollPage.tsx** — La nómina del periodo: cuánto se le paga a cada barbero y cuánto le deben a la barbería los que rentan su pue… · `PayrollPage` · piezas: DataListBlock, ListItem, LoadingRegion, MetricSummary, ModuleShell, SkeletonTable · usa: @/app/i18n, @/features/access, @/features/branches, @/features/calendar, @/features/team, @/i18n, @/icons/glyphs, @/lib/query, @/lib/utils
- **PayrollReadOnlyBar.tsx** — En lugar del estado del periodo: lo que se mira no se aprueba ni se paga, y qué hacer para eso. · `PayrollReadOnlyBarProps`, `PayrollReadOnlyBar` · piezas: StatusBadge, Text · usa: @/app/i18n
- **PayrollReportPage.tsx** — La nómina de un periodo en una hoja, con el total: la misma lista que se ve en pantalla. · `PayrollReportPage` · piezas: Button, EmptyState, Heading, Text · usa: @/app/i18n, @/features/branding, @/features/settings, @/i18n, @/icons/glyphs, @/lib/query, @/lib/utils
- **PayrollRunBar.tsx** — El estado del periodo y lo siguiente que toca: abierto → aprobar; aprobado → marcar pagado (o reabrir con mot… · `PayrollRunBarProps`, `PayrollRunBar` · piezas: Button, Field, FormDrawer, Input, Select, SelectContent, SelectItem, SelectTrigger, SelectValue, StatusBadge, Text, Textarea · usa: @/app/i18n, @/features/calendar, @/features/review, @/i18n, @/icons/glyphs
- **PayslipPage.tsx** — El comprobante de pago de una persona del equipo en un periodo: lo que suma, lo que resta y lo que recibe, co… · `PayslipPage` · piezas: Button, EmptyState, Heading, Text · usa: @/app/i18n, @/features/branding, @/features/customers, @/features/settings, @/features/team, @/i18n, @/icons/glyphs, @/lib/query
- **RentPayments.tsx** — Lo que el barbero de renta le entregó a la barbería en el periodo. · `RentPaymentsProps`, `RentPayments` · piezas: Button, ConfirmDialog, Field, NumberField, Select, SelectContent, SelectItem, SelectTrigger, SelectValue, Text · usa: @/app/i18n, @/i18n, @/icons/glyphs
- **api.ts** — Contrato de nómina; ver docs/API_CONTRACT.md. · `payrollApi` · llama: GET /payroll, POST /payroll/adjustments, DELETE /payroll/adjustments/${id}, POST /payroll/runs, POST /payroll/runs/${id}/pay, POST /payroll/runs/${id}/reopen, POST /payroll/rent-payments, DELETE /payroll/rent-payments/${id}, GET /payroll/loans, POST /payroll/loans, POST /payroll/loans/${id}/cancel · usa: @/lib/api
- **barberPay.ts** · `reputationSchema`, `Reputation`, `dueClientsSchema`, `DueClients`, `useRentStatement`, `useIncomeCertificate`, `useMemberGoal`, `useSetMemberGoal`, `usePayDisputes`, `usePayDisputeActions`, `useReputation`, `useDueClients` · llama: GET /payroll/rent-statement, GET /payroll/certificate, GET /payroll/goals, PUT /payroll/goals, GET /payroll/disputes, POST /payroll/disputes, POST /payroll/disputes/${id}/answer, GET /team/members/${memberId}/reputation, GET /team/members/${memberId}/due-clients · usa: @/features/customers, @/lib/api
- **barberPayModel.ts** · `rentStatementSchema`, `RentStatement`, `certificateSchema`, `IncomeCertificate`, `memberGoalSchema`, `MemberGoal`, `MemberGoalInput`, `disputeSchema`, `PayDispute`
- **myPayHome.tsx** · `myPayColumns`, `MyPayCellContext`, `myPayCells` · usa: @/app/i18n
- **payCycle.ts** — El ciclo de pago de la nómina (Configuración › Nómina), sin dependencias: lo usan la pantalla y el backend si… · `PayCycle`, `PayCycleSettings`, `payCycleWindow`, `shiftPayCycle`, `cyclesBetween`, `recentPayCycles`
- **payrollExport.ts** — Cita por cita, del precio a lo que gana, con el total al final. · `ExportSheet`, `listSheet`, `detailSheet` · usa: @/app/i18n
- **payrollHome.tsx** — El valor numérico de una columna, para la tabla y para exportar. · `columnIdsFor`, `columnLabel`, `payrollColumns`, `columnValue`, `PayrollCellContext`, `payrollCells` · piezas: Avatar, AvatarFallback, AvatarImage, initialsOf · usa: @/app/i18n
- **payrollUtils.ts** — Las ayudas sin JSX de la nómina: el resumen y la exportación. · `PayrollSummary`, `summarizePayroll`, `countByPayout`, `earnedOf`
- **queries.ts** · `payrollKeys`, `usePayrollQuery`, `useAddAdjustment`, `useRemoveAdjustment`, `useApprovePayroll`, `usePayPayroll`, `useReopenPayroll`, `useAddRentPayment`, `useRemoveRentPayment`, `useLoansQuery`, `useAddLoan`, `useCancelLoan` · usa: @/lib/api
- **scale.ts** — La comisión por escala: la usan la pantalla, la app móvil y el backend simulado. · `scaleModeSchema`, `ScaleMode`, `scaleTierSchema`, `ScaleTier`, `productCommissionTypeSchema`, `ProductCommissionType`, `sortTiers`, `tierPercent`, `progressiveCommission`, `ScaleProblem`, `scaleProblem`
- **types.ts** — Cómo se le paga a cada barbero: comisión por servicio, renta de su puesto o salario. · `payoutSchema`, `Payout`, `ruleSchema`, `CommissionRule`, `payrollLineSchema`, `PayrollLine`, `commissionRulesSchema`, `CommissionRules`, `adjustmentKindSchema`, `AdjustmentKind`, `adjustmentSchema`, `loanSchema`, `PayrollLoan`, `LoanInput`, `PayrollAdjustment`, `payrollMemberSchema`, `PayrollMember`, `runStatusSchema`, `RunStatus`, `payrollRunSchema`, `PayrollRun`, `payrollHistorySchema`, `payrollOutlookSchema`, `PayrollOutlook`, `payrollResponseSchema`, `PayrollResponse`, `ALL_BRANCHES`, `PayrollParams`, `ADJUSTMENT_KIND_KEYS`, `PAYOUT_KEYS`, `PAYOUT_HINT_KEYS`, `RULE_KEYS`, `AdjustmentInput`, `ADJUSTMENT_KEYS`, `ADJUSTMENT_VIEW_KEYS`, `PAY_METHODS`, `PayMethod`, `PAY_METHOD_KEYS`, `RentPaymentInput` · usa: @/app/i18n
- **usePayrollFilters.ts** — Lo que decide qué nómina se ve, en la URL: el periodo, la forma de pago y el barbero abierto en el panel. · `usePayrollFilters` · piezas: fromIsoDate, periodRange, toIsoDate · usa: @/features/access, @/features/branches, @/features/period, @/features/settings

### payroll/barber

- **BarberGoalCard.tsx** — La meta del ciclo en curso y cuánto va: ventas de servicios, de productos y cuántos clientes dejan la siguien… · `BarberGoalCard` · piezas: InfoCard, LoadingRegion, Progress, Skeleton, Text · usa: @/app/i18n, @/i18n
- **IncomeCertificatePage.tsx** — El certificado de ingresos de una persona del equipo en un rango (hasta un año), mes por mes: para su contado… · `IncomeCertificatePage` · piezas: Button, EmptyState, Heading, SegmentedControl, Text · usa: @/app/i18n, @/features/branding, @/features/settings, @/i18n, @/icons/glyphs, @/lib/query
- **MemberGoalEditor.tsx** — La meta de una persona por ciclo de pago, desde su panel de Nómina: ventas de servicios, de productos y % de… · `MemberGoalEditor` · piezas: Button, Field, NumberField, Text · usa: @/app/i18n, @/features/branches, @/lib/api
- **MyClientsView.tsx** — Mis clientes por volver: los suyos a los que ya les pasó su ritmo de visita, en riesgo o perdidos (la regla d… · `MyClientsView` · piezas: Button, EmptyState, ListItem, ListItemGroup, LoadingRegion, Skeleton, Text · usa: @/app/i18n, @/features/customers, @/features/team, @/i18n, @/icons/glyphs, @/lib/query
- **MyReputationView.tsx** — Mi reputación: el promedio de sus reseñas, cómo va frente a los 90 días anteriores, el reparto de estrellas,… · `MyReputationView` · piezas: Badge, Button, EmptyState, InfoCard, LoadingRegion, MetricRow, Progress, Skeleton, Text · usa: @/app/i18n, @/features/team, @/i18n, @/icons/glyphs, @/lib/api, @/lib/query, @/lib/viewport
- **PayDisputes.tsx** — «Esto no cuadra»: el barbero cuenta qué no le cuadra de su pago (del periodo o de una cita) y le llega a quie… · `DisputeTarget`, `PayDisputeDialog`, `PayDisputeList` · piezas: Button, Field, FormDrawer, StatusBadge, Text, Textarea · usa: @/app/i18n, @/i18n, @/icons/glyphs, @/lib/api
- **RentProfitCard.tsx** — «Mi negocio» completo para el de renta: lo que vendió con sus propinas menos lo que le paga a la barbería (re… · `RentProfitCard` · piezas: Button, InfoCard · usa: @/app/i18n, @/icons/glyphs
- **RentStatementView.tsx** — El estado de cuenta de la renta, ciclo por ciclo: lo que la barbería le guardó, la renta y las deducciones, l… · `RentStatementView` · piezas: ListItem, ListItemGroup, LoadingRegion, MetricRow, SkeletonTableRows, StatusBadge, Table, TableBody, TableCell, TableHead, TableHeader, TableRow, Text · usa: @/app/i18n, @/i18n, @/lib/query, @/lib/viewport

### period

- **FreeRangeField.tsx** — Las dos fechas. · `FreeRangeFieldProps`, `FreeRangeField` · piezas: DateRangePicker, fromIsoDate · usa: @/app/i18n
- **PeriodOrRange.tsx** — Un día, una semana, un mes o dos fechas libres. · `PeriodOrRangeProps`, `PeriodOrRange` · piezas: PeriodStepper, SegmentedControl, formatPeriodLabel, isCurrentPeriod, shiftPeriod · usa: @/app/i18n, @/i18n
- **freeRange.ts** — `?periodo=rango&desde=&hasta=` · `FREE_RANGE`, `MAX_RANGE_DAYS`, `FreeRange`, `rangeDays`, `parseRange` · piezas: fromIsoDate

### personalization

- **PersonalizationPanel.tsx** — Personalización en un panel lateral que empuja la página: lo que se cambia se ve al momento en la pantalla de… · `PersonalizationPanelProps`, `PersonalizationPanel` · piezas: Button, DEFAULT_SCREEN_ACTIONS_PLACEMENT, PanelFooter, SegmentedGroup, SidePanelShell, useActionsPlacementPreference · usa: @/i18n, @/lib/viewport, @/themes

### plans

- **InvoicePage.tsx** — Una factura del plan, sin el marco de la app: «Imprimir o guardar PDF» usa la impresión del navegador, como l… · `InvoicePage` · piezas: BarberlyticsLogo, Button, EmptyState, Heading, Text · usa: @/app/i18n, @/features/access, @/features/auth, @/features/payroll, @/features/settings, @/icons/glyphs, @/lib/query
- **PlanCards.tsx** — Las tarjetas con las que se paga el plan: cuál es la principal, borrar las otras y agregar una en la pasarela. · `PlanCards` · piezas: Badge, Button, ConfirmDialog, IconTile, ListItem, ListItemGroup · usa: @/app/i18n, @/features/settings, @/icons/glyphs, @/lib/query
- **PlanFrame.tsx** — El marco de las páginas del plan que se abren sin entrar: la marca de Barberlytics, el idioma y el modo. · `PlanFrameProps`, `PlanFrame` · piezas: BarberlyticsLogo, Grain, Halo · usa: @/app/i18n, @/i18n, @/lib/utils, @/themes
- **PlanGate.tsx** — Con el plan vencido (o sin pagar todavía) la plataforma no se usa: el dueño va a renovarlo y los demás saben… · `PlanGateProps`, `PlanGate` · piezas: Button, ModalShell, Text · usa: @/app/i18n
- **PlanPaymentPage.tsx** — El pago del plan: la parada en la pasarela y su resultado. · `PlanPaymentPage` · piezas: Button, EmptyState, Heading, IconTile, InfoCard, SkeletonCards, Spinner, Text · usa: @/app/i18n, @/icons/glyphs, @/lib/api, @/lib/query
- **PlanSummary.tsx** — De qué está hecho el total: los meses, el descuento del anual y las sucursales adicionales. · `PlanSummaryProps`, `PlanSummary` · piezas: Text · usa: @/app/i18n
- **PlansPage.tsx** — Los planes de Barberlytics, para quien todavía no tiene cuenta: anual o mensual, qué trae y probar gratis o c… · `PlansPage` · piezas: Button, Heading, IconTile, InfoCard, SegmentedControl, SkeletonCards, Text · usa: @/app/i18n, @/features/auth, @/icons/glyphs, @/lib/query
- **planFormat.ts** — El plan se cobra siempre en dólares, aunque la barbería cobre en otra moneda. · `PlanFormat`, `usePlanFormat` · usa: @/i18n
- **plansApi.ts** — Contrato de planes; ver docs/API_CONTRACT.md, «Plan y suscripción». · `plansApi`, `planKeys`, `usePlans`, `usePlanPayment`, `usePlanState`, `useStartPlanPayment`, `useResolvePlanPayment`, `usePlanCards` · llama: GET /plans, GET /plans/payments/${encodeURIComponent(id)}, POST /plans/payments/${encodeURIComponent(id)}/resolve, GET /plan/state, POST /plan/payments, POST /plan/cards/${encodeURIComponent(id)}/default, DELETE /plan/cards/${encodeURIComponent(id)} · usa: @/features/settings, @/lib/api
- **plansTypes.ts** — Los planes de Barberlytics y el pago de uno. · `planSchema`, `Plan`, `plansSchema`, `Plans`, `planPaymentSchema`, `PlanPayment`, `planStateSchema`, `PlanState`, `PlanTotal`, `planTotal` · usa: @/features/settings

### products

- **InventoryView.tsx** — Las existencias de la sucursal. · `InventoryViewProps`, `InventoryView` · piezas: AttentionCenter, DataListBlock, ListItem, LoadingRegion, ScreenActions, SkeletonTable · usa: @/app/i18n, @/features/catalog, @/features/customers, @/i18n, @/icons/glyphs, @/lib/query, @/lib/viewport
- **ProductCategoriesDrawer.tsx** — Las categorías de productos: el panel compartido del catálogo, con sus textos y sus mutaciones. · `ProductCategoriesDrawerProps`, `ProductCategoriesDrawer` · usa: @/app/i18n, @/features/catalog, @/icons/glyphs
- **ProductFormDrawer.tsx** — Crear o editar un producto sin salir de la lista. · `ProductFormDrawerProps`, `ProductFormDrawer` · piezas: Alert, AlertDescription, Collapsible, CollapsibleContent, CollapsibleTrigger, Field, FormDrawer, Input, NumberField, Select, SelectContent, SelectItem, SelectTrigger, SelectValue, Switch, Text, Textarea · usa: @/app/i18n, @/features/branches, @/features/calendar, @/features/catalog, @/features/services, @/icons/glyphs, @/lib/api, @/lib/utils
- **ProductProfilePage.tsx** · `ProductProfilePage` · piezas: Button, ConfirmDialog, EmptyState, InfoCard, LoadingRegion, MetricRow, ModuleShell, ScreenActions, SkeletonDetail, Text · usa: @/app/i18n, @/features/access, @/features/calendar, @/features/catalog, @/features/services, @/features/team, @/i18n, @/icons/glyphs, @/lib/api, @/lib/query
- **ProductsPage.tsx** — El catálogo de productos. · `ProductsPage` · piezas: AttentionCenter, Button, ConfirmDialog, DataListBlock, EmptyState, FilterTiles, ListItem, MetricRing, MetricSummary, ModuleShell, ScreenActions, railFilterAction · usa: @/app/i18n, @/features/access, @/features/calendar, @/features/catalog, @/features/team, @/i18n, @/icons/glyphs, @/lib/api, @/lib/query, @/lib/viewport
- **StockBadge.tsx** — Disponible, por reponer o agotado, con el tono de su estado. · `StockBadge` · piezas: Badge
- **StockHistoryDialog.tsx** · `StockHistoryDialogProps`, `StockHistoryDialog` · piezas: Button, DrawerShell, Field, Input, LoadingRegion, ModalShell, Skeleton, Text · usa: @/app/i18n, @/i18n, @/lib/api, @/lib/utils, @/lib/viewport
- **StockMovementDialog.tsx** — Lo que mueve el inventario a mano: llegó mercancía, se contó la estantería, se dañó algo o se usó en la barbe… · `StockMovementDialogProps`, `StockMovementDialog` · piezas: Field, FormDrawer, Input, Select, SelectContent, SelectItem, SelectTrigger, SelectValue, Textarea · usa: @/app/i18n, @/lib/api
- **SuggestedNameField.tsx** — Una marca o un distribuidor: se elige de los que ya existen o se crea al escribirlo. · `SuggestedNameFieldProps`, `SuggestedNameField` · piezas: Field, SearchableSelect
- **api.ts** — Contrato de productos; ver docs/API_CONTRACT.md. · `productsApi` · llama: GET /products, GET /products/${id}, POST /products, PATCH /products/${id}, DELETE /products/${id}, PUT /products/activation, POST /product-categories, PATCH /product-categories/${id}, PUT /product-categories/${id}/products, DELETE /product-categories/${id} · usa: @/lib/api
- **inventory.ts** — El inventario ligero de una sucursal: existencias, mínimo, ritmo de venta y movimientos. · `stockStatusSchema`, `StockStatus`, `stockItemSchema`, `StockItem`, `Inventory`, `MANUAL_KINDS`, `ManualKind`, `StockReason`, `StockMovement`, `STOCK_STATUS_KEYS`, `STOCK_REASON_KEYS`, `inventoryApi`, `useInventory`, `useStockMovements`, `useMoveStock`, `useSetStockMin` · llama: GET /inventory?branchId=${encodeURIComponent(branchId)}, POST /inventory/movements, PATCH /inventory/${productId}, GET /inventory/${productId}/movements?branchId=${encodeURIComponent(branchId)} · usa: @/app/i18n, @/lib/api
- **inventoryHome.tsx** · `inventoryColumns`, `inventoryCells` · usa: @/app/i18n, @/lib/utils
- **productsHome.tsx** — La categoría de la URL, si existe; si no, todas. · `ALL`, `parseCategory`, `categoryName`, `profitOf`, `productColumns`, `ProductCellContext`, `productSortValues`, `PRODUCT_DESC_FIRST`, `productCells`, `ProductAlertId`, `ProductAlertPreset`, `PRODUCT_ALERTS`, `ProductsPulse`, `productsPulse` · usa: @/app/i18n, @/features/catalog, @/features/services, @/icons/glyphs
- **productsShared.tsx** — La foto del producto y, mientras no hay o no carga, el icono. · `ProductGlyph`, `ProductActiveBadge`, `SellableBadge`, `ProductVisibilityBadge` · piezas: Badge, IconTile, StatusBadge · usa: @/app/i18n, @/icons/glyphs
- **queries.ts** — Espera a que el catálogo vuelva: al terminar se enseña lo que quedó en la categoría. · `productKeys`, `useProductsQuery`, `useProductQuery`, `useCreateProduct`, `useUpdateProduct`, `useRemoveProduct`, `useSetProductsActive`, `useSaveProductCategory`, `useAssignProductCategory`, `useRemoveProductCategory`
- **types.ts** — La categoría a la que caen los productos cuando se borra la suya. · `productVisibilitySchema`, `ProductVisibility`, `productCategorySchema`, `ProductCategory`, `catalogProductSchema`, `CatalogProduct`, `productsCatalogSchema`, `ProductsCatalog`, `UNCATEGORIZED_PRODUCT_ID`, `productInputSchema`, `ProductInput`, `emptyProductInput`, `inputFromProduct`, `ProductCategoryInput`, `ProductCategoryChange`, `PRODUCT_VISIBILITY_KEYS` · usa: @/app/i18n

### receipt

- **PublicReceiptPage.tsx** — El recibo que abre el cliente desde su enlace, sin entrar a la app: con la marca de la barbería, en español o… · `PublicReceiptPage` · piezas: Button, EmptyState, Heading, SegmentedControl, Text · usa: @/app/i18n, @/features/booking, @/features/payroll, @/i18n, @/icons, @/lib/api
- **ReceiptLinkActions.tsx** — Los accesos del equipo al recibo público: abrirlo (y guardarlo en PDF) o copiar su enlace. · `ReceiptLinkActions` · piezas: Button · usa: @/app/i18n, @/icons, @/lib/query
- **receipt.ts** — Sin sesión: lo que ve el cliente al abrir su enlace. · `Receipt`, `ReceiptLink`, `usePublicReceipt`, `useReceiptLink` · llama: GET /receipts/${encodeURIComponent(token)}, POST /transactions/${accountId}/receipt-link · usa: @/lib/api

### review

- **ReviewFindings.tsx** — Lo que conviene mirar antes de aprobar o cerrar, de lo grave a lo informativo. · `ReviewFindingsProps`, `ReviewFindings` · piezas: Badge, Checkbox, LoadingRegion, SkeletonList, Text · usa: @/app/i18n, @/icons/glyphs
- **review.ts** · `reviewApi`, `usePayrollReview`, `useRegisterReview` · llama: GET /payroll/review?${new URLSearchParams(period)}, GET /register/review?${new URLSearchParams({ branchId, date })} · usa: @/lib/api
- **reviewModel.ts** — Lo raro de una nómina o de una caja, sin pantalla: qué llega y cómo se dice. · `findingSchema`, `reviewSchema`, `Finding`, `Severity`, `needsAcknowledge`, `SEVERITY_KEYS`, `KIND_KEYS`, `MONEY_PARAMS`, `ADJUSTMENT_KIND_KEYS`, `describeFinding` · usa: @/app/i18n, @/i18n/translate

### sections

- **SectionPlaceholderPage.tsx** — Una sección del menú que todavía no tiene pantalla. · `SectionPlaceholderPageProps`, `SectionPlaceholderPage` · piezas: Badge, Breadcrumbs, EmptyState, PageHeader, ShellHeaderSlot · usa: @/app/i18n, @/icons

### services

- **BookingRestrictionsField.tsx** — Cuándo no se puede reservar en línea este servicio en la sucursal: una fila por franja, con su día y sus hora… · `BookingRestrictionsFieldProps`, `BookingRestrictionsField` · piezas: Button, Select, SelectContent, SelectItem, SelectTrigger, SelectValue, Text, TimePicker, calendarLocale · usa: @/app/i18n, @/features/branches, @/features/team, @/i18n, @/icons/glyphs
- **CategoriesDrawer.tsx** — Las categorías de servicios: el panel compartido del catálogo, con sus textos y sus mutaciones. · `CategoriesDrawerProps`, `CategoriesDrawer` · usa: @/app/i18n, @/features/catalog
- **MenuEngineeringView.tsx** — Qué servicio deja más por cada hora de silla, con la agenda real: precio cobrado menos insumos y comisión, di… · `MenuEngineeringView` · piezas: Badge, InfoCard, ListItem, ListItemGroup, LoadingRegion, MetricRow, SegmentedControl, Skeleton, Table, TableBody, TableCell, TableHead, TableHeader, TableRow, TableShell, Text · usa: @/app/i18n, @/features/calendar, @/i18n, @/lib/query, @/lib/utils, @/lib/viewport
- **ResourcesDrawer.tsx** — Los recursos especiales del local —un sillón de lavado, el vaporizador de toallas, una silla de color—: lo qu… · `ResourcesDrawerProps`, `ResourcesDrawer` · piezas: Button, ConfirmDialog, DrawerShell, EmptyState, Field, IconTile, Input, ListItem, ListItemGroup, MultiSelect, NumberField, RowActionsMenu, SkeletonFor, Textarea · usa: @/app/i18n, @/icons/glyphs, @/lib/api, @/lib/query, @/lib/viewport
- **ServiceColorField.tsx** — El color de las citas de este servicio en la agenda: el automático o uno de los 30 de la lista. · `ServiceColorFieldProps`, `ServiceColorField` · piezas: Button, ColorPicker, Text · usa: @/app/i18n
- **ServiceFormDrawer.tsx** — Crear o editar un servicio —o un combo— sin salir de la lista. · `ServiceFormDrawerProps`, `ServiceFormDrawer` · piezas: Alert, AlertDescription, Collapsible, CollapsibleContent, CollapsibleTrigger, Field, FormDrawer, Input, MultiSelect, NumberField, Select, SelectContent, SelectItem, SelectTrigger, SelectValue, Switch, Text, Textarea, ThemaTabs · usa: @/app/i18n, @/features/branches, @/features/calendar, @/features/catalog, @/icons/glyphs, @/lib/api, @/lib/utils
- **ServiceOrderPage.tsx** — El orden en que el cliente ve el catálogo al reservar en línea: primero las categorías y, dentro de cada una,… · `ServiceOrderPage` · piezas: Badge, EmptyState, LoadingRegion, ModuleShell, ScreenActions, Select, SelectContent, SelectItem, SelectTrigger, SelectValue, Skeleton, Sortable, Text, ThemaTabs · usa: @/app/i18n, @/features/access, @/features/calendar, @/features/catalog, @/features/team, @/icons/glyphs, @/lib/api, @/lib/query
- **ServiceProfilePage.tsx** · `ServiceProfilePage` · piezas: Avatar, AvatarFallback, AvatarImage, Badge, Button, ConfirmDialog, EmptyState, InfoCard, ListItem, ListItemGroup, LoadingRegion, MetricRow, ModuleShell, ScheduleColorDot, ScreenActions, SkeletonDetail, Switch, Text, calendarLocale, initialsOf · usa: @/app/i18n, @/features/access, @/features/calendar, @/features/catalog, @/features/team, @/i18n, @/icons/glyphs, @/lib/api, @/lib/query
- **ServiceStatusConfirm.tsx** — Lo que se va a encender o apagar. · `ServiceStatusChange`, `ServiceStatusConfirmProps`, `ServiceStatusConfirm` · piezas: ConfirmDialog · usa: @/app/i18n, @/lib/api
- **ServicesPage.tsx** — El catálogo de servicios. · `ServicesPage` · piezas: AttentionCenter, Button, ConfirmDialog, DataListBlock, EmptyState, FilterTiles, ListItem, MetricRing, MetricSummary, ModuleShell, ScreenActions, railFilterAction · usa: @/app/i18n, @/features/access, @/features/calendar, @/features/catalog, @/features/team, @/i18n, @/icons/glyphs, @/lib/api, @/lib/query, @/lib/viewport
- **api.ts** — Contrato de servicios; ver docs/API_CONTRACT.md. · `servicesApi` · llama: GET /services, GET /services/${id}, POST /services, PATCH /services/${id}, DELETE /services/${id}, PUT /services/activation, PUT /services/${id}/team, PUT /services/order, POST /service-categories, PATCH /service-categories/${id}, DELETE /service-categories/${id}, GET /service-resources, POST /service-resources, PATCH /service-resources/${id}, DELETE /service-resources/${id} · usa: @/lib/api
- **bookingRestrictions.ts** — La que se propone al añadir: las mismas horas de la última, al día siguiente. · `bookingRestrictionSchema`, `BookingRestriction`, `nextRestriction`, `sortRestrictions`, `hitsRestriction`, `restrictionHours`, `restrictionsByDay` · piezas: atMinutes, formatClockRange, parseClock · usa: @/features/team
- **menu.ts** — Margen por hora de silla y matriz del catálogo. · `quadrantSchema`, `Quadrant`, `MenuEngineering`, `MenuItem`, `QUADRANTS`, `QUADRANT_KEYS`, `useMenuEngineering` · llama: GET /reports/menu · usa: @/app/i18n, @/lib/api
- **queries.ts** — Los recursos especiales; también los lee la agenda para filtrar por ellos. · `serviceKeys`, `useResourcesQuery`, `useServicesQuery`, `useServiceQuery`, `useCreateService`, `useUpdateService`, `useRemoveService`, `useSetServicesActive`, `useSetServiceTeam`, `useSaveServiceOrder`, `useSaveCategory`, `useRemoveCategory`, `useSaveResource`, `useRemoveResource`
- **serviceColors.ts** — Los 30 colores que se le pueden poner a un servicio, por familias. · `ServiceColorFamily`, `ServiceColor`, `SERVICE_COLORS`, `COLOR_FAMILY_KEYS`, `findServiceColor` · usa: @/app/i18n, @/themes/color
- **servicesHome.tsx** — La categoría de la URL, si existe; si no, todas. · `ALL`, `KindFilter`, `parseKind`, `parseCategory`, `serviceColumns`, `ServiceCellContext`, `serviceSortValues`, `SERVICE_DESC_FIRST`, `serviceCells`, `ServiceAlertId`, `ServiceAlertPreset`, `SERVICE_ALERTS`, `ServicesPulse`, `servicesPulse` · piezas: Badge · usa: @/app/i18n, @/features/catalog, @/icons/glyphs
- **servicesShared.tsx** — La foto del servicio y, mientras no hay o no carga, el icono de su tipo. · `ServiceGlyph`, `ActiveBadge`, `VisibilityBadge` · piezas: Badge, IconTile, StatusBadge · usa: @/app/i18n, @/icons/glyphs
- **servicesUtils.ts** — Lo que queda del precio tras el costo, en porcentaje; `null` si no hay costo registrado o el precio es cero. · `marginOf`, `formatDuration`, `categoryName`, `comboTotals`, `groupByCategory`
- **types.ts** — Un recurso especial: algo del local que no es un barbero pero limita la agenda —un sillón de lavado, el vapor… · `serviceKindSchema`, `ServiceKind`, `visibilitySchema`, `Visibility`, `prepPositionSchema`, `PrepPosition`, `serviceCategorySchema`, `ServiceCategory`, `catalogServiceSchema`, `CatalogService`, `servicesCatalogSchema`, `ServicesCatalog`, `serviceTeamRowSchema`, `ServiceTeamRow`, `serviceDetailSchema`, `ServiceDetail`, `serviceResourceSchema`, `ServiceResource`, `serviceResourcesSchema`, `MAX_RESOURCE_UNITS`, `resourceInputSchema`, `ResourceInput`, `UNCATEGORIZED_ID`, `MIN_DURATION_MIN`, `MAX_DURATION_MIN`, `MAX_PREP_MIN`, `MIN_COMBO_SERVICES`, `serviceInputSchema`, `ServiceInput`, `emptyServiceInput`, `inputFromService`, `categoryInputSchema`, `CategoryInput`, `ServiceOrderInput`, `KIND_KEYS`, `VISIBILITY_KEYS` · usa: @/app/i18n

### settings

- **SettingsFormParts.tsx** — Las piezas que comparten todos los ajustes: la tarjeta de un bloque, la fila con interruptor, la barra de gua… · `SettingsCard`, `SwitchRowProps`, `SwitchRow`, `FieldErrors`, `SettingsDocumentContext`, `SettingsDocumentProps`, `SettingsDocumentSkeleton`, `SettingsDocument` · piezas: Button, LoadingRegion, SectionHeader, Skeleton, SkeletonForm, Switch, Text · usa: @/app/i18n, @/icons/glyphs, @/lib/api, @/lib/query, @/lib/utils
- **SettingsListParts.tsx** — Un ajuste que es una lista —sucursales, cierres, impuestos, datáfonos—: las filas, el alta y la edición en un… · `ListFormContext`, `SettingsListMessages`, `SettingsListProps`, `ListDetailContext`, `SettingsList` · piezas: Button, ConfirmDialog, EmptyState, FormDrawer, ListItem, ListItemGroup, LoadingRegion, PageActions, SearchField, Skeleton, Text · usa: @/app/i18n, @/icons, @/icons/glyphs, @/lib/api, @/lib/query, @/lib/search, @/lib/viewport
- **SettingsPage.tsx** — Todo lo que se ajusta, en una sola pantalla. · `SettingsPage` · piezas: ModuleShell, SettingsIndex · usa: @/app/i18n, @/features/access
- **SettingsScope.tsx** — A quién le aplica el ajuste: a todo el negocio o a una sucursal. · `SettingsScopeProps`, `SettingsScope` · piezas: Button, ConfirmDialog, Field, Select, SelectContent, SelectItem, SelectTrigger, SelectValue, Text · usa: @/app/i18n, @/features/branches, @/lib/api
- **SettingsSectionPage.tsx** — Un ajuste concreto. · `SettingsSectionPage` · piezas: Alert, AlertDescription, AlertTitle, Badge, EmptyState, ModuleShell · usa: @/app/i18n, @/features/access, @/features/branding, @/features/messaging, @/icons/glyphs
- **countryPack.ts** — El paquete de cada país (docs/API_CONTRACT.md, «Configuración › Paquete por país»): lo que una barbería de Co… · `PACK_COUNTRIES`, `PackCountry`, `TaxIdKind`, `CountryPack`, `COUNTRY_PACKS`, `packCountryOf`, `packOf`, `GATEWAY_COUNTRY_OK`, `gatewaysFor`, `PACK_TIMEZONES`, `timezonesFor`, `DEFAULT_CLOSED_HOLIDAYS`, `countryHolidays`, `closedForHoliday`, `upcomingClosures`, `nitCheckDigit`, `isValidTaxId`, `findUsualTaxGroup`, `BranchDefaults`, `branchDefaultsFor` · usa: @/features/legal
- **gatewayProviders.ts** — Las pasarelas de pago que se pueden conectar y lo que cada una deja cobrar en la reserva en línea. · `GATEWAY_PROVIDERS`, `GatewayProvider`, `ONLINE_METHODS`, `OnlineMethod`, `GatewayProviderSpec`, `GATEWAY_SPECS`, `isGatewayProvider`, `keyLooksValid`, `keyPlaceholder`
- **personalPreferences.ts** — Las preferencias de cada persona, no de la empresa: por ahora, el formato de hora con el que ve su calendario… · `PersonalTimeFormat`, `readPersonalTimeFormat`, `writePersonalTimeFormat`, `usePersonalTimeFormat`
- **settingsApi.ts** — Contrato de configuración; ver docs/API_CONTRACT.md. · `settingsApi` · llama: GET /settings/${id}${ofBranch(branchId)}, GET /settings/${id}/branches, DELETE /settings/${id}${ofBranch(branchId)}, PUT /settings/${id}${ofBranch(branchId)}, GET /settings/lists/${id}, POST /settings/lists/${id}, PATCH /settings/lists/${id}/${itemId}, DELETE /settings/lists/${id}/${itemId}, GET /settings/branches/${id}/summary, POST /settings/branches/${id}/status, POST /settings/gateways/test, POST /account/delete · usa: @/lib/api
- **settingsCatalog.ts** — Lo que se puede hacer con un ajuste: cambiarlo o solo consultarlo. · `SettingsLevel`, `SETTINGS_BASE_PATH`, `settingsLevel`, `buildSettingsGroups`, `SETTINGS_ALL`, `findSettingsItem` · usa: @/app/i18n, @/features/access, @/icons/glyphs
- **settingsIcons.ts** — El icono y el color de cada ajuste. · `SETTINGS_ICONS`, `SETTINGS_GROUP_TONES` · usa: @/icons/glyphs
- **settingsQueries.ts** — Un ajuste que es un solo documento. · `settingsKeys`, `useSettingsSection`, `useSectionBranches`, `useResetSettingsSection`, `useSaveSettingsSection`, `useSettingsList`, `useSettingsListMutations`, `useBranchSummary`, `useBranchStatus` · usa: @/features/booking
- **settingsReadOnly.ts** — Este ajuste solo se consulta. · `SettingsReadOnlyContext`
- **settingsTypes.ts** — Las formas de cada ajuste. · `SettingsSectionId`, `SettingsListId`, `businessSchema`, `BusinessSettings`, `bookingSchema`, `BookingSettings`, `pricingSchema`, `PricingSettings`, `tipOptionSchema`, `TipOption`, `tipsSchema`, `TipsSettings`, `marketingSchema`, `MarketingSettings`, `couponItemSchema`, `CouponItem`, `CouponInput`, `cardFeeSchema`, `CardFeeSettings`, `gatewaySchema`, `Gateway`, `GatewayInput`, `paymentsTestSchema`, `commissionsSchema`, `CommissionSettings`, `tipPoolSchema`, `TipPoolSettings`, `DEFAULT_TIP_POOL`, `payrollCycleSchema`, `PayrollCycleSettings`, `MAX_REMINDERS`, `DEFAULT_REMINDER_HOURS`, `notificationsSchema`, `NotificationSettings`, `companySchema`, `CompanySettings`, `planStatusSchema`, `PlanStatus`, `billingSchema`, `BillingSettings`, `weekHoursSchema`, `branchSchema`, `Branch`, `branchSummarySchema`, `BranchSummary`, `BranchInput`, `closureSchema`, `Closure`, `ClosureInput`, `taxGroupSchema`, `TaxGroup`, `TaxGroupInput`, `deviceSchema`, `Device`, `DeviceInput`, `CURRENCIES` · usa: @/features/branches, @/lib/booking

### settings/sections

- **BillingSettings.tsx** — Plan y facturación: qué plan tiene la barbería, a nombre de quién salen las facturas, con qué tarjetas se pag… · `BillingSettings` · piezas: Badge, Button, Field, Input, ListItem, ListItemGroup, Table, TableBody, TableCell, TableHead, TableHeader, TableRow, Text · usa: @/app/i18n, @/features/legal, @/features/plans, @/icons/glyphs, @/lib/viewport
- **BookingAppearanceCard.tsx** — «Apariencia de la reserva»: cómo ven los clientes la reserva en línea. · `BookingAppearanceCard` · piezas: BARBERLYTICS_DEFAULT_LOGO, Button, SegmentedGroup, Text, Tooltip, TooltipContent, TooltipTrigger · usa: @/app/i18n, @/features/branding, @/i18n, @/icons, @/lib/booking, @/lib/utils, @/themes
- **BookingFunnelCard.tsx** — Cómo convierte la reserva en línea: de cuántos que abren el enlace, cuántos llegan a cada paso y reservan, dó… · `BookingFunnelCard` · piezas: Badge, LoadingRegion, Progress, Skeleton, Text · usa: @/app/i18n, @/features/booking, @/i18n
- **BookingSettings.tsx** — Reservas online, en tres vistas: las **reglas** —con cuánta anticipación se reserva, cuándo se puede cancelar… · `BookingSettings` · piezas: Button, Field, Input, NumberField, RichText, RichTextEditor, Select, SelectContent, SelectItem, SelectTrigger, SelectValue, Text, ThemaTabs · usa: @/app/i18n, @/features/branches, @/features/frontDesk, @/icons/glyphs, @/lib/booking
- **BranchDetailDrawer.tsx** — La ficha de una sucursal: cuántos clientes y cuánta gente tiene, hasta cuándo va la licencia, sus fotos y sus… · `BranchDetailDrawerProps`, `BranchDetailDrawer` · piezas: ActionFooter, ConfirmDialog, DrawerShell, IconTile, Skeleton, StatusBadge, Text · usa: @/app/i18n, @/features/access, @/i18n, @/icons/glyphs, @/lib/api
- **BranchForm.tsx** — Los campos de una sucursal, los mismos al crearla en Configuración y desde el selector de la cabecera. · `BranchFormProps`, `BranchForm` · piezas: Field, Input, PhoneInput, Select, SelectContent, SelectItem, SelectTrigger, SelectValue, Text, Textarea · usa: @/app/i18n, @/features/catalog
- **BranchHoursField.tsx** — Cuándo abre la sede cada día: una fila por día con su casilla (abre o no) y sus horas. · `BranchHoursFieldProps`, `BranchHoursField` · piezas: Button, Checkbox, Text, TimePicker, calendarLocale, parseClock · usa: @/app/i18n, @/features/branches, @/features/team, @/i18n, @/icons/glyphs
- **BranchesSettings.tsx** — Sucursales: los locales del negocio. · `BranchesSettings` · piezas: IconTile, StatusBadge · usa: @/app/i18n, @/i18n, @/icons/glyphs
- **BusinessSettings.tsx** — Perfil del negocio: cómo se cuenta el tiempo —zona, formato, semana y horario— y dónde encuentra el cliente a… · `BusinessSettings` · piezas: Button, Field, Input, MultiSelect, Select, SelectContent, SelectItem, SelectTrigger, SelectValue, Text, ThemaTabs, TimePicker · usa: @/app/i18n, @/i18n
- **CardFeeSettings.tsx** — Recargo por tarjeta: si se cobra, cómo se llama en el recibo y cuánto es —un porcentaje o un monto fijo—. · `CardFeeSettings` · piezas: Field, Input, NumberField, ThemaTabs · usa: @/app/i18n, @/features/calendar
- **ChannelSwitch.tsx** — Un canal encendido o apagado, con su nombre al lado. · `ChannelSwitch` · piezas: Switch
- **ClosuresSettings.tsx** — Horarios y cierres: los días en que la barbería no atiende. · `ClosuresSettings` · piezas: Badge, Field, IconTile, Input, MultiSelect, Textarea · usa: @/app/i18n, @/features/branches, @/i18n, @/icons/glyphs
- **CommissionSettings.tsx** — Comisiones: qué se le resta al precio antes de calcular la comisión del barbero. · `CommissionSettings` · piezas: Text · usa: @/app/i18n, @/features/calendar
- **CompanySettings.tsx** — Datos legales: la empresa dueña de las sucursales, tal como sale en facturas y recibos. · `CompanySettings` · piezas: Field, Input, PhoneInput · usa: @/app/i18n
- **CouponsSettings.tsx** — Cupones: los códigos de descuento de la barbería. · `CouponsSettings` · piezas: DatePicker, Field, IconTile, Input, MultiSelect, NumberField, StatusBadge, ThemaTabs, fromIsoDate, toIsoDate · usa: @/app/i18n, @/features/branches, @/features/calendar, @/features/services, @/icons/glyphs
- **DeleteAccountSettings.tsx** — Eliminar cuenta. · `DeleteAccountSettings` · piezas: Alert, AlertDescription, AlertTitle, Button, ConfirmDialog, Field, FormDrawer, Input, LoadingRegion, Skeleton · usa: @/app/i18n, @/features/access, @/features/auth, @/features/team, @/icons/glyphs, @/lib/api, @/lib/query
- **DevicesSettings.tsx** — Datáfonos: las terminales que cobran en caja. · `DevicesSettings` · piezas: Accordion, AccordionContent, AccordionItem, AccordionTrigger, Badge, Field, IconTile, Input, Select, SelectContent, SelectItem, SelectTrigger, SelectValue · usa: @/app/i18n, @/features/branches, @/icons/glyphs
- **GatewaysSettings.tsx** — Pasarelas de pago: las cuentas con las que se cobra en línea. · `GatewaysSettings` · piezas: Alert, AlertDescription, Button, Field, IconTile, Input, Select, SelectContent, SelectItem, SelectTrigger, SelectValue, StatusBadge · usa: @/app/i18n, @/icons/glyphs, @/lib/api
- **LoginSettings.tsx** — Inicio de sesión: cómo entra cada persona. · `LoginSettings` · piezas: Badge, Button, ConfirmDialog, Field, IconTile, Input, InputOtp, LoadingRegion, Skeleton, StatusBadge, Text · usa: @/app/i18n, @/features/auth, @/icons/glyphs, @/lib/api, @/lib/query
- **MarketingSettings.tsx** — Referidos y mensajes automáticos. · `MarketingSettings` · piezas: Field, NumberField, Text · usa: @/app/i18n, @/features/branches
- **NotificationSettings.tsx** — Recordatorios y avisos: a cada quien —dueño, administrador, recepción, barberos y clientes— qué se le avisa y… · `NotificationSettings` · piezas: Button, NumberField, PageActions, Select, SelectContent, SelectItem, SelectTrigger, SelectValue, Text, ThemaTabs · usa: @/app/i18n, @/features/messaging, @/icons/glyphs, @/lib/viewport
- **PayrollCycleSettings.tsx** — Ciclo de nómina: cada cuánto se le liquida al equipo y qué día arranca el ciclo. · `PayrollCycleSettings` · piezas: CardSelection, Field, NumberField, SegmentedControl, Select, SelectContent, SelectItem, SelectTrigger, SelectValue · usa: @/app/i18n
- **PersonalSettings.tsx** — Mi cuenta: los datos de quien entró y lo que ajusta para sí —idioma, hora, su agenda en otro calendario y los… · `PersonalSettings` · piezas: Field, Select, SelectContent, SelectItem, SelectTrigger, SelectValue, ThemaTabs · usa: @/app/i18n, @/features/access, @/features/account, @/features/auth, @/i18n, @/lib/viewport
- **PricingSettings.tsx** — Precios y moneda: en qué moneda se cobra y si el precio que se escribe ya lleva el impuesto dentro. · `PricingSettings` · piezas: CardSelection, Field, Select, SelectContent, SelectItem, SelectTrigger, SelectValue · usa: @/app/i18n
- **ReminderSettings.tsx** — Cuándo sale cada recordatorio al cliente y por dónde más, aparte de WhatsApp: hasta cinco. · `ReminderSettings` · piezas: Button, NumberField, Text · usa: @/app/i18n, @/icons/ThemaIcon
- **RolePermissionsSettings.tsx** — Permisos por rol: con qué nace cada persona, una pestaña por rol. · `RolePermissionsSettings` · piezas: Alert, AlertDescription, Button, Select, SelectContent, SelectItem, SelectTrigger, SelectValue, ThemaTabs · usa: @/app/i18n, @/features/access, @/features/team, @/icons/glyphs, @/lib/query, @/lib/viewport
- **TaxesSettings.tsx** — Impuestos: los grupos de tasas que se aplican al cobrar. · `TaxesSettings` · piezas: Button, Field, IconTile, Input, NumberField, Text · usa: @/app/i18n, @/icons/glyphs
- **TipsSettings.tsx** — Propinas: las opciones que se ofrecen al cobrar, cuál sale marcada y qué ve el cajero. · `TipsSettings` · piezas: Button, CardSelection, Field, NumberField, SegmentedControl, Select, SelectContent, SelectItem, SelectTrigger, SelectValue, Text, ThemaTabs · usa: @/app/i18n, @/icons/glyphs
- **bookingUtils.ts** — Las ayudas sin JSX de Reservas online: el enlace con seguimiento, la política con sus valores y el fragmento… · `UtmParams`, `buildBookingUrl`, `PolicyValues`, `renderPolicy`, `WidgetOptions`, `widgetSnippet` · usa: @/lib/richText
- **branchDraft.ts** — Elegir el país pone lo suyo: moneda, zona (si la que había no es de allí) e idioma; el impuesto habitual si y… · `EMPTY_BRANCH`, `COUNTRY_KEYS`, `TAX_ID_KEYS`, `applyCountry`, `validateBranch` · usa: @/app/i18n, @/features/branches
- **notificationCatalog.ts** — El catálogo de avisos: a quién le llegan, de qué avisan y por qué canal. · `NotificationChannel`, `NotificationAudience`, `NotificationEvent`, `NotificationGroup`, `NOTIFICATION_CATALOG`, `AUDIENCES`, `toggleKey`, `thresholdKey`, `ALL_EVENT_IDS`, `ALL_GROUP_IDS`, `AUDIENCE_OF_ROLE`, `eventOfNotification` · usa: @/app/i18n
- **settingsMath.ts** — Cuántos días dura un cierre, contando el primero y el último. · `closureDays`, `taxTotal`, `tipLabel`

### team

- **AbsenceRequestDrawer.tsx** — Pedir (o registrar) vacaciones, una incapacidad o un permiso. · `AbsenceRequestDrawerProps`, `AbsenceRequestDrawer` · piezas: Field, FormDrawer, Input, Select, SelectContent, SelectItem, SelectTrigger, SelectValue, Textarea · usa: @/app/i18n, @/features/calendar, @/lib/api
- **AbsencesPage.tsx** — Las ausencias del equipo. · `AbsencesPage` · piezas: Button, ConfirmDialog, EmptyState, Field, FormDrawer, InfoCard, LoadingRegion, ModuleShell, PageActions, SegmentedControl, Skeleton, SkeletonText, StatusBadge, Text, Textarea · usa: @/app/i18n, @/features/access, @/i18n, @/icons/glyphs, @/lib/api, @/lib/query, @/lib/viewport
- **ActivateTeamDrawer.tsx** — Activar equipo dentro de esta sucursal: un interruptor por persona de toda la barbería. · `ActivateTeamDrawerProps`, `ActivateTeamDrawer` · piezas: FormDrawer, ListItem, ListItemGroup, SegmentedControl, Switch, Text, ThemaTabs · usa: @/app/i18n, @/features/access, @/features/calendar, @/lib/api, @/lib/query, @/lib/viewport
- **BarberOrderPage.tsx** · `BarberOrderPage` · piezas: Badge, EmptyState, ModuleShell, ScreenActions, Sortable, Text · usa: @/app/i18n, @/features/access, @/icons/glyphs, @/lib/api, @/lib/query, @/lib/viewport
- **CreateMemberDrawer.tsx** · `CreateMemberDrawer` · piezas: CardSelection, FormDrawer, Text · usa: @/app/i18n, @/features/access, @/icons/glyphs
- **EditShiftDrawer.tsx** — Cambiar el turno de un día desde la semana del equipo: el mismo editor que el drawer del calendario (atajos,… · `EditShiftDrawerProps`, `EditShiftDrawer` · piezas: DrawerShell, calendarLocale · usa: @/app/i18n, @/features/access, @/i18n
- **ImportMembersDrawer.tsx** — Sumar a varias personas de una vez: se pega la lista (o se sube un CSV), se ve qué entra y qué no, y entran c… · `ImportMembersDrawerProps`, `ImportMembersDrawer` · piezas: Alert, AlertDescription, AlertTitle, Button, Field, FormDrawer, Text, Textarea · usa: @/app/i18n, @/icons/glyphs, @/lib/api
- **LevelsPage.tsx** · `LevelsPage` · piezas: AvatarGroup, AvatarGroupCount, Badge, Button, ConfirmDialog, EmptyState, Field, FormDrawer, IconTile, Input, ListItem, ListItemGroup, ModuleShell, RowActionsMenu, ScreenActions, SearchField, Select, SelectContent, SelectItem, SelectTrigger, SelectValue · usa: @/app/i18n, @/features/access, @/features/branches, @/features/calendar, @/icons/glyphs, @/lib/api, @/lib/query, @/lib/search, @/lib/viewport
- **LineupPage.tsx** · `LineupPage` · piezas: Badge, EmptyState, ModuleShell, ScreenActions, Skeleton, Sortable, Switch, Text · usa: @/app/i18n, @/features/access, @/icons/glyphs, @/lib/api, @/lib/query, @/lib/utils, @/lib/viewport
- **MemberPerformance.tsx** — Cómo va un barbero en los últimos 90 días, con su agenda y sus reseñas: ocupación, cuántos clientes dejan su… · `MemberPerformance` · piezas: LoadingRegion, MetricRow, Skeleton, Text · usa: @/app/i18n, @/features/calendar, @/i18n, @/icons, @/lib/query
- **MemberProfilePage.tsx** · `MemberProfilePage` · piezas: Badge, Button, ConfirmDialog, EmptyState, LoadingRegion, ModuleShell, ScreenActions, SkeletonDetail · usa: @/app/i18n, @/features/access, @/features/auth, @/features/calendar, @/icons/glyphs, @/lib/api, @/lib/query
- **MemberTabEditor.tsx** — Una pestaña de la ficha, en modo lectura o en modo edición. · `MemberTabFormProps`, `MemberTabForm`, `MemberTabViewProps`, `MemberTabView` · usa: @/features/calendar
- **MemberWizardPage.tsx** — Crear un miembro del equipo: el rol viene elegido en el panel anterior y aquí se llena la ficha paso a paso. · `MemberWizardPage` · piezas: Button, ConfirmDialog, LoadingRegion, ModuleShell, SkeletonForm, Stepper, Text · usa: @/app/i18n, @/features/access, @/features/branches, @/features/calendar, @/icons/glyphs, @/lib/api
- **TeamHomePage.tsx** — El home de equipo. · `TeamHomePage` · piezas: AttentionCenter, Button, ConfirmDialog, DataListActionRail, DataListBlock, DataListViews, EmptyState, FilterTiles, ListItem, ListItemGroup, LoadingRegion, MetricDial, MetricRing, MetricSummary, ModuleShell, Progress, ScreenHeaderActions, ShellRailSlot, Skeleton, SparklineChart, StatusBadge, Table, TableBody, TableCell, TableHead, TableHeader, TableRow, TableShell · usa: @/app/i18n, @/features/access, @/features/branches, @/i18n, @/icons/glyphs, @/lib/api, @/lib/viewport
- **WorkHoursPage.tsx** · `WorkHoursPage` · piezas: Button, ConfirmDialog, EmptyState, LoadingRegion, ModuleShell, PageActions, PeriodStepper, ShiftWeekGrid, SkeletonTableRows, calendarLocale · usa: @/app/i18n, @/features/access, @/i18n, @/icons/glyphs, @/lib/api, @/lib/query, @/lib/viewport
- **absenceTypes.ts** — Una ausencia del equipo, como la manda el servidor. · `absenceKindSchema`, `AbsenceKind`, `absenceSchema`, `Absence`, `AbsenceInput`
- **api.ts** — Una fila de «Cargar miembros». · `RemindResult`, `DeactivateResult`, `ImportMembersResult`, `MemberImportRow`, `teamApi` · llama: GET /team/members, GET /team/members/${id}, POST /team/members, PATCH /team/members/${id}, DELETE /team/members/${id}, POST /team/members/remind, POST /team/members/deactivate, POST /team/members/import, GET /team/members/${id}/bank, GET /team/bank-options, GET /team/skills, PUT /team/activation, GET /team/levels, POST /team/levels, PATCH /team/levels/${id}, DELETE /team/levels/${id}, GET /team/order, PUT /team/order, GET /team/schedule, PUT /team/schedule/override, DELETE /team/schedule/override, PUT /team/schedule/weekday, GET /team/schedule/plans, POST /team/schedule/plans, DELETE /team/schedule/plans/${id}, GET /team/schedule/templates, DELETE /team/schedule/templates/${id}, GET /team/schedule/closures, PUT /team/schedule/holidays, POST /team/schedule/closures, PUT /team/schedule/closures/${id}, DELETE /team/schedule/closures/${id}, POST /team/schedule/closures/impact, GET /team/schedule/log, POST /team/schedule/impact, POST /team/schedule/copy-week · usa: @/lib/api
- **memberDraft.ts** — El borrador de una persona: lo que se llena al crearla, pestaña por pestaña, y lo que se manda al guardar una… · `emptyProfile`, `defaultCompensation`, `defaultPayments`, `defaultOptions`, `defaultSchedule`, `draftFromRole`, `profileFromMember`, `draftFromMember`, `patchForTab`, `toggleBranch`, `validateTab`, `serverFieldErrors` · usa: @/features/payroll, @/lib/api
- **memberImport.ts** — «Cargar miembros»: una lista pegada o un CSV con nombre, apellido, celular, correo y rol (con o sin encabezad… · `MAX_IMPORT_ROWS`, `roleFrom`, `ParsedImport`, `parseMemberList` · usa: @/lib/csvParse
- **permissionsCatalog.ts** — La matriz de permisos tal como se lee: los bloques, las filas con las columnas que existen en cada una y los… · `PERMISSION_COLUMNS`, `PERMISSION_COLUMN_KEYS`, `PermissionRowSpec`, `PermissionBlockSpec`, `PERMISSION_BLOCKS`, `ROLE_DEFAULT_PERMISSIONS`, `permissionSummary`, `visibleSections` · usa: @/app/i18n
- **queries.ts** — Claves jerárquicas del equipo. · `teamKeys`, `useMembersQuery`, `useMemberQuery`, `useLevelsQuery`, `useSkillsQuery`, `useBankOptionsQuery`, `useOrderQuery`, `useWeekQuery`, `useCreateMember`, `useUpdateMember`, `useRemoveMember`, `useSetActivation`, `useCreateLevel`, `useUpdateLevel`, `useRemoveLevel`, `useSaveOrder`, `useSetOverride`, `useClearOverride`, `useSetWeekday`, `useScheduleImpact`, `useCopyWeek`, `usePlansQuery`, `useCreatePlan`, `useRemovePlan`, `useTemplatesQuery`, `useRemoveTemplate`, `useClosuresQuery`, `useSetHoliday`, `useSaveClosure`, `useRemoveClosure`, `useClosureImpact`, `useScheduleLogQuery`, `useRemindMembers`, `useDeactivateMembers`, `useImportMembers`, `useRevealBank` · usa: @/features/calendar
- **rolePermissions.ts** — Los de un rol: los que guardó la barbería y, mientras llegan, los de fábrica. · `useMyPermissions`, `useRolePermissions`, `permissionsOfRole`, `useSaveRolePermissions`, `useDeleteMyUser` · llama: GET /me/permissions, GET /team/role-permissions, PUT /team/role-permissions/${role}, POST /me/delete · usa: @/lib/api
- **shiftRanges.ts** — Los turnos partidos (docs/API_CONTRACT.md, «Equipo › Horario»): un día de trabajo es una franja de entrada a… · `Clock`, `ShiftDay`, `MAX_BREAKS`, `rangesOf`, `workedMinutes`, `validBreaks`
- **teamAccess.ts** — Si quien mira gestiona a alguien de ese rol: el dueño a todos; el resto, a los de debajo. · `managesRole`, `creatableRoles`, `seesBarberMoney`, `seesManagers`, `MemberAccess`, `memberAccess` · usa: @/features/access
- **teamHome.tsx** — Los datos del home de equipo. · `TeamRoleId`, `PayoutKind`, `TeamRoleSpec`, `ALL_ROLES`, `TeamRoleFilter`, `isManagerRole`, `TEAM_ROLES`, `ROLE_BY_ID`, `PAYOUT_KEYS`, `TeamStatus`, `TEAM_STATUS_KEYS`, `TeamMember`, `TEAM_MEMBERS`, `branchName`, `isWorkingBarber`, `offsetToDate`, `formatRowDate`, `teamColumns`, `TeamCellFormatters`, `teamCells`, `OpenShift`, `OPEN_SHIFTS`, `TeamSnapshot`, `demoSnapshot`, `TeamMetric`, `membersOfRole`, `teamMetrics`, `TeamAlertId`, `TeamAlertPreset`, `IDLE_OCCUPANCY`, `TEAM_ALERTS`, `alertsForRole` · piezas: Progress, StatusBadge · usa: @/app/i18n, @/features/branches, @/icons/glyphs
- **teamList.ts** — Los barberos que todavía no tienen nivel, como una opción más del filtro. · `NO_LEVEL`, `TeamListRow`, `teamListRows`, `countByLevel`, `TeamSortKey`, `TeamSort`, `nextTeamSort`, `TeamSortContext`, `sortTeam`
- **teamListColumns.tsx** — Las columnas del equipo con las que salen de la ficha: nivel y sucursal, contacto y, en renta, la cuenta. · `TeamListColumnsAccess`, `teamListColumns`, `TeamListCellsOptions`, `teamListCells` · piezas: FilterSortHeader, SortOnlyHeader · usa: @/app/i18n
- **teamShared.tsx** — La fila ordenable (orden de barberos, fila de turnos) mientras llega: el agarre, el número, el avatar, nombre… · `SortableRowsSkeleton`, `ListGroupSkeleton`, `DividedRowsSkeleton`, `MemberAvatar`, `TeamPersonAvatar`, `MemberStatusBadge`, `RoleBadge`, `ContactLink`, `InfoRow`, `ListSection` · piezas: Avatar, AvatarFallback, AvatarImage, Badge, InfoCard, LoadingRegion, SectionHeader, Skeleton, StatusBadge, initialsOf · usa: @/app/i18n, @/lib/utils, @/lib/viewport
- **teamUtils.ts** — Las ayudas sin JSX del módulo de equipo. · `useBranchId`, `branchName`, `skillLabel`, `WEEKDAYS`, `orderedBarbers`, `rankedBy`, `orderedWeekdays`, `weekdayLabel`, `weeklyHours`, `overrideFor` · usa: @/features/branches
- **types.ts** — El contrato del equipo (docs/API_CONTRACT.md, «Equipo»): la ficha completa de cada persona, los niveles, el o… · `teamRoleSchema`, `TeamRole`, `memberStatusSchema`, `MemberStatus`, `workingRangeSchema`, `WorkingRange`, `levelCriteriaSchema`, `levelSchema`, `Level`, `serviceOverrideSchema`, `ServiceOverride`, `compensationTypeSchema`, `CompensationType`, `compensationSchema`, `Compensation`, `paymentsSchema`, `Payments`, `bankOptionsSchema`, `BankOptions`, `skillsResponseSchema`, `SkillOption`, `permissionColumnSchema`, `PermissionColumn`, `permissionsSchema`, `Permissions`, `reminderChannelSchema`, `ReminderChannel`, `memberOptionsSchema`, `MemberOptions`, `weekScheduleSchema`, `WeekSchedule`, `memberSchema`, `TeamMember`, `membersResponseSchema`, `MembersResponse`, `levelsResponseSchema`, `lineupEntrySchema`, `LineupEntry`, `branchOrderSchema`, `BranchOrder`, `scheduleDaySchema`, `ScheduleDay`, `planSummarySchema`, `PlanSummary`, `dayClosureSchema`, `DayClosure`, `weekResponseSchema`, `WeekResponse`, `WeekRow`, `scheduleImpactSchema`, `ScheduleImpact`, `weekPatternSchema`, `schedulePlanSchema`, `SchedulePlan`, `scheduleTemplateSchema`, `ScheduleTemplate`, `closuresResponseSchema`, `ClosuresResponse`, `OwnClosure`, `scheduleChangeKindSchema`, `scheduleLogSchema`, `ScheduleChange`, `PlanInput`, `ClosureInput`, `ShiftScope`, `scheduleOverrideSchema`, `ProfileInput`, `MemberDraft`, `MemberPatch`, `profileInputSchema`, `TEAM_ROLE_KEYS`, `ROLE_PITCH_KEYS`, `MEMBER_STATUS_KEYS`, `COMPENSATION_TYPE_KEYS`, `CHANNEL_KEYS`, `isBarberRole`, `attendsChair`, `memberName`, `MemberTab`, `memberTabs`, `WizardStep`, `MEMBER_TAB_KEYS` · usa: @/app/i18n, @/features/payroll
- **workforce.ts** · `LineupTurn`, `MemberPerformance`, `TeamHomeData`, `ABSENCE_KIND_KEYS`, `ABSENCE_STATUS_KEYS`, `useLineupTurn`, `useTeamHome`, `useMemberPerformance`, `useAbsences`, `useRequestAbsence`, `useDecideAbsence`, `useCancelAbsence` · llama: GET /team/lineup/turn, GET /team/home, GET /team/members/${memberId}/performance, GET /team/absences, POST /team/absences, POST /team/absences/${id}/${decision}, DELETE /team/absences/${id} · usa: @/app/i18n, @/features/calendar, @/lib/api

### team/forms

- **BranchesForm.tsx** — El paso Sucursales del alta: en cuáles trabaja la persona. · `BranchesFormProps`, `BranchesForm` · piezas: ListItem, ListItemGroup, Switch, Text · usa: @/app/i18n
- **CompensationForm.tsx** — La pestaña Compensación de un barbero por comisión: cómo se le paga cada servicio (comisión fija, de escala o… · `CompensationFormProps`, `CompensationForm`, `CompensationView` · piezas: EmptyState, Field, InfoCard, NumberField, Select, SelectContent, SelectItem, SelectTrigger, SelectValue, Stat, Text · usa: @/app/i18n, @/features/branches, @/lib/utils
- **OptionsForm.tsx** — La pestaña Opciones: los interruptores que cambian cómo se agenda con esta persona, el intervalo, los recorda… · `OptionsFormProps`, `OptionsForm`, `OptionsView` · piezas: Button, Checkbox, Field, InfoCard, Input, NumberField, Select, SelectContent, SelectItem, SelectTrigger, SelectValue, Switch, Text · usa: @/app/i18n, @/icons/glyphs
- **PaymentsForm.tsx** — La pestaña Pagos de un barbero de renta: la base de la renta, las tres deducciones por los clientes que le pu… · `PaymentsFormProps`, `PaymentsForm`, `PaymentsView` · piezas: Button, Field, InfoCard, Input, NumberField, SearchableSelect, Select, SelectContent, SelectItem, SelectTrigger, SelectValue, Stat, Text · usa: @/app/i18n, @/features/branches, @/icons/glyphs, @/lib/api
- **PermissionsForm.tsx** — La pestaña Permisos: la matriz de esa persona. · `PermissionsFormProps`, `PermissionsForm` · piezas: Badge, Button, ListItem, ListItemGroup, PermissionMatrix, Text, ToggleGroup, ToggleGroupItem · usa: @/app/i18n, @/icons/glyphs, @/lib/viewport
- **ProductCommission.tsx** · `ProductCommissionFieldsProps`, `ProductCommissionFields`, `ProductCommissionView` · piezas: Field, NumberField, Select, SelectContent, SelectItem, SelectTrigger, SelectValue, Stat, Text · usa: @/app/i18n, @/features/branches, @/features/payroll
- **ProfileForm.tsx** — La pestaña Perfil: la foto, los datos de contacto, la descripción, si se puede agendar, el nivel, las habilid… · `ProfileFormProps`, `ProfileForm`, `ProfileView` · piezas: Button, Field, ImageCropDialog, InfoCard, Input, MultiSelect, PhoneInput, Select, SelectContent, SelectItem, SelectTrigger, SelectValue, Switch, Tag, Text, Textarea, UploadZone · usa: @/app/i18n, @/i18n, @/icons/glyphs
- **ScaleFields.tsx** · `ScaleFieldsProps`, `ScaleFields`, `ScaleView` · piezas: Button, Field, NumberField, SegmentedControl, Stat, Text · usa: @/app/i18n, @/features/branches, @/features/payroll, @/icons/glyphs
- **ScheduleForm.tsx** — La pestaña Calendario de la ficha: el horario fijo de la semana, una fila por día con su casilla y sus horas. · `ScheduleFormProps`, `ScheduleForm`, `ScheduleView` · piezas: Button, Checkbox, InfoCard, Text, TimePicker, calendarLocale, formatClock, parseClock · usa: @/app/i18n, @/i18n, @/icons/glyphs
- **ServicesForm.tsx** — La pestaña Servicios: qué hace esta persona y, por servicio, sus valores propios (precio, precio para cliente… · `ServicesFormProps`, `ServicesForm`, `ServicesView` · piezas: Badge, Button, Checkbox, Field, IconTile, InfoCard, ListItem, ListItemGroup, ModalShell, NumberField, Table, TableBody, TableCell, TableHead, TableHeader, TableRow, Text · usa: @/app/i18n, @/features/branches, @/features/calendar, @/icons/glyphs, @/lib/viewport

### team/hours

- **ClosuresView.tsx** — La pestaña «Festivos y cierres» (docs/WORK_HOURS_RESEARCH.md, P1): los festivos del país de la sede con un in… · `ClosuresViewProps`, `ClosuresView` · piezas: Alert, AlertDescription, AlertTitle, Button, ConfirmDialog, DatePicker, Field, FormDrawer, InfoCard, Input, PageActions, Select, SelectContent, SelectItem, SelectTrigger, SelectValue, Switch, Text, TimePicker, calendarLocale, formatClock · usa: @/app/i18n, @/features/calendar, @/i18n, @/icons/glyphs, @/lib/api, @/lib/utils, @/lib/viewport
- **DayShiftsList.tsx** — Horas de trabajo en el teléfono. · `DayShiftsListProps`, `DayShiftsList` · piezas: Alert, AlertTitle, Badge, DayStrip, ListItem, ListItemGroup, RowActionsMenu, SectionHeader, formatClock · usa: @/app/i18n, @/i18n, @/icons/glyphs
- **PlanDrawer.tsx** — Un horario nuevo con vigencia (docs/WORK_HOURS_RESEARCH.md, P1): para quién, desde cuándo y hasta cuándo (opc… · `PlanMember`, `PlanDrawerProps`, `PlanDrawer` · piezas: Button, Checkbox, DatePicker, DrawerShell, Field, Input, PanelFooter, SegmentedControl, Select, SelectContent, SelectItem, SelectTrigger, SelectValue, Switch, Text, ThemaTabs · usa: @/app/i18n, @/features/calendar, @/i18n, @/lib/api, @/lib/viewport
- **SchedulePlansView.tsx** — La pestaña «Horarios» de Horas de trabajo (docs/WORK_HOURS_RESEARCH.md, P1): qué horario rige a cada barbero… · `SchedulePlansViewProps`, `SchedulePlansView` · piezas: Button, ConfirmDialog, InfoCard, ListItem, ListItemGroup, LoadingRegion, PageActions, Skeleton, Text, calendarLocale · usa: @/app/i18n, @/features/calendar, @/i18n, @/icons/glyphs, @/lib/api, @/lib/viewport
- **ShiftEditor.tsx** — El turno de una persona un día, como lo cambia el mostrador (docs/WORK_HOURS_RESEARCH.md): atajos (entra tard… · `ShiftEditorProps`, `ShiftEditor`, `ClosureNotice` · piezas: Alert, AlertDescription, AlertTitle, Button, Chip, PanelFooter, RadioGroup, RadioGroupItem, Switch, Text, TimePicker, calendarLocale, formatClock · usa: @/app/i18n, @/features/access, @/i18n, @/icons/glyphs, @/lib/api
- **shiftEditing.ts** — Lo que sabe el editor de un turno, sin pantalla (docs/WORK_HOURS_RESEARCH.md): los atajos que más se usan en… · `ShiftPreset`, `SHIFT_PRESETS`, `STEP_MINUTES`, `DEFAULT_SHIFT`, `minutesOf`, `clockOf`, `FIRST_SHIFT_HOUR`, `applyPreset`, `newBreak`, `ShiftProblem`, `shiftProblem`, `sameShift`, `shiftHours`, `HoursAccess`, `hoursAccess` · usa: @/features/access

### team/operations

- **ClockInButton.tsx** — Fichar en pantalla chica: una fila en el pie del menú. · `ClockInRow`, `ClockInButton` · piezas: Button, ShellMenuRow · usa: @/app/i18n, @/features/access, @/i18n, @/icons/glyphs, @/lib/api
- **LevelRules.tsx** — Las reglas de un nivel: su factor de precio y lo que hace falta para llegar. · `LevelRulesDialog`, `LevelChecks`, `LevelReadiness` · piezas: Badge, Button, Checkbox, Field, FormDrawer, InfoCard, LoadingRegion, NumberField, SkeletonList, Text · usa: @/app/i18n, @/i18n, @/icons/glyphs, @/lib/api
- **MyLevelCard.tsx** — Su nivel y lo que le falta para el siguiente, con lo que lleva en 90 días. · `MyLevelCard` · piezas: InfoCard, InfoCardSkeleton, Skeleton, Text · usa: @/app/i18n
- **PayoutChangeCard.tsx** — Cambiar la forma de pago —comisión, salario o renta— desde una fecha, sin recrear a la persona. · `PayoutChangeCard` · piezas: Button, Field, InfoCard, Input, LoadingRegion, NumberField, Select, SelectContent, SelectItem, SelectTrigger, SelectValue, SkeletonForm, StatusBadge, Text · usa: @/app/i18n, @/features/branches, @/i18n, @/icons/glyphs, @/lib/api
- **ReceptionPasswordCard.tsx** — Dejar que recepción entre con contraseña: se genera sola, se ve una vez y se puede cambiar o quitar. · `ReceptionPasswordCard` · piezas: Button, ConfirmDialog, Field, InfoCard, Input, ModalShell, Text · usa: @/app/i18n, @/features/settings, @/i18n, @/icons/glyphs, @/lib/api, @/lib/copyText
- **ShiftsView.tsx** — Turnos abiertos e intercambio. · `ShiftsView` · piezas: Button, DatePicker, EmptyState, Field, FormDrawer, InfoCard, Select, SelectContent, SelectItem, SelectTrigger, SelectValue, StatusBadge, Text, fromIsoDate, toIsoDate · usa: @/app/i18n, @/i18n, @/icons/glyphs, @/lib/api, @/lib/query, @/lib/viewport
- **TimesheetView.tsx** — Los fichajes de la semana: por persona, lo fichado contra lo de su horario, los días que llegó tarde (más de… · `TimesheetView` · piezas: EmptyState, ListItem, ListItemGroup, LoadingRegion, SkeletonTableRows, StatusBadge, Table, TableBody, TableCell, TableHead, TableHeader, TableRow, Text · usa: @/app/i18n, @/i18n, @/lib/query, @/lib/viewport
- **levelSummary.ts** — «Precio ×1,25 · 250 servicios en 90 días · 55 % rebooking · 4,7 ★ · 24 meses»: las reglas de un nivel en una… · `CHECK_KEYS`, `EMPTY_CRITERIA`, `useLevelSummary` · usa: @/app/i18n, @/i18n
- **operationsApi.ts** · `TimeEntry`, `clockStatusSchema`, `ClockStatus`, `timesheetSchema`, `Timesheet`, `shiftRequestSchema`, `ShiftRequest`, `shiftsSchema`, `Shifts`, `OpenShift`, `levelProgressSchema`, `LevelProgress`, `LevelCheck`, `levelRulesSchema`, `LevelRules`, `LevelCriteria`, `payoutChangeSchema`, `PayoutChange`, `PayoutTarget`, `useClockStatus`, `useClockAction`, `useTimesheet`, `useShifts`, `useShiftActions`, `useLevelProgress`, `useLevelActions`, `usePayoutChanges`, `usePayoutChangeActions`, `useReviewCandidates`, `useRequestReviews` · llama: GET /team/clock/me, POST /team/clock, GET /team/timesheet, GET /team/shifts, POST /team/shifts/cover, POST /team/shifts/assign, POST /team/shifts/swap, POST /team/shifts/requests/${id}/${action}, DELETE /team/shifts/requests/${id}, GET /team/levels/progress, PUT /team/levels/${id}/rules, POST /team/members/${memberId}/promote, GET /team/members/${memberId}/payout-changes, POST /team/members/${memberId}/payout-change, DELETE /team/payout-changes/${id}, GET /team/members/${memberId}/review-candidates, POST /team/members/${memberId}/review-requests · usa: @/lib/api

### transactions

- **AccountDrawer.tsx** — El detalle de una cuenta, en un panel: qué se cobró línea por línea, las cuentas —subtotal, impuesto, total,… · `AccountDrawerProps`, `AccountDrawer` · piezas: ActionFooter, Badge, DrawerShell, IconTile, Text · usa: @/app/i18n, @/features/calendar, @/features/customers, @/features/receipt, @/features/services, @/i18n, @/icons/glyphs
- **AccountMovements.tsx** — Cada pago de la cuenta: con qué, cuánto, si pasó, cuándo, quién lo registró y su referencia. · `AccountPayments`, `AccountJourney` · piezas: Badge, Text, Timeline, TimelineItem · usa: @/app/i18n, @/features/payments, @/i18n
- **CashCount.tsx** — Contar el efectivo billete por billete: cuántos de cada uno y el total se suma solo. · `CashCountProps`, `CashCount` · piezas: Button, NumberField, Text · usa: @/app/i18n, @/i18n, @/icons/glyphs
- **LedgerDrawer.tsx** — El libro de pagos del periodo: lo que entró y salió por cada medio y cada movimiento con quién lo hizo. · `LedgerDrawerProps`, `LedgerDrawer` · piezas: Badge, Button, DrawerShell, LoadingRegion, Skeleton, Text · usa: @/app/i18n, @/i18n, @/icons/glyphs, @/lib/csv, @/lib/query, @/lib/utils, @/lib/viewport
- **RefundDialog.tsx** — Devolver una cuenta cobrada, entera o en parte: cuánto, a dónde vuelve (efectivo o la tarjeta), por qué y qui… · `RefundDialogProps`, `RefundDialog` · piezas: Field, FormDrawer, NumberField, SegmentedControl, Switch, Text · usa: @/app/i18n
- **RegisterCloseDrawer.tsx** — Cerrar la caja del día: lo que entró por cada medio según las cuentas y, en efectivo, lo que debería haber co… · `RegisterCloseDrawerProps`, `RegisterCloseDrawer` · piezas: Badge, Button, Checkbox, DrawerShell, Field, Input, LoadingRegion, NumberField, PanelFooter, Select, SelectContent, SelectItem, SelectTrigger, SelectValue, Skeleton, SkeletonForm, Text, Textarea, ThemaTabs · usa: @/app/i18n, @/features/access, @/features/branches, @/features/expenses, @/features/review, @/features/team, @/i18n, @/icons/glyphs, @/lib/query, @/lib/viewport
- **TransactionsFilters.tsx** — En escritorio, todos a la vista junto al periodo. · `TransactionsFilterSelects`, `TransactionsFilterPanel` · piezas: FilterPanel, FilterPanelSelect, Select, SelectContent, SelectItem, SelectTrigger, SelectValue · usa: @/app/i18n, @/features/calendar
- **TransactionsPage.tsx** — Las transacciones: las cuentas de un periodo, con lo que se facturó, lo que ya entró y lo que falta por cobra… · `TransactionsPage` · piezas: Alert, AlertDescription, DataListBlock, FilterTiles, ListItem, LoadingRegion, MetricRing, MetricSummary, ModuleShell, PageActions, SkeletonTable, Text, formatDateRange, fromIsoDate · usa: @/app/i18n, @/features/access, @/features/branches, @/features/calendar, @/features/customers, @/features/period, @/features/team, @/i18n, @/icons/glyphs, @/lib/csv, @/lib/query, @/lib/utils, @/lib/viewport
- **UnpaidAccountsStrip.tsx** — Las cuentas de días anteriores que nadie cobró (citas atendidas o sin cerrar, hasta 30 días atrás): la fuga d… · `UnpaidAccountsStrip` · piezas: AttentionCenter · usa: @/app/i18n, @/i18n, @/icons/glyphs
- **accountSummary.ts** — Las ventas importadas se ven, pero no suman: son de antes y ya se contaron en el otro sistema. · `sum`, `summarize`, `countByStatus`, `describeLines`, `describeLine` · usa: @/app/i18n, @/i18n/translate
- **api.ts** — Contrato de transacciones; ver docs/API_CONTRACT.md. · `transactionsApi` · llama: GET /transactions, GET /transactions/unpaid, GET /customers/${customerId}/payments, GET /appointments/${appointmentId}/refund-params, POST /appointments/${appointmentId}/refund · usa: @/features/calendar, @/lib/api
- **customerPayments.ts** — `online`: lo pagado al reservar de una cita que aún no se cobra (o se canceló). · `MovementMethod`, `PaymentMovement`, `MOVEMENT_METHOD_KEYS`, `paymentMovementsOf`, `matchesPayment`, `paymentTotals` · usa: @/app/i18n
- **denominations.ts** — Los billetes y monedas de cada moneda, para contar la caja por denominación en vez de escribir un total (cont… · `Denomination`, `denominationsOf`, `countTotal`
- **ledger.ts** — El libro de pagos: cada movimiento de dinero del periodo, en orden y sin borrar nada (ver docs/API_CONTRACT.m… · `ledgerKindSchema`, `LedgerKind`, `Ledger`, `LedgerEntry`, `useLedgerQuery`, `LEDGER_KIND_KEYS`, `methodKey` · llama: GET /payments · usa: @/app/i18n, @/lib/api
- **queries.ts** — Los pagos de un cliente. · `transactionKeys`, `useTransactionsQuery`, `useCustomerAccounts`, `useUnpaidAccounts`, `useRefundAccount` · usa: @/lib/api
- **register.ts** · `registerApi`, `useRegisterDay`, `useCloseRegister`, `useChargeShortage`, `useAddCashMovement` · llama: GET /register, POST /register/close, POST /register/${closureId}/shortage, POST /register/movements · usa: @/lib/api
- **registerModel.ts** — La caja sin pantalla: lo que llega del servidor, lo que se le manda y las cuentas del cierre. · `registerExpectedSchema`, `RegisterExpected`, `registerClosureSchema`, `RegisterClosure`, `cashMovementSchema`, `CashMovement`, `registerDaySchema`, `RegisterDay`, `RegisterCloseInput`, `CashMovementInput`, `expectedInDrawer`, `registerDifference`, `MIN_REASON`, `differenceLabel` · usa: @/app/i18n, @/i18n/translate
- **transactionsAccess.ts** — Las cuentas que le tocan a quien mira: todas, o solo las que atendió el barbero. · `accountsFor`, `showsPeriodTotals` · usa: @/features/access
- **transactionsHome.tsx** — Al mirar todas las sucursales juntas se suma la de cada cuenta. · `transactionColumns`, `clientLabel`, `accountFlags`, `TransactionCellContext`, `transactionCells` · usa: @/app/i18n, @/features/calendar, @/features/customers
- **transactionsShared.tsx** — El estado de una cuenta, con su color y su icono. · `AccountStatusBadge`, `AccountLines` · piezas: Badge · usa: @/app/i18n
- **transactionsStyle.ts** — Un color y un icono por estado de cuenta: lo pendiente avisa, lo cobrado tranquiliza, lo anulado se apaga. · `STATUS_STYLE` · usa: @/icons/glyphs
- **types.ts** — Una «cuenta» es lo que se le cobra a alguien: cada cita es una y cada venta de mostrador es otra. · `accountStatusSchema`, `AccountStatus`, `accountLineSchema`, `AccountLine`, `accountPaymentSchema`, `AccountPayment`, `accountStepSchema`, `AccountStep`, `importedSaleSchema`, `ImportedSale`, `accountSchema`, `Account`, `customerAccountSchema`, `CustomerAccount`, `customerAccountsSchema`, `CustomerAccounts`, `transactionsSummarySchema`, `TransactionsSummary`, `transactionsResponseSchema`, `unpaidAccountsSchema`, `UnpaidAccounts`, `TransactionsResponse`, `TransactionsParams`, `ACCOUNT_STATUS_KEYS`, `ACCOUNT_STATUS_HINT_KEYS`, `METHOD_KEYS`, `ONLINE_METHOD_KEYS`, `REFUND_TO_KEYS`, `refundableOf`, `refundReasonSchema`, `RefundReason`, `refundParamsSchema`, `RefundParams`, `RefundInput` · usa: @/app/i18n, @/features/calendar
- **useTransactionsFilters.ts** — Hechas aquí o traídas de otro sistema. · `ALL`, `StatusFilter`, `AppointmentFilter`, `MethodFilter`, `ORIGINS`, `OriginFilter`, `useTransactionsFilters` · piezas: fromIsoDate, periodRange, toIsoDate · usa: @/features/calendar, @/features/period

### transactions/refund

- **RefundWhyFields.tsx** — El motivo, de una lista (o con palabras propias), y quién devuelve. · `RefundWhyFields` · piezas: Field, Input, Select, SelectContent, SelectItem, SelectTrigger, SelectValue · usa: @/app/i18n, @/lib/query
- **useRefundWhy.ts** — Por qué se devuelve y quién devuelve: lo comparten el panel de la cita y Transacciones. · `useRefundWhy`, `RefundWhy` · usa: @/app/i18n

### transactions/salesImport

- **SalesColumnsStep.tsx** — Qué columna es cada dato: llega adivinado, con un ejemplo del archivo y para qué sirve traerlo. · `SalesColumnsStep` · piezas: Alert, AlertDescription, Button, Field, PanelFooter, Select, SelectContent, SelectItem, SelectTrigger, SelectValue, Text · usa: @/app/i18n, @/i18n, @/lib/api
- **SalesFigures.tsx** — Las cifras de la revisión y del resumen, con los mismos nombres en los dos. · `SalesFigures` · piezas: PanelBox, Text · usa: @/app/i18n, @/i18n
- **SalesFileStep.tsx** — El primer paso: subir el archivo. · `SalesFileStep` · piezas: UploadProgress, UploadZone · usa: @/app/i18n, @/i18n, @/lib/api
- **SalesImportDrawer.tsx** — Traer las ventas de otro sistema: se sube el Excel o el CSV, se dice qué columna es cada dato, se decide qué… · `SalesImportDrawerProps`, `SalesImportDrawer` · piezas: Alert, AlertDescription, AlertTitle, DrawerShell, Stepper · usa: @/app/i18n, @/features/branches, @/icons/glyphs
- **SalesLoadStep.tsx** — La carga y su resumen. · `SalesLoadStep` · piezas: Alert, AlertDescription, Button, PanelFooter, Text, UploadProgress · usa: @/app/i18n, @/i18n, @/lib/import
- **SalesOptionsStep.tsx** — Lo que el archivo no resuelve solo: los clientes que no existen, las ventas sin celular y los nombres que no… · `SalesOptionsStep` · piezas: Alert, AlertDescription, Button, Field, PanelFooter, RadioCardGroup, SearchableSelect, Switch, Text · usa: @/app/i18n, @/i18n, @/lib/api
- **SalesReviewStep.tsx** — Qué va a pasar antes de guardar nada: cuántas entran, cuánto suman, cuáles no y por qué. · `SalesReviewStep` · piezas: Accordion, AccordionContent, AccordionItem, AccordionTrigger, Alert, AlertDescription, Button, PanelBox, PanelFooter, SkeletonPanel, Table, TableBody, TableCell, TableHead, TableHeader, TableRow, Text · usa: @/app/i18n, @/i18n, @/icons/glyphs, @/lib/api
- **salesColumns.ts** — Qué columna del archivo es cada dato de una venta y cómo se lee. · `SALES_FIELDS`, `SalesField`, `SalesColumnMap`, `REQUIRED_SALES_FIELDS`, `normalizeText`, `guessSalesColumns`, `DateOrder`, `SaleMoment`, `readMoment`, `guessDateOrder`, `readMoney`, `SalesRow`, `salesRowFrom`, `readMethod`
- **salesImportApi.ts** — Importar ventas de otro sistema, por pasos. · `SALES_IMPORT_CHUNK`, `SALES_IMPORT_MAX_MB`, `SALES_IMPORT_MAX_ROWS`, `SALES_IMPORT_ACCEPT`, `SalesDecisions`, `SalesImport`, `NameMatches`, `SalesMappingResult`, `SalesProblem`, `SalesSample`, `SalesReview`, `analyzeSales`, `saveSalesMapping`, `saveSalesDecisions`, `startSalesImport`, `importSalesChunk`, `useSalesReview`, `useRefreshSales` · llama: POST /transactions/import/analyze · usa: @/features/customers2, @/lib/api
- **salesImportLabels.ts** — Los nombres de cada dato y motivo de una importación de ventas. · `SALES_FIELD_KEYS`, `SALES_ENABLES_KEYS`, `SALES_PROBLEM_KEYS`, `columnMapOfSales`, `SalesImportStep`, `SALES_STEPS` · usa: @/app/i18n

## Lib · `src/lib`

Cliente de API, consultas y utilidades sin interfaz.

### api

- **attempts.ts** — Para lo que no se puede guardar dos veces (una venta, un movimiento de caja): cada envío lleva una clave únic… · `IDEMPOTENCY_HEADER`, `REPLAYED_HEADER`, `AttemptContext`, `newAttemptKey`, `AttemptStore`, `createAttempts`
- **client.ts** — Cliente HTTP mínimo y tipado sobre `fetch`. · `QueryParams`, `RequestOptions`, `ApiAuthBridge`, `ApiClientOptions`, `buildUrl`, `ApiClient`, `createApiClient`
- **env.ts** · `env`
- **errors.ts** — Un único tipo de error para todo lo que sale de la API. · `ApiErrorCode`, `ApiErrorShape`, `ApiError`, `isApiError`, `codeFromStatus`, `describeError`
- **index.ts** — Puente entre el cliente HTTP y la sesión. · `apiAuth`, `apiTransport`, `api`
- **pagination.ts** — Sobre de paginación que devuelve cualquier listado de la API. · `paginationMetaSchema`, `PaginationMeta`, `paginatedSchema`, `Paginated`, `PageParams`, `DEFAULT_PAGE_SIZE`
- **serverSession.ts** — La sesión firmada que piden las funciones que cuestan dinero (`/api/tts`, `/api/clipper`, `/api/narrative`, `… · `ServerScope`, `clearServerSession`, `serverToken`, `obtainStaffSession`, `ServerFetchOptions`, `serverFetch`

### booking

- **appearance.ts** — La marca por defecto, la que se ve con «Usar la apariencia general». · `bookingAppearanceSchema`, `BookingAppearance`, `BookingAppearanceMode`, `BookingAppearanceLocale`, `GENERAL_BOOKING_APPEARANCE`, `effectiveBookingAppearance`, `bookingThemeOverride`, `bookingLocale` · usa: @/i18n, @/themes
- **window.ts** — Hasta cuándo se reserva en línea: seis semanas mientras la barbería no elija otra cosa. · `DEFAULT_WINDOW_DAYS`, `WINDOW_DAY_OPTIONS`

- **cascadeAnimation.ts** — Shared cascade reveal for accordion content: each line comes in on its own, not the whole block at once. · `CASCADE_EASE`, `CASCADE_ITEM_DURATION`, `CASCADE_STAGGER`, `CASCADE_DELAY_CHILDREN`, `CASCADE_CONTENT_GAP`, `cascadeContainer`, `cascadeItem`, `cascadeItemSettleTime`
- **classScope.ts** — En la app de Vaho las clases salen tal cual. · `scopeClasses`, `unscopeClasses`
- **copyText.ts** — Copia al portapapeles; `false` si el navegador no deja (sin permiso o sin HTTPS). · `copyText`
- **csv.ts** — Filas a CSV, con la cabecera primero. · `toCsv`, `downloadCsv`
- **csvParse.ts** · `parseCsv`
- **errorReport.ts** — Lo que soporte necesita para encontrar el problema. · `errorReport`
- **formatLongDate.ts** — `format` de date-fns para una fecha dicha entera («martes 15 de septiembre»). · `formatLongDate`
- **letterShortcut.ts** — Si una letra suelta puede ser un atajo: nadie está escribiendo y no hay un diálogo, un menú o una lista abier… · `isLetterShortcut`
- **radioGroupKeys.ts** — Las flechas de un grupo de opciones (`role="radiogroup"` hecho a mano): ← → ↑ ↓ pasan a la opción vecina habi… · `moveInRadioGroup`
- **reorder.ts** — Returns a new array with the item at `from` moved to `to`. · `moveItem`, `moveItemById`
- **richText.ts** — HTML tal cual; texto plano, un párrafo por línea. · `isRichHtml`, `toRichHtml`, `normalizeLink`, `fillCodes`
- **sanitizeHtml.ts** — Whether the content is empty once markup is discounted. · `sanitizeHtml`, `isHtmlBlank`
- **tone.ts** — The app's accent palette, as five named tones. · `Tone`, `NEUTRAL_ACCENT`, `toneAccent`, `toneText`, `toneChip`, `toneSolid`, `toneWash`, `ToneGradientOptions`, `toneGradient`, `toneBar`, `toneBorder`, `toneSelected`, `TONE_CYCLE`, `toneForIndex`
- **useAnimatedValue.ts** · `useAnimatedValue`
- **useElementHeight.ts** — El alto de un elemento, medido en vivo. · `useElementHeight`
- **useElementWidth.ts** — El ancho de un elemento, medido en vivo (el gemelo de `useElementHeight`). · `useElementWidth`
- **useFillHeight.ts** · `useFillHeight`
- **useResetOnChange.ts** — Resets local state when the thing it belongs to changes. · `useResetOnChange`
- **useUrlState.ts** — Un valor de la URL: `null` (o el valor por defecto) lo quita para que el enlace quede corto. · `UrlValue`, `writeUrlParams`, `UrlState`, `useUrlState`
- **utils.ts** — «lunes 3» → «Lunes 3»: las fechas en español salen en minúscula. · `cn`, `capitalize` · usa: @/lib/classScope
- **xlsx.ts** — El archivo, listo para guardar: la cabecera primero y cada columna del ancho de lo que lleva. · `SheetRows`, `buildXlsx`, `downloadXlsx`
- **zip.ts** — Un `.zip` sin compresión (método "store"), para empaquetar descargas que ya vienen comprimidas, como PNG. · `ZipEntry`, `crc32`, `createZip`

### charts

- **spec.ts** — Lo que dice una gráfica, sin cómo se dibuja (ola F, decisión 3). · `ChartTone`, `ChartSeries`, `ChartSpec`

### chat

- **actions.ts** — Los motivos de un 👎. · `ChatFeedbackPayload`, `ChatActionsOptions`, `createChatActions`, `ChatActions`
- **agentFocus.ts** — De qué está hablando el agente cuando una pantalla lo abre con algo en la mano: una cita, un cliente. · `AgentFocus`, `agentFocus`, `withAgentFocus`
- **demoBackend.ts** — Respuestas de ejemplo mientras no hay un modelo detrás. · `DemoBackendOptions`, `createDemoBackend` · usa: @/lib/help
- **greeting.ts** — El saludo según la hora: buenos días hasta las 12, buenas tardes hasta las 19. · `greetingKey`
- **history.ts** — Las conversaciones por cuándo se tocaron: Hoy, Ayer, Últimos 7 días, Anteriores. · `ConversationGroupKey`, `ConversationGroup`, `groupConversations`
- **question.ts** — Con `ChatQuestion.multiple`, la respuesta une las opciones elegidas con esto. · `CHAT_MULTIPLE_SEPARATOR`, `splitMultipleAnswer`, `CHAT_QUANTITY_MARK`, `splitQuantity`, `withQuantity`
- **speech.ts** — Un reconocedor continuo con resultados parciales; `null` si el navegador no puede. · `isSpeechRecognitionSupported`, `createRecognizer`, `isSpeechSynthesisSupported`, `loadVoices`, `speak`, `browserVoice` · usa: @/lib/api
- **spokenText.ts** — Elige la voz con la que habla Clipper: del mismo idioma (mejor de la misma región), natural si la hay y, entr… · `VoiceLike`, `pickVoice`, `toSpeech`
- **store.ts** — Las conversaciones, en un solo sitio. · `ChatPersistence`, `ChatStoreOptions`, `createChatStore`, `ChatStore`
- **types.ts** — El modelo de una conversación con el agente. · `ChatRole`, `ChatSource`, `ChatQuestion`, `ChatQuestionChoice`, `ChatCard`, `ChatAction`, `ChatLink`, `ChatMessageStatus`, `ChatMessage`, `Conversation`, `ChatReply`, `ChatBackend`, `ChatState`
- **voiceSession.ts** — Los turnos de una conversación por voz, sin React ni navegador: escucha, entiende que la persona hizo una pau… · `VoiceStatus`, `VoiceSessionConfig`, `VoiceSessionState`, `VoiceSession`, `createVoiceSession`
- **voiceTypes.ts** — Lo que el modo voz necesita de quien escucha y habla: el navegador en la web, el teléfono en la app. · `Recognizer`, `RecognizerOptions`, `VoiceGender`, `SpeakOptions`, `VoiceEngine`

### clipper

- **toolCatalog.ts** — Las herramientas de Clipper: qué puede consultar y proponer, y quién. · `ClipperRole`, `ClipperToolSpec`, `CLIPPER_TOOLS`, `ClipperToolName`, `isClipperRole`, `toolsFor`

### comments

- **locate.ts** — «Botón «Guardar cambios»»: el elemento concreto bajo el clic, o el texto más cercano si no hay uno. · `describeElement`, `describeSection`, `describeModule`, `LocateOptions`, `locateCommentPoint`
- **scope.ts** — La reserva en línea y la plataforma guardan sus comentarios en la misma hoja. · `PLATFORM_CONTEXT_PREFIX`, `platformContextOf`, `isPlatformThread`, `isBookingThread`

### conditions

- **conditions.ts** — Filtros con condición: «Visitas es al menos 5 **y** (Sede es Centro **o** Etiquetas contiene cera)». · `CONDITION_OPERATORS`, `ConditionOperator`, `ConditionFieldType`, `OPERATORS_BY_TYPE`, `takesValue`, `MAX_CONDITIONS`, `ConditionValue`, `ConditionRule`, `ConditionSubgroup`, `ConditionGroup`, `EMPTY_CONDITIONS`, `isSubgroup`, `conditionGroupSchema`, `rulesOf`, `isRuleComplete`, `compactConditions`, `ConditionTypes`, `readConditions`, `parseConditions`, `ConditionDatum`, `matchesConditions`, `sameConditions` · usa: @/lib/search

### haptics

- **haptics.ts** — Los tokens de háptico de Vaho: el «sonido» táctil del sistema. · `HapticMoment`, `HapticToken`, `HAPTICS`

### help

- **answer.ts** — La respuesta que el chat de ayuda saca de un artículo. · `HelpAnswer`, `answerFromArticle`, `isConfidentAnswer`
- **groups.ts** — Los artículos de una sección repartidos en sus subgrupos, en el orden que declara el contenido. · `HelpArticleGroup`, `groupSectionArticles`
- **highlight.ts** — Parte un texto en tramos normales y tramos que coinciden con alguno de los términos (ya plegados), para pinta… · `HighlightPart`, `splitHighlights`
- **screens.ts** — La ruta del rediseño en su equivalente de producción; las demás pasan igual. · `toProductionRoute`, `screenMatches`, `articlesForScreen`
- **search.ts** — Distancia de edición con transposición (Damerau-Levenshtein, alineación óptima), acotada: en cuanto supera `m… · `editDistance`, `HelpSearchHit`, `HelpSearchCorrection`, `HelpSearchResult`, `HelpSearchOptions`, `searchHelpDetailed`, `searchHelp`
- **text.ts** — Sin tildes y en minúsculas: «Código» → «codigo». · `fold`, `slugify`, `tokenize`, `stems`
- **types.ts** — Lo que publica el repo del centro de ayuda (`centro-de-ayuda`, `dist/`). · `HelpStatus`, `HelpRole`, `HelpHeading`, `HelpArticleMeta`, `HelpSection`, `HelpIndex`, `HelpSearchDoc`

### holidays

- **colombia.ts** — Los festivos de Colombia de cualquier año, calculados (Ley 51 de 1983, «Ley Emiliani»): unos caen en su fecha… · `Holiday`, `easterSunday`, `colombianHolidays`, `colombianHolidayOn`
- **index.ts** — Los festivos del país de la sede («Colombia», «Estados Unidos»); otro país, ninguno por ahora. · `holidaysFor`, `holidayOn`
- **unitedStates.ts** · `unitedStatesHolidays`

### import

- **useChunkRun.ts** — Lo que hace falta saber de una importación para cargarla por tandas. · `ChunkedImport`, `ChunkRunSteps`, `ChunkRun`, `useChunkRun` · usa: @/lib/api

### number

- **parseNumber.ts** — `null` si no hay número todavía («», «-») o si no se entiende. · `parseNumber`
- **percent.ts** — Porcentaje entero de una parte, 0 sin base. · `pct`

### query

- **ErrorState.tsx** — Estado de error uniforme: título y descripción humanos más reintento. · `ErrorStateProps`, `ErrorState` · piezas: Button · usa: @/icons/glyphs, @/lib/api, @/lib/utils
- **QueryBoundary.tsx** — El patrón único de carga → error → vacío → datos. · `QueryBoundaryProps`, `QueryBoundary` · piezas: EmptyState, LoadingRegion, SkeletonFor, SkeletonText
- **queryClient.ts** — Política global de caché y reintentos: `queryPolicy.ts`, la misma que usa la app móvil. · `createQueryClient`, `queryClient` · usa: @/lib/api
- **queryPolicy.ts** — Cuánto vale lo guardado y qué se reintenta, igual en la web y en la app móvil. · `STALE_MS`, `CACHE_MS`, `shouldRetry`, `retryDelayMs` · usa: @/lib/api
- **toastError.ts** — El aviso de que una acción falló, con el título y la explicación del error: `onError: toastError`. · `toastError` · usa: @/lib/api
- **useServerList.ts** — Lo que pide cada tramo, con los nombres del contrato de la API. · `ListRequest`, `UseServerListOptions`, `ServerList`, `useServerList` · usa: @/hooks/useDebouncedValue, @/lib/api

### search

- **personSearch.ts** — Buscar a una persona —cliente, barbero, usuario— como se pregunta en el mostrador: por su nombre, por su celu… · `SearchablePerson`, `normalizeSearch`, `matchesSearchText`, `matchesPerson`, `personSearchText`
- **textSearch.ts** — Un buscador de texto en memoria: raíces de palabras, sinónimos, principio de palabra, errores al teclear y pe… · `TextDoc`, `TextHit`, `TextQuery`, `TextResult`, `MIN_RELATIVE`, `TextIndex`, `createTextIndex`, `createTextIndexInSlices`, `breathe`, `bestPassage`
- **textStem.ts** — Las palabras de un texto, sin tildes ni signos; `ThemaTabs` da también «thema» y «tabs». · `stem`, `wordsOf`, `editDistance`

### time

- **zoned.ts** — La hora de pared en esa zona para un instante: «AAAA-MM-DDTHH:mm». · `wallClock`, `offsetMinutes`, `instantOf`, `offsetLabel`, `isTimeZone`

### viewport

- **compact.ts** — El corte de la pantalla chica: por debajo de 1024 px la web usa las mismas soluciones que la app de iOS y And… · `COMPACT_MAX_WIDTH`, `COMPACT_QUERY`, `WIDE_QUERY`, `useCompactViewport`, `isCompactViewport` · usa: @/hooks/useMediaQuery

## Hooks · `src/hooks`

Hooks compartidos entre dominios.

- **useAnchorOffset.ts** — Marks the element a floating rail should line up with. · `ANCHOR_ATTRIBUTE`, `AnchorOffset`, `useAnchorOffset`
- **useAutosave.ts** — Autosave status for a document that persists itself on every change. · `AutosaveStatus`, `AutosaveState`, `useAutosave`
- **useClickOutside.ts** — Calls `onClose` when a press lands outside `ref`. · `useClickOutside`
- **useDebouncedValue.ts** — Retrasa el valor devuelto hasta que pase `delayMs` sin que `value` cambie. · `useDebouncedValue`
- **useDragReorder.ts** · `useDragReorder`
- **useDragScroll.ts** — Una tira que se desliza de lado también con ratón. · `useDragScroll`
- **useDraggablePosition.ts** — Lets a `position: fixed` card be picked up by a grip and dropped anywhere on screen, falling back to its own… · `DraggablePosition`, `useDraggablePosition`
- **useFoldToFit.ts** — Cuántos pasos hay que plegar una fila para que quepa en una línea: 0 es entera y `steps`, plegada del todo. · `useFoldToFit`
- **useKeyboardScroll.ts** — Deja recorrer con el teclado una zona con desplazamiento que no tiene nada enfocable dentro (un texto largo,… · `useKeyboardScroll`
- **useMediaQuery.ts** — Si la ventana cumple una media query (`"(max-width: 767px)"`), y se actualiza al cambiar de tamaño. · `useMediaQuery`
- **useReducedMotion.ts** — `true` cuando el sistema pide menos movimiento. · `useReducedMotion`
- **useReveal.ts** — Marca el elemento con `data-revealed="true"` la primera vez que entra en pantalla, para que la clase `reveal`… · `useReveal`
- **useRootFontScale.ts** — Cuánto agrandó la letra quien usa el navegador: 1 es la normal; 1,3, un 30 % más. · `useRootFontScale`
- **useScrollbarGutter.ts** — Width the scrollbar takes from a scrolling element, in px — 0 when it isn't scrolling or the platform uses ov… · `useScrollbarGutter`
- **useTapTooltip.ts** — Un globo que también se abre con el dedo. · `TapTooltip`, `useTapTooltip`
- **useTilt.ts** — Inclina el elemento hacia el puntero (rotateX/rotateY con perspectiva). · `useTilt`

## Config · `src/config`

Configuración de la aplicación.

- **navigation.ts** · `NavItemConfig`, `navigationConfig` · usa: @/icons/glyphs

## Mocks · `src/mocks`

MSW: implementa docs/API_CONTRACT.md.

### auth

- **accountHandlers.ts** — La agenda en iCalendar: hoy y las dos semanas que siguen, sin el celular de nadie. · `patchAccount`, `calendarFile`, `accountHandlers`
- **accountState.ts** — Lo que cada cuenta guarda para sí, además de su ficha: no es de la barbería ni del navegador. · `MockAccountState`, `MockPassword`, `MockAccountsState`, `emptyAccounts`
- **companies.ts** — La empresa a la que entró, si no es la de la demo: su plan manda sobre el de esta. · `MockAccountCompany`, `companiesOf`, `chosenCompany`

### booking

- **alternatives.ts** — Qué servicios cubre cada habilidad. · `SKILL_SERVICES`, `Alternative`, `alternatives`, `earliest`, `WaitlistWindow`, `joinWaitlist`
- **dispatch.ts** — El outbox de la app y la cola de WhatsApp del servidor (`/api/whatsapp/queue`, ver server/whatsapp/queue). · `WhatsAppPayload`, `QueueRequest`, `QueueView`, `EnqueueResult`, `Queue`, `httpQueue`, `payloadOf`, `SyncCounts`, `syncOutbox`, `messagesOf` · usa: @/features/legal, @/lib/api
- **funnel.ts** — El embudo de la reserva en línea: cada vez que alguien llega a un paso se guarda un evento anónimo (sesión, p… · `FUNNEL_STEPS`, `FunnelStep`, `recordEvent`, `sessionsBySource`, `funnelSummary`
- **giftCards.ts** — Tarjetas de regalo: se compran con tarjeta para alguien (llega su código por WhatsApp) y se usan al pagar una… · `DEMO_GIFT_CODE`, `findGiftCard`, `createGiftCard`, `spendGiftCard`, `sendGiftCard`
- **handlers.ts** — Para las pruebas: cada prueba empieza sin intentos acumulados. · `resetBookingLimits`, `bookingHandlers`, `bookingServiceName` · usa: @/features/booking, @/features/payments, @/lib/time
- **logic.ts** — Los barberos que el cliente puede elegir en una sucursal, en el orden del calendario. · `bookingRules`, `tipOptions`, `bookableBarbers`, `barberPrice`, `publicServicesIn`, `serviceName`, `durationOf`, `branchHoursToday`, `shop`, `cardFeeRule`, `catalog`, `isClosed`, `barberFree`, `restrictedOnline`, `lastBookableDay`, `onlinePrice`, `availability`, `clientByPhone`, `isBlockedPhone`, `customerOf`, `depositAmount`, `loyaltyOf`, `redeemLoyalty`, `cardsOf`, `saveCard`, `updateCard`, `removeCard`, `bookedOf`, `reservationView`, `myAppointments`, `findReservationLine`, `visitSuggestion`, `branchDetail`, `reservationTaxPercent` · usa: @/features/booking, @/features/branches, @/features/legal, @/features/services, @/features/settings, @/lib/booking
- **packages.ts** — Paquetes prepagados: la barbería los ofrece en Ajustes (N visitas de un servicio con descuento y vencimiento)… · `PackageOffer`, `packageOffers`, `activePackages`, `buyPackage`, `spendPackages`
- **recurring.ts** — Dejar una cita fija («cada 3 semanas»): las próximas con el mismo barbero y a la misma hora. · `REPEAT_WEEKS`, `RepeatWeeks`, `MAX_REPEATS`, `repeatAppointment`
- **reminders.ts** — Los recordatorios que además salen por SMS o por correo: a las horas marcadas y si el canal sigue encendido. · `extraReminders`, `reminderPlan`, `scheduleMessages`, `cancelMessages`, `rescheduleMessages`, `offerFreedSlot`, `passExpiredOffers`, `openOfferOf`, `newConfirmToken` · usa: @/features/calendar
- **replies.ts** — Las respuestas de los clientes por WhatsApp, aplicadas a la cita y a su ficha. · `InboxEvent`, `applyReply`, `repliesOf`
- **reviews.ts** — Todas las reseñas de un barbero, de la más nueva a la más vieja. · `reviewsOf`, `ratingOf`, `reviewOfAppointment`, `addReview`
- **settlement.ts** · `SettlementInput`, `settlementsOf` · usa: @/features/booking
- **state.ts** — Lo que la reserva en línea guarda además de las citas (que viven en la agenda, `db.calendar.appointments`, co… · `MockBookingLine`, `MockReservation`, `MockSavedCard`, `MockInboundReply`, `MockOutboxMessage`, `MockReview`, `MockRecovery`, `MockGiftCard`, `MockFunnelEvent`, `MockOwnedPackage`, `MockPersonalCoupon`, `MockBookingState`, `emptyBooking`, `DEMO_PHONES`, `DEMO_GUESTS`, `DEMO_GUESTS_CLIENT`, `DEMO_CARDS`, `BLOCKED_PHONE`, `DEMO_OTP` · usa: @/features/customers2

- **browser.ts** — Service worker para el navegador; se arranca desde `main.tsx` cuando `env.useMocks`. · `worker`
- **catalogBranches.ts** — En qué sucursales queda activo un servicio o producto al guardarlo. · `ChangedBranches`, `changedBranches`
- **catalogPrices.ts** — El precio de un servicio en una sucursal: el suyo de esa sucursal o el general. · `servicePriceIn`, `productPriceIn`, `barberServicePrice`, `withBranchPrice`
- **db.ts** — El rol en la barbería y la ficha de equipo de quien entra: con ellos el servidor recorta lo que ve. · `MockUserStatus`, `MockUserRole`, `MockUser`, `MockAuthProvider`, `MockAccount`, `MockTeamRole`, `seededRandom`, `seedUsers`, `ACCOUNTS`, `MockBranding`, `MockCalendarState`, `MockTeamState`, `MockGoal`, `MockExpensePayment`, `MockKnownDevice`, `MockSecurityEvent`, `MockSecurityState`, `MockDb`, `createDb`, `db`, `allAccounts`, `accountById`
- **handlers.ts** — Código por SMS del backend simulado; en producción cada envío genera uno distinto. · `OTP_CODE`, `MAX_LOGIN_FAILURES`, `handlers` · usa: @/features/legal, @/lib/search
- **idempotency.ts** — Envuelve un manejador: sin clave en la petición, funciona como siempre. · `idempotent` · usa: @/lib/api
- **latency.ts** — Cuánto tarda cada respuesta del backend simulado. · `DEV_LATENCY_CAP_MS`, `latencyCap`, `mockLatency`
- **media.ts** — El retrato de cada persona del equipo. · `TEAM_PHOTOS`, `galleryFor`, `REFERENCE_PHOTO_NOTE`, `referencePhotosFor`, `SERVICE_PHOTOS`, `PRODUCT_PHOTOS`, `PRODUCT_GALLERIES`, `clientPhoto`, `userPhoto`, `ACCOUNT_PHOTOS`, `imageOrNull`
- **metrics.ts** — Lo que el tablero sabe de un servicio o producto. · `CatalogItem`, `ALL_BRANCHES`, `branchesOf`, `barbersOfBranch`, `resolveMetricsBarber`, `daysOf`, `sum`, `round2`, `Appointment`, `DayRecord`, `dayRecord`, `PeriodTotals`, `totalsOf`, `countBy`, `daypartOf`, `MetricsQuery`, `SimulatedPeriod`, `simulatePeriod`, `periodOf`, `previousOf`, `buildBusinessMetrics` · piezas: fromIsoDate, periodRange, previousPeriodRange, toIsoDate · usa: @/features/metrics
- **metricsTabs.ts** · `buildCustomersMetrics`, `buildBarbersMetrics`, `buildMarketingMetrics`, `buildInsightsMetrics` · piezas: periodRange, toIsoDate · usa: @/features/branches, @/features/metrics
- **places.ts** · `placesHandlers` · piezas: PHONE_COUNTRIES
- **random.ts** — Generador pseudoaleatorio con semilla (mulberry32): la misma semilla, la misma serie. · `seededRandom`
- **sampleData.ts** — Los datos de ejemplo de la demo (reseñas de barberos, el embudo de la reserva) se ven solo mientras esto esté… · `sampleDataOn`
- **server.ts** — Servidor para Vitest (Node/jsdom); ver `src/test/setup.ts`. · `server`
- **session.ts** — Quién llama, visto por el servidor: la cuenta de la sesión con su rol en la barbería y su ficha de equipo. · `MockSession`, `sessionOf`, `isManager`, `isBarber`, `allows`, `unauthorized`, `forbidden`, `hasStepUp`, `stepUpRequired`

### calendar

- **account.ts** — La cuenta de una cita, igual para el cobro de la agenda y para Transacciones: lo que vale (con el impuesto de… · `AppointmentAccount`, `barberServicePrice`, `appointmentAccount` · usa: @/features/branches
- **checkoutExtras.ts** — Lo que el cobro de la caja trae además de la cuenta: un descuento, la tarjeta de regalo con que paga (o una q… · `CheckoutPartMethod`, `CheckoutPart`, `CheckoutExtras`, `discountOf`, `parseExtras`, `splitOfParts`
- **checkoutWallet.ts** — Pagar en la caja con lo que el cliente tiene a su favor (Clientes › Fidelidad): su saldo, una sesión de un pa… · `UsedWallet`, `walletTotal`, `parseWallet`, `spendWallet`, `walletOfPayment`, `walletOfPaymentTotal`, `restoreWallet`
- **dayIndex.ts** — Las citas de un día de una sucursal, en el orden de la agenda. · `appointmentsOfDay`, `noteAppended`, `isSeededDay`
- **deposits.ts** · `depositHandlers`
- **handlers.ts** — Las franjas de una persona un día concreto: el plan que rige (con su ciclo) o su horario fijo, la excepción d… · `hoursOn`, `barbersIn`, `appointmentsOn`, `peekAppointmentsOn`, `RHYTHM_WEEKS`, `rhythmOf`, `blocksOn`, `clashMessage`, `resourceMessage`, `occupancyFor`, `catalogServices`, `calendarHandlers`, `workingClock` · usa: @/features/booking, @/features/branches, @/features/calendar, @/features/team
- **openDay.ts** — El primer día, a `days` días de hoy o después, en que la sede abre y tiene citas por atender («AAAA-MM-DD»). · `openDayFrom`
- **payments.ts** — La espera del datáfono, si alguno de los cobros pasa por uno. · `waitForTerminal`, `isCardDeclined`, `terminalProblem`, `paymentHandlers`
- **refunds.ts** — Lo que se elige al devolver: el motivo y quién devuelve (docs/API_CONTRACT.md, «Transacciones › Devolver»). · `MockRefundReason`, `REFUND_REASONS`, `refundGivers`, `refundReference`
- **risk.ts** — Riesgo de que el cliente no venga (docs/API_CONTRACT.md, «Calendario»). · `RiskReason`, `NoShowRisk`, `noShowRisk`, `noAnswerOf`, `withRisk`
- **scope.ts** — La ficha del barbero que llama, o `null` si no es barbero (dueño, administrador, recepción). · `barberOf`, `ownClientIds`, `redactClient`, `ownAppointments`, `ownBlocks`
- **seed.ts** — Los datos del calendario del backend simulado: el equipo con su horario, los clientes, el catálogo y una agen… · `MockWorkingRange`, `MockBarber`, `MockClientType`, `MockNoteKind`, `MockClientNote`, `MockConductReason`, `MockConductReport`, `MockClient`, `MockService`, `MockProduct`, `MockAppointmentStatus`, `isClosedStatus`, `MockAppointmentSource`, `MockRepeatRule`, `MockPaymentMethod`, `MockHistoryEntry`, `MockPayment`, `MockVoidedPayment`, `MockRefund`, `MockOnlineSettlement`, `MockDepositRequest`, `MockAppointment`, `MockBlockCategory`, `MockBlockRepeat`, `MockBlockDay`, `MockTimeBlock`, `MockWaitlistEntry`, `MockSale`, `SERVICES`, `PRODUCTS`, `WALK_IN_CLIENT`, `seedClients`, `dateKey`, `localIso`, `parseClock`, `clockOf`, `MockUtm`, `SeedDayOptions`, `seedDay`, `seedWaitlist`, `seedBlocks`, `blockAppliesOn`, `blockOn`
- **split.ts** — La cuenta como está en la caja, con lo que se haya cambiado antes de separar. · `BillDraft`, `SplitMove`, `SplitProblem`, `SplitOptions`, `splitAppointment`

### customers

- **book.ts** — `promo`: cómo responde a las promociones, si quien llama ya lo calculó (la lista sí; el resto no lo necesita). · `BookRestriction`, `bookClients`, `BookRow`, `rowOf`, `ledgerOf`, `barbersList`, `bookHandlers` · usa: @/features/customers, @/features/customers2
- **escalation.ts** — La escalada de la barbería: cuándo pasa un cliente de «Tarde» a «Se está yendo» y a «Perdido», tal como la de… · `shopEscalation` · usa: @/features/customers
- **followUpGrant.ts** — Lo que el seguimiento le deja al cliente al escribirle, para que la caja lo cobre sola: el servicio de regalo… · `GIFT_DAYS`, `FollowUpGrant`, `grantOf`, `applyGrant` · usa: @/features/customers
- **followUps.ts** — El momento abierto de cada cliente (cumpleaños, aniversario…), para filtrar la lista de Clientes: el mismo ca… · `openMomentsAt`, `openRecoveryAt`, `complaintClientsAt`, `CallOutcome`, `MockFollowUpCase`, `MockFollowUpContact`, `MockFollowUpBatch`, `MockFollowUpState`, `followUpRules`, `contactsOf`, `caseOf`, `followUpHandlers`, `campaignTouchIndex`, `automationTouchesOf`, `touchesOf`, `promoResponseOf` · usa: @/features/customers, @/features/customers2, @/features/legal
- **guestVisits.ts** — Los invitados con sus citas, de la más nueva a la más vieja; `visits` cuenta solo las atendidas. · `MockGuestVisit`, `MockGuestView`, `guestViews`
- **guests.ts** · `guestHandlers` · usa: @/features/customers
- **handlers.ts** — Por cliente, los barberos con los que tiene una cita viva en la agenda real del último año (o por venir). · `profileOf`, `findClient`, `barberName`, `AgendaBarbers`, `agendaBarbers`, `customerSummary`, `isOwnClient`, `detail`, `detailFor`, `saveProfile`, `phoneKey`, `findByPhone`, `customersHandlers` · usa: @/features/customers
- **import.ts** · `customerImportHandlers` · piezas: PHONE_COUNTRIES · usa: @/features/customers, @/features/settings
- **importRows.ts** — Qué pasa con cada fila de una importación, sin guardar nada. · `InvalidReason`, `ParsedRow`, `hasPrefix`, `withPrefix`, `columnMapOf`, `parseRows` · piezas: PHONE_COUNTRIES · usa: @/features/customers
- **importSheet.ts** — Leer y escribir hojas de cálculo, como lo hace el servidor: .xlsx, .xls y .csv. · `MAX_IMPORT_ROWS`, `Sheet`, `readSheet`, `writeSheet` · usa: @/lib/csvParse
- **importStore.ts** · `saveSheet`, `sheetOf`, `dropSheet`
- **loyalty.ts** — El último corte, para la ficha y el panel de la cita («fade bajo, 1 a los lados»). · `MAX_CUT_PHOTOS`, `cutsOf`, `lastCutOf`, `normalizeTag`, `tagCatalog`, `referralCodeOf`, `referrerByCode`, `ReferralRules`, `referralRules`, `linkReferral`, `rewardReferral`, `referralSummary`, `isCustomerSource`, `loyaltyHandlers` · usa: @/features/booking
- **messageDemo.ts** — Los avisos de demostración de Alejandro García (`cli_029`): uno por cada canal y cada final posible (entregad… · `DEMO_CLIENT`, `demoOutboxOf`
- **messageLog.ts** — Lo que salió o se intentó, del más nuevo al más viejo. · `messagesOfClient`, `messageView`, `branchOf`, `messageLogHandlers`
- **pastAccounts.ts** — La cita cobrada de una visita de antes, por su id; `undefined` si no es una de ellas. · `pastAppointment`, `findPastAppointment`, `savePastAppointment`, `findPastByReceipt`
- **payments.ts** · `customerAccounts`, `customerPaymentsHandlers`
- **portfolio.ts** · `portfolioOf`, `portfolioHandlers` · usa: @/features/customers
- **privacy.ts** — El plazo para responder según el país de la sede del cliente: Colombia 10 días hábiles para consultas (ver, e… · `dueDateOf`, `logPrivacyRequest`, `exportOf`, `eraseClient`, `privacyHandlers` · usa: @/features/legal
- **promoCap.ts** — La promoción más cercana a `at` (antes o después) a menos de 30 días, si la hay. · `PROMO_CAP_DAYS`, `promoNear`
- **relationship.ts** · `relationshipOf`, `relationshipHandlers` · usa: @/features/legal
- **retention.ts** — El camino por etapas de un grupo de clientes con visitas: cuántos llegaron a cada una y quiénes se quedaron a… · `funnelFor`, `ValueTier`, `VALUE_TIERS`, `RetentionFilters`, `RetentionOptions`, `retentionReport`, `retentionHandlers` · usa: @/features/customers
- **rhythm.ts** — Cuándo le toca y los huecos que se le pueden ofrecer (con su barbero si puede). · `nextVisitOf`, `reactivationCandidates`, `rhythmHandlers` · usa: @/features/customers, @/features/legal
- **satisfaction.ts** — El tema que menciona un comentario real y en qué tono, por sus palabras. · `themesOfComment`, `surveySettings`, `satisfactionReport`, `experienceIndex`, `satisfactionHandlers` · usa: @/features/customers2
- **seed.ts** — Los clientes del backend simulado. · `MockSegment`, `MockGuest`, `MockCustomerProfile`, `CUSTOMER_SOURCES`, `MockCustomerSource`, `MockPrivacyRequest`, `MockLegacyCutFormula`, `MockServiceFormula`, `MockCutFormula`, `MockCutRecord`, `MockReferral`, `MockCustomerImport`, `MockCustomersState`, `MockGroupFilters`, `MockCustomerGroup`, `MockCampaign`, `MockCampaignOutcome`, `emptyCustomers`, `hashOf`, `deriveProfile`, `lifecycleOf`, `MockCustomerAppointment`, `MockCustomerPayment`, `MockCustomerProduct`, `ticketOf`, `historyOf`, `paymentsOf`, `productsOf` · usa: @/features/legal, @/lib/conditions
- **visitLedger.ts** — El historial de visitas de cada cliente para «Clientes 2» (docs/CLIENTES_REDISENO.md §6). · `LedgerVisit`, `PaidMeans`, `paidWithOf`, `SEEDED_ID`, `branchBarbers`, `ledgerBranchOf`, `visitLedgerOf` · usa: @/features/customers

### expenses

- **chair.ts** · `chairExpensesIn`
- **handlers.ts** · `expensesHandlers`
- **payables.ts** — Los vencimientos del mes de una sede, con su pago si ya se hizo. · `payablesOf`, `payableHandlers` · usa: @/features/expenses
- **seed.ts** — Las categorías por defecto: la base del estado de resultados y de los presupuestos. · `MockExpenseKind`, `MockExpenseFrequency`, `EXPENSE_CATEGORY_IDS`, `MockExpenseCategory`, `EXPENSE_PAYMENT_METHODS`, `MockExpensePaymentMethod`, `MockExpenseAttachment`, `MockExpenseCustomCategory`, `MockExpense`, `MockSupplier`, `seedSuppliers`, `expenseDate`, `fixedActiveIn`, `seedExpenses`, `seedExpensePayments` · usa: @/features/expenses
- **suppliers.ts** — El proveedor de un gasto: el que tiene guardado o, si no, el de su mismo nombre. · `supplierIdOf`, `suppliersWithStats`, `supplierHandlers`

### frontDesk

- **demoQueue.ts** · `enableDemoQueue`, `seedDemoQueue`
- **estimate.ts** — La espera de cada persona que sigue en la fila, en su orden. · `QueueEstimate`, `estimateQueue`, `estimateIfJoined`
- **handlers.ts** — Para las pruebas: cada una empieza sin consultas acumuladas. · `resetKioskLimits`, `frontDeskHandlers` · usa: @/features/legal
- **state.ts** — Una tablet de recepción atada a una sede. · `MockKioskDevice`, `MockQueueStatus`, `MockQueueEntry`, `MockFrontDeskState`, `emptyFrontDesk`

### inventory

- **handlers.ts** · `inventoryHandlers`
- **state.ts** — El estado del inventario ligero; la lógica está en `stock.ts`. · `MockStockReason`, `MockStockMovement`, `MockInventoryState`, `emptyInventory`
- **stock.ts** — Lo que hay: lo guardado o, la primera vez, una cifra fija por sucursal y producto (alguno bajo o agotado, par… · `stockLevel`, `stockStatus`, `setMin`, `moveStock`, `syncAppointmentStock`, `releaseAppointmentStock`, `soldByProduct`

### legal

- **handlers.ts** · `MockLegalAcceptance`, `legalHandlers` · usa: @/features/legal

### marketing

- **automations.ts** — Al cobrar una cita: programa las gracias (si es la primera visita) y el pedido de reseña, si están encendidos. · `AutomationRules`, `automationRules`, `onVisitPaid`, `reviewAskedRecently`, `askForReview`, `runBirthdays` · usa: @/features/legal
- **campaignResults.ts** — Lo que dejó cada campaña, persona por persona y día por día (docs/API_CONTRACT.md, «Clientes › Grupos y campa… · `RESULT_WINDOW_DAYS`, `RecipientMessage`, `CampaignRecipient`, `CampaignPhase`, `rhythmAt`, `recipientsOf`, `phaseOf`, `resultsOf`, `daysOf`, `storedCampaigns`, `RateRow`, `insightsOf` · usa: @/features/customers
- **campaigns.ts** — Los filtros como llegan, limpios: lo que no se reconoce queda vacío. · `filtersFrom`, `audienceOf`, `ExclusionReason`, `renderBody`, `campaignHandlers` · usa: @/features/booking, @/features/customers, @/features/customers2, @/features/legal, @/features/marketing, @/lib/conditions
- **coupons.ts** — Los cupones de la barbería (docs/API_CONTRACT.md, «Configuración › Cupones»): los crea el dueño en Configurac… · `MockCouponRedemption`, `toPromo`, `coupons`, `personalCouponsOf`, `issuePersonalCoupon`, `usesOf`, `CouponCheck`, `checkCoupon`, `redeemCoupon`, `welcomeCoupon`, `COUPON_PROBLEMS`, `couponHandlers` · usa: @/features/booking

### messages

- **handlers.ts** — Todo SMS dice cómo dejar de recibirlos (CTIA): STOP y BAJA funcionan en cualquier idioma. · `SMS_FOOTER`, `withSmsFooter`, `messagesHandlers`
- **messaging.ts** — Para las pruebas: sin esperas pendientes. · `SMS_PACKAGES`, `smsBalance`, `hasSmsBalance`, `NO_SMS_BALANCE`, `addSmsPackage`, `messagingHandlers`, `resetTestWait` · usa: @/features/branches, @/features/messaging, @/lib/search

### notifications

- **handlers.ts** — Los avisos de una sucursal para ese rol (y, si es barbero, solo los suyos), más los de seguridad de la cuenta. · `NotificationKind`, `MockNotification`, `notificationsFor`, `notificationsHandlers` · usa: @/features/settings

### onboarding

- **handlers.ts** · `onboardingOf`, `onboardingHandlers`
- **starter.ts** — La barbería que nace con el registro (docs/API_CONTRACT.md, «Registro»): no arranca vacía ni con lo de Estado… · `SignupInput`, `StarterSummary`, `phoneTaken`, `emailTaken`, `startBarbershop` · usa: @/features/branches, @/features/settings

### payroll

- **allBranches.ts** · `BranchPayrollRow`, `mergeBranches`
- **barber.ts** — El estado de cuenta de la renta: ciclo por ciclo, lo que guardó la barbería, la renta, lo pagado y el saldo q… · `rentStatement`, `incomeCertificate`, `goalProgress`, `barberPayHandlers`
- **compute.ts** — El cálculo de la nómina, sin HTTP. · `Rule`, `Payout`, `commissionSettings`, `cycleSettings`, `payoutOf`, `ruleOf`, `rateOf`, `paysByScale`, `tipPoolSettings`, `applyTipPool`, `cycleWindow`, `cycleLedgerFor`, `loanInstallmentsIn`, `PayrollExtras`, `payrollOf` · usa: @/features/customers, @/features/payroll
- **handlers.ts** — Las ventas de mostrador de la sucursal en el rango (comisiona quien vendió). · `salesIn`, `periodPayroll`, `payrollHandlers`
- **outlook.ts** — `null` si no va por comisión o el periodo ya terminó. · `MockOutlook`, `outlookOf` · usa: @/features/payroll
- **state.ts** — El bono suma; el descuento, el adelanto y el faltante de caja restan. · `MockAdjustmentKind`, `MockPayrollAdjustment`, `MockLoan`, `MockRunStatus`, `MockPayrollRun`, `MockPayrollHistoryEntry`, `MockRentPayment`, `MockPayDispute`, `MockMemberGoal`, `MockPayrollState`, `emptyPayroll`

### products

- **handlers.ts** · `productsHandlers`
- **seed.ts** — El catálogo de productos del backend simulado. · `MockProductVisibility`, `MockProductCategory`, `MockCatalogProduct`, `MockProductsState`, `UNCATEGORIZED_PRODUCT_ID`, `seedProducts`

### register

- **handlers.ts** — Lo que debió moverse en la caja ese día (o desde el cierre del turno anterior, `since`), por medio de pago. · `RegisterExpected`, `expectedOf`, `registerHandlers` · usa: @/features/transactions
- **state.ts** — Un cierre de caja: lo que se contó frente a lo que debía haber. · `MockRegisterClosure`, `MockCashMovement`, `MockRegisterState`, `emptyRegister`

### reports

- **goals.ts** — Cómo va la meta: lo ingresado, la proyección al ritmo actual y lo que falta por día. · `goalProgress`, `goalHandlers`
- **income.ts** — El mes de una sucursal hasta hoy (o completo si ya pasó). · `PAYMENTS_PER_YEAR`, `incomeStatement`, `incomeHandlers`
- **menu.ts** · `Quadrant`, `menuEngineering`, `menuHandlers`
- **week.ts** · `weekFacts`, `weekHandlers`

### review

- **checks.ts** — Lo raro de una nómina antes de aprobarla. · `Severity`, `Finding`, `payrollReview`, `registerReview`, `reviewHandlers`

### services

- **handlers.ts** · `servicesHandlers` · usa: @/features/services
- **seed.ts** — El catálogo de servicios del backend simulado. · `MockServiceKind`, `MockVisibility`, `MockPrepPosition`, `MockServiceCategory`, `MockCatalogService`, `MockServiceResource`, `MockServicesState`, `seedResources`, `UNCATEGORIZED_ID`, `seedServices` · usa: @/features/services

### settings

- **branchRules.ts** — La zona de la sucursal (Configuración › Sucursales), o la del negocio si no tiene. · `branchOf`, `branchCurrency`, `branchTimeZone`, `branchHours`, `startInstant`, `branchNow`, `branchCountry`, `branchSendPlace`, `promoWindowOf`, `consentProof`, `branchTaxPercent`, `catalogTaxRate`, `isCatalogTax`, `taxInclusive`, `itemTaxPercent`, `TaxableAccount`, `accountTaxPercent`, `branchOnlineMethods` · usa: @/features/branches, @/features/legal, @/features/settings, @/lib/time
- **handlers.ts** · `settingsHandlers` · usa: @/features/booking, @/features/branches, @/features/settings
- **plan.ts** — Lo guardado antes de poder tener varias tarjetas: la única que había queda como la predeterminada. · `withMethods`, `startPlan`, `planHandlers` · usa: @/features/plans, @/features/settings
- **sections.ts** — El ajuste que manda en esa sede: lo suyo sobre lo del negocio. · `canDifferByBranch`, `sectionOf`, `branchesWithOwn`, `setOwnSection`
- **seed.ts** — La configuración del backend simulado. · `MockSettingsSection`, `SEED_DEVICES`, `upgradeDevices`, `MockSettingsList`, `MockListItem`, `MockSettingsState`, `DEFAULT_POLICY`, `upgradeSettings`, `seedSettings` · usa: @/features/branches, @/lib/booking

### team

- **bankOptions.ts** · `SKILLS`, `bankOptionHandlers` · usa: @/features/legal
- **barberHome.ts** — Sus clientes a los que les toca volver, en riesgo o perdidos, del más atrasado al menos. · `reputationOf`, `dueClientsOf`, `reviewCandidatesOf`, `barberHomeHandlers` · usa: @/features/customers
- **careers.ts** — Cómo va un barbero hacia el nivel que sigue: lo que lleva en 90 días frente a lo que pide ese nivel. · `levelProgress`, `careerHandlers`
- **handlers.ts** — Una franja de trabajo válida (entrada antes que salida, descansos dentro y sin pisarse), o `null`. · `validateProfile`, `validateRange`, `canEditHours`, `actorOf`, `weekDays`, `buildMember`, `addMember`, `teamHandlers` · usa: @/features/payroll, @/features/team
- **memberAccess.ts** — Si quien llama gestiona a alguien de ese rol (crear, editar, desactivar, recordar). · `managesMember`, `SELF_EDITABLE`, `RENTER_SELF_EDITABLE`, `maskAccount`, `isMaskedAccount`, `withMaskedBank`, `redactFor`
- **memberActions.ts** · `memberActionHandlers`
- **operationsState.ts** — Una entrada y su salida (`null` mientras sigue en turno). · `MockTimeEntry`, `MockShiftRequestStatus`, `MockShiftRequest`, `MockPayoutChange`
- **payoutSchedule.ts** — Aplica los cambios programados cuya fecha ya llegó. · `applyDuePayoutChanges`, `memberAt`, `ownProfiles`, `liveTeamRole`, `liveUser`
- **pricing.ts** — Demo: cada barbero cobra lo suyo por cada servicio, según su nivel y un matiz propio. · `withBarberPrices`
- **rolePermissions.ts** — Los de ese rol hoy: los que guardó la barbería o los de fábrica. · `rolePermissions`, `sanitizePermissions`, `rolePermissionHandlers`
- **scheduleHandlers.ts** · `scheduleHandlers` · usa: @/features/team, @/lib/holidays
- **scheduleModel.ts** — Las reglas del horario de trabajo en el servidor (docs/WORK_HOURS_RESEARCH.md, P1), en capas: 1. · `MockWeekPattern`, `MockSchedulePlan`, `MockScheduleTemplate`, `MockClosure`, `MockHolidayClosed`, `MockScheduleChangeKind`, `MockScheduleChange`, `MAX_CYCLE_WEEKS`, `weekdayOf`, `addDaysKey`, `mondayOf`, `cycleIndex`, `planOn`, `patternRange`, `shiftRange`, `ClosureOn`, `closureOn`, `clipToClosure`, `workingRangesOn`, `insertPlan`, `changeWeekdayFrom`, `logChange`, `validCycle` · usa: @/features/team, @/lib/holidays
- **seed.ts** — El equipo del backend simulado: las personas de las cuatro sucursales con todo lo que guarda su ficha (perfil… · `MockTeamRole`, `MockTeamStatus`, `MockWorkingRange`, `MockLevelCriteria`, `MockLevel`, `MockServiceOverride`, `MockCompensationType`, `MockCompensation`, `MockPayments`, `MockPermissionColumn`, `MockPermissions`, `MockReminderChannel`, `MockMemberOptions`, `MockTeamMember`, `MockAbsence`, `MockLineupEntry`, `MockBranchOrder`, `MockScheduleOverride`, `PERMISSION_ROWS`, `ROLE_PERMISSION_DEFAULTS`, `LEVELS`, `seedTeam`, `isBarberRole`, `barbersOf`, `seedOrders`, `seedTemplates`, `seedOverrides`, `memberName`
- **shifts.ts** — Si ese turno abierto ya lo cubre alguien (un pedido aprobado). · `isCovered`, `openShiftsOf`, `shiftHandlers`
- **timeClock.ts** — Minutos de gracia: llegar más tarde que esto después de su hora cuenta como tarde. · `LATE_GRACE_MINUTES`, `clocks`, `timeEntries`, `timesheet`, `timeClockHandlers`
- **workforce.ts** — A quién le toca: los encendidos en la fila de ese tipo, en su orden; primero quien menos clientes de ese tipo… · `LineupKind`, `lineupTurn`, `lineupRank`, `absences`, `onAbsence`, `memberPerformance`, `teamHome`, `workforceHandlers`

### transactions

- **cardMoney.ts** — Lo que cobra el procesador, sobre todo lo que pasa por él (con propina y recargo). · `CARD_FEE_RATE`, `CardMoney`, `cardMoneyOf`, `cardMoneyOfSale`
- **handlers.ts** — El número de la cuenta: el mismo en Transacciones y en el recibo del cliente. · `invoiceOf`, `fromAppointment`, `fromImported`, `unpaidBefore`, `allBranchesProblem`, `transactionsHandlers` · usa: @/features/transactions
- **import.ts** · `salesImportHandlers` · usa: @/features/transactions
- **importRows.ts** — Qué pasa con cada fila de una importación de ventas, sin guardar nada. · `InvalidReason`, `ParsedSale`, `PlannedSale`, `salesMapOf`, `isSalesMapReady`, `branchDial`, `dateOrderOf`, `parsedSales`, `importBarbers`, `barberFinder`, `serviceFinder`, `NameMatches`, `fileMatches`, `planSales`, `withoutPrefix` · piezas: PHONE_COUNTRIES · usa: @/features/settings, @/features/transactions
- **importedSales.ts** — Las ventas que se trajeron de otro sistema (docs/API_CONTRACT.md, «Importar ventas»). · `MockImportedSale`, `MockSalesImport`, `MockSalesDecisions`, `MockSalesImportState`, `emptySalesImport`, `importedOf`, `importedVisitsOf`
- **ledger.ts** — Quien cobró: la línea «cobrada» del historial (o, si no está, el barbero). · `LedgerKind`, `LedgerEntry`, `chargedBy`, `paymentEntriesOf`, `ledgerOf`, `ledgerHandlers`
- **payments.ts** — Lo cobrado en la caja por medio, con propina y recargo; sin lo pagado al reservar ni lo cubierto con lo suyo. · `counterCharges`, `paymentsOf`, `paymentsOfSale`, `stepsOf` · usa: @/features/transactions
- **receipts.ts** · `receiptHandlers`

## i18n · `src/i18n`

Idiomas y textos traducibles.

- **FormatProvider.tsx** — Cómo escribe las horas y por qué día empieza la semana el negocio, encima del idioma activo. · `FormatProviderProps`, `FormatProvider`
- **LanguageSelector.tsx** — El cuerpo del selector de idioma, sin Popover: la versión que se empotra dentro de otro menú (el «Personaliza… · `LanguageSelectorProps`, `LanguagePickerPanel`, `LanguageSelector` · piezas: Button, Popover, PopoverContent, PopoverTrigger, SegmentedGroup · usa: @/icons/glyphs, @/lib/utils
- **LocaleProvider.tsx** — El idioma de la interfaz, con la misma forma que `ThemeProvider`: un proveedor arriba del árbol, un hook (`us… · `LocaleProvider`
- **createLocaleValue.ts** — El valor del contexto para un idioma, con sus traducciones y sus formatos. · `createLocaleValue`, `DEFAULT_LOCALE_VALUE`
- **initialLocale.ts** — El idioma con que arranca la interfaz: el guardado, el pedido, el del navegador o el de siempre. · `initialLocale`
- **localeContext.ts** — Diccionarios que se traen cuando hacen falta, en vez de viajar todos con la app: el de un idioma pesa cientos… · `MessageLoader`, `WeekStartsOn`, `LocaleContextValue`, `LocaleContext`, `useLocale`, `useT`
- **locales.ts** — Los idiomas del sistema. · `LocaleId`, `LocaleOption`, `LOCALES`, `SOURCE_LOCALE`, `FALLBACK_LOCALE`, `DEFAULT_LOCALE`, `LOCALE_STORAGE_KEY`, `isLocaleId`, `findLocale`, `detectBrowserLocale`
- **localized.ts** — Un texto que puede estar traducido o no. · `Localized`, `resolveLocalized`
- **translate.ts** — Valores que se meten en una cadena: `t("table.selected", { count: 3 })`. · `MessageParams`, `TranslationKey`, `AppMessages`, `translate`
- **useLocalized.ts** — La versión hook de `resolveLocalized`: resuelve un texto traducible con el idioma activo. · `useLocalized`, `useLocalizer`

### messages

- **en.ts** — Inglés. · `en`
- **es.ts** — El diccionario fuente. · `es`
- **index.ts** — Los diccionarios por idioma. · `MESSAGES`, `es`, `en`
- **types.ts** — Toda clave del sistema, sacada del diccionario español. · `MessageKey`, `MessageCatalog`, `PartialMessageCatalog`

## Temas · `src/themes`

Presets, tokens derivados y selector.

- **CustomThemeEditor.tsx** — «Personalizado» de la Personalización: el mismo editor sobre los colores guardados en este navegador, que se… · `CustomThemeEditorProps`, `DefaultLogo`, `CustomThemeEditor`, `CustomColorsEditor` · piezas: Button, ColorPicker, SegmentedGroup · usa: @/icons
- **ThemeProvider.tsx** — Lo que una pantalla fuerza mientras está montada, sin tocar lo guardado: el login usa solo el preset; la rese… · `ThemeOverride`, `StoredTheme`, `ThemeProvider`
- **ThemeSelector.tsx** — Muestra pequeña de un preset: el primario claro y el oscuro, en diagonal. · `ThemeSwatch`, `ThemeSelectorProps`, `ThemeSelectorPanel`, `ThemeSelector`, `ThemeModeToggle` · piezas: Accordion, AccordionContent, AccordionItem, AccordionTrigger, Button, Popover, PopoverContent, PopoverTrigger, SegmentedGroup, Select, SelectContent, SelectItem, SelectTrigger, SelectValue, Tooltip, TooltipContent, TooltipTrigger · usa: @/icons/glyphs, @/lib/utils
- **TypographySelect.tsx** — Elegir la tipografía de la app: primero la del tema y las parejas pensadas para barbería, y debajo todas las… · `TypographySelect` · piezas: Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectSeparator, SelectTrigger, SelectValue · usa: @/lib/utils
- **buildTokens.ts** — Mapa `--variable` → valor, listo para `style.setProperty` o para un bloque CSS. · `ThemeMode`, `ResolvedMode`, `RadiusScale`, `ThemeTokens`, `RADIUS_FACTORS`, `buildRadiusTokens`, `DensityScale`, `DENSITY_FACTORS`, `buildSpacingTokens`, `ThemeFonts`, `buildFontTokens`, `AI_DARK_INK`, `aiInk`, `buildThemeTokens`, `themeToCss`
- **color.ts** — Utilidades de color mínimas para derivar una paleta completa a partir de un único color primario. · `Hsl`, `hexToRgb`, `rgbToHex`, `hexToHsl`, `hslToHex`, `hslChannels`, `hexToChannels`, `shiftLightness`, `mix`, `relativeLuminance`, `contrastRatio`, `apcaContrast`, `readableForeground`, `luminous`
- **customTheme.ts** — El tema «Personalizado»: la barbería elige su primario y su secundario (a mano o desde los colores de su logo… · `CUSTOM_THEME_ID`, `CustomColors`, `AiColors`, `DEFAULT_CUSTOM_COLORS`, `isHexColor`, `isCustomColors`, `fitToMode`, `automaticAiColors`, `buildCustomPreset`
- **fonts.ts** — Catálogo de tipografías que un tema puede usar. · `FontId`, `HeadingFontId`, `FontSource`, `FontOption`, `FONT_OPTIONS`, `FontPairingId`, `FontPairing`, `FONT_PAIRINGS`, `findFontPairing`, `matchFontPairing`, `DEFAULT_BODY_FONT`, `DEFAULT_HEADING_FONT`, `findFont`, `isFontId`, `resolveHeadingFont`, `fontStylesheetUrl`, `fontLink`, `ensureFontLoaded`
- **logoPalette.ts** — Los colores dominantes de unos píxeles RGBA (los de `ImageData.data`), como HEX y de mayor a menor presencia. · `paletteFromPixels`, `proposeAiColors`, `proposeBrandColors`, `extractLogoPalette`
- **presets.ts** — Profundidad del modo oscuro. · `NeutralTint`, `DarkDepth`, `ThemeTier`, `ThemePreset`, `THEME_PRESETS`, `DEFAULT_THEME_ID`, `findPreset`
- **themeContext.ts** · `THEME_STORAGE_KEY`, `ThemeContextValue`, `ThemeContext`, `useTheme`
- **useForcedPreset.ts** — Fuerza un preset mientras la pantalla está montada, sin tocar el que la persona eligió: no se guarda y al des… · `useForcedPreset`, `useForcedAppearance`
- **useTypographyOptions.ts** — «Títulos · Textos», o un solo nombre si la familia hace los dos papeles. · `TypographyOption`, `fontFamiliesLabel`, `useTypographyOptions`
