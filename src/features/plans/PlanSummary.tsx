import { useAppT } from "@/app/i18n";
import { Text } from "@/components/typography";
import { usePlanFormat } from "./planFormat";
import { planTotal, type Plan } from "./plansTypes";

export interface PlanSummaryProps {
  plan: Plan;
  branches: number;
  extraBranchPrice: number;
}

/** De qué está hecho el total: los meses, el descuento del anual y las sucursales adicionales. */
export function PlanSummary({ plan, branches, extraBranchPrice }: PlanSummaryProps) {
  const t = useAppT();
  const { money } = usePlanFormat();
  const { base, discount, extraBranches, extra, total } = planTotal(plan, branches, extraBranchPrice);
  const lines = [
    { label: t("plan.summary.months", { name: plan.name, count: plan.months }), value: money(base) },
    ...(discount > 0 ? [{ label: t("plan.summary.discount", { percent: plan.discount }), value: `−${money(discount)}` }] : []),
    ...(extraBranches > 0 ? [{ label: t("plan.summary.branches", { count: extraBranches }), value: money(extra) }] : []),
  ];
  return (
    <dl className="space-y-2" data-testid="plan-summary">
      {lines.map((line) => (
        <div key={line.label} className="flex items-baseline justify-between gap-4">
          <dt>
            <Text as="span" size="sm" tone="secondary">
              {line.label}
            </Text>
          </dt>
          <dd className="text-sm tabular-nums text-text-primary">{line.value}</dd>
        </div>
      ))}
      <div className="flex items-baseline justify-between gap-4 border-t border-border/60 pt-3">
        <dt className="font-semibold text-text-primary">{t("plan.summary.total")}</dt>
        <dd className="text-lg font-semibold tabular-nums text-text-primary">{money(total)}</dd>
      </div>
    </dl>
  );
}
