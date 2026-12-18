import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { ChartLegend, SegmentDonut, goldCss } from "@/components/charts";
import type { RecoveryStatus, SatisfactionResponse } from "@/features/customers2/satisfaction/satisfactionTypes";
import { FieldAction } from "@/features/customers2/v2/profileActions";
import { pct } from "@/features/marketing/campaignsModel";
import { recoveryOf } from "./summaryModel";
import { InfoCard } from "@/components/layout";

interface RecoveryGaugeProps {
  items: readonly SatisfactionResponse[];
  /** Abre el detalle; con un estado, en esa pestaña. */
  onStatus: (status?: RecoveryStatus) => void;
  className?: string;
}

/** Qué pasó con las malas, como medidor: cuánto va resuelto, cuánto contactado y, en rojo, lo que nadie ha atendido. */
export function RecoveryGauge({ items, onStatus, className }: RecoveryGaugeProps) {
  const t = useAppT();
  const { formatNumber } = useLocale();
  const split = recoveryOf(items);
  const parts: { id: RecoveryStatus; label: string; value: number; color: string }[] = [
    { id: "resolved", label: t("loyalty.dash.recoveryResolved"), value: split.resolved, color: goldCss(0) },
    { id: "contacted", label: t("loyalty.dash.recoveryContacted"), value: split.contacted, color: goldCss(1) },
    { id: "open", label: t("loyalty.dash.recoveryOpen"), value: split.open, color: "var(--color-negative)" },
  ];
  return (
    <InfoCard accent
      className={className}
      title={t("loyalty.dash.recovery")}
      description={t("loyalty.dash.recoveryHint", { count: split.total })}
      actions={split.total > 0 ? <FieldAction label={t("book.act.seeDetail")} onClick={() => onStatus()} testId="loyalty-recovery-detail" /> : undefined}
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
          <ChartLegend align="center" testId="loyalty-recovery" onSelect={(id) => onStatus(id as RecoveryStatus)} items={parts.map((part) => ({ ...part, value: formatNumber(part.value), disabled: part.value === 0 }))} />
        </div>
      )}
    </InfoCard>
  );
}
