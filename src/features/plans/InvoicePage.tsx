import * as React from "react";
import { Navigate, useNavigate, useParams } from "react-router";
import { useAppT } from "@/app/i18n";
import { EmptyState } from "@/components/feedback";
import { Heading, Text } from "@/components/typography";
import { BarberlyticsLogo } from "@/components/ui/BarberlyticsLogo";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/features/auth";
import { teamRoleFromSession } from "@/features/access";
import { DocumentSkeleton } from "@/features/payroll/DocumentSkeleton";
import { useSettingsSection } from "@/features/settings/settingsQueries";
import { billingSchema, companySchema, type BillingSettings } from "@/features/settings/settingsTypes";
import { ArrowLeft } from "@/icons/glyphs/ArrowLeft";
import { Printer } from "@/icons/glyphs/Printer";
import { QueryBoundary } from "@/lib/query";
import { usePlanFormat } from "./planFormat";

/**
 * Una factura del plan, sin el marco de la app: «Imprimir o guardar PDF» usa la impresión del navegador, como los
 * comprobantes de nómina. Solo la ve el dueño.
 */
export function InvoicePage() {
  const t = useAppT();
  const navigate = useNavigate();
  const { id = "" } = useParams();
  const { user } = useAuth();
  const query = useSettingsSection("billing", billingSchema);
  if (user && teamRoleFromSession(user?.teamRole ?? user?.role) !== "owner") return <Navigate to="/403" replace />;
  return (
    <main className="min-h-svh bg-background p-4 sm:p-8 print:bg-white print:p-0">
      <div className="mx-auto max-w-2xl space-y-4">
        <div className="flex flex-wrap gap-2 print:hidden">
          <Button variant="ghost" size="sm" onClick={() => navigate("/configuracion/facturacion")}>
            <ArrowLeft /> {t("plan.result.back")}
          </Button>
        </div>
        <QueryBoundary query={query} loading={<DocumentSkeleton />}>
          {(billing) => {
            const invoice = billing.invoices.find((item) => item.id === id);
            return invoice ? <Invoice billing={billing} invoice={invoice} /> : <EmptyState icon="error" title={t("plan.invoice.missing")} />;
          }}
        </QueryBoundary>
      </div>
    </main>
  );
}

function Invoice({ billing, invoice }: { billing: BillingSettings; invoice: BillingSettings["invoices"][number] }) {
  const t = useAppT();
  const { money, day } = usePlanFormat();
  const company = useSettingsSection("company", companySchema);
  const number = invoice.id.replace(/^inv_/, "").toUpperCase();
  const title = t("plan.invoice.title", { number });
  // El nombre de la pestaña es el que propone el navegador para el PDF.
  React.useEffect(() => {
    const previous = document.title;
    document.title = `${title} · Barberlytics`;
    return () => {
      document.title = previous;
    };
  }, [title]);
  const { details, method } = billing;
  return (
    <>
      <Button className="print:hidden" onClick={() => window.print()} data-testid="invoice-print">
        <Printer /> {t("payroll.payslip.print")}
      </Button>
      <article className="space-y-6 rounded-2xl border border-border/60 bg-surface p-6 shadow-card sm:p-8 print:rounded-none print:border-0 print:shadow-none" data-testid="invoice">
        <header className="flex flex-wrap items-start justify-between gap-4 border-b border-border/60 pb-4">
          <BarberlyticsLogo height={32} className="text-text-primary" />
          <div className="sm:text-right">
            <Heading level={3} as="h1">
              {title}
            </Heading>
            <Text tone="muted">{day(invoice.date)}</Text>
          </div>
        </header>
        <div>
          <Text variant="label">{t("plan.invoice.billedTo")}</Text>
          <Text>{details.name}</Text>
          <Text variant="muted">{[company.data?.identification, details.address, details.city, details.state].filter(Boolean).join(" · ")}</Text>
          <Text variant="muted">{details.email}</Text>
        </div>
        <dl className="space-y-2">
          <div className="flex justify-between gap-4 text-sm">
            <dt className="text-text-secondary">{invoice.concept}</dt>
            <dd className="tabular-nums text-text-primary">{money(invoice.total)}</dd>
          </div>
          <div className="flex justify-between gap-4 border-t border-border/60 pt-3 font-semibold text-text-primary">
            <dt>{t("cfg.billing.total")}</dt>
            <dd className="tabular-nums">{money(invoice.total)}</dd>
          </div>
        </dl>
        {invoice.total > 0 && <Text variant="muted">{t("plan.invoice.paidWith", { card: t("plan.card.ending", { brand: method.brand, last4: method.last4 }) })}</Text>}
      </article>
    </>
  );
}
