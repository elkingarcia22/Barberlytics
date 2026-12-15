import * as React from "react";
import { ArrowRight } from "lucide-react";
import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { DistributionBar, WaffleChart, goldCss } from "@/components/charts";
import { Rating } from "@/components/forms";
import { Button } from "@/components/ui/button";
import { RetentionCard } from "@/features/customers2/retention/retentionShared";
import { TrendBadge } from "@/features/customers2/satisfaction/TrendBadge";
import { TREND_KEYS } from "@/features/customers2/satisfaction/clientLabels";
import { groupTrendOf, weightedAverageOf, type ClientSatisfaction, type ClientTrend, type ClientView } from "@/features/customers2/satisfaction/clientSatisfaction";
import { SENTIMENTS, sentimentCountsOf, type Sentiment } from "@/features/customers2/satisfaction/satisfactionModel";
import { SENTIMENT_KEYS } from "@/features/customers2/satisfaction/satisfactionLabels";
import type { SatisfactionResponse } from "@/features/customers2/satisfaction/satisfactionTypes";
import { FieldAction } from "@/features/customers2/v2/profileActions";
import { pct } from "@/features/marketing/campaignsModel";
import { cn } from "@/lib/utils";
import { ClientMap } from "./ClientMap";

const TREND_ORDER: readonly ClientTrend[] = ["up", "steady", "down", "single"];

/** Cuántos clientes van a mejor, se mantienen, van a peor o solo han calificado una vez, en una barra. */
export function ClientTrendBar({ rows }: { rows: readonly ClientSatisfaction[] }) {
  const t = useAppT();
  const tones = { up: "brand", down: "negative" } as const;
  return (
    <DistributionBar
      legend="row"
      segments={TREND_ORDER.map((id) => ({ id, label: t(TREND_KEYS[id]), value: rows.filter((row) => row.trend === id).length, ...(id === "up" || id === "down" ? { tone: tones[id] } : {}) }))}
      emptyLabel={t("book.sat.card.noAnswers")}
    />
  );
}

/** Los comentarios repartidos por cómo suenan: dorado a favor, rojo en contra. */
export function SentimentBar({ items }: { items: readonly SatisfactionResponse[] }) {
  const t = useAppT();
  const counts = sentimentCountsOf(items);
  const tones = { positive: "brand", negative: "negative" } as const;
  return (
    <DistributionBar
      legend="row"
      segments={SENTIMENTS.map((id) => ({ id, label: t(SENTIMENT_KEYS[id]), value: counts[id], ...(id === "mixed" ? {} : { tone: tones[id] }) }))}
      emptyLabel={t("loyalty.health.noComments")}
    />
  );
}

/** Lo que la leyenda del mapa dice de cada rumbo, con el color de sus puntos. */
const MAP_LEGEND: readonly { trend: ClientTrend; color: string; view: ClientView | null }[] = [
  { trend: "up", color: goldCss(0), view: "improving" },
  { trend: "steady", color: goldCss(1), view: null },
  { trend: "down", color: "var(--color-negative)", view: "declining" },
];

interface ClientHealthCardProps {
  rows: readonly ClientSatisfaction[];
  onSee: () => void;
  onView: (view: ClientView) => void;
  /** Al tocar un punto del mapa: sus clientes. */
  onClients: (clientIds: readonly string[]) => void;
  className?: string;
}

/**
 * La satisfacción de toda la clientela, con las cuentas de Satisfacción: el ponderado general (lo reciente pesa más),
 * hacia dónde va y un mapa con cada cliente como un punto. La leyenda cuenta cada rumbo y abre esos clientes.
 */
export function ClientHealthCard({ rows, onSee, onView, onClients, className }: ClientHealthCardProps) {
  const t = useAppT();
  const { formatNumber } = useLocale();
  const now = React.useMemo(() => new Date(), []);
  const responses = React.useMemo(() => rows.flatMap((row) => row.responses), [rows]);
  const weighted = weightedAverageOf(responses, now);
  const one = (value: number) => formatNumber(value, { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const countOf = (trend: ClientTrend) => rows.filter((row) => row.trend === trend).length;
  const single = countOf("single");
  return (
    <RetentionCard
      className={className}
      title={t("loyalty.health.title")}
      description={t("loyalty.health.hint", { count: rows.length })}
      aside={rows.length > 0 ? <FieldAction label={t("book.act.seeDetail")} onClick={onSee} testId="loyalty-health-detail" /> : undefined}
      testId="loyalty-health"
    >
      {weighted === null ? (
        <p className="text-sm text-text-muted">{t("book.sat.card.noAnswers")}</p>
      ) : (
        <>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <span className="font-display text-3xl font-semibold tabular-nums text-text-primary">{one(weighted)}</span>
            <Rating value={Math.round(weighted)} readOnly label={t("book.sat.clients.weightedAria", { value: one(weighted) })} />
            <TrendBadge {...groupTrendOf(responses)} />
          </div>
          <ClientMap rows={rows} onPoint={onClients} />
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            {MAP_LEGEND.map(({ trend, color, view }) => {
              const count = countOf(trend);
              const content = (
                <>
                  <span aria-hidden className="size-2 rounded-full" style={{ backgroundColor: color }} />
                  {t(TREND_KEYS[trend])}
                  <span className="text-sm font-semibold tabular-nums text-text-primary">{formatNumber(count)}</span>
                </>
              );
              return view && count > 0 ? (
                <Button key={trend} size="sm" variant="ghost" className="gap-1.5 px-2 text-xs font-normal text-text-secondary" onClick={() => onView(view)} data-testid={`loyalty-health-${view}`}>
                  {content}
                  <ArrowRight aria-hidden className="size-3" />
                </Button>
              ) : (
                <span key={trend} className="flex items-center gap-1.5 px-2 text-xs text-text-secondary">
                  {content}
                </span>
              );
            })}
            {single > 0 && <span className="px-2 text-xs text-text-muted">{t("loyalty.map.single", { count: single })}</span>}
          </div>
        </>
      )}
    </RetentionCard>
  );
}

interface SentimentCardProps {
  items: readonly SatisfactionResponse[];
  active: Sentiment | null;
  onPick: (sentiment: Sentiment | null) => void;
  onSee: () => void;
  className?: string;
}

const SENTIMENT_COLOR: Readonly<Record<Sentiment, string>> = { positive: goldCss(0), mixed: goldCss(1), negative: "var(--color-negative)" };

/** Cómo suenan los comentarios, de cada cien; tocar uno filtra todo lo que opinan por ese sentimiento, y tocarlo otra vez lo quita. */
export function SentimentCard({ items, active, onPick, onSee, className }: SentimentCardProps) {
  const t = useAppT();
  const { formatNumber } = useLocale();
  const [focus, setFocus] = React.useState<string | null>(null);
  const counts = sentimentCountsOf(items);
  const shown = SENTIMENTS.filter((id) => counts[id] > 0 || active === id);
  return (
    <RetentionCard
      className={className}
      title={t("loyalty.health.sentimentTitle")}
      description={t("loyalty.health.sentimentHint", { count: counts.total, answers: items.length })}
      aside={counts.total > 0 ? <FieldAction label={t("book.act.seeDetail")} onClick={onSee} testId="loyalty-sentiment-detail" /> : undefined}
      testId="loyalty-sentiment"
    >
      {counts.total === 0 && <p className="text-sm text-text-muted">{t("loyalty.health.noComments")}</p>}
      <div className="flex flex-1 flex-wrap items-center justify-center gap-x-6 gap-y-4">
        {counts.total > 0 && <WaffleChart size={216} segments={shown.map((id) => ({ id, value: counts[id], color: SENTIMENT_COLOR[id] }))} focusId={focus} onFocusChange={setFocus} onSelect={(id) => onPick(active === id ? null : (id as Sentiment))} />}
        <div className="flex min-w-32 flex-1 flex-col gap-1" role="group" aria-label={t("loyalty.filters.sentiment")}>
          {shown.map((id) => (
            <button
              key={id}
              type="button"
              aria-pressed={active === id}
              onClick={() => onPick(active === id ? null : id)}
              onMouseEnter={() => setFocus(id)}
              onMouseLeave={() => setFocus(null)}
              onFocus={() => setFocus(id)}
              onBlur={() => setFocus(null)}
              data-testid={`loyalty-sentiment-${id}`}
              className={cn("flex flex-col gap-0.5 rounded-lg px-2 py-1.5 text-left transition-colors duration-fast hover:bg-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50", active === id && "bg-muted")}
            >
              <span className="flex items-center gap-1.5 text-xs text-text-secondary">
                <span aria-hidden className="size-2 rounded-full" style={{ backgroundColor: SENTIMENT_COLOR[id] }} />
                {t(SENTIMENT_KEYS[id])}
              </span>
              <span className="pl-3.5">
                <span className="text-lg font-semibold tabular-nums text-text-primary">{pct(counts[id], counts.total)}%</span>
                <span className="text-xs tabular-nums text-text-muted"> · {formatNumber(counts[id])}</span>
              </span>
            </button>
          ))}
          <span className="px-2 pt-1 text-xs text-text-muted">{active ? t("loyalty.waffle.clear") : t("loyalty.waffle.hint")}</span>
        </div>
      </div>
    </RetentionCard>
  );
}
