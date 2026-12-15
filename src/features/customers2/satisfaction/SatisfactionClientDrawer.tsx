import * as React from "react";
import { ChevronRight } from "lucide-react";
import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { EChart, useChartPalette, type EChartsOption } from "@/components/charts";
import { ListItem, ListItemGroup } from "@/components/data-display";
import { Rating } from "@/components/forms";
import { Badge } from "@/components/ui/badge";
import { CustomerAvatar } from "@/features/customers/customersShared";
import { PanelCard, PanelCardHead } from "@/components/panel";
import { Text } from "@/components/typography";
import { breakdownOf, byBarber, byService, type ClientSatisfaction, type RatingBreakdown } from "./clientSatisfaction";
import { HeroFigure, RatingRows } from "./RatingPieces";
import { isOverdue, npsGroupOf } from "./satisfactionModel";
import { NPS_GROUP_KEYS, NPS_GROUP_VARIANT, RECOVERY_KEYS, RECOVERY_VARIANT } from "./satisfactionLabels";
import type { SatisfactionResponse } from "./satisfactionTypes";
import { TrendBadge } from "./TrendBadge";

const SHORT: Intl.DateTimeFormatOptions = { day: "numeric", month: "short" };
const LONG: Intl.DateTimeFormatOptions = { day: "numeric", month: "short", year: "numeric" };
const CHART_HEIGHT = 180;

/**
 * Todo lo que calificó un cliente, como página del cajón de Satisfacción: sus cifras (ponderado, la última, hacia dónde
 * va, lo pendiente), la línea de sus calificaciones en el tiempo con su ponderado, cómo califica a cada barbero y
 * servicio (si son varios), y cada respuesta, que se abre dentro del mismo cajón para atenderla.
 */
export function ClientBody({ row, onOpenResponse, respondHours }: { row: ClientSatisfaction; onOpenResponse: (item: SatisfactionResponse) => void; respondHours: number }) {
  const t = useAppT();
  const { formatDate, formatNumber } = useLocale();
  const now = React.useMemo(() => new Date(), []);
  const one = (value: number) => formatNumber(value, { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const barbers = breakdownOf(row.responses, byBarber);
  const services = breakdownOf(row.responses, byService);

  return (
    <div className="flex flex-col gap-section" data-testid="satisfaction-client">
      {/* Arriba, como en cada calificación: su satisfacción en grande (el ponderado en estrellas), hacia dónde va y, en
          una línea, la última, el promedio simple y lo pendiente. */}
      <PanelCard testId="satisfaction-client-hero">
        <PanelCardHead
          eyebrow={t("book.sat.client.hero")}
          title={
            <span className="flex items-center gap-3">
              <Rating value={Math.round(row.weighted)} readOnly size="lg" label={t("book.sat.clients.weightedAria", { value: one(row.weighted) })} />
              <span className="font-display text-2xl font-semibold tabular-nums text-text-primary">{one(row.weighted)}</span>
            </span>
          }
          aside={
            <span className="flex flex-col items-end gap-1">
              <Text as="span" size="xs" tone="muted">
                {t("book.sat.clients.column.trend")}
              </Text>
              <TrendBadge trend={row.trend} delta={row.delta} />
            </span>
          }
        />
        <Text size="sm" tone="muted">
          {t("book.sat.client.weightedHint")}
        </Text>
        <dl className="grid grid-cols-3 divide-x divide-border/60 border-t border-border/60 pt-3 text-center">
          <HeroFigure label={t("book.sat.client.last")}>{`${formatNumber(row.last.rating)} ★`}</HeroFigure>
          <HeroFigure label={t("book.sat.client.simple")}>{`${one(row.average)} ★`}</HeroFigure>
          <HeroFigure label={t("book.sat.clients.column.pending")} tone={row.open > 0 ? "negative" : undefined}>
            {formatNumber(row.open)}
          </HeroFigure>
        </dl>
      </PanelCard>

      {row.count > 1 && <RatingTimeline row={row} />}

      {/* Con un solo barbero o servicio, el desglose repetiría sus cifras: solo con varios. */}
      {barbers.length > 1 && (
        <BreakdownSection title={t("book.sat.client.byBarber")} rows={barbers} leading={(item) => <CustomerAvatar name={item.label} size="sm" />} />
      )}
      {services.length > 1 && <BreakdownSection title={t("book.sat.client.byService")} rows={services} />}

      <section aria-label={t("book.sat.client.responses")} className="flex flex-col gap-3">
        <h4 className="font-body text-sm font-semibold text-text-primary">{t("book.sat.client.responses")}</h4>
        <ListItemGroup data-testid="satisfaction-client-responses">
          {row.responses.map((item) => {
            const group = npsGroupOf(item.nps);
            const status = item.recovery
              ? isOverdue(item, respondHours, now)
                ? <Badge variant="negative">{t("book.sat.recovery.overdue")}</Badge>
                : <Badge variant={RECOVERY_VARIANT[item.recovery.status]}>{t(RECOVERY_KEYS[item.recovery.status])}</Badge>
              : group !== null
                ? <Badge variant={NPS_GROUP_VARIANT[group]}>{t(NPS_GROUP_KEYS[group])}</Badge>
                : null;
            return (
              <ListItem
                key={item.id}
                onClick={() => onOpenResponse(item)}
                leading={<Rating value={item.rating} readOnly size="sm" label={t("book.sat.detail.ratingAria", { rating: formatNumber(item.rating) })} />}
                title={`${item.service} · ${item.barberName}`}
                description={item.comment || formatDate(new Date(item.answeredAt), LONG)}
                meta={
                  <span className="flex items-center gap-3">
                    <span className="flex flex-col items-end gap-1">
                      <span>{formatDate(new Date(item.answeredAt), SHORT)}</span>
                      {status}
                    </span>
                    <ChevronRight className="size-4" aria-hidden />
                  </span>
                }
              />
            );
          })}
        </ListItemGroup>
      </section>
    </div>
  );
}

/** Sus calificaciones en el tiempo, una por respuesta, con la línea de su ponderado para ver si va por encima o por debajo. */
function RatingTimeline({ row }: { row: ClientSatisfaction }) {
  const t = useAppT();
  const { formatDate, formatNumber } = useLocale();
  const palette = useChartPalette();
  const ordered = React.useMemo(() => [...row.responses].reverse(), [row.responses]);
  const option: EChartsOption = React.useMemo(
    () => ({
      grid: { left: 8, right: 16, top: 16, bottom: 8, containLabel: true },
      tooltip: { trigger: "axis" },
      xAxis: { type: "category", data: ordered.map((item) => formatDate(new Date(item.answeredAt), SHORT)), axisTick: { show: false } },
      yAxis: { type: "value", min: 1, max: 5, interval: 1, splitLine: { lineStyle: { type: "dashed", opacity: 0.4 } } },
      series: [
        {
          type: "line",
          name: t("book.sat.column.rating"),
          data: ordered.map((item) => ({ value: item.rating, itemStyle: { color: item.rating <= 2 ? palette.negative : palette.brand } })),
          smooth: 0.3,
          symbol: "circle",
          symbolSize: 9,
          lineStyle: { color: palette.brand, width: 2 },
          markLine: {
            silent: true,
            symbol: "none",
            label: { formatter: t("book.sat.client.weightedLine", { value: formatNumber(row.weighted, { minimumFractionDigits: 1, maximumFractionDigits: 1 }) }), position: "insideStartTop", color: palette.neutral },
            lineStyle: { color: palette.neutral, type: "dashed" },
            data: [{ yAxis: row.weighted }],
          },
        },
      ],
    }),
    [ordered, palette, row.weighted, formatDate, formatNumber, t]
  );
  return (
    <section aria-label={t("book.sat.client.timeline")} className="flex flex-col gap-2">
      <h4 className="font-body text-sm font-semibold text-text-primary">{t("book.sat.client.timeline")}</h4>
      <EChart option={option} height={CHART_HEIGHT} />
    </section>
  );
}

/** Cómo califica a cada barbero o servicio, con su título encima. */
function BreakdownSection({ title, rows, leading }: { title: string; rows: readonly RatingBreakdown[]; leading?: (row: RatingBreakdown) => React.ReactNode }) {
  return (
    <section aria-label={title} className="flex flex-col gap-3">
      <h4 className="font-body text-sm font-semibold text-text-primary">{title}</h4>
      <RatingRows rows={rows} leading={leading} />
    </section>
  );
}
