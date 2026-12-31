import { useAppT } from "@/app/i18n";
import { Field, NumberField } from "@/components/forms";
import { Stat } from "@/components/layout";
import { Text } from "@/components/typography";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useCurrencyInput } from "@/features/branches";
import { productCommissionTypeSchema, type ProductCommissionType } from "@/features/payroll/scale";
import type { Compensation } from "../types";
import { ScaleFields, ScaleView } from "./ScaleFields";

/** Lo que se lleva por producto: un porcentaje de la venta, un valor por unidad o una escala propia. */

const TYPE_KEYS = {
  percent: "teamMember.compensation.productPercent",
  fixed: "teamMember.compensation.productFixed",
  scale: "teamMember.compensation.productScale",
} as const;

export interface ProductCommissionFieldsProps {
  value: Compensation;
  onChange: (value: Compensation) => void;
  errors: Record<string, string>;
  formatMoney: (value: number) => string;
}

export function ProductCommissionFields({ value, onChange, errors, formatMoney }: ProductCommissionFieldsProps) {
  const t = useAppT();
  const { symbol } = useCurrencyInput();
  return (
    <div className="space-y-4">
      <Field label={t("teamMember.compensation.productType")}>
        <Select value={value.productType} onValueChange={(next) => onChange({ ...value, productType: next as ProductCommissionType })}>
          <SelectTrigger data-testid="product-commission-type">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {productCommissionTypeSchema.options.map((option) => (
              <SelectItem key={option} value={option}>
                {t(TYPE_KEYS[option])}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </Field>
      {value.productType === "percent" && (
        <Field label={t("teamMember.compensation.productPercent")}>
          <NumberField value={value.productPercent} onValueChange={(productPercent) => onChange({ ...value, productPercent })} min={0} max={100} suffix="%" />
        </Field>
      )}
      {value.productType === "fixed" && (
        <Field label={t("teamMember.compensation.productAmount")} required error={errors.productAmount}>
          <NumberField value={value.productAmount} onValueChange={(productAmount) => onChange({ ...value, productAmount })} min={0} prefix={symbol} />
        </Field>
      )}
      {value.productType === "scale" && (
        <ScaleFields
          tiers={value.productScale}
          mode={value.productScaleMode}
          base={value.productPercent ?? 0}
          onTiersChange={(productScale) => onChange({ ...value, productScale })}
          onModeChange={(productScaleMode) => onChange({ ...value, productScaleMode })}
          error={errors.productScale}
          formatMoney={formatMoney}
        />
      )}
    </div>
  );
}

export function ProductCommissionView({ value, formatMoney }: { value: Compensation; formatMoney: (value: number) => string }) {
  const t = useAppT();
  if (value.productType === "scale") {
    return (
      <div className="grid gap-3">
        <ScaleView tiers={value.productScale} mode={value.productScaleMode} formatMoney={formatMoney} />
      </div>
    );
  }
  if (value.productType === "fixed") return <Stat label={t("teamMember.compensation.productAmount")}>{formatMoney(value.productAmount ?? 0)}</Stat>;
  if (value.productPercent === null) return <Text variant="muted">{t("teamMember.compensation.productNone")}</Text>;
  return <Stat label={t("teamMember.compensation.product")}>{value.productPercent}%</Stat>;
}
