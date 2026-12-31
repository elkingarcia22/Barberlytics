import * as React from "react";
import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { SkeletonPanel } from "@/components/feedback";
import { PanelFooter } from "@/components/overlays";
import { Text } from "@/components/typography";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { FileUp } from "@/icons/glyphs/FileUp";
import { describeError } from "@/lib/api";
import { useImportReview, type CustomerImport, type ImportReview, type ImportSample } from "../importApi";
import { ImportFigures } from "./ImportFigures";
import { REASON_KEYS } from "./importLabels";

interface ImportReviewStepProps {
  item: CustomerImport;
  onBack: () => void;
  onRun: () => void;
}

/** Qué va a pasar antes de guardar a nadie: cuántos entran, cuáles no y por qué. */
export function ImportReviewStep({ item, onBack, onRun }: ImportReviewStepProps) {
  const t = useAppT();
  const { formatNumber } = useLocale();
  const review = useImportReview(item.id);
  const ready = review.data?.ready ?? 0;

  return (
    <div className="space-y-5" data-testid="customer-import-review">
      {review.isPending && <SkeletonPanel />}
      {review.isError && (
        <Alert variant="destructive">
          <AlertDescription>{describeError(review.error).description}</AlertDescription>
        </Alert>
      )}
      {review.data && <ReviewBody review={review.data} />}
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
            <Button onClick={onRun} disabled={ready === 0 || review.isFetching} data-testid="customer-import-run">
              <FileUp /> {ready > 0 ? t("customers.import.run", { count: ready, clients: formatNumber(ready) }) : t("customers.import.tab.import")}
            </Button>
          )}
        </div>
      </PanelFooter>
    </div>
  );
}

function ReviewBody({ review }: { review: ImportReview }) {
  const t = useAppT();
  const { formatNumber } = useLocale();
  const hasDetail = review.invalid + review.existed + review.duplicated > 0;
  return (
    <>
      <ImportFigures planned counts={{ inserted: review.ready, existed: review.existed, duplicated: review.duplicated, invalid: review.invalid, failed: 0 }} />
      {review.ready === 0 && (
        <Alert variant="warning">
          <AlertDescription>{t("customers.import.nothing")}</AlertDescription>
        </Alert>
      )}
      {review.preview.length > 0 && (
        <section aria-label={t("customers.import.preview")} className="space-y-1" data-testid="customer-import-preview">
          <Text variant="label">{t("customers.import.preview")}</Text>
          {review.preview.map((row) => (
            <Text key={row.line} tabular>
              {[row.name, row.phone, row.email].filter(Boolean).join(" · ")}
            </Text>
          ))}
        </section>
      )}
      {hasDetail && (
        <section aria-label={t("customers.import.toReview")} data-testid="customer-import-rejected">
          <Text variant="label">{t("customers.import.toReview")}</Text>
          <Accordion type="multiple">
            {review.duplicateGroups.total > 0 && (
              <Reason id="duplicated" title={t("customers.import.count.duplicated")} count={formatNumber(review.duplicated)}>
                <Text variant="muted">{t("customers.import.keepsFirst")}</Text>
                <ul className="space-y-1">
                  {review.duplicateGroups.samples.map((group) => (
                    <li key={group.phone}>
                      <Text tabular>{t("customers.import.groupLines", { phone: group.phone, lines: group.lines.join(", ") })}</Text>
                    </li>
                  ))}
                </ul>
                <MoreRows shown={review.duplicateGroups.samples.length} total={review.duplicateGroups.total} />
              </Reason>
            )}
            {review.existed > 0 && (
              <Reason id="existed" title={t("customers.import.count.existed")} count={formatNumber(review.existed)}>
                <Text variant="muted">{t("customers.import.existedHint")}</Text>
                <SampleTable rows={review.existedSamples} total={review.existed} />
              </Reason>
            )}
            {review.reasons.map((reason) => (
              <Reason key={reason.code} id={reason.code} title={t(REASON_KEYS[reason.code])} count={formatNumber(reason.count)}>
                <SampleTable rows={reason.samples} total={reason.count} />
              </Reason>
            ))}
          </Accordion>
        </section>
      )}
    </>
  );
}

function Reason({ id, title, count, children }: { id: string; title: string; count: string; children: React.ReactNode }) {
  return (
    <AccordionItem value={id}>
      <AccordionTrigger data-testid={`customer-import-reason-${id}`}>
        <span className="flex flex-1 justify-between gap-3 pr-3">
          <span>{title}</span>
          <span className="tabular-nums text-text-secondary">{count}</span>
        </span>
      </AccordionTrigger>
      <AccordionContent className="space-y-2">{children}</AccordionContent>
    </AccordionItem>
  );
}

function MoreRows({ shown, total }: { shown: number; total: number }) {
  const t = useAppT();
  const { formatNumber } = useLocale();
  return total > shown ? <Text variant="muted">{t("customers.import.showing", { shown, total: formatNumber(total) })}</Text> : null;
}

/** Las filas como venían en el archivo; un dato vacío se dice, porque suele ser el problema. */
function SampleTable({ rows, total }: { rows: readonly ImportSample[]; total: number }) {
  const t = useAppT();
  return (
    <>
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{t("customers.import.line")}</TableHead>
              <TableHead>{t("customers.import.nameShort")}</TableHead>
              <TableHead>{t("customers.import.field.phone")}</TableHead>
              <TableHead>{t("customers.import.field.email")}</TableHead>
              <TableHead>{t("customers.import.field.birthDate")}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((row) => (
              <TableRow key={row.line}>
                <TableCell className="tabular-nums">{row.line}</TableCell>
                {[row.name, row.phone, row.email, row.birthDate].map((value, index) => (
                  <TableCell key={index} className="whitespace-nowrap tabular-nums">
                    {value || <span className="text-text-muted">{t("customers.import.empty")}</span>}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      <MoreRows shown={rows.length} total={total} />
    </>
  );
}
