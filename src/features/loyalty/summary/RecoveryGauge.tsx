import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { SegmentDonut, goldCss } from "@/components/charts";
import { RetentionCard } from "@/features/customers2/retention/retentionShared";
import type { SatisfactionResponse } from "@/features/customers2/satisfaction/satisfactionTypes";
import { FieldAction } from "@/features/customers2/v2/profileActions";
import { pct } from "@/features/marketing/campaignsModel";
import { recoveryOf } from "./summaryModel";

interface RecoveryGaugeProps {
  items: readonly SatisfactionResponse[];
  onAttention: () => void;
  className?: string;
}

/** Qué pasó con las malas, como medidor: cuánto va resuelto, cuánto contactado y, en rojo, lo que nadie ha atendido. */
export function RecoveryGauge({ items, onAttention, className }: RecoveryGaugeProps) {
  const t = useAppT();
  const { formatNumber } = useLocale();
  const split = recoveryOf(items);
  const parts = [
    { id: "resolved", label: t("loyalty.dash.recoveryResolved"), value: split.resolved, color: goldCss(0) },
    { id: "contacted", label: t("loyalty.dash.recoveryContacted"), value: split.contacted, color: goldCss(1) },
    { id: "open", label: t("loyalty.dash.recoveryOpen"), value: split.open, color: "var(--color-negative)" },
  ];
  return (
    <RetentionCard
      className={className}
      title={t("loyalty.dash.recovery")}
      description={t("loyalty.dash.recoveryHint", { count: split.total })}
      aside={split.open > 0 ? <FieldAction label={t("loyalty.dash.toAttention")} onClick={onAttention} testId="loyalty-recovery-attention" /> : undefined}
      testId="loyalty-recovery"
    >
      {split.total === 0 ? (
        <p className="text-sm text-text-muted">{t("loyalty.dash.recoveryNone")}</p>
      ) : (
        <div className="flex flex-1 flex-col items-center justify-center gap-4">
          <SegmentDonut half size={220} thickness={22} segments={parts}>
            <span className="text-3xl font-semibold tabular-nums leading-none text-text-primary">{pct(split.resolved, split.total)}%</span>
            <span className="text-xs text-text-muted">{t("loyalty.recovery.resolved")}</span>
          </SegmentDonut>
          <ul className="flex flex-wrap justify-center gap-x-5 gap-y-2">
            {parts.map((part) => (
              <li key={part.id} className="flex items-center gap-1.5 text-xs text-text-secondary">
                <span aria-hidden className="size-2 rounded-full" style={{ backgroundColor: part.color }} />
                {part.label}
                <span className="text-sm font-semibold tabular-nums text-text-primary">{formatNumber(part.value)}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </RetentionCard>
  );
}
