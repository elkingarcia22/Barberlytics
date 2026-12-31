import * as React from "react";
import { createBrowserRouter, Navigate } from "react-router";
import { RequireAuth } from "@/features/auth";
import { RequireArea, RoleHome, type AccessArea } from "@/features/access";
import { LoginPage } from "@/features/auth/LoginPage";
import { AppLayout } from "./layouts/AppLayout";
import { RouteError } from "./components/RouteError";
import { PageLoader } from "./components/PageLoader";
import { FormerClients2Redirect } from "./components/FormerClients2Redirect";
import { ClientsEntryRedirect } from "./components/ClientsEntryRedirect";
import { NotFoundPage } from "./pages/NotFoundPage";
import { ForbiddenPage } from "./pages/ForbiddenPage";
import type { SectionPlaceholderPageProps } from "@/features/sections";
import type { AppMessageKey } from "./i18n";

import { LegacyLoyaltyRedirect, LoyaltyRootRedirect } from "@/features/loyalty/LoyaltyRedirects";
import {
  BarberOrderPage,
  BookingPage,
  CalendarPage,
  ConfirmAppointmentPage,
  DepositPayPage,
  KioskPage,
  TurnBoardPage,
  LegalPage,
  BookPage,
  BookProfilePage,
  FollowUpsPage,
  RetentionPage,
  RetentionRedirect,
  SatisfactionPage,
  BarbersPage,
  CampaignPage,
  CampaignsPage,
  LoyaltySummaryPage,
  LoyaltyMomentsPage,
  InvoicePage,
  PayslipPage,
  PlanPaymentPage,
  PlansPage,
  PayrollReportPage,
  PublicReceiptPage,
  IncomeCertificatePage,
  ExpensesPage,
  DocsApp,
  LevelsPage,
  LineupPage,
  AbsencesPage,
  MemberProfilePage,
  PayrollPage,
  MyPayPage,
  MyPortfolioPage,
  ProductProfilePage,
  ProductsPage,
  ServiceOrderPage,
  ServiceProfilePage,
  ServicesPage,
  TransactionsPage,
  MemberWizardPage,
  WorkHoursPage,
  HelpApp,
  MetricsPage,
  SectionPlaceholderPage,
  SettingsPage,
  SettingsSectionPage,
  TeamHomePage,
} from "./lazyPages";

const lazy = (element: React.ReactNode) => <React.Suspense fallback={<PageLoader />}>{element}</React.Suspense>;
/** Una pantalla que solo abre el rol que tiene esa área; los demás caen en «Sin permiso». */
const guarded = (area: AccessArea, element: React.ReactNode) => <RequireArea area={area}>{lazy(element)}</RequireArea>;

/**
 * Las secciones del menú que ya existen para quien navega pero todavía no
 * tienen pantalla. Comparten marco (migas, título, estado) para que
 * construirlas sea rellenar el cuerpo y nada más.
 */
const PLACEHOLDER_SECTIONS: readonly (Omit<SectionPlaceholderPageProps, "trail"> & {
  path: string;
  trail?: readonly AppMessageKey[];
  /* Hoy todas las secciones del menú tienen pantalla; el hueco se queda para la próxima. */
})[] = [];

export const router = createBrowserRouter([
  { path: "/login", element: <LoginPage />, errorElement: <RouteError /> },
  // El enlace que llega al correo para cambiar el celular con el que se entra.
  { path: "/change-number/:token", element: <LoginPage />, errorElement: <RouteError /> },
  {
    element: <RequireAuth />,
    errorElement: <RouteError />,
    children: [
      // El comprobante de pago va sin el marco de la app: se imprime o se guarda en PDF limpio.
      { path: "nomina/comprobante", element: lazy(<PayslipPage />) },
      // Una factura del plan, para imprimir o guardar en PDF.
      { path: "facturacion/factura/:id", element: lazy(<InvoicePage />) },
      // La lista de la nómina en una hoja, para imprimir o guardar en PDF.
      { path: "nomina/hoja", element: guarded("payroll", <PayrollReportPage />) },
      // El certificado de ingresos del barbero (o de alguien, para quien gestiona): sin el marco, para imprimir.
      { path: "mi-pago/certificado", element: lazy(<IncomeCertificatePage />) },
      {
        element: <AppLayout />,
        children: [
          // Cada rol aterriza en lo suyo: el dueño en Métricas, recepción y los barberos en el Calendario.
          { index: true, element: <RoleHome /> },
          // Lo primero que se abre: cómo le fue a la barbería en el periodo.
          { path: "metricas", element: guarded("metrics", <MetricsPage />) },
          // El home anterior ya no existe: quien llegue a esta ruta cae en Métricas.
          { path: "dashboard", element: <Navigate to="/metricas" replace /> },
          { path: "calendario", element: guarded("calendar", <CalendarPage />) },
          // Clientes: la lista (etapa, relación, ritmo y condición), Seguimiento, Retención, las campañas y la ficha de
          // cada uno. Las rutas fijas van antes que `:id` para que no se lean como un cliente.
          // La entrada del menú abre Seguimiento; la Lista tiene su propia dirección.
          { path: "clientes", element: <ClientsEntryRedirect /> },
          { path: "clientes/lista", element: guarded("customers", <BookPage />) },
          { path: "clientes/seguimiento", element: guarded("customers", <FollowUpsPage />) },
          { path: "clientes/barberos", element: guarded("customers", <BarbersPage />) },
          { path: "clientes/metricas", element: guarded("customers", <RetentionPage />) },
          { path: "clientes/retencion", element: <RetentionRedirect /> },
          // Fidelización y Satisfacción fueron pestañas de Clientes hasta el 2026-12-14: sus enlaces siguen sirviendo.
          { path: "clientes/fidelizacion", element: <LegacyLoyaltyRedirect /> },
          { path: "clientes/campanas", element: <LegacyLoyaltyRedirect /> },
          { path: "clientes/satisfaccion", element: <LegacyLoyaltyRedirect /> },
          { path: "clientes/:id", element: guarded("customers", <BookProfilePage />) },
          // «Clientes 2» fue el nombre del módulo mientras convivió con el anterior: sus enlaces siguen sirviendo.
          { path: "clientes-2/*", element: <FormerClients2Redirect /> },
          // Fidelización (docs/FIDELIZACION.md): lo que opinan de su visita, los momentos y las campañas. Su propio
          // módulo del menú, solo para el dueño y el administrador.
          { path: "fidelizacion", element: <LoyaltyRootRedirect /> },
          { path: "fidelizacion/metricas", element: guarded("customers", <LoyaltySummaryPage />) },
          { path: "fidelizacion/satisfaccion", element: guarded("customers", <SatisfactionPage />) },
          { path: "fidelizacion/momentos", element: guarded("customers", <LoyaltyMomentsPage />) },
          { path: "fidelizacion/campanas", element: guarded("customers", <CampaignsPage />) },
          { path: "fidelizacion/campanas/:campaignId", element: guarded("customers", <CampaignPage />) },
          // Servicios: el catálogo, el orden de la reserva en línea y la ficha de cada uno.
          // «orden» va antes que `:id` para que no se lea como un servicio.
          { path: "servicios", element: guarded("services", <ServicesPage />) },
          { path: "servicios/orden", element: guarded("services", <ServiceOrderPage />) },
          { path: "servicios/:id", element: guarded("services", <ServiceProfilePage />) },
          // Productos: el catálogo de lo que se vende en mostrador y la ficha de cada uno.
          { path: "productos", element: guarded("products", <ProductsPage />) },
          { path: "productos/:id", element: guarded("products", <ProductProfilePage />) },
          // Transacciones: las cuentas de un periodo. De solo consulta.
          { path: "transacciones", element: guarded("transactions", <TransactionsPage />) },
          // Gastos: lo que sale de caja, fijo y variable, en una sola lista.
          { path: "gastos", element: guarded("expenses", <ExpensesPage />) },
          // Nómina: lo que se le paga a cada barbero en el periodo. De solo consulta.
          { path: "nomina", element: guarded("payroll", <PayrollPage />) },
          // El pago del propio barbero: «Lo que llevo» (comisión) o «Mi negocio» (renta).
          { path: "mi-pago", element: guarded("myPay", <MyPayPage />) },
          // Su cartera: el ciclo de sus clientes y su fidelidad (docs/BARBERO_VISTA.md).
          { path: "mi-cartera", element: guarded("myPortfolio", <MyPortfolioPage />) },
          ...PLACEHOLDER_SECTIONS.map((section) => ({
            path: section.path,
            element: lazy(
              <SectionPlaceholderPage
                titleKey={section.titleKey}
                descriptionKey={section.descriptionKey}
                icon={section.icon}
                trail={section.trail}
              />
            ),
          })),
          // Equipo abre su home —el pulso del equipo, los avisos por rol y la
          // lista— y la administración de personas cuelga de él.
          { path: "usuarios", element: guarded("team", <TeamHomePage />) },
          // La lista de la plantilla (admin/manager/member) se retiró: el equipo vive en /usuarios.
          { path: "usuarios/lista", element: <Navigate to="/usuarios" replace /> },
          // Lo que cuelga de Equipo: la ficha de cada persona, el alta paso a
          // paso, las horas de la semana, los niveles y los dos órdenes.
          { path: "usuarios/miembros/:id", element: guarded("team", <MemberProfilePage />) },
          { path: "usuarios/nuevo", element: guarded("team", <MemberWizardPage />) },
          { path: "usuarios/horarios", element: guarded("team", <WorkHoursPage />) },
          { path: "usuarios/niveles", element: guarded("team", <LevelsPage />) },
          { path: "usuarios/orden", element: guarded("team", <BarberOrderPage />) },
          { path: "usuarios/fila", element: guarded("team", <LineupPage />) },
          { path: "usuarios/ausencias", element: guarded("team", <AbsencesPage />) },
          { path: "configuracion", element: guarded("settings", <SettingsPage />) },
          { path: "configuracion/:seccion", element: guarded("settings", <SettingsSectionPage />) },
          { path: "403", element: <ForbiddenPage /> },
        ],
      },
    ],
  },
  // Los planes de Barberlytics y su pago: públicos, para quien aún no tiene cuenta; el dueño también cambia el suyo aquí.
  { path: "/planes", element: lazy(<PlansPage />), errorElement: <RouteError /> },
  { path: "/planes/pago/:id", element: lazy(<PlanPaymentPage />), errorElement: <RouteError /> },
  // La reserva en línea es pública: la abre el cliente desde el enlace, la
  // tablet del local o el widget. Quien administra llega desde Cuenta ›
  // «Agendamiento online» y la ve en sus pantallas (vista previa).
  { path: "/reservar", element: lazy(<BookingPage />), errorElement: <RouteError /> },
  // El botón «Confirmar» del WhatsApp: público, con el token de la cita en `?t=`.
  { path: "/reservar/confirmar", element: lazy(<ConfirmAppointmentPage />), errorElement: <RouteError /> },
  // El enlace de anticipo que se pide desde la cita: público, con el token en `?token=`.
  { path: "/reservar/anticipo", element: lazy(<DepositPayPage />), errorElement: <RouteError /> },
  // El recibo de lo que pagó el cliente: público, con el token en la ruta.
  { path: "/recibo/:token", element: lazy(<PublicReceiptPage />), errorElement: <RouteError /> },
  // El kiosco de la sede: público, pero solo funciona emparejado con el código de Configuración.
  { path: "/kiosco", element: lazy(<KioskPage />), errorElement: <RouteError /> },
  // La pantalla de turnos del televisor de la sala: con el token de un kiosco de la sede.
  { path: "/turnos", element: lazy(<TurnBoardPage />), errorElement: <RouteError /> },
  // Términos, privacidad, tratamiento de datos, acuerdo de encargo y subencargados: públicos.
  { path: "/legal", element: lazy(<LegalPage />), errorElement: <RouteError /> },
  { path: "/legal/:slug", element: lazy(<LegalPage />), errorElement: <RouteError /> },
  // El centro de ayuda es público: hace falta antes de entrar (el login tiene
  // sus propios artículos) y trae su propio shell, como la doc.
  { path: "/ayuda/*", element: lazy(<HelpApp />), errorElement: <RouteError /> },
  // La documentación del sistema de diseño es pública y trae su propio shell.
  // La doc monta su propio AdminShell: mientras llega, el marco entero y la silueta de una página de la doc.
  { path: "/docs/*", element: <React.Suspense fallback={<PageLoader framed />}><DocsApp /></React.Suspense>, errorElement: <RouteError /> },
  { path: "*", element: <NotFoundPage /> },
]);
