import { useNavigate, useSearchParams } from "react-router";
import { ArrowLeft } from "@/icons/glyphs/ArrowLeft";
import { Printer } from "@/icons/glyphs/Printer";
import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { QueryBoundary } from "@/lib/query";
import { cn } from "@/lib/utils";
import { EmptyState } from "@/components/feedback";
import { Heading, Text } from "@/components/typography";
import { Button } from "@/components/ui/button";
import { useBrandingQuery } from "@/features/branding";
import { useSettingsList } from "@/features/settings/settingsQueries";
import { branchSchema } from "@/features/settings/settingsTypes";
import { DocumentSkeleton } from "./DocumentSkeleton";
import { columnIdsFor, columnLabel, columnValue } from "./payrollHome";
import { usePayrollQuery } from "./queries";
import { ALL_BRANCHES, PAYOUT_KEYS, payoutSchema, type Payout, type PayrollResponse } from "./types";

const DAY: Intl.DateTimeFormatOptions = { day: "numeric", month: "long", year: "numeric" };
/** Lo que resta del pago: va con su signo, como en la lista. */
const SUBTRACTS: readonly string[] = ["rent", "deductions"];

/**
 * La nómina de un periodo en una hoja, con el total: la misma lista que se ve en pantalla. Va sin el marco de
 * la app para imprimirse limpia; el PDF sale de la impresión del navegador, como el comprobante de pago.
 */
export function PayrollReportPage() {
  const t = useAppT();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const branchId = params.get("sucursal") ?? "";
  const from = params.get("desde") ?? "";
  const to = params.get("hasta") ?? "";
  const payout = payoutSchema.catch("commission").parse(params.get("pago"));
  const query = usePayrollQuery({ branchId, from, to, range: params.get("libre") === "1" ? "free" : undefined });

  return (
    <main className="min-h-svh bg-background p-4 sm:p-8 print:bg-white print:p-0">
      <div className="mx-auto max-w-normal space-y-4">
        <div className="flex flex-wrap gap-2 print:hidden">
          <Button variant="ghost" size="sm" onClick={() => navigate(-1)}>
            <ArrowLeft /> {t("payroll.payslip.back")}
          </Button>
        </div>
        {!(branchId && from && to) ? (
          <EmptyState icon="error" title={t("payroll.report.invalid")} />
        ) : (
          <QueryBoundary query={query} loading={<DocumentSkeleton actions={1} />}>
            {(data) => <Report data={data} branchId={branchId} payout={payout} />}
          </QueryBoundary>
        )}
      </div>
    </main>
  );
}

function Report({ data, branchId, payout }: { data: PayrollResponse; branchId: string; payout: Payout }) {
  const t = useAppT();
  const { formatDate, formatNumber, current } = useLocale();
  const branding = useBrandingQuery();
  const branches = useSettingsList("branches", branchSchema);
  const items = branches.data?.items ?? [];
  const isAll = branchId === ALL_BRANCHES;
  // Todas juntas solo se suman si cobran en la misma moneda: sirve la de cualquiera.
  const branch = isAll ? undefined : items.find((item) => item.id === branchId);
  const currency = (branch ?? items.find((item) => item.status === "active"))?.currency ?? "USD";
  const money = (value: number) => new Intl.NumberFormat(current.intl, { style: "currency", currency, maximumFractionDigits: currency === "COP" ? 0 : 2 }).format(value);
  const day = (value: string) => formatDate(new Date(`${value}T12:00:00`), DAY);
  const status = data.run ? t(data.run.status === "paid" ? "payroll.run.paid" : "payroll.run.approved") : t("payroll.report.draft");

  const members = data.members.filter((member) => member.payout === payout);
  const ids = columnIdsFor(payout).filter((id) => id !== "member");
  const show = (id: string, value: number) => (id === "services" ? formatNumber(value) : `${SUBTRACTS.includes(id) && value > 0 ? "−" : ""}${money(value)}`);
  const total = (id: string) => Math.round(members.reduce((sum, member) => sum + columnValue(member, id), 0) * 100) / 100;

  return (
    <>
      <div className="print:hidden">
        <Button onClick={() => window.print()} data-testid="payroll-report-print">
          <Printer /> {t("payroll.payslip.print")}
        </Button>
      </div>
      <article className="space-y-6 rounded-2xl border border-border/60 bg-surface p-6 shadow-card sm:p-8 print:rounded-none print:border-0 print:p-0 print:shadow-none print:[&_*]:text-black" data-testid="payroll-report">
        <header className="flex flex-wrap items-start justify-between gap-4 border-b border-border/60 pb-4">
          <div>
            <Text size="sm" tone="muted">
              {[branding.data?.name, isAll ? t("metrics.allBranches") : branch?.name].filter(Boolean).join(" · ")}
            </Text>
            <Heading level={3} as="h1">
              {t("payroll.title")}
            </Heading>
            <Text tone="muted">{t("payroll.payslip.period", { from: day(data.from), to: day(data.to) })}</Text>
          </div>
          <div className="sm:text-right">
            <Text weight="semibold">{t(PAYOUT_KEYS[payout])}</Text>
            <Text size="sm" tone="muted" data-testid="payroll-report-status">
              {status}
            </Text>
          </div>
        </header>
        {members.length === 0 ? (
          <Text tone="muted">{t("payroll.empty")}</Text>
        ) : (
          <div className="overflow-x-auto print:overflow-visible">
            <table className="w-full text-sm print:text-xs">
              <thead>
                <tr className="border-b border-border/60 text-left text-ui text-text-muted">
                  <th className="py-2 pr-3 font-medium">{t("payroll.column.member")}</th>
                  {ids.map((id) => (
                    <th key={id} className="py-2 pl-3 text-right font-medium">
                      {columnLabel(t, id)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {members.map((member) => (
                  <tr key={member.memberId} className="break-inside-avoid border-b border-border/40">
                    <td className="py-2 pr-3">
                      {member.name}
                      {member.branchIds && <span className="block text-ui text-text-muted">{member.branchIds.map((id) => items.find((item) => item.id === id)?.name ?? id).join(", ")}</span>}
                    </td>
                    {ids.map((id) => (
                      <td key={id} className={cn("whitespace-nowrap py-2 pl-3 text-right tabular-nums", id === "net" && "font-medium")}>
                        {show(id, columnValue(member, id))}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="font-semibold" data-testid="payroll-report-total">
                  <td className="pt-3">{t("payroll.total")}</td>
                  {ids.map((id) => (
                    <td key={id} className="whitespace-nowrap pl-3 pt-3 text-right tabular-nums">
                      {show(id, total(id))}
                    </td>
                  ))}
                </tr>
              </tfoot>
            </table>
          </div>
        )}
        <footer className="border-t border-border/60 pt-4">
          <Text size="ui" tone="muted">
            {t("payroll.report.note")}
          </Text>
        </footer>
      </article>
    </>
  );
}
