import { View } from "react-native";

import { countTotal, denominationsOf, type Denomination } from "@/features/transactions/denominations";
import { MoneyLine } from "~/agenda/BillLines";
import { t } from "~/i18n";
import { Field, NumberField } from "~/vaho/forms";
import { SegmentedControl } from "~/vaho/selection";
import { Text } from "~/vaho/typography";

import { useRegisterAccess } from "./useRegisterAccess";

export type CountMode = "bills" | "total";

export interface CashCountProps {
  mode: CountMode;
  onModeChange: (mode: CountMode) => void;
  /** Cuántos hay de cada denominación: `{ "20": 3 }`. */
  counts: Readonly<Record<string, number>>;
  onCountsChange: (counts: Record<string, number>) => void;
  total: number | null;
  onTotalChange: (total: number | null) => void;
}

const MODES = [
  { value: "bills", label: "Por billetes" },
  { value: "total", label: "Solo el total" },
] as const;

/** Lo contado; `null` mientras no se haya contado nada. */
export function countedOf({ mode, counts, total }: Pick<CashCountProps, "mode" | "counts" | "total">): number | null {
  if (mode === "total") return total;
  return Object.values(counts).some((count) => count > 0) ? countTotal(counts) : null;
}

/** Contar el efectivo billete por billete encuentra el que se sumó mal; un total escrito, no. */
export function CashCount({ mode, onModeChange, counts, onCountsChange, total, onTotalChange }: CashCountProps) {
  const { currency, formatMoney, moneyField } = useRegisterAccess();
  const denominations = denominationsOf(currency);
  const isByBills = mode === "bills" && denominations !== null;

  const group = (title: string, kind: Denomination["kind"]) => (
    <View className="gap-2">
      <Text variant="eyebrow" accessibilityRole="header">
        {title}
      </Text>
      {(denominations ?? []).filter((item) => item.kind === kind).map(({ value }) => {
        const label = formatMoney(value);
        return (
          <View key={value} className="flex-row items-center gap-3">
            <Text weight="medium" tabular className="flex-1" accessibilityElementsHidden importantForAccessibility="no">
              {label}
            </Text>
            <NumberField aria-label={t("transactions.register.howMany", { value: label })} value={counts[String(value)] ?? 0} onValueChange={(count) => onCountsChange({ ...counts, [String(value)]: count ?? 0 })} min={0} unit={`${kind === "bill" ? "billete" : "moneda"} de ${label}`} className="w-48" />
          </View>
        );
      })}
    </View>
  );

  return (
    <View className="gap-4" testID="cierre-conteo">
      {denominations ? <SegmentedControl options={MODES} value={mode} onChange={(value) => onModeChange(value as CountMode)} accessibilityLabel="Cómo contar" /> : null}
      {isByBills ? (
        <>
          {group("Billetes", "bill")}
          {group("Monedas", "coin")}
          <MoneyLine strong label={t("transactions.register.countedTotal")} value={formatMoney(countTotal(counts))} />
        </>
      ) : (
        <Field label={t("transactions.register.counted")} required>
          <NumberField value={total} onValueChange={onTotalChange} min={0} {...moneyField} stepper="none" />
        </Field>
      )}
    </View>
  );
}
