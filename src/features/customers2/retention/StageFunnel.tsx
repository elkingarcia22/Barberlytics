import * as React from "react";
import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { cn } from "@/lib/utils";
import { ProgressRing } from "@/components/data-display/ProgressRing";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CONDITION_KEYS, STAGE_KEYS } from "../bookModel";
import type { RetentionReport } from "../retentionTypes";
import { funnelOf } from "./retentionModel";
import { RetentionCard } from "./retentionShared";
import { usePercent, type OpenDrill } from "./retentionFormat";

/**
 * «De la primera visita a VIP»: las cuatro etapas de la ficha (Nuevo, Retenido, Recurrente, VIP) como un camino. En
 * cada una, cuántos llegaron, qué parte pasó a la siguiente —contando solo a quien ya se definió: pasó o se quedó—,
 * cuántos siguen en camino y quiénes se quedaron ahí (se están yendo o se perdieron). La etapa con la mayor fuga va
 * marcada.
 */
export function StageFunnel({ report, onOpen }: { report: RetentionReport; onOpen: OpenDrill }) {
  const t = useAppT();
  const percent = usePercent();
  const { formatNumber } = useLocale();
  const { steps, leak } = React.useMemo(() => funnelOf(report), [report]);
  const top = Math.max(1, steps[0]?.reached ?? 1);

  return (
    <RetentionCard title={t("book.ret.funnel.title")} description={t("book.ret.funnel.description")} testId="retention-funnel">
      <ol className="grid gap-stack md:grid-cols-4 md:gap-0">
        {steps.map((step, index) => {
          const isLeak = step.stage === leak;
          const slipping = step.stuck.filter((id) => report.people[id]?.condition === "slipping");
          const lost = step.stuck.filter((id) => report.people[id]?.condition === "lost");
          const next = steps[index + 1];
          // VIP es la última: ahí el anillo es la parte de los VIP que sigue viniendo.
          const ring = next ? step.conversion : step.inProgress + step.stuck.length === 0 ? null : (step.inProgress / (step.inProgress + step.stuck.length)) * 100;
          const ringCaption = next ? t("book.ret.funnel.moved", { stage: t(STAGE_KEYS[next.stage]) }) : t("book.ret.funnel.stillVip");
          const ringLabel = `${t(STAGE_KEYS[step.stage])}: ${ringCaption} ${ring === null ? "—" : percent(Math.round(ring * 10) / 10)}`;
          return (
            <li key={step.stage} className={cn("flex min-w-0 flex-col gap-3 md:px-4 md:first:pl-0 md:last:pr-0 md:[&:not(:first-child)]:border-l md:[&:not(:first-child)]:border-border/60")} data-testid={`retention-funnel-${step.stage}`} aria-current={isLeak ? "step" : undefined}>
              <div className="flex min-h-6 flex-wrap items-center justify-between gap-2">
                <span className="text-sm font-semibold text-text-primary">{t(STAGE_KEYS[step.stage])}</span>
                {isLeak && <Badge variant="warning">{t("book.ret.funnel.leak")}</Badge>}
              </div>
              <span className="text-xs text-text-muted">{t("book.ret.funnel.from", { count: step.from })}</span>
              {/* El anillo dice qué parte pasa a la etapa siguiente (en VIP, qué parte sigue viniendo); al lado, cuántos llegaron. */}
              <div className="flex items-center gap-4">
                <ProgressRing size="lg" value={ring ?? 0} max={100} color={isLeak ? "warning" : "primary"} aria-label={ringLabel} data-testid={`retention-funnel-ring-${step.stage}`}>
                  <span className={cn("text-sm font-semibold tabular-nums", isLeak ? "text-status-warning" : "text-text-primary")}>{ring === null ? "—" : `${formatNumber(Math.round(ring))} %`}</span>
                </ProgressRing>
                <div className="flex min-w-0 flex-col gap-0.5">
                  <span className="flex items-baseline gap-1.5">
                    <span className="text-2xl font-semibold tabular-nums text-text-primary">{formatNumber(step.reached)}</span>
                    <span className="text-xs text-text-muted">{t("book.ret.funnel.reached")}</span>
                  </span>
                  <span className="text-xs text-text-secondary">{ringCaption}</span>
                </div>
              </div>
              <dl className="flex flex-col gap-1 text-xs">
                {next && (
                  <div className="flex items-center justify-between gap-2">
                    <dt className="text-text-secondary">{t("book.ret.funnel.inProgress")}</dt>
                    <dd className="tabular-nums text-text-primary">{formatNumber(step.inProgress)}</dd>
                  </div>
                )}
                {index > 0 && (
                  <div className="flex items-center justify-between gap-2">
                    <dt className="text-text-secondary">{t("book.ret.funnel.ofFirst")}</dt>
                    <dd className="tabular-nums text-text-primary">{percent(Math.round((step.reached / top) * 1000) / 10)}</dd>
                  </div>
                )}
              </dl>
              <Button
                size="sm"
                variant={isLeak ? "outline" : "ghost"}
                className="mt-auto justify-between"
                disabled={step.stuck.length === 0}
                onClick={() =>
                  onOpen({
                    title: t("book.ret.funnel.drill", { stage: t(STAGE_KEYS[step.stage]) }),
                    description: t("book.ret.funnel.drillHint"),
                    groups: [
                      { label: t(CONDITION_KEYS.slipping), ids: slipping },
                      { label: t(CONDITION_KEYS.lost), ids: lost },
                    ],
                    followUp: step.stage === "new" ? "noSecond" : slipping.length > 0 ? "slipping" : "lost",
                    listQuery: `etapa=${step.stage}`,
                  })
                }
              >
                {t("book.ret.funnel.stuck")}
                <span className="tabular-nums">{formatNumber(step.stuck.length)}</span>
              </Button>
            </li>
          );
        })}
      </ol>
    </RetentionCard>
  );
}
