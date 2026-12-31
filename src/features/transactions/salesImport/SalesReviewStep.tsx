import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { SkeletonPanel } from "@/components/feedback";
import { PanelFooter } from "@/components/overlays";
import { PanelBox } from "@/components/panel";
import { Text } from "@/components/typography";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { FileUp } from "@/icons/glyphs/FileUp";
import { describeError } from "@/lib/api";
import { useSalesReview, type SalesImport, type SalesReview, type SalesSample } from "./salesImportApi";
import { SALES_PROBLEM_KEYS } from "./salesImportLabels";
import { SalesFigures } from "./SalesFigures";

const DAY: Intl.DateTimeFormatOptions = { day: "numeric", month: "short", year: "numeric" };
const TIME: Intl.DateTimeFormatOptions = { hour: "numeric", minute: "2-digit" };

interface SalesReviewStepProps {
  item: SalesImport;
  formatMoney: (value: number) => string;
  onBack: () => void;
  onRun: () => void;
}

/** Qué va a pasar antes de guardar nada: cuántas entran, cuánto suman, cuáles no y por qué. */
export function SalesReviewStep({ item, formatMoney, onBack, onRun }: SalesReviewStepProps) {
  const t = useAppT();
  const { formatNumber } = useLocale();
  const review = useSalesReview(item.id);
  const ready = review.data?.ready ?? 0;
  return (
    <div className="space-y-5" data-testid="sales-import-review">
      {review.isPending && <SkeletonPanel />}
      {review.isError && (
        <Alert variant="destructive">
          <AlertDescription>{describeError(review.error).description}</AlertDescription>
        </Alert>
      )}
      {review.data && <ReviewBody review={review.data} formatMoney={formatMoney} />}
      <PanelFooter>
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={onBack}>
            {t("common.back")}
          </Button>
          {review.isError ? (
            <Button onClick={() => void review.refetch()} disabled={review.isFetching}>
              {t("common.retry")}
            </Button>
          ) : (
            <Button onClick={onRun} disabled={ready === 0 || review.isFetching} data-testid="sales-import-run">
              <FileUp /> {ready > 0 ? t("transactions.import.run", { count: ready, sales: formatNumber(ready) }) : t("transactions.import.action")}
            </Button>
          )}
        </div>
      </PanelFooter>
    </div>
  );
}

function ReviewBody({ review, formatMoney }: { review: SalesReview; formatMoney: (value: number) => string }) {
  const t = useAppT();
  const { formatNumber, formatDate } = useLocale();
  const day = (value: string): string => formatDate(new Date(`${value}T12:00:00`), DAY);
  const leftOut = [
    { id: "duplicated" as const, ...review.duplicated },
    { id: "skipped" as const, ...review.skipped },
    ...review.reasons.map(({ code, count, lines }) => ({ id: code, count, lines })),
  ].filter((group) => group.count > 0);
  return (
    <>
      {review.ready > 0 ? (
        <PanelBox tone="subtle" data-testid="sales-import-total">
          <div>
            <Text variant="caption">{t("transactions.import.willAdd")}</Text>
            <p className="text-2xl font-semibold tabular-nums text-text-primary">{formatMoney(review.amount)}</p>
            <Text variant="muted">
              {[t("transactions.import.sales", { count: review.ready, sales: formatNumber(review.ready) }), review.from && review.to ? t("transactions.import.range", { from: day(review.from), to: day(review.to) }) : null].filter(Boolean).join(" · ")}
            </Text>
          </div>
        </PanelBox>
      ) : (
        <Alert variant="warning">
          <AlertDescription>{t("transactions.import.nothing")}</AlertDescription>
        </Alert>
      )}
      <SalesFigures
        figures={[
          { id: "newClients", value: review.newClients },
          { id: "knownClients", value: review.knownClients },
          { id: "withoutClient", value: review.withoutClient },
          { id: "duplicated", value: review.duplicated.count },
          { id: "invalid", value: review.invalid + review.skipped.count },
        ]}
      />
      {leftOut.length > 0 && (
        <section aria-label={t("transactions.import.leftOut")} data-testid="sales-import-left-out">
          <Text variant="label">{t("transactions.import.leftOut")}</Text>
          <Accordion type="multiple">
            {leftOut.map((group) => (
              <AccordionItem key={group.id} value={group.id}>
                <AccordionTrigger data-testid={`sales-import-problem-${group.id}`}>
                  <span className="flex flex-1 justify-between gap-3 pr-3">
                    <span>{t(SALES_PROBLEM_KEYS[group.id])}</span>
                    <span className="tabular-nums text-text-secondary">{formatNumber(group.count)}</span>
                  </span>
                </AccordionTrigger>
                <AccordionContent>
                  <Text tabular>{t(group.count > group.lines.length ? "transactions.import.linesFirst" : "transactions.import.lines", { lines: group.lines.join(", "), shown: group.lines.length })}</Text>
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </section>
      )}
      <SampleTable rows={review.sample} formatMoney={formatMoney} />
    </>
  );
}

/** Las primeras filas como van a quedar; la que no entra dice por qué y muestra lo que traía. */
function SampleTable({ rows, formatMoney }: { rows: readonly SalesSample[]; formatMoney: (value: number) => string }) {
  const t = useAppT();
  const { formatDate } = useLocale();
  return (
    <section aria-label={t("transactions.import.preview")} className="space-y-2" data-testid="sales-import-sample">
      <Text variant="label">{t("transactions.import.preview")}</Text>
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{t("transactions.import.line")}</TableHead>
              <TableHead>{t("transactions.import.field.date")}</TableHead>
              <TableHead className="text-right">{t("transactions.import.field.total")}</TableHead>
              <TableHead>{t("transactions.column.client")}</TableHead>
              <TableHead>{t("transactions.column.attended")}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((row) => (
              <TableRow key={row.line}>
                <TableCell className="tabular-nums">{row.line}</TableCell>
                <TableCell className="whitespace-nowrap tabular-nums">
                  {row.date ? formatDate(new Date(row.date), DAY) : row.rawDate || t("transactions.import.empty")}
                  {row.date && !row.dayOnly && <span className="block text-ui text-text-muted">{formatDate(new Date(row.date), TIME)}</span>}
                  {row.problem && <span className="block text-ui text-status-warning">{t(SALES_PROBLEM_KEYS[row.problem])}</span>}
                </TableCell>
                <TableCell className="whitespace-nowrap text-right tabular-nums">{row.total === null ? row.rawTotal || t("transactions.import.empty") : formatMoney(row.total)}</TableCell>
                <TableCell className="whitespace-nowrap">
                  {row.client || t("transactions.import.noClient")}
                  {row.isNewClient && <span className="block text-ui text-text-muted">{t("transactions.import.newClient")}</span>}
                </TableCell>
                <TableCell className="whitespace-nowrap">
                  {row.barber}
                  <span className="block text-ui text-text-muted">{row.service}</span>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </section>
  );
}
