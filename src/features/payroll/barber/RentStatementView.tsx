import { useAppT } from "@/app/i18n";
import type { AppMessageKey } from "@/app/i18n/types";
import { useLocale } from "@/i18n";
import { QueryBoundary } from "@/lib/query";
import { StatusBadge } from "@/components/data-display/StatusBadge";
import { Text } from "@/components/typography";
import { LoadingRegion, SkeletonTableRows } from "@/components/feedback";
import { useCompactViewport } from "@/lib/viewport";
import { ListItem, ListItemGroup } from "@/components/data-display/ListItem";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useRentStatement } from "../barberPay";
import { MetricRow } from "@/components/blocks";

const DAY: Intl.DateTimeFormatOptions = { day: "numeric", month: "short" };
const STATUS: Readonly<Record<"open" | "approved" | "paid", { key: AppMessageKey; badge: "pending" | "active" | "completed" }>> = {
  open: { key: "payroll.statement.open", badge: "pending" },
  approved: { key: "payroll.statement.approved", badge: "active" },
  paid: { key: "payroll.statement.closed", badge: "completed" },
};

/**
 * El estado de cuenta de la renta, ciclo por ciclo: lo que la barbería le guardó, la renta y las deducciones, lo que
 * pagó y el saldo que se arrastra. Responde «¿cuánto debo y desde cuándo?» sin sumar periodos a mano.
 */
export function RentStatementView({ branchId, memberId = null, formatMoney }: { branchId: string; memberId?: string | null; formatMoney: (value: number) => string }) {
  const t = useAppT();
  const compact = useCompactViewport();
  const { formatDate } = useLocale();
  const query = useRentStatement(branchId, memberId);
  const day = (value: string) => formatDate(new Date(`${value}T12:00:00`), DAY);
  const signed = (value: number) => (value === 0 ? formatMoney(0) : `${value > 0 ? "+" : "−"}${formatMoney(Math.abs(value))}`);

  return (
    <QueryBoundary query={query} loading={
      <LoadingRegion className="space-y-section">
        <MetricRow
          loading
          label={t("payroll.mine.summaryAria")}
          items={[
            { label: t("payroll.statement.balance"), tone: "brand", icon: "building" },
            { label: t("payroll.statement.paidTotal"), tone: "brand", icon: "check" },
          ]}
        />
        <div className="overflow-hidden rounded-2xl border border-border/60 bg-surface">
          <SkeletonTableRows columns={7} rows={5} avatar={false} />
        </div>
      </LoadingRegion>
    }>
      {(data) => (
        <div className="space-y-section" data-testid="rent-statement">
          <MetricRow
            label={t("payroll.mine.summaryAria")}
            items={[
              { label: t("payroll.statement.balance"), value: data.balance < 0 ? t("payroll.mine.netOwes", { amount: formatMoney(-data.balance) }) : data.balance === 0 ? t("payroll.rent.upToDate") : t("payroll.statement.shopOwesYou", { amount: formatMoney(data.balance) }), caption: t(data.balance < 0 ? "payroll.statement.owesCaption" : "payroll.statement.okCaption", { count: data.rows.length }), tone: data.balance < 0 ? "warning" : "positive", icon: "building" },
              { label: t("payroll.statement.paidTotal"), value: formatMoney(data.rows.reduce((sum, row) => sum + row.paid, 0)), caption: t("payroll.statement.paymentsCount", { count: data.payments.length }), tone: "brand", icon: "check" },
            ]}
          />
          {compact ? (
            <ListItemGroup>
              {[...data.rows].reverse().map((row) => (
                <ListItem
                  key={row.from}
                  title={<span className="tabular-nums">{`${day(row.from)} – ${day(row.to)}`}</span>}
                  description={
                    <span className="flex flex-col whitespace-normal tabular-nums">
                      <span>{`${t("payroll.rent.held")}: ${formatMoney(row.held)}`}</span>
                      <span>{`${t("payroll.statement.charges")}: −${formatMoney(row.rent + row.deductions)}`}</span>
                      <span>{`${t("payroll.rent.paid")}: ${formatMoney(row.paid)}`}</span>
                      {row.paidOut > 0 && <span>{`${t("payroll.statement.paidOut")}: −${formatMoney(row.paidOut)}`}</span>}
                    </span>
                  }
                  // Un ciclo sin cerrar es lo normal: solo se marca el que cambió.
                  badge={row.status === "open" ? undefined : <StatusBadge status={STATUS[row.status].badge} label={t(STATUS[row.status].key)} />}
                  meta={
                    <span className="flex flex-col items-end">
                      <span className="text-xs">{t("payroll.statement.running")}</span>
                      <span className={row.running < 0 ? "font-semibold tabular-nums text-status-warning" : "font-semibold tabular-nums text-text-primary"}>{signed(row.running)}</span>
                    </span>
                  }
                />
              ))}
            </ListItemGroup>
          ) : (
          <div className="overflow-x-auto rounded-2xl border border-border/60 bg-surface">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t("payroll.statement.cycle")}</TableHead>
                  <TableHead className="text-right">{t("payroll.rent.held")}</TableHead>
                  <TableHead className="text-right">{t("payroll.statement.charges")}</TableHead>
                  <TableHead className="text-right">{t("payroll.rent.paid")}</TableHead>
                  <TableHead className="text-right">{t("payroll.statement.paidOut")}</TableHead>
                  <TableHead className="text-right">{t("payroll.statement.cycleBalance")}</TableHead>
                  <TableHead className="text-right">{t("payroll.statement.running")}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {[...data.rows].reverse().map((row) => (
                  <TableRow key={row.from}>
                    <TableCell className="whitespace-nowrap">
                      <span className="mr-2 tabular-nums">
                        {day(row.from)} – {day(row.to)}
                      </span>
                      <StatusBadge status={STATUS[row.status].badge} label={t(STATUS[row.status].key)} />
                    </TableCell>
                    <TableCell className="text-right tabular-nums">{formatMoney(row.held)}</TableCell>
                    <TableCell className="text-right tabular-nums text-status-warning">−{formatMoney(row.rent + row.deductions)}</TableCell>
                    <TableCell className="text-right tabular-nums">{formatMoney(row.paid)}</TableCell>
                    <TableCell className="text-right tabular-nums">{row.paidOut > 0 ? `−${formatMoney(row.paidOut)}` : "—"}</TableCell>
                    <TableCell className={row.balance < 0 ? "text-right tabular-nums text-status-warning" : "text-right tabular-nums"}>{signed(row.balance)}</TableCell>
                    <TableCell className={row.running < 0 ? "text-right font-semibold tabular-nums text-status-warning" : "text-right font-semibold tabular-nums"}>{signed(row.running)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          )}
          <Text size="xs" tone="muted">
            {t("payroll.statement.note")}
          </Text>
        </div>
      )}
    </QueryBoundary>
  );
}
