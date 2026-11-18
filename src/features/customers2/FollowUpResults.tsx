import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { QueryBoundary } from "@/lib/query";
import { EmptyState } from "@/components/feedback";
import { Skeleton } from "@/components/ui/skeleton";
import { Text } from "@/components/typography";
import { useMoney } from "@/features/calendar/calendarFormat";
import { InfoCard, Stat } from "@/features/team/teamShared";
import { shareOf } from "./bookModel";
import type { FollowUpResults as Results } from "./retentionTypes";
import { useFollowUpResultsQuery } from "./queries";

const DATE: Intl.DateTimeFormatOptions = { weekday: "short", day: "numeric", month: "short" };

/**
 * Lo que dejó cada tanda (docs/CLIENTES_REDISENO.md §4.2, «Resultados»): de los que recibieron el mensaje y de
 * los parecidos que se apartaron a propósito, cuántos volvieron —vinieron o reservaron— en los días
 * siguientes. Sin grupo apartado solo se puede decir «volvió después del mensaje», no «por el mensaje».
 */
export function FollowUpResults() {
  const query = useFollowUpResultsQuery();
  return (
    <QueryBoundary query={query} loading={<Skeleton className="h-48 w-full rounded-2xl" />}>
      {(data) => <ResultsList data={data} />}
    </QueryBoundary>
  );
}

function ResultsList({ data }: { data: Results }) {
  const t = useAppT();
  const formatMoney = useMoney();
  const { formatDate, formatNumber } = useLocale();
  const percent = (part: number, total: number) => `${formatNumber(shareOf(part, total), { maximumFractionDigits: 1 })} %`;
  if (data.batches.length === 0) return <EmptyState icon="chart" title={t("book.res.empty.title")} description={t("book.res.empty.hint")} />;
  return (
    <div className="flex flex-col gap-stack" data-testid="follow-up-results">
      <Text variant="muted">{t("book.res.hint", { days: data.windowDays })}</Text>
      {data.batches.map((batch) => (
        <InfoCard key={batch.id} title={t("book.res.batch", { date: formatDate(new Date(batch.at), DATE) })} description={t("book.res.by", { name: batch.by })}>
          <div className="grid gap-2 sm:grid-cols-3">
            <Stat
              label={t("book.res.messaged")}
            >{`${t("book.res.returned", { returned: formatNumber(batch.messaged.returned), count: formatNumber(batch.messaged.count) })} · ${percent(batch.messaged.returned, batch.messaged.count)}`}</Stat>
            <Stat label={t("book.res.heldOut")}>
              {batch.heldOut.count === 0 ? "—" : `${t("book.res.returned", { returned: formatNumber(batch.heldOut.returned), count: formatNumber(batch.heldOut.count) })} · ${percent(batch.heldOut.returned, batch.heldOut.count)}`}
            </Stat>
            <Stat label={t("book.res.revenueLabel")}>{formatMoney(batch.messaged.revenue)}</Stat>
          </div>
          <div className="mt-3 flex flex-col gap-1 text-sm text-text-secondary">
            <p>
              {batch.heldOut.count === 0
                ? t("book.res.noHoldout")
                : t("book.res.compare", {
                    with: formatNumber(shareOf(batch.messaged.returned, batch.messaged.count), { maximumFractionDigits: 1 }),
                    without: formatNumber(shareOf(batch.heldOut.returned, batch.heldOut.count), { maximumFractionDigits: 1 }),
                  })}
            </p>
            {batch.calls.count > 0 && <p>{t("book.res.calls", { booked: formatNumber(batch.calls.booked), count: formatNumber(batch.calls.count) })}</p>}
            <p className="text-xs text-text-muted">{batch.open ? t("book.res.open", { date: formatDate(new Date(batch.windowEndsAt), DATE) }) : t("book.res.closed", { date: formatDate(new Date(batch.windowEndsAt), DATE) })}</p>
          </div>
        </InfoCard>
      ))}
    </div>
  );
}
