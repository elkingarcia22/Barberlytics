import { useAppT } from "@/app/i18n";
import { StatusBadge } from "@/components/data-display/StatusBadge";
import { Text } from "@/components/typography";

export interface PayrollReadOnlyBarProps {
  /** Se suman todas las sucursales. */
  allBranches?: boolean;
  /** Son dos fechas libres. */
  isRange?: boolean;
}

/** En lugar del estado del periodo: lo que se mira no se aprueba ni se paga, y qué hacer para eso. */
export function PayrollReadOnlyBar({ allBranches = false, isRange = false }: PayrollReadOnlyBarProps) {
  const t = useAppT();
  const reason = allBranches && isRange ? "payroll.readOnly.both" : allBranches ? "payroll.readOnly.branches" : "payroll.readOnly.range";
  return (
    <section aria-label={t("payroll.run.aria")} className="mb-section flex flex-wrap items-center gap-3 rounded-2xl border border-border/60 bg-surface-subtle px-4 py-3" data-testid="payroll-read-only">
      <StatusBadge status="inactive" label={t("payroll.readOnly.label")} />
      <Text variant="muted" className="min-w-0 grow basis-48 max-lg:basis-full">
        {t(reason)}
      </Text>
    </section>
  );
}
