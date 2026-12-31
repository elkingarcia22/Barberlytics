import { MessageCircleWarning } from "@/icons/glyphs/MessageCircleWarning";
import { useAppT } from "@/app/i18n";
import type { AppMessageKey } from "@/app/i18n/types";
import { useLocale } from "@/i18n";
import { useCompactViewport } from "@/lib/viewport";
import { ListItem, ListItemGroup } from "@/components/data-display/ListItem";
import { Text } from "@/components/typography";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableFooter, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useBranches } from "@/features/branches";
import { DownloadMenu } from "./DownloadMenu";
import { detailSheet } from "./payrollExport";
import { RULE_KEYS, type PayrollLine, type PayrollMember } from "./types";

const DATE_TIME: Intl.DateTimeFormatOptions = { day: "2-digit", month: "short", hour: "numeric", minute: "2-digit" };
const TIME: Intl.DateTimeFormatOptions = { hour: "numeric", minute: "2-digit" };
const CUTS = [
  { id: "discount", key: "payroll.cut.lineDiscount" },
  { id: "tax", key: "payroll.cut.lineTax" },
  { id: "cost", key: "payroll.cut.lineCost" },
  { id: "refunded", key: "payroll.cut.lineRefunded" },
] as const satisfies readonly { id: keyof PayrollLine; key: AppMessageKey }[];

export interface PayrollLinesProps {
  member: PayrollMember;
  range: { from: string; to: string };
  formatMoney: (value: number) => string;
  /** El barbero mirando lo suyo: «No cuadra» en cada cita abre el reclamo. */
  onDispute?: (line: PayrollLine) => void;
}

/**
 * Las citas cobradas que arman el pago, una por una: el precio, lo que se le quitó, la base, qué regla se
 * aplicó y lo que ganó. Se descarga con lo mismo que se ve.
 */
export function PayrollLines({ member, range, formatMoney, onDispute }: PayrollLinesProps) {
  const t = useAppT();
  const compact = useCompactViewport();
  const { formatDate } = useLocale();
  const branches = useBranches();
  const branchName = (id: string) => branches.find((branch) => branch.id === id)?.name ?? id;
  const isRent = member.payout === "rent";

  /** Lo que se le quitó al precio, en palabras: «−US$ 5 descuento». Nada si la base es el precio. */
  const cutsOf = (line: PayrollLine): string =>
    CUTS.filter(({ id }) => (line[id] ?? 0) > 0)
      .map(({ id, key }) => t(key, { amount: formatMoney(line[id] ?? 0) }))
      .join(" · ");
  const total = (value: (line: PayrollLine) => number) => formatMoney(Math.round(member.lines.reduce((sum, line) => sum + value(line), 0) * 100) / 100);
  const sheet = () =>
    detailSheet(t, {
      member,
      ...range,
      branchName,
      dayOf: (line) => line.date.slice(0, 10),
      timeOf: (line) => formatDate(new Date(line.date), TIME),
    });

  return (
    <section aria-label={t("payroll.detail.lines")} className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Text variant="label">{t("payroll.detail.linesCount", { count: member.lines.length })}</Text>
        {member.lines.length > 0 && <DownloadMenu sheet={sheet} testId="payroll-detail-download" />}
      </div>
      {member.lines.length === 0 ? (
        <Text variant="muted">{t("payroll.detail.noLines")}</Text>
      ) : compact ? (
        <ListItemGroup>
          {member.lines.map((line) => (
            <ListItem
              key={line.appointmentId}
              title={line.client}
              description={
                <span className="flex flex-col whitespace-normal">
                  <span>{[line.service, line.branchId && branchName(line.branchId)].filter(Boolean).join(" · ")}</span>
                  <span className="tabular-nums">{`${formatDate(new Date(line.date), DATE_TIME)} · ${t(RULE_KEYS[line.rule])}${line.rate === null ? "" : ` · ${line.rate}%`}`}</span>
                  {cutsOf(line) && <span className="tabular-nums">{`${t("payroll.line.gross")} ${formatMoney(line.gross ?? line.sale)} · ${cutsOf(line)}`}</span>}
                  {line.collectedBy && <span>{t(line.collectedBy === "shop" ? "payroll.rent.collectedShop" : "payroll.rent.collectedBarber")}</span>}
                  {line.tip > 0 && <span className="tabular-nums">{`${t("payroll.column.tips")}: ${formatMoney(line.tip)}`}</span>}
                </span>
              }
              meta={
                <span className="flex flex-col items-end tabular-nums">
                  <span className="font-medium text-text-primary">{isRent ? (line.deduction > 0 ? `−${formatMoney(line.deduction)}` : "—") : formatMoney(line.commission)}</span>
                  <span className="text-xs">{t("payroll.line.ofBase", { amount: formatMoney(line.sale) })}</span>
                  {line.extra > 0 && <span className="text-xs">{t("payroll.line.extra", { amount: formatMoney(line.extra) })}</span>}
                </span>
              }
              actions={
                onDispute ? (
                  <Button size="icon" variant="ghost" onClick={() => onDispute(line)} aria-label={t("payroll.dispute.lineAria", { client: line.client })} data-testid="pay-line-dispute">
                    <MessageCircleWarning />
                  </Button>
                ) : undefined
              }
            />
          ))}
        </ListItemGroup>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-border/60">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t("payroll.line.visit")}</TableHead>
                <TableHead>{t("payroll.line.rule")}</TableHead>
                <TableHead className="text-right">{t("payroll.line.gross")}</TableHead>
                <TableHead className="text-right">{t("payroll.line.base")}</TableHead>
                <TableHead className="text-right">{isRent ? t("payroll.column.deductions") : t("payroll.line.commission")}</TableHead>
                <TableHead className="text-right">{t("payroll.column.tips")}</TableHead>
                {onDispute && <TableHead className="sr-only">{t("payroll.dispute.short")}</TableHead>}
              </TableRow>
            </TableHeader>
            <TableBody>
              {member.lines.map((line) => (
                <TableRow key={line.appointmentId}>
                  <TableCell className="whitespace-normal">
                    <span className="block text-text-primary">{line.client}</span>
                    <span className="block text-text-secondary">{line.service}</span>
                    <span className="block text-ui tabular-nums text-text-muted">{[formatDate(new Date(line.date), DATE_TIME), line.branchId && branchName(line.branchId)].filter(Boolean).join(" · ")}</span>
                  </TableCell>
                  <TableCell className="whitespace-nowrap text-text-secondary">
                    {t(RULE_KEYS[line.rule])}
                    {line.rate !== null && <span className="text-text-muted"> · {line.rate}%</span>}
                    {line.collectedBy && <span className="block text-ui text-text-muted">{t(line.collectedBy === "shop" ? "payroll.rent.collectedShop" : "payroll.rent.collectedBarber")}</span>}
                  </TableCell>
                  <TableCell className="text-right tabular-nums text-text-secondary">{formatMoney(line.gross ?? line.sale)}</TableCell>
                  <TableCell className="text-right tabular-nums">
                    {formatMoney(line.sale)}
                    {cutsOf(line) && <span className="block whitespace-nowrap text-ui text-text-muted">{cutsOf(line)}</span>}
                  </TableCell>
                  <TableCell className="text-right tabular-nums">
                    {isRent ? (line.deduction > 0 ? `−${formatMoney(line.deduction)}` : "—") : formatMoney(line.commission)}
                    {line.extra > 0 && <span className="block text-ui text-text-muted">{t("payroll.line.extra", { amount: formatMoney(line.extra) })}</span>}
                  </TableCell>
                  <TableCell className="text-right tabular-nums text-text-secondary">{line.tip > 0 ? formatMoney(line.tip) : "—"}</TableCell>
                  {onDispute && (
                    <TableCell className="text-right">
                      <Button size="xs" variant="ghost" onClick={() => onDispute(line)} aria-label={t("payroll.dispute.lineAria", { client: line.client })} data-testid="pay-line-dispute">
                        <MessageCircleWarning /> {t("payroll.dispute.short")}
                      </Button>
                    </TableCell>
                  )}
                </TableRow>
              ))}
            </TableBody>
            <TableFooter>
              <TableRow data-testid="payroll-detail-total">
                <TableCell colSpan={2}>{t("payroll.total")}</TableCell>
                <TableCell className="text-right tabular-nums">{total((line) => line.gross ?? line.sale)}</TableCell>
                <TableCell className="text-right tabular-nums">{total((line) => line.sale)}</TableCell>
                <TableCell className="text-right tabular-nums">{total((line) => (isRent ? line.deduction : line.commission))}</TableCell>
                <TableCell className="text-right tabular-nums">{total((line) => line.tip)}</TableCell>
                {onDispute && <TableCell />}
              </TableRow>
            </TableFooter>
          </Table>
        </div>
      )}
    </section>
  );
}
