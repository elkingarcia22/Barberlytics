import { Download } from "@/icons/glyphs/Download";
import { useNavigate } from "react-router";
import { useAppT } from "@/app/i18n";
import type { AppMessageKey } from "@/app/i18n/types";
import { Field } from "@/components/forms";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useCompactViewport } from "@/lib/viewport";
import { ListItem, ListItemGroup } from "@/components/data-display/ListItem";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Text } from "@/components/typography";
import { PlanCards } from "@/features/plans/PlanCards";
import { usePlanFormat } from "@/features/plans/planFormat";
import { SettingsCard, SettingsDocument, type FieldErrors } from "../SettingsFormParts";
import { billingSchema, type BillingSettings as Billing, type PlanStatus } from "../settingsTypes";
import { DpaCard } from "@/features/legal/DpaCard";

const STATUS_LINE: Record<PlanStatus, AppMessageKey> = { active: "cfg.billing.nextInvoice", trial: "cfg.billing.statusTrial", expired: "cfg.billing.statusExpired", unpaid: "cfg.billing.statusUnpaid" };
const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

/**
 * Plan y facturación: qué plan tiene la barbería, a nombre de quién salen
 * las facturas, con qué tarjetas se paga y las facturas anteriores, para
 * guardar en PDF. El plan se cambia en «Planes» y las tarjetas se agregan
 * en la pasarela: aquí solo se conocen sus cuatro últimos dígitos.
 */
export function BillingSettings() {
  const t = useAppT();
  const compact = useCompactViewport();
  const navigate = useNavigate();
  // El plan se paga en dólares, cobre en lo que cobre la barbería.
  const { money: formatMoney, day } = usePlanFormat();

  const validate = (draft: Billing): FieldErrors => {
    const errors: FieldErrors = {};
    if (draft.details.name.trim().length < 2) errors.name = t("cfg.billing.error.name");
    if (!EMAIL.test(draft.details.email.trim())) errors.email = t("cfg.billing.error.email");
    return errors;
  };

  return (
    <SettingsDocument section="billing" schema={billingSchema} validate={validate} toBody={(draft) => ({ details: draft.details })}>
      {({ draft, set, errors }) => {
        const setDetail = (key: keyof Billing["details"], value: string) => set("details", { ...draft.details, [key]: value });
        return (
          <>
            <SettingsCard
              title={t("cfg.billing.plan")}
              actions={
                <Button type="button" size="sm" variant="outline" onClick={() => navigate("/planes")} data-testid="billing-change">
                  {t("cfg.billing.change")}
                </Button>
              }
            >
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="flex items-center gap-2 text-xl font-semibold text-text-primary">
                    {draft.plan.name}
                    <Badge variant="neutral">{t(draft.plan.cycle === "annual" ? "cfg.billing.annual" : "cfg.billing.monthly")}</Badge>
                  </p>
                  <Text variant="muted">{t(STATUS_LINE[draft.plan.status], { date: day(draft.plan.nextInvoiceAt) })}</Text>
                </div>
                <p className="text-2xl font-semibold tabular-nums text-text-primary">{formatMoney(draft.plan.price)}</p>
              </div>
            </SettingsCard>

            <SettingsCard title={t("legal.dpa.title")}>
              <DpaCard />
            </SettingsCard>

            <SettingsCard title={t("cfg.billing.details")} description={t("cfg.billing.detailsHint")}>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label={t("cfg.billing.name")} required error={errors.name}>
                  <Input value={draft.details.name} onChange={(event) => setDetail("name", event.target.value)} aria-invalid={!!errors.name} autoComplete="off" data-testid="billing-name" />
                </Field>
                <Field label={t("cfg.billing.email")} required error={errors.email} description={t("cfg.billing.emailHint")}>
                  <Input type="email" value={draft.details.email} onChange={(event) => setDetail("email", event.target.value)} aria-invalid={!!errors.email} autoComplete="off" data-testid="billing-email" />
                </Field>
                <Field label={t("cfg.branches.address")}>
                  <Input value={draft.details.address} onChange={(event) => setDetail("address", event.target.value)} autoComplete="off" />
                </Field>
                <div className="grid grid-cols-2 gap-4">
                  <Field label={t("cfg.branches.city")}>
                    <Input value={draft.details.city} onChange={(event) => setDetail("city", event.target.value)} autoComplete="off" />
                  </Field>
                  <Field label={t("cfg.branches.state")}>
                    <Input value={draft.details.state} onChange={(event) => setDetail("state", event.target.value)} autoComplete="off" />
                  </Field>
                </div>
              </div>
            </SettingsCard>

            <SettingsCard title={t("cfg.billing.cards")} description={t("cfg.billing.cardsHint")}>
              <PlanCards />
            </SettingsCard>

            <SettingsCard title={t("cfg.billing.invoices")} description={t("cfg.billing.invoicesCount", { count: draft.invoices.length })}>
              {compact ? (
                <ListItemGroup data-testid="billing-invoices">
                  {draft.invoices.map((invoice) => (
                    <ListItem
                      key={invoice.id}
                      title={invoice.concept}
                      description={day(invoice.date)}
                      meta={<span className="tabular-nums">{formatMoney(invoice.total)}</span>}
                      actions={
                        <Button type="button" variant="ghost" size="icon" aria-label={t("cfg.billing.downloadAria", { concept: invoice.concept })} onClick={() => navigate(`/facturacion/factura/${invoice.id}`)}>
                          <Download />
                        </Button>
                      }
                    />
                  ))}
                </ListItemGroup>
              ) : (
              <div className="overflow-x-auto rounded-xl border border-border/60">
                <Table data-testid="billing-invoices">
                  <TableHeader>
                    <TableRow>
                      <TableHead>{t("cfg.billing.date")}</TableHead>
                      <TableHead>{t("cfg.billing.concept")}</TableHead>
                      <TableHead className="text-right">{t("cfg.billing.total")}</TableHead>
                      <TableHead className="w-12 text-right">
                        <span className="sr-only">{t("cfg.billing.download")}</span>
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {draft.invoices.map((invoice) => (
                      <TableRow key={invoice.id}>
                        <TableCell className="whitespace-nowrap tabular-nums text-text-secondary">{day(invoice.date)}</TableCell>
                        <TableCell className="text-text-primary">{invoice.concept}</TableCell>
                        <TableCell className="text-right tabular-nums">{formatMoney(invoice.total)}</TableCell>
                        <TableCell className="text-right">
                          <Button type="button" variant="ghost" size="icon-sm" aria-label={t("cfg.billing.downloadAria", { concept: invoice.concept })} onClick={() => navigate(`/facturacion/factura/${invoice.id}`)}>
                            <Download />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
              )}
            </SettingsCard>
          </>
        );
      }}
    </SettingsDocument>
  );
}
