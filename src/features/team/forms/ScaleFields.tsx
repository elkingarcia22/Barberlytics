import { Plus } from "@/icons/glyphs/Plus";
import { Trash2 } from "@/icons/glyphs/Trash2";
import { useAppT } from "@/app/i18n";
import { Field, NumberField } from "@/components/forms";
import { Stat } from "@/components/layout";
import { SegmentedControl } from "@/components/selection";
import { Button } from "@/components/ui/button";
import { Text } from "@/components/typography";
import { useCurrencyInput } from "@/features/branches";
import { sortTiers, type ScaleMode, type ScaleTier } from "@/features/payroll/scale";

/**
 * Una comisión por escala: desde cuánto vendido, qué porcentaje, y si ese
 * porcentaje vale para toda la venta o solo para su tramo. La usan la comisión
 * de servicios y la de productos.
 */

const TIER_STEP = 1000;
const PERCENT_STEP = 5;
const MAX_PERCENT = 100;
const MODE_HINT_KEYS = { zero: "teamMember.compensation.modeZeroHint", progressive: "teamMember.compensation.modeProgressiveHint" } as const;
const MODE_KEYS = { zero: "teamMember.compensation.modeZero", progressive: "teamMember.compensation.modeProgressive" } as const;

export interface ScaleFieldsProps {
  tiers: readonly ScaleTier[];
  mode: ScaleMode;
  /** Lo que se paga por debajo del primer tramo; de ahí sale el porcentaje del primero que se añade. */
  base: number;
  onTiersChange: (tiers: ScaleTier[]) => void;
  onModeChange: (mode: ScaleMode) => void;
  error?: string;
  formatMoney: (value: number) => string;
}

export function ScaleFields({ tiers, mode, base, onTiersChange, onModeChange, error, formatMoney }: ScaleFieldsProps) {
  const t = useAppT();
  const { symbol } = useCurrencyInput();
  const patch = (index: number, change: Partial<ScaleTier>) => onTiersChange(tiers.map((tier, i) => (i === index ? { ...tier, ...change } : tier)));
  /** Dónde acaba un tramo: donde empieza el siguiente. */
  const endOf = (tier: ScaleTier): string => {
    const next = sortTiers(tiers).find((item) => item.from > tier.from);
    return next ? t("teamMember.compensation.scaleUpTo", { amount: formatMoney(next.from) }) : t("teamMember.compensation.scaleNoLimit");
  };
  const add = () => {
    const last = sortTiers(tiers).at(-1);
    onTiersChange([...tiers, { from: (last?.from ?? 0) + TIER_STEP, percent: Math.min(MAX_PERCENT, (last?.percent ?? base) + PERCENT_STEP) }]);
  };

  return (
    <div className="space-y-3 rounded-lg bg-surface-subtle p-3" data-testid="scale-fields">
      <SegmentedControl
        size="sm"
        label={t("teamMember.compensation.mode")}
        description={t(MODE_HINT_KEYS[mode])}
        options={[
          { value: "zero", label: t(MODE_KEYS.zero) },
          { value: "progressive", label: t(MODE_KEYS.progressive) },
        ]}
        value={mode}
        onChange={(next) => onModeChange(next as ScaleMode)}
      />
      {tiers.map((tier, index) => (
        <div key={index} className="grid grid-cols-[1fr_1fr_auto] items-start gap-2">
          <Field label={t("teamMember.compensation.scaleFrom")} description={endOf(tier)}>
            <NumberField value={tier.from} onValueChange={(from) => patch(index, { from: from ?? 0 })} min={0} step={100} prefix={symbol} size="sm" stepper="none" />
          </Field>
          <Field label={t("teamMember.compensation.scalePercent")}>
            <NumberField value={tier.percent} onValueChange={(percent) => patch(index, { percent: percent ?? 0 })} min={0} max={MAX_PERCENT} suffix="%" size="sm" stepper="none" />
          </Field>
          <Button type="button" variant="destructive" size="icon-sm" className="mt-6" aria-label={t("common.delete")} onClick={() => onTiersChange(tiers.filter((_, i) => i !== index))}>
            <Trash2 />
          </Button>
        </div>
      ))}
      {error && (
        <Text variant="caption" tone="negative" role="alert">
          {error}
        </Text>
      )}
      <Button type="button" variant="outline" size="sm" onClick={add} data-testid="scale-add">
        <Plus /> {t("teamMember.compensation.addTier")}
      </Button>
    </div>
  );
}

export function ScaleView({ tiers, mode, formatMoney }: { tiers: readonly ScaleTier[]; mode: ScaleMode; formatMoney: (value: number) => string }) {
  const t = useAppT();
  return (
    <>
      <Stat label={t("teamMember.compensation.mode")}>{t(MODE_KEYS[mode])}</Stat>
      {sortTiers(tiers).map((tier) => (
        <Stat key={tier.from} label={`${t("teamMember.compensation.scaleFrom")} ${formatMoney(tier.from)}`}>
          {tier.percent}%
        </Stat>
      ))}
    </>
  );
}
