import type { AppMessageKey } from "@/app/i18n/types";
import type { MomentGoalId, MomentImpact } from "@/features/customers2/touches";
import { pct } from "./campaignsModel";

/**
 * Lo que la vista Momentos de Fidelización hace con lo que dejó cada momento (docs/FIDELIZACION.md): el veredicto
 * frente a los apartados y las cifras de arriba. Sin JSX.
 */

/** Por debajo de esto un porcentaje de apartados no dice nada: se muestra, pero no se compara. */
export const MIN_HELD_SAMPLE = 8;
/** Puntos de diferencia a partir de los cuales se dice que ayuda (o que no). */
export const LIFT_POINTS = 5;

/** En qué orden se leen: los de cada cliente primero, los avisos al final. */
export const MOMENT_ORDER: readonly MomentGoalId[] = ["birthday", "firstThanks", "anniversary", "visitMilestone", "expiring", "unreliable"];

export const MOMENT_GOAL_KEYS: Readonly<Record<MomentGoalId, AppMessageKey>> = {
  birthday: "loyalty.moment.goal.birthday",
  firstThanks: "loyalty.moment.goal.firstThanks",
  anniversary: "loyalty.moment.goal.anniversary",
  visitMilestone: "loyalty.moment.goal.visitMilestone",
  expiring: "loyalty.moment.goal.expiring",
  unreliable: "loyalty.moment.goal.unreliable",
};

export type MomentVerdict = "none" | "measuring" | "fewHeld" | "helps" | "same" | "worse";

export const VERDICT_VARIANT = { none: "outline", measuring: "info", fewHeld: "outline", helps: "positive", same: "warning", worse: "negative" } as const satisfies Readonly<Record<MomentVerdict, string>>;

/** Puntos que cumplen de más los que recibieron el mensaje frente a los apartados; `null` sin con qué comparar. */
export function liftOfMoment(item: MomentImpact): number | null {
  if (item.measured === 0 || item.heldOutMeasured < MIN_HELD_SAMPLE) return null;
  return pct(item.met, item.measured) - pct(item.heldOutMet, item.heldOutMeasured);
}

/** Qué se puede decir de un momento: si ayuda, si da lo mismo o si todavía no se puede decir. */
export function verdictOf(item: MomentImpact): MomentVerdict {
  if (item.sent === 0) return "none";
  if (item.measured === 0) return "measuring";
  const lift = liftOfMoment(item);
  if (lift === null) return "fewHeld";
  if (lift >= LIFT_POINTS) return "helps";
  if (lift <= -LIFT_POINTS) return "worse";
  return "same";
}

/** Las cifras de arriba: todos los momentos juntos. */
export function momentsOverviewOf(items: readonly MomentImpact[]) {
  const sum = (pick: (item: MomentImpact) => number) => items.reduce((total, item) => total + pick(item), 0);
  const measured = sum((item) => item.measured);
  const heldOutMeasured = sum((item) => item.heldOutMeasured);
  const met = sum((item) => item.met);
  const heldOutMet = sum((item) => item.heldOutMet);
  return {
    sent: sum((item) => item.sent),
    measuring: sum((item) => item.measuring),
    measured,
    met,
    rate: pct(met, measured),
    heldOutMeasured,
    heldOutRate: pct(heldOutMet, heldOutMeasured),
    lift: measured > 0 && heldOutMeasured >= MIN_HELD_SAMPLE ? pct(met, measured) - pct(heldOutMet, heldOutMeasured) : null,
    revenue: sum((item) => item.revenue ?? 0),
    active: items.filter((item) => item.sent > 0).length,
  };
}
