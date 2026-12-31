import { Send } from "@/icons/glyphs/Send";
import { Star } from "@/icons/glyphs/Star";
import { toast } from "sonner";
import { useAppT } from "@/app/i18n";
import type { AppMessageKey } from "@/app/i18n/types";
import { useLocale } from "@/i18n";
import { describeError } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { useRequestReviews, useReviewCandidates } from "@/features/team/operations/operationsApi";
import { QueryBoundary } from "@/lib/query";
import { EmptyState, LoadingRegion } from "@/components/feedback";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { Text } from "@/components/typography";
import { DividedRowsSkeleton } from "@/features/team/teamShared";
import { useReputation, type Reputation } from "../barberPay";
import { InfoCard } from "@/components/layout";
import { useCompactViewport } from "@/lib/viewport";
import { MetricRow } from "@/components/blocks";

const DAY: Intl.DateTimeFormatOptions = { day: "numeric", month: "short" };
const THEME_KEYS: Readonly<Record<Reputation["themes"][number]["id"], AppMessageKey>> = {
  punctual: "payroll.reputation.theme.punctual",
  cut: "payroll.reputation.theme.cut",
  beard: "payroll.reputation.theme.beard",
  care: "payroll.reputation.theme.care",
  wait: "payroll.reputation.theme.wait",
};

/**
 * Mi reputación: el promedio de sus reseñas, cómo va frente a los 90 días anteriores, el reparto de estrellas, lo que
 * más repiten sus clientes y las últimas reseñas. En la demo, las de ejemplo van marcadas.
 */
export function MyReputationView({ memberId, branchId }: { memberId: string; branchId: string }) {
  const t = useAppT();
  const query = useReputation(memberId);
  return (
    <div className="space-y-section">
      <AskForReviews memberId={memberId} branchId={branchId} />
      <QueryBoundary query={query} loading={<ReputationLoading />}>
        {(data) => (data.total === 0 ? <EmptyState icon="star" title={t("payroll.reputation.emptyTitle")} description={t("payroll.reputation.emptyHint")} /> : <ReputationBody data={data} />)}
      </QueryBoundary>
    </div>
  );
}

/**
 * «Pide reseñas»: los clientes que atendió en las dos últimas semanas sin calificar la visita (ni pedido en 30 días)
 * reciben por WhatsApp el mismo mensaje del pedido automático, con su nombre. Sin candidatos no se muestra.
 */
function AskForReviews({ memberId, branchId }: { memberId: string; branchId: string }) {
  const t = useAppT();
  const compact = useCompactViewport();
  const candidates = useReviewCandidates(branchId, memberId);
  const ask = useRequestReviews(branchId, memberId);
  const items = candidates.data?.items ?? [];
  if (items.length === 0) return null;
  const names = items.slice(0, 3).map((item) => item.name.split(" ")[0]).join(", ");
  const send = (
    <Button
      size="sm"
      disabled={ask.isPending}
      onClick={() => ask.mutate(undefined, { onSuccess: (data) => toast.success(t("payroll.reputation.ask.sent", { count: data.sent })), onError: (error) => toast.error(describeError(error).description) })}
      data-testid="ask-reviews"
    >
      <Send /> {t("payroll.reputation.ask.send", { count: items.length })}
    </Button>
  );
  return (
    <InfoCard
      title={t("payroll.reputation.ask.title")}
      description={t("payroll.reputation.ask.hint", { count: items.length, names, more: Math.max(0, items.length - 3) })}
      actions={compact ? undefined : send}
    >
      {compact && <div className="mb-3 [&>button]:h-11 [&>button]:w-full">{send}</div>}
      <Text size="ui" tone="muted">
        {t("payroll.reputation.ask.note")}
      </Text>
    </InfoCard>
  );
}

/** Las dos cifras con su título, el reparto de estrellas, los temas y las últimas reseñas, mientras llegan. */
function ReputationLoading() {
  const t = useAppT();
  return (
    <LoadingRegion className="space-y-section">
      <MetricRow
        loading
        label={t("payroll.mine.tab.reputation")}
        items={[
          { label: t("payroll.reputation.average"), tone: "brand", icon: "star" },
          { label: t("payroll.reputation.last90"), tone: "positive", icon: "trendUp" },
        ]}
      />
      <div className="grid gap-stack lg:grid-cols-2">
        <InfoCard title={t("payroll.reputation.distribution")}>
          <div className="space-y-2">
            {[90, 60, 35, 20, 10].map((width) => (
              <div key={width} className="flex items-center gap-3">
                <Skeleton className="h-3.5 w-10 shrink-0" />
                <div className="flex-1">
                  <Skeleton className="h-2 rounded-full" style={{ width: `${width}%` }} />
                </div>
                <Skeleton className="h-3.5 w-8 shrink-0" />
              </div>
            ))}
          </div>
        </InfoCard>
        <InfoCard title={t("payroll.reputation.themes")} description={t("payroll.reputation.themesHint")}>
          <div className="flex flex-wrap gap-2">
            {["w-24", "w-20", "w-28", "w-16"].map((width) => (
              <Skeleton key={width} className={`h-5 rounded-full ${width}`} />
            ))}
          </div>
        </InfoCard>
      </div>
      <InfoCard title={t("payroll.reputation.recent")}>
        <DividedRowsSkeleton rows={3} region={false} />
      </InfoCard>
    </LoadingRegion>
  );
}

function ReputationBody({ data }: { data: Reputation }) {
  const t = useAppT();
  const { formatDate, formatNumber } = useLocale();
  const one = (value: number | null) => (value === null ? "—" : formatNumber(value, { minimumFractionDigits: 1, maximumFractionDigits: 1 }));
  const delta = data.last90.rating !== null && data.previous90.rating !== null ? Math.round((data.last90.rating - data.previous90.rating) * 10) / 10 : null;
  const max = Math.max(1, ...data.distribution.map((row) => row.count));

  return (
    <div className="space-y-section" data-testid="my-reputation">
      <MetricRow
        label={t("payroll.mine.tab.reputation")}
        items={[
          { label: t("payroll.reputation.average"), value: `${one(data.rating)} ★`, caption: t("payroll.reputation.count", { count: data.total }), tone: "brand", icon: "star" },
          { label: t("payroll.reputation.last90"), value: `${one(data.last90.rating)} ★`, delta: delta ?? undefined, deltaLabel: delta === null ? undefined : `${delta > 0 ? "+" : ""}${one(delta)}`, caption: delta === null ? t("payroll.reputation.noPrevious") : t("payroll.reputation.vsPrevious", { rating: one(data.previous90.rating) }), tone: delta !== null && delta < 0 ? "warning" : "positive", icon: delta !== null && delta < 0 ? "trendDown" : "trendUp" },
        ]}
      />
      {data.sample && (
        <Text size="ui" tone="muted">
          {t("payroll.reputation.sample")}
        </Text>
      )}
      <div className="grid gap-stack lg:grid-cols-2">
        <InfoCard title={t("payroll.reputation.distribution")}>
          <ul className="space-y-2">
            {data.distribution.map((row) => (
              <li key={row.stars} className="flex items-center gap-3 text-sm">
                <span className="flex w-10 shrink-0 items-center gap-1 tabular-nums text-text-secondary">
                  {row.stars} <Star className="size-3.5" aria-hidden />
                </span>
                <Progress value={Math.round((row.count / max) * 100)} className="flex-1" aria-label={t("payroll.reputation.starsAria", { stars: row.stars, count: row.count })} />
                <span className="w-8 text-right tabular-nums text-text-muted">{row.count}</span>
              </li>
            ))}
          </ul>
        </InfoCard>
        <InfoCard title={t("payroll.reputation.themes")} description={t("payroll.reputation.themesHint")}>
          {data.themes.length === 0 ? (
            <Text variant="muted">{t("payroll.reputation.noThemes")}</Text>
          ) : (
            <div className="flex flex-wrap gap-2">
              {data.themes.map((theme) => (
                <Badge key={theme.id} variant={theme.tone === "negative" ? "warning" : "positive"}>
                  {t(THEME_KEYS[theme.id])} · {theme.count}
                </Badge>
              ))}
            </div>
          )}
        </InfoCard>
      </div>
      <InfoCard title={t("payroll.reputation.recent")}>
        <ul className="divide-y divide-border/60">
          {data.recent.map((review) => (
            <li key={review.id} className="space-y-1 py-3 first:pt-0 last:pb-0">
              <div className="flex items-center justify-between gap-2 text-sm">
                <span className="font-medium text-text-primary">{review.clientName}</span>
                <span className="tabular-nums text-text-muted">
                  {"★".repeat(review.rating)} · {formatDate(new Date(review.createdAt), DAY)}
                </span>
              </div>
              {review.comment && <Text size="sm">{review.comment}</Text>}
            </li>
          ))}
        </ul>
      </InfoCard>
    </div>
  );
}
