import * as React from "react";

/** Cada pantalla se carga en diferido: el primer render solo trae el shell. */
export const DashboardPage = React.lazy(() => import("@/features/dashboard/DashboardPage").then((m) => ({ default: m.DashboardPage })));
export const CalendarPage = React.lazy(() => import("@/features/calendar/CalendarPage").then((m) => ({ default: m.CalendarPage })));
export const CampaignsPage = React.lazy(() => import("@/features/marketing/CampaignsPage").then((m) => ({ default: m.CampaignsPage })));
export const CampaignPage = React.lazy(() => import("@/features/marketing/CampaignPage").then((m) => ({ default: m.CampaignPage })));
export const BookPage = React.lazy(() => import("@/features/customers2/BookPage").then((m) => ({ default: m.BookPage })));
export const FollowUpsPage = React.lazy(() => import("@/features/customers2/FollowUpsPage").then((m) => ({ default: m.FollowUpsPage })));
export const RetentionPage = React.lazy(() => import("@/features/customers2/retention/RetentionPage").then((m) => ({ default: m.RetentionPage })));
export const BarbersPage = React.lazy(() => import("@/features/customers2/retention/RetentionPage").then((m) => ({ default: m.BarbersPage })));
export const RetentionRedirect = React.lazy(() => import("@/features/customers2/retention/RetentionPage").then((m) => ({ default: m.RetentionRedirect })));
export const LoyaltySummaryPage = React.lazy(() => import("@/features/loyalty/LoyaltyPages").then((m) => ({ default: m.LoyaltySummaryPage })));
export const LoyaltyMomentsPage = React.lazy(() => import("@/features/loyalty/LoyaltyPages").then((m) => ({ default: m.LoyaltyMomentsPage })));
export const SatisfactionPage = React.lazy(() => import("@/features/customers2/satisfaction/SatisfactionPage").then((m) => ({ default: m.SatisfactionPage })));
export const BookProfilePage = React.lazy(() => import("@/features/customers2/BookProfilePage").then((m) => ({ default: m.BookProfilePage })));
export const ServicesPage = React.lazy(() => import("@/features/services/ServicesPage").then((m) => ({ default: m.ServicesPage })));
export const ServiceProfilePage = React.lazy(() => import("@/features/services/ServiceProfilePage").then((m) => ({ default: m.ServiceProfilePage })));
export const ServiceOrderPage = React.lazy(() => import("@/features/services/ServiceOrderPage").then((m) => ({ default: m.ServiceOrderPage })));
export const ProductsPage = React.lazy(() => import("@/features/products/ProductsPage").then((m) => ({ default: m.ProductsPage })));
export const ProductProfilePage = React.lazy(() => import("@/features/products/ProductProfilePage").then((m) => ({ default: m.ProductProfilePage })));
export const TransactionsPage = React.lazy(() => import("@/features/transactions/TransactionsPage").then((m) => ({ default: m.TransactionsPage })));
export const ExpensesPage = React.lazy(() => import("@/features/expenses/ExpensesPage").then((m) => ({ default: m.ExpensesPage })));
export const PayrollPage = React.lazy(() => import("@/features/payroll/PayrollPage").then((m) => ({ default: m.PayrollPage })));
export const MyPayPage = React.lazy(() => import("@/features/payroll/MyPayPage").then((m) => ({ default: m.MyPayPage })));
export const MyPortfolioPage = React.lazy(() => import("@/features/barber/MyPortfolioPage").then((m) => ({ default: m.MyPortfolioPage })));
export const MemberProfilePage = React.lazy(() => import("@/features/team/MemberProfilePage").then((m) => ({ default: m.MemberProfilePage })));
export const MemberWizardPage = React.lazy(() => import("@/features/team/MemberWizardPage").then((m) => ({ default: m.MemberWizardPage })));
export const WorkHoursPage = React.lazy(() => import("@/features/team/WorkHoursPage").then((m) => ({ default: m.WorkHoursPage })));
export const LevelsPage = React.lazy(() => import("@/features/team/LevelsPage").then((m) => ({ default: m.LevelsPage })));
export const BarberOrderPage = React.lazy(() => import("@/features/team/BarberOrderPage").then((m) => ({ default: m.BarberOrderPage })));
export const LineupPage = React.lazy(() => import("@/features/team/LineupPage").then((m) => ({ default: m.LineupPage })));
export const AbsencesPage = React.lazy(() => import("@/features/team/AbsencesPage").then((m) => ({ default: m.AbsencesPage })));
export const MetricsPage = React.lazy(() => import("@/features/metrics/MetricsPage").then((m) => ({ default: m.MetricsPage })));
export const TeamHomePage = React.lazy(() => import("@/features/team/TeamHomePage").then((m) => ({ default: m.TeamHomePage })));
export const DocsApp = React.lazy(() => import("@/docs/DocsApp").then((m) => ({ default: m.DocsApp })));
/** La reserva en línea que ve el cliente; pública, con su propia vista previa. */
export const BookingPage = React.lazy(() => import("@/features/booking/BookingPage").then((m) => ({ default: m.BookingPage })));
export const LegalPage = React.lazy(() => import("@/features/legal/LegalPage").then((m) => ({ default: m.LegalPage })));
export const TurnBoardPage = React.lazy(() => import("@/features/frontDesk/TurnBoardPage").then((m) => ({ default: m.TurnBoardPage })));
export const KioskPage = React.lazy(() => import("@/features/frontDesk/KioskPage").then((m) => ({ default: m.KioskPage })));
export const ConfirmAppointmentPage = React.lazy(() => import("@/features/booking/ConfirmAppointmentPage").then((m) => ({ default: m.ConfirmAppointmentPage })));
export const DepositPayPage = React.lazy(() => import("@/features/booking/DepositPayPage").then((m) => ({ default: m.DepositPayPage })));
/** El centro de ayuda: lee el contenido publicado por el repo `centro-de-ayuda`. */
export const HelpApp = React.lazy(() => import("@/help/HelpApp").then((m) => ({ default: m.HelpApp })));
export const SettingsPage = React.lazy(() => import("@/features/settings/SettingsPage").then((m) => ({ default: m.SettingsPage })));
export const SettingsSectionPage = React.lazy(() => import("@/features/settings/SettingsSectionPage").then((m) => ({ default: m.SettingsSectionPage })));
/** El marco de una sección del menú que todavía no tiene pantalla. */
export const SectionPlaceholderPage = React.lazy(() =>
  import("@/features/sections/SectionPlaceholderPage").then((m) => ({ default: m.SectionPlaceholderPage }))
);
/** El recibo que abre el cliente desde su enlace; público. */
export const PublicReceiptPage = React.lazy(() => import("@/features/receipt/PublicReceiptPage").then((m) => ({ default: m.PublicReceiptPage })));
export const PlansPage = React.lazy(() => import("@/features/plans/PlansPage").then((m) => ({ default: m.PlansPage })));
export const PlanPaymentPage = React.lazy(() => import("@/features/plans/PlanPaymentPage").then((m) => ({ default: m.PlanPaymentPage })));
export const InvoicePage = React.lazy(() => import("@/features/plans/InvoicePage").then((m) => ({ default: m.InvoicePage })));
export const PayslipPage = React.lazy(() => import("@/features/payroll/PayslipPage").then((m) => ({ default: m.PayslipPage })));
export const PayrollReportPage = React.lazy(() => import("@/features/payroll/PayrollReportPage").then((m) => ({ default: m.PayrollReportPage })));
export const IncomeCertificatePage = React.lazy(() => import("@/features/payroll/barber/IncomeCertificatePage").then((m) => ({ default: m.IncomeCertificatePage })));
