import * as React from "react";
import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { JourneyLoop, type JourneyLoopStep } from "@/components/data-display/JourneyLoop";
import { CONDITION_KEYS, STAGE_KEYS } from "../bookModel";
import type { RetentionReport } from "../retentionTypes";
import { funnelOf, type FunnelStep } from "./retentionModel";
import { usePercent, type Drill, type OpenDrill } from "./retentionFormat";
import { InfoCard } from "@/components/layout";

/**
 * «El camino del cliente» como un ciclo (reunión con Gilbert: «hay dos loops, el happy path y el negativo; que se vea
 * como uno solo»). Arriba el camino bueno, Nuevo → Retenido → Recurrente → VIP, con qué parte pasa a la siguiente y la
 * etapa de la que menos pasan marcada; de cada una bajan los que se salieron ahí; abajo los que se salen: se están alejando → perdidos → recuperados, que vuelven
 * al camino. Cada parada y cada salida abren a sus personas.
 */
export function StageLoop({ report, onOpen }: { report: RetentionReport; onOpen: OpenDrill }) {
  const t = useAppT();
  const percent = usePercent();
  const { formatNumber } = useLocale();
  const { steps, leak } = React.useMemo(() => funnelOf(report), [report]);
  const { conditions, wonBack } = report.book;

  const stuckDrill = (step: FunnelStep): Drill => {
    const slipping = step.stuck.filter((id) => report.people[id]?.condition === "slipping");
    const lost = step.stuck.filter((id) => report.people[id]?.condition === "lost");
    return {
      title: t("book.ret.funnel.drill", { stage: t(STAGE_KEYS[step.stage]) }),
      description: t("book.ret.funnel.drillHint"),
      groups: [
        { label: t(CONDITION_KEYS.slipping), ids: slipping },
        { label: t(CONDITION_KEYS.lost), ids: lost },
      ],
      followUp: step.stage === "new" ? "noSecond" : slipping.length > 0 ? "slipping" : "lost",
      listQuery: `etapa=${step.stage}`,
    };
  };

  const path: JourneyLoopStep[] = steps.map((step) => ({
    id: step.stage,
    label: t(STAGE_KEYS[step.stage]),
    value: formatNumber(step.reached),
    caption: step.stage === leak ? t("book.ret.funnel.leak") : t("book.ret.loop.reached"),
    highlight: step.stage === leak,
    onSelect: step.stuck.length > 0 ? () => onOpen(stuckDrill(step)) : undefined,
    exit: {
      amount: step.stuck.length,
      value: formatNumber(step.stuck.length),
      label: t("book.ret.loop.left"),
      ariaLabel: t("book.ret.loop.stuckIn", { stage: t(STAGE_KEYS[step.stage]) }),
      onSelect: step.stuck.length > 0 ? () => onOpen(stuckDrill(step)) : undefined,
    },
  }));
  const transitions = steps.slice(0, -1).map((step) => (step.conversion === null ? null : t("book.ret.loop.passes", { percent: percent(step.conversion) })));
  const leakIndex = steps.findIndex((step) => step.stage === leak);
  const atRisk = [...conditions.late, ...conditions.slipping];
  const loop: JourneyLoopStep[] = [
    {
      id: "atRisk",
      label: t("book.ret.pulse.atRisk"),
      value: formatNumber(atRisk.length),
      tone: "warning",
      onSelect: () => onOpen({ title: t("book.ret.pulse.atRisk"), groups: [{ label: t(CONDITION_KEYS.slipping), ids: conditions.slipping }, { label: t(CONDITION_KEYS.late), ids: conditions.late }], followUp: "slipping" }),
    },
    {
      id: "lost",
      label: t("book.ret.pulse.lost"),
      value: formatNumber(conditions.lost.length),
      tone: "negative",
      onSelect: () => onOpen({ title: t("book.ret.pulse.lost"), groups: [{ label: t("book.ret.people.all"), ids: conditions.lost }], followUp: "lost", listQuery: "condicion=lost" }),
    },
    {
      id: "wonBack",
      label: t("book.ret.pulse.wonBack"),
      value: formatNumber(wonBack.length),
      tone: "brand",
      onSelect: () => onOpen({ title: t("book.ret.pulse.wonBack"), groups: [{ label: t("book.ret.people.all"), ids: wonBack }], listQuery: "recuperado=si" }),
    },
  ];

  return (
    <InfoCard accent title={t("book.ret.loop.title")} description={t("book.ret.loop.description")} testId="retention-funnel">
      <JourneyLoop path={path} transitions={transitions} weakTransition={leakIndex >= 0 && leakIndex < steps.length - 1 ? leakIndex : null} loop={loop} outLabel={t("book.ret.loop.driftOut")} backLabel={t("book.ret.loop.backIn")} ariaLabel={t("book.ret.loop.title")} />
    </InfoCard>
  );
}
