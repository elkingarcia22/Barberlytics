import { useAppT } from "@/app/i18n";
import { Field, NumberField } from "@/components/forms";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Text } from "@/components/typography";
import { COMPENSATION_TYPE_KEYS, compensationTypeSchema, type Compensation, type CompensationType } from "../types";
import { cn } from "@/lib/utils";
import { useCurrencyInput } from "@/features/branches";
import { InfoCard, Stat } from "@/components/layout";
import { EmptyState } from "@/components/feedback";
import { ProductCommissionFields, ProductCommissionView } from "./ProductCommission";
import { ScaleFields, ScaleView } from "./ScaleFields";

/**
 * La pestaña Compensación de un barbero por comisión: cómo se le paga cada
 * servicio (comisión fija, de escala o salario) y qué se lleva por producto.
 */

export interface CompensationFormProps {
  value: Compensation;
  onChange: (value: Compensation) => void;
  errors?: Record<string, string>;
  formatMoney: (value: number) => string;
}

const LOGIC_KEYS: Record<CompensationType, "teamMember.compensation.logicCommission" | "teamMember.compensation.logicScale" | "teamMember.compensation.logicSalary"> = {
  commission: "teamMember.compensation.logicCommission",
  scale: "teamMember.compensation.logicScale",
  salary: "teamMember.compensation.logicSalary",
};

const CLIENT_FIELDS = [
  { key: "recurring", labelKey: "teamMember.compensation.recurring", hintKey: "teamMember.compensation.recurringHint" },
  { key: "walkIn", labelKey: "teamMember.compensation.walkIn", hintKey: "teamMember.compensation.walkInHint" },
  { key: "noPreference", labelKey: "teamMember.compensation.noPreference", hintKey: "teamMember.compensation.noPreferenceHint" },
  { key: "newClient", labelKey: "teamMember.compensation.newClient", hintKey: "teamMember.compensation.newClientHint" },
  { key: "newToBarber", labelKey: "teamMember.compensation.newToBarber", hintKey: "teamMember.compensation.newToBarberHint" },
] as const;

/** Una escala de productos no cabe en la columna angosta: va debajo, a todo el ancho. */
const columnsFor = (value: Compensation): string | false => value.productType !== "scale" && "lg:grid-cols-[2fr_1fr]";

const EXAMPLE_PRICE = 40;

export function CompensationForm({ value, onChange, errors = {}, formatMoney }: CompensationFormProps) {
  const { symbol: currencySymbol } = useCurrencyInput();
  const t = useAppT();
  const set = <K extends keyof Compensation>(key: K, next: Compensation[K]) => onChange({ ...value, [key]: next });

  return (
    <div className={cn("grid grid-cols-1 gap-4", columnsFor(value))} data-testid="compensation-form">
      <InfoCard title={t("teamMember.compensation.title")} description={t("teamMember.compensation.hint")}>
        <div className="space-y-4">
          <Field label={t("teamMember.compensation.type")} required description={t(LOGIC_KEYS[value.type])}>
            <Select value={value.type} onValueChange={(next) => set("type", next as CompensationType)}>
              <SelectTrigger data-testid="compensation-type">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {compensationTypeSchema.options.map((option) => (
                  <SelectItem key={option} value={option}>
                    {t(COMPENSATION_TYPE_KEYS[option])}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>

          {value.type === "salary" ? (
            <Field label={t("teamMember.compensation.salaryAmount")} required>
              <NumberField value={value.salary} onValueChange={(salary) => set("salary", salary)} min={0} step={50} prefix={currencySymbol} />
            </Field>
          ) : (
            <>
              <Field label={t("teamMember.compensation.basic")} required description={t(value.type === "scale" ? "teamMember.compensation.basicScaleHint" : "teamMember.compensation.basicHint")} error={errors.basic}>
                <NumberField value={value.basic} onValueChange={(basic) => set("basic", basic ?? 0)} min={0} max={100} suffix="%" />
              </Field>
              {value.type === "scale" && (
                <ScaleFields
                  tiers={value.scale}
                  mode={value.scaleMode}
                  base={value.basic}
                  onTiersChange={(scale) => set("scale", scale)}
                  onModeChange={(scaleMode) => set("scaleMode", scaleMode)}
                  error={errors.scale}
                  formatMoney={formatMoney}
                />
              )}
              {/* En escala manda el tramo: quién trajo al cliente no cambia el porcentaje. */}
              {value.type === "commission" && (
                <div className="grid gap-4 sm:grid-cols-2">
                  {CLIENT_FIELDS.map((field) => (
                    <Field key={field.key} label={t(field.labelKey)} description={t(field.hintKey)}>
                      <NumberField value={value[field.key]} onValueChange={(next) => set(field.key, next)} min={0} max={100} suffix="%" size="sm" />
                    </Field>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </InfoCard>

      <div className="space-y-4">
        <InfoCard title={t("teamMember.compensation.product")} description={t("teamMember.compensation.productHint")}>
          <ProductCommissionFields value={value} onChange={onChange} errors={errors} formatMoney={formatMoney} />
        </InfoCard>
        {value.type !== "salary" && (
          <Text variant="muted">{t("teamMember.compensation.example", { price: formatMoney(EXAMPLE_PRICE), amount: formatMoney(Math.round(EXAMPLE_PRICE * (value.basic / 100) * 100) / 100) })}</Text>
        )}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ view */

export function CompensationView({ value, formatMoney }: { value: Compensation | null; formatMoney: (value: number) => string }) {
  const t = useAppT();
  // Un dueño o administrador que también atiende, al que aún no se le ha dicho cómo se le paga.
  if (!value) return <EmptyState icon="users" title={t("teamMember.compensation.unset")} description={t("teamMember.compensation.unsetHint")} />;
  const percent = (amount: number | null) => (amount === null ? t("teamMember.compensation.sameAsBasic") : `${amount}%`);
  return (
    <div className={cn("grid grid-cols-1 gap-4", columnsFor(value))}>
      <InfoCard title={t("teamMember.compensation.title")} description={t(LOGIC_KEYS[value.type])} actions={<Text variant="small">{t(COMPENSATION_TYPE_KEYS[value.type])}</Text>}>
        {value.type === "salary" ? (
          <Stat label={t("teamMember.compensation.salaryAmount")}>{formatMoney(value.salary ?? 0)}</Stat>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            <Stat label={t("teamMember.compensation.basic")}>{value.basic}%</Stat>
            {(value.type === "commission" ? CLIENT_FIELDS : []).map((field) => (
              <Stat key={field.key} label={t(field.labelKey)}>
                {percent(value[field.key])}
              </Stat>
            ))}
            {value.type === "scale" && <ScaleView tiers={value.scale} mode={value.scaleMode} formatMoney={formatMoney} />}
          </div>
        )}
      </InfoCard>
      <InfoCard title={t("teamMember.compensation.product")} description={t("teamMember.compensation.productHint")}>
        <ProductCommissionView value={value} formatMoney={formatMoney} />
      </InfoCard>
    </div>
  );
}
