import * as React from "react";
import { ChevronRight } from "@/icons/glyphs/ChevronRight";
import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { useCompactViewport } from "@/lib/viewport";
import { DetailHero } from "@/components/blocks";
import { EChart } from "@/components/charts";
import { ListItem, ListItemGroup, StatusBadge } from "@/components/data-display";
import { Rating } from "@/components/forms";
import { Badge } from "@/components/ui/badge";
import { CustomerAvatar } from "@/features/customers/customersShared";
import { PanelQuestion } from "@/components/panel";
import { Text } from "@/components/typography";
import { breakdownOf, byBarber, byService, type ClientSatisfaction, type RatingBreakdown } from "./clientSatisfaction";
import { RatingRows } from "./RatingPieces";
import { isOverdue, npsGroupOf } from "./satisfactionModel";
import { NPS_GROUP_KEYS, NPS_GROUP_VARIANT, RECOVERY_KEYS, RECOVERY_VARIANT } from "./satisfactionLabels";
import type { SatisfactionResponse } from "./satisfactionTypes";
import { TrendBadge } from "./TrendBadge";
import { useRatingTimeline } from "./ratingTimeline";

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
  const compact = useCompactViewport();
  const one = (value: number) => formatNumber(value, { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const barbers = breakdownOf(row.responses, byBarber);
  const services = breakdownOf(row.responses, byService);

  return (
    <div className="flex flex-col gap-section" data-testid="satisfaction-client">
      {/* Arriba, como en cada calificación: su satisfacción en grande (el ponderado en estrellas), hacia dónde va y, en
          una línea, la última, el promedio simple y lo pendiente. */}
      <DetailHero
        eyebrow={t("book.sat.client.hero")}
        value={
          <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <Rating value={Math.round(row.weighted)} readOnly size={compact ? "sm" : "lg"} label={t("book.sat.clients.weightedAria", { value: one(row.weighted) })} />
            {one(row.weighted)}
          </span>
        }
        lead={t("book.sat.client.weightedHint")}
        trend={
          <span className="flex flex-col items-end gap-1">
            <Text as="span" size="ui" tone="muted">
              {t("book.sat.clients.column.trend")}
            </Text>
            <TrendBadge trend={row.trend} delta={row.delta} level={row.weighted} />
          </span>
        }
        stats={[
          { label: t("book.sat.client.last"), value: `${formatNumber(row.last.rating)} ★` },
          { label: t("book.sat.client.simple"), value: `${one(row.average)} ★` },
          { label: t("book.sat.clients.column.pending"), value: formatNumber(row.open), tone: row.open > 0 ? "negative" : undefined },
        ]}
      />

      {row.count > 1 && <RatingTimeline row={row} />}

      {/* Con un solo barbero o servicio, el desglose repetiría sus cifras: solo con varios. */}
      {barbers.length > 1 && (
        <BreakdownSection title={t("book.sat.client.byBarber")} rows={barbers} leading={(item) => <CustomerAvatar name={item.label} size="sm" />} />
      )}
      {services.length > 1 && <BreakdownSection title={t("book.sat.client.byService")} rows={services} />}

      <PanelQuestion title={t("book.sat.client.responses")}>
        <ListItemGroup data-testid="satisfaction-client-responses">
          {row.responses.map((item) => {
            const group = npsGroupOf(item.nps);
            const status = item.recovery
              ? isOverdue(item, respondHours, now)
                ? <Badge variant="negative">{t("book.sat.recovery.overdue")}</Badge>
                : <StatusBadge vocabulary={RECOVERY_VARIANT} status={item.recovery.status} label={t(RECOVERY_KEYS[item.recovery.status])} />
              : group !== null
                ? <StatusBadge vocabulary={NPS_GROUP_VARIANT} status={group} label={t(NPS_GROUP_KEYS[group])} />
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
      </PanelQuestion>
    </div>
  );
}

function RatingTimeline({ row }: { row: ClientSatisfaction }) {
  const t = useAppT();
  const { option } = useRatingTimeline(row);
  return (
    <PanelQuestion title={t("book.sat.client.timeline")}>
      <EChart option={option} height={CHART_HEIGHT} />
    </PanelQuestion>
  );
}

/** Cómo califica a cada barbero o servicio, con su título encima. */
function BreakdownSection({ title, rows, leading }: { title: string; rows: readonly RatingBreakdown[]; leading?: (row: RatingBreakdown) => React.ReactNode }) {
  return (
    <PanelQuestion title={title}>
      <RatingRows rows={rows} leading={leading} />
    </PanelQuestion>
  );
}
