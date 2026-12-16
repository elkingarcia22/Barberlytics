import { useSearchParams } from "react-router";
import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { QueryBoundary } from "@/lib/query";
import { MetricCard, MetricRing } from "@/components/charts";
import { Text } from "@/components/typography";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { useMoney } from "@/features/calendar/calendarFormat";
import { REASON_KEYS } from "@/features/customers2/bookModel";
import { FOLLOW_UP_ACTION_KEYS } from "@/features/customers2/followUpModel";
import { RESULTS_PARAM } from "@/features/customers2/followUpResultsModel";
import { useMomentImpactQuery } from "@/features/customers2/queries";
import type { MomentImpact } from "@/features/customers2/touches";
import { MOMENT_CASES_ID } from "@/features/loyalty/MomentCases";
import { InfoCard } from "@/features/team/teamShared";
import { pct } from "./campaignsModel";
import { MIN_HELD_SAMPLE, MOMENT_GOAL_KEYS, MOMENT_ORDER, VERDICT_VARIANT, liftOfMoment, momentsOverviewOf, verdictOf } from "./momentsModel";


/**
 * Fidelización › Momentos (docs/FIDELIZACION.md): lo que dejó cada momento de fidelidad
 * —cumpleaños, gracias por la primera, aniversario, hito de visitas y se le vence—, cada uno con su meta
 * (no «volvió en 14 días»: el cumpleaños, que venga en el mes; las gracias, que haga la segunda…) y comparado con los
 * apartados, a quienes no se les escribió, para ver si el momento cambia algo o vendrían igual.
 */
export function MomentsSection() {
  const t = useAppT();
  const moments = useMomentImpactQuery();
  return (
    <>
      <QueryBoundary
        query={moments}
        loading={
          <div className="space-y-section" data-testid="moments-loading">
            <Skeleton className="h-32 w-full rounded-2xl" />
            <Skeleton className="h-72 w-full rounded-2xl" />
          </div>
        }
      >
        {(data) => {
          // «Falla seguido» es del seguimiento (Clientes): aquí, solo los momentos de fidelidad.
          const items = MOMENT_ORDER.filter((reason) => reason !== "unreliable").map((reason) => data.items.find((item) => item.reason === reason)).filter((item): item is MomentImpact => item !== undefined);
          return (
            <>
              <MomentsOverview items={items} />
              <section aria-label={t("loyalty.moments.cardsAria")} className="mb-section grid gap-stack md:grid-cols-2 xl:grid-cols-3" data-testid="moments-cards">
                {items.map((item) => (
                  <MomentCard key={item.reason} item={item} />
                ))}
              </section>
            </>
          );
        }}
      </QueryBoundary>
      {/* La barra de la pantalla la pone la tabla de casos de abajo (con «Configurar»): una sola barra. */}
    </>
  );
}

function MomentsOverview({ items }: { items: readonly MomentImpact[] }) {
  const t = useAppT();
  const formatMoney = useMoney();
  const { formatNumber } = useLocale();
  const overview = momentsOverviewOf(items);
  if (overview.sent === 0) return null;
  return (
    <section aria-label={t("loyalty.moments.ovAria")} className="mb-section shrink-0">
      <div className="grid gap-stack sm:grid-cols-2 xl:grid-cols-4" data-testid="moments-overview">
        <MetricCard label={t("loyalty.moments.ov.sent")} value={formatNumber(overview.sent)} caption={t("loyalty.moments.ov.sentCaption", { count: overview.active, measuring: formatNumber(overview.measuring) })} hint={t("loyalty.moments.ov.sentHint")} tone="brand" icon="send" />
        <MetricCard
          label={t("loyalty.moments.ov.met")}
          value={`${overview.rate}%`}
          caption={t("loyalty.moments.ov.metCaption", { met: formatNumber(overview.met), measured: formatNumber(overview.measured) })}
          hint={t("loyalty.moments.ov.metHint")}
          tone="positive"
          icon="target"
          chart={<MetricRing value={overview.rate} ariaLabel={`${t("loyalty.moments.ov.met")}: ${overview.rate}%`} />}
        />
        <MetricCard
          label={t("loyalty.moments.ov.lift")}
          value={overview.lift === null ? "—" : t("loyalty.moments.points", { points: `${overview.lift > 0 ? "+" : ""}${overview.lift}` })}
          caption={overview.lift === null ? t("loyalty.moments.ov.liftFew", { count: MIN_HELD_SAMPLE }) : t("loyalty.moments.ov.liftCaption", { pct: overview.heldOutRate, count: formatNumber(overview.heldOutMeasured) })}
          hint={t("loyalty.moments.ov.liftHint")}
          tone="warning"
          icon="analytics"
        />
        <MetricCard label={t("loyalty.moments.ov.revenue")} value={formatMoney(overview.revenue)} caption={t("loyalty.moments.ov.revenueCaption")} hint={t("loyalty.moments.ov.revenueHint")} tone="positive" icon="chart" />
      </div>
    </section>
  );
}

/** Un momento: su meta, cuántos la cumplieron contra los apartados, con qué acción y lo que dejaron. */
function MomentCard({ item }: { item: MomentImpact }) {
  const t = useAppT();
  const [, setSearchParams] = useSearchParams();
  const formatMoney = useMoney();
  const { formatNumber } = useLocale();
  const verdict = verdictOf(item);
  const lift = liftOfMoment(item);
  const rate = pct(item.met, item.measured);
  const heldRate = pct(item.heldOutMet, item.heldOutMeasured);
  /* Sus casos están en esta misma pantalla, debajo: se filtran por el momento y se baja hasta ellos. */
  const open = () => {
    setSearchParams(
      (current) => {
        const params = new URLSearchParams(current);
        params.set("vista", "resultados");
        params.set(RESULTS_PARAM.reason, item.reason);
        return params;
      },
      { replace: true },
    );
    requestAnimationFrame(() => document.getElementById(MOMENT_CASES_ID)?.scrollIntoView({ behavior: "smooth", block: "start" }));
  };
  return (
    <InfoCard
      title={t(REASON_KEYS[item.reason])}
      description={t(MOMENT_GOAL_KEYS[item.reason], { days: item.days })}
      actions={<Badge variant={VERDICT_VARIANT[verdict]}>{t(`loyalty.verdict.${verdict}`, { points: lift ?? 0, count: MIN_HELD_SAMPLE })}</Badge>}
      className="flex flex-col"
    >
      <div className="flex flex-1 flex-col gap-4" data-testid={`moment-${item.reason}`}>
        {item.sent === 0 ? (
          <Text as="p" size="sm" tone="muted">
            {t("loyalty.moments.noneSent")}
          </Text>
        ) : (
          <>
            <Rate label={t("loyalty.moments.withMessage")} value={rate} detail={t("loyalty.moments.rate", { met: formatNumber(item.met), measured: formatNumber(item.measured) })} />
            <Rate label={t("loyalty.moments.withoutMessage")} value={heldRate} detail={item.heldOutMeasured === 0 ? t("loyalty.moments.noHeld") : t("loyalty.moments.rate", { met: formatNumber(item.heldOutMet), measured: formatNumber(item.heldOutMeasured) })} muted />
            {item.actions.length > 0 && (
              <ul className="space-y-1" aria-label={t("loyalty.moments.actionsAria")}>
                {item.actions.map((row) => (
                  <li key={row.action} className="flex items-baseline justify-between gap-3 text-sm">
                    <span className="text-text-secondary">{t(FOLLOW_UP_ACTION_KEYS[row.action])}</span>
                    <span className="font-medium tabular-nums text-text-primary">{t("loyalty.moments.actionRate", { pct: pct(row.met, row.measured), measured: formatNumber(row.measured) })}</span>
                  </li>
                ))}
              </ul>
            )}
            <Text as="p" size="xs" tone="muted">
              {[item.revenue !== null && item.met > 0 ? t("loyalty.moments.revenue", { amount: formatMoney(item.revenue) }) : null, item.measuring > 0 ? t("loyalty.moments.measuring", { count: formatNumber(item.measuring) }) : null].filter(Boolean).join(" · ")}
            </Text>
          </>
        )}
        <Button type="button" variant="link" size="sm" className="mt-auto h-auto self-start p-0" onClick={open}>
          {t("loyalty.moments.seeCases")}
        </Button>
      </div>
    </InfoCard>
  );
}

function Rate({ label, value, detail, muted = false }: { label: string; value: number; detail: string; muted?: boolean }) {
  return (
    <div className="space-y-1">
      <div className="flex items-baseline justify-between gap-3">
        <Text as="span" size="sm" tone={muted ? "muted" : undefined}>
          {label}
        </Text>
        <Text as="span" size="sm" weight="semibold" tabular>
          {`${value} %`} <span className="font-normal text-text-muted">{detail}</span>
        </Text>
      </div>
      <Progress value={value} color={muted ? undefined : "success"} className={muted ? "opacity-60" : undefined} aria-label={`${label}: ${value} %`} />
    </div>
  );
}
