import * as React from "react";
import { useNavigate } from "react-router";
import { ArrowRight } from "@/icons/glyphs/ArrowRight";
import { CircleCheck } from "@/icons/glyphs/CircleCheck";
import { HeartHandshake } from "@/icons/glyphs/HeartHandshake";
import { Repeat } from "@/icons/glyphs/Repeat";
import { Scissors } from "@/icons/glyphs/Scissors";
import { StarOff } from "@/icons/glyphs/StarOff";
import { TrendingDown } from "@/icons/glyphs/TrendingDown";
import { Users } from "@/icons/glyphs/Users";
import { useAppT } from "@/app/i18n";
import type { AppMessageKey } from "@/app/i18n/types";
import { useLocale } from "@/i18n";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { useMoney } from "@/features/calendar/calendarFormat";
import type { RetentionReport } from "../retentionTypes";
import { adviceOf, type Advice, type AdviceId } from "./retentionModel";
import { usePercent, type OpenDrill } from "./retentionFormat";
import { useRatingsCross } from "./useRatingsCross";

type Tone = "positive" | "warning" | "negative" | "info";

const STYLE: Readonly<Record<AdviceId, { icon: React.ReactNode; tone: Tone }>> = {
  atRisk: { icon: <TrendingDown />, tone: "warning" },
  unhappy: { icon: <StarOff />, tone: "negative" },
  secondVisit: { icon: <Repeat />, tone: "warning" },
  barber: { icon: <Scissors />, tone: "info" },
  lost: { icon: <HeartHandshake />, tone: "negative" },
  steady: { icon: <CircleCheck />, tone: "positive" },
};

const TONE_CLASS: Readonly<Record<Tone, string>> = {
  positive: "border-status-positive/40 bg-status-positive/10 text-status-positive",
  warning: "border-status-warning/40 bg-status-warning/15 text-status-warning",
  negative: "border-status-negative/40 bg-status-negative/10 text-status-negative",
  info: "border-status-info/40 bg-status-info/10 text-status-info",
};

const DRILL_TITLE: Readonly<Record<AdviceId, AppMessageKey>> = {
  atRisk: "book.ret.advice.drill.atRisk",
  unhappy: "book.ret.advice.drill.unhappy",
  secondVisit: "book.ret.advice.drill.secondVisit",
  barber: "book.ret.advice.drill.barber",
  lost: "book.ret.advice.drill.lost",
  steady: "book.ret.advice.drill.steady",
};

/** Además de la principal, cuántas otras se muestran debajo. */
const MORE = 2;

/**
 * «Lo que toca ahora» de la clientela, con la misma forma que el de la ficha: la acción en grande con su porqué y su
 * botón, y debajo, más chicas, las siguientes. Lo decide una regla (`adviceOf`), ordenado por lo que está en juego.
 */
export function RetentionAdvice({ report, onOpen, onBarber }: { report: RetentionReport; onOpen: OpenDrill; onBarber: (id: string) => void }) {
  const t = useAppT();
  const ratings = useRatingsCross();
  const advice = React.useMemo(() => adviceOf(report, ratings.ready ? ratings.clients : undefined), [report, ratings.ready, ratings.clients]);
  const [main, ...rest] = advice;
  const copy = useAdviceCopy(report);
  const act = useAdviceAction(onOpen, onBarber);
  const style = STYLE[main.id];
  const { title, hint } = copy(main);
  const actions = act(main);
  return (
    <section className="flex flex-col gap-4 rounded-2xl border border-border/60 bg-surface p-card shadow-card" aria-label={t("book.ret.advice.title")} data-testid="retention-advice">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between" data-advice={main.id}>
        <div className="flex min-w-0 items-center gap-3">
          <span aria-hidden className={cn("flex size-11 shrink-0 items-center justify-center rounded-xl border [&>svg]:size-5", TONE_CLASS[style.tone])}>
            {style.icon}
          </span>
          <div className="flex min-w-0 flex-col gap-0.5">
            <span className="text-xs font-medium text-text-muted">{t("book.ret.advice.title")}</span>
            <span className="text-base font-semibold text-text-primary">{title}</span>
            <span className="text-xs text-text-secondary">{hint}</span>
          </div>
        </div>
        {actions.length > 0 && (
          <div className="flex shrink-0 flex-wrap gap-2">
            {actions.map((action, index) => (
              <Button key={action.label} variant={index === 0 ? "default" : "outline"} onClick={action.run}>
                {action.icon}
                {action.label}
              </Button>
            ))}
          </div>
        )}
      </div>
      {rest.length > 0 && (
        <ul className="flex flex-col divide-y divide-border/60 border-t border-border/60" aria-label={t("book.ret.advice.more")}>
          {rest.slice(0, MORE).map((item) => {
            const line = copy(item);
            const [first] = act(item);
            return (
              <li key={item.id} className="flex flex-col gap-2 pt-3 sm:flex-row sm:items-center sm:justify-between [&:not(:first-child)]:pb-0 [&:not(:last-child)]:pb-3" data-advice={item.id}>
                <span className="flex min-w-0 items-center gap-2.5">
                  <span aria-hidden className={cn("flex size-7 shrink-0 items-center justify-center rounded-lg border [&>svg]:size-3.5", TONE_CLASS[STYLE[item.id].tone])}>
                    {STYLE[item.id].icon}
                  </span>
                  <span className="min-w-0 text-sm text-text-primary">{line.title}</span>
                </span>
                {first && (
                  <Button size="sm" variant="ghost" className="self-start sm:self-auto" onClick={first.run}>
                    {first.label} <ArrowRight />
                  </Button>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

/** El título y el porqué de cada aviso, con sus cifras. */
function useAdviceCopy(report: RetentionReport): (advice: Advice) => { title: string; hint: string } {
  const t = useAppT();
  const formatMoney = useMoney();
  const percent = usePercent();
  const { formatNumber } = useLocale();
  const barberName = (id?: string) => report.barbers.find((barber) => barber.id === id)?.name ?? "";
  return (advice) => {
    const count = formatNumber(advice.count);
    const money = formatMoney(advice.value);
    switch (advice.id) {
      case "atRisk":
        return { title: t("book.ret.advice.atRisk", { count: advice.count, n: count }), hint: t("book.ret.advice.atRiskHint", { money }) };
      case "unhappy":
        return { title: t("book.ret.advice.unhappy", { count: advice.count, n: count }), hint: t("book.ret.advice.unhappyHint", { money }) };
      case "secondVisit":
        return { title: t("book.ret.advice.secondVisit", { share: percent(advice.share ?? 0) }), hint: t("book.ret.advice.secondVisitHint", { count: advice.count, n: count }) };
      case "barber":
        return { title: t("book.ret.advice.barber", { name: barberName(advice.barberId), share: percent(advice.share ?? 0), shop: percent(advice.shopShare ?? 0) }), hint: t("book.ret.advice.barberHint", { count: advice.count, n: count }) };
      case "lost":
        return { title: t("book.ret.advice.lost", { count: advice.count, n: count, money }), hint: t("book.ret.advice.lostHint") };
      case "steady":
        return { title: t("book.ret.advice.steady"), hint: t("book.ret.advice.steadyHint") };
    }
  };
}

interface AdviceAction {
  label: string;
  icon?: React.ReactNode;
  run: () => void;
}

/** Lo que se puede hacer con cada aviso: llevarlos a Seguimiento, ver quiénes o abrir la cartera del barbero. */
function useAdviceAction(onOpen: OpenDrill, onBarber: (id: string) => void): (advice: Advice) => AdviceAction[] {
  const t = useAppT();
  const navigate = useNavigate();
  return (advice) => {
    const people: AdviceAction = {
      label: t("book.ret.advice.seeWho"),
      icon: <Users />,
      run: () => onOpen({ title: t(DRILL_TITLE[advice.id], { count: advice.count }), groups: [{ label: t("book.ret.people.all"), ids: advice.ids }], followUp: advice.followUp }),
    };
    const followUp: AdviceAction | null = advice.followUp ? { label: t("book.ret.advice.goFollowUp"), run: () => navigate(`/clientes/seguimiento?motivo=${advice.followUp}`) } : null;
    switch (advice.id) {
      case "atRisk":
      case "unhappy":
      case "lost":
        return [followUp, people].filter((item): item is AdviceAction => item !== null);
      case "secondVisit":
        return [people, followUp].filter((item): item is AdviceAction => item !== null);
      case "barber":
        return advice.barberId ? [{ label: t("book.ret.advice.seeBarber"), run: () => onBarber(advice.barberId as string) }] : [];
      case "steady":
        return [];
    }
  };
}
