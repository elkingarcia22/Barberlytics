import * as React from "react";
import { ArrowRight } from "lucide-react";
import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { cn } from "@/lib/utils";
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
          return (
            <li key={step.stage} className={cn("flex min-w-0 flex-col gap-3 md:px-4 md:first:pl-0 md:last:pr-0 md:[&:not(:first-child)]:border-l md:[&:not(:first-child)]:border-border/60")} data-testid={`retention-funnel-${step.stage}`} aria-current={isLeak ? "step" : undefined}>
              <div className="flex min-h-6 flex-wrap items-center justify-between gap-2">
                <span className="text-sm font-semibold text-text-primary">{t(STAGE_KEYS[step.stage])}</span>
                {isLeak && <Badge variant="warning">{t("book.ret.funnel.leak")}</Badge>}
              </div>
              <span className="text-xs text-text-muted">{t("book.ret.funnel.from", { count: step.from })}</span>
              <div className="flex items-baseline gap-1.5">
                <span className="text-2xl font-semibold tabular-nums text-text-primary">{formatNumber(step.reached)}</span>
                <span className="text-xs text-text-muted">{t("book.ret.funnel.reached")}</span>
              </div>
              {/* Cuántos llegaron frente a los que vinieron una vez: el embudo a escala. */}
              <span aria-hidden className="h-1.5 w-full overflow-hidden rounded-full bg-border-strong/50">
                <span className={cn("block h-full rounded-full", isLeak ? "bg-status-warning" : "bg-primary")} style={{ width: `${(step.reached / top) * 100}%` }} />
              </span>
              <dl className="flex flex-col gap-1 text-xs">
                {step.conversion !== null && (
                  <div className="flex items-center justify-between gap-2">
                    <dt className="flex items-center gap-1 text-text-secondary">
                      <ArrowRight className="size-3" aria-hidden />
                      {t("book.ret.funnel.moved", { stage: t(STAGE_KEYS[steps[index + 1].stage]) })}
                    </dt>
                    <dd className={cn("font-semibold tabular-nums", isLeak ? "text-status-warning" : "text-text-primary")}>{percent(step.conversion)}</dd>
                  </div>
                )}
                <div className="flex items-center justify-between gap-2">
                  <dt className="text-text-secondary">{t(step.moved === null ? "book.ret.pulse.active" : "book.ret.funnel.inProgress")}</dt>
                  <dd className="tabular-nums text-text-primary">{formatNumber(step.inProgress)}</dd>
                </div>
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
