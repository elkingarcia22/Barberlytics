import * as React from "react";
import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { DistributionBar } from "@/components/charts";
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

interface ClientHealthCardProps {
  rows: readonly ClientSatisfaction[];
  onSee: () => void;
  onView: (view: ClientView) => void;
  className?: string;
}

/**
 * La satisfacción de toda la clientela, con las cuentas de Satisfacción: el ponderado general (lo reciente pesa más),
 * hacia dónde va y cuántos clientes van a mejor o a peor. Cada atajo abre esos clientes.
 */
export function ClientHealthCard({ rows, onSee, onView, className }: ClientHealthCardProps) {
  const t = useAppT();
  const { formatNumber } = useLocale();
  const now = React.useMemo(() => new Date(), []);
  const responses = React.useMemo(() => rows.flatMap((row) => row.responses), [rows]);
  const weighted = weightedAverageOf(responses, now);
  const one = (value: number) => formatNumber(value, { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  // Sin su número: ya está en la leyenda de la barra.
  const shortcuts: { view: ClientView; label: string; any: boolean }[] = [
    { view: "declining", label: t("loyalty.health.seeDeclining"), any: rows.some((row) => row.trend === "down") },
    { view: "improving", label: t("loyalty.health.seeImproving"), any: rows.some((row) => row.trend === "up") },
  ];
  return (
    <RetentionCard
      className={className}
      title={t("loyalty.health.title")}
      description={t("loyalty.health.hint", { count: rows.length })}
      aside={rows.length > 0 ? <FieldAction label={t("book.act.seeDetail")} onClick={onSee} testId="loyalty-health-detail" /> : undefined}
      testId="loyalty-health"
    >
      {weighted !== null && (
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <span className="font-display text-3xl font-semibold tabular-nums text-text-primary">{one(weighted)}</span>
          <Rating value={Math.round(weighted)} readOnly label={t("book.sat.clients.weightedAria", { value: one(weighted) })} />
          <TrendBadge {...groupTrendOf(responses)} />
        </div>
      )}
      <ClientTrendBar rows={rows} />
      <div className="flex flex-wrap gap-2">
        {shortcuts
          .filter((item) => item.any)
          .map((item) => (
            <Button key={item.view} size="sm" variant="outline" onClick={() => onView(item.view)} data-testid={`loyalty-health-${item.view}`}>
              {item.label}
            </Button>
          ))}
      </div>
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

/** Cómo suenan los comentarios; tocar uno filtra todo lo que opinan por ese sentimiento, y tocarlo otra vez lo quita. */
export function SentimentCard({ items, active, onPick, onSee, className }: SentimentCardProps) {
  const t = useAppT();
  const counts = sentimentCountsOf(items);
  return (
    <RetentionCard
      className={className}
      title={t("loyalty.health.sentimentTitle")}
      description={t("loyalty.health.sentimentHint", { count: counts.total, answers: items.length })}
      aside={counts.total > 0 ? <FieldAction label={t("book.act.seeDetail")} onClick={onSee} testId="loyalty-sentiment-detail" /> : undefined}
      testId="loyalty-sentiment"
    >
      <SentimentBar items={items} />
      <div className="flex flex-wrap gap-2" role="group" aria-label={t("loyalty.filters.sentiment")}>
        {SENTIMENTS.filter((id) => (active === null ? counts[id] > 0 : active === id)).map((id) => (
          <Button key={id} size="sm" variant={active === id ? "secondary" : "outline"} onClick={() => onPick(active === id ? null : id)} data-testid={`loyalty-sentiment-${id}`}>
            {active === id ? t("loyalty.health.allComments") : t("loyalty.health.only", { sentiment: t(SENTIMENT_KEYS[id]).toLocaleLowerCase() })}
          </Button>
        ))}
      </div>
    </RetentionCard>
  );
}
