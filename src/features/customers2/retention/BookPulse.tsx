import * as React from "react";
import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { cn } from "@/lib/utils";
import { MetricCard, SparklineChart } from "@/components/charts";
import { useMoney } from "@/features/calendar/calendarFormat";
import { CONDITION_KEYS, CONDITION_HINT_KEYS } from "../bookModel";
import type { TodayReason } from "../bookModel";
import type { RetentionReport } from "../retentionTypes";
import type { BookConditionKind } from "../types";
import { ConditionDonut } from "./ConditionDonut";
import { pulseOf, type CompareWith } from "./retentionModel";
import { RetentionCard } from "./retentionShared";
import { usePercent, type Drill, type OpenDrill } from "./retentionFormat";

const MONTH: Intl.DateTimeFormatOptions = { month: "short" };

/** Con qué motivo de Seguimiento se atiende cada condición que pide moverse. */
const FOLLOW_UP: Partial<Record<BookConditionKind, TodayReason>> = { late: "late", slipping: "slipping", lost: "lost" };


/**
 * «La clientela hoy»: el 100 % del libro, no solo quien pasa por la agenda, en un mosaico. La dona con cada condición
 * en los colores de la ficha y lo que dejaba cada grupo al año; al lado, siguen viniendo (con su curva mes a mes), se
 * están alejando, perdidos y recuperados. Todo se abre a sus personas.
 */
export function BookPulse({ report, compare, onOpen }: { report: RetentionReport; compare: CompareWith; onOpen: OpenDrill }) {
  const t = useAppT();
  const formatMoney = useMoney();
  const percent = usePercent();
  const { formatDate, formatNumber } = useLocale();
  const pulse = React.useMemo(() => pulseOf(report, compare), [report, compare]);
  /* Más alejados o más perdidos es peor: la píldora va en rojo si sube. */
  const countDelta = (delta: number | null) => (delta === null || delta === 0 ? {} : { delta, deltaLabel: `${delta > 0 ? "+" : ""}${formatNumber(delta)}`, deltaTone: delta > 0 ? ("negative" as const) : ("positive" as const) });
  const trend = report.trend.map((point) => ({ label: formatDate(new Date(`${point.month}-15T12:00:00`), MONTH), value: point.total === 0 ? 0 : Math.round((point.active / point.total) * 100) }));
  const drill = (drill: Drill) => () => onOpen(drill);
  const wonBack = report.book.wonBack;

  const openCondition = (kind: BookConditionKind) =>
    onOpen({ title: t(CONDITION_KEYS[kind]), description: t(CONDITION_HINT_KEYS[kind]), groups: [{ label: t("book.ret.people.all"), ids: report.book.conditions[kind] }], followUp: FOLLOW_UP[kind] ?? null, listQuery: `condicion=${kind}` });

  // Un mosaico de tamaños distintos: la dona alta a la izquierda; a la derecha «Siguen viniendo» a lo ancho con su curva,
  // las dos alertas lado a lado y «Recuperados» a lo ancho. En anchos medios la dona va arriba y las cifras en dos columnas.
  return (
    <div className="grid gap-stack md:grid-cols-2 xl:grid-cols-4" data-testid="retention-pulse">
      <RetentionCard
        className="md:col-span-2 xl:row-span-3"
        title={t("book.ret.pulse.barTitle")}
        description={
          report.book.conditions.none.length === 0
            ? t("book.ret.pulse.barDescriptionAll", { total: formatNumber(pulse.total) })
            : t("book.ret.pulse.barDescription", { total: formatNumber(pulse.total), none: formatNumber(report.book.conditions.none.length) })
        }
        testId="retention-book"
      >
        {pulse.total === 0 ? (
          <p className="text-sm text-text-secondary">{t("book.ret.pulse.empty")}</p>
        ) : (
          <div className="flex flex-1 items-center">
            <ConditionDonut report={report} total={pulse.total} onSelect={openCondition} />
          </div>
        )}
      </RetentionCard>

      <Tile className="md:col-span-2" label={t("book.ret.pulse.active")} onClick={drill({ title: t("book.ret.pulse.active"), groups: [{ label: t("book.ret.people.all"), ids: pulse.active }] })}>
        <MetricCard
          className="h-full"
          label={t("book.ret.pulse.active")}
          value={percent(pulse.activeShare)}
          caption={t("book.ret.pulse.activeCaption", { count: formatNumber(pulse.active.length), total: formatNumber(pulse.total) })}
          hint={t("book.ret.pulse.activeHint")}
          delta={pulse.activeDelta ?? undefined}
          deltaLabel={pulse.activeDelta === null ? undefined : t("book.ret.pulse.delta", { value: `${pulse.activeDelta > 0 ? "+" : ""}${formatNumber(pulse.activeDelta, { maximumFractionDigits: 1 })}` })}
          tone="positive"
          icon="users"
          chartPlacement="bottom"
          chart={trend.length > 1 ? <SparklineChart data={trend} height={56} ariaLabel={t("book.ret.pulse.trend")} /> : undefined}
        />
      </Tile>
      <Tile
        label={t("book.ret.pulse.atRisk")}
        onClick={drill({
          title: t("book.ret.pulse.atRisk"),
          groups: [
            { label: t(CONDITION_KEYS.slipping), ids: report.book.conditions.slipping },
            { label: t(CONDITION_KEYS.late), ids: report.book.conditions.late },
          ],
          followUp: "slipping",
        })}
      >
        <MetricCard
          className="h-full"
          label={t("book.ret.pulse.atRisk")}
          value={formatNumber(pulse.atRisk.length)}
          caption={t("book.ret.pulse.valueCaption", { money: formatMoney(pulse.atRiskValue) })}
          hint={t("book.ret.pulse.atRiskHint")}
          {...countDelta(pulse.atRiskDelta)}
          tone="warning"
          icon="trendDown"
        />
      </Tile>
      <Tile label={t("book.ret.pulse.lost")} onClick={drill({ title: t("book.ret.pulse.lost"), groups: [{ label: t("book.ret.people.all"), ids: pulse.lost }], followUp: "lost", listQuery: "condicion=lost" })}>
        <MetricCard
          className="h-full"
          label={t("book.ret.pulse.lost")}
          value={formatNumber(pulse.lost.length)}
          caption={t("book.ret.pulse.valueCaption", { money: formatMoney(pulse.lostValue) })}
          hint={t("book.ret.pulse.lostHint")}
          {...countDelta(pulse.lostDelta)}
          tone="negative"
          icon="warning"
        />
      </Tile>
      <Tile className="md:col-span-2" label={t("book.ret.pulse.wonBack")} onClick={drill({ title: t("book.ret.pulse.wonBack"), groups: [{ label: t("book.ret.people.all"), ids: wonBack }], listQuery: "recuperado=si" })}>
        <MetricCard className="h-full" label={t("book.ret.pulse.wonBack")} value={formatNumber(wonBack.length)} caption={t("book.ret.pulse.wonBackCaption")} hint={t("book.ret.pulse.wonBackHint")} tone="brand" icon="refresh" />
      </Tile>
    </div>
  );
}

/**
 * Una tarjeta de cifra que se abre a sus personas. El botón va de fondo, a lo ancho de la tarjeta, y la tarjeta encima
 * sin recibir clics, salvo su «i»: así no queda un botón dentro de otro y la «i» sigue abriendo su explicación.
 */
function Tile({ label, onClick, className, children }: { label: string; onClick: () => void; className?: string; children: React.ReactNode }) {
  const t = useAppT();
  return (
    <div className={cn("relative h-full rounded-2xl transition-transform motion-safe:hover:-translate-y-0.5 has-[>button:focus-visible]:ring-2 has-[>button:focus-visible]:ring-ring", className)}>
      <button type="button" onClick={onClick} aria-label={t("book.ret.pulse.openTile", { label })} className="absolute inset-0 rounded-2xl focus-visible:outline-none" />
      <div className="pointer-events-none relative h-full [&_[data-slot=tooltip-trigger]]:pointer-events-auto">{children}</div>
    </div>
  );
}
