import { useAppT } from "@/app/i18n";
import { Field } from "@/components/forms";
import { Select, SelectContent, SelectItem, SelectSeparator, SelectTrigger, SelectValue } from "@/components/ui/select";
import { NO_TAX_GROUP } from "@/features/branches/tax";
import { useCatalogTax } from "./useCatalogTax";

export interface TaxGroupFieldProps {
  /** El id de un impuesto de Configuración, `NO_TAX_GROUP`, o `null` para el de la sucursal. */
  value: string | null;
  onChange: (value: string | null) => void;
  error?: string;
  testId?: string;
}

/** Radix no admite un valor vacío: así viaja «el de la sucursal» dentro del selector. */
const BRANCH_TAX = "branch";

/** Con qué impuesto se cobra: el de la sucursal, ninguno, o uno de Configuración › Impuestos. */
export function TaxGroupField({ value, onChange, error, testId }: TaxGroupFieldProps) {
  const t = useAppT();
  const { options, isError } = useCatalogTax();
  // Mientras la lista llega, el elegido se ve con un texto y no en blanco.
  const isPending = value !== null && value !== NO_TAX_GROUP && !options.some((option) => option.id === value);
  return (
    <Field label={t("catalog.tax")} error={error ?? (isError ? t("catalog.taxError") : undefined)} description={t("catalog.taxHint")}>
      <Select value={value ?? BRANCH_TAX} onValueChange={(next) => onChange(next === BRANCH_TAX ? null : next)}>
        <SelectTrigger aria-invalid={!!error} data-testid={testId}>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={BRANCH_TAX}>{t("catalog.taxBranch")}</SelectItem>
          <SelectItem value={NO_TAX_GROUP}>{t("catalog.taxNone")}</SelectItem>
          {options.length > 0 && <SelectSeparator />}
          {options.map((option) => (
            <SelectItem key={option.id} value={option.id}>
              {option.label}
            </SelectItem>
          ))}
          {isPending && <SelectItem value={value}>{t("catalog.taxCurrent")}</SelectItem>}
        </SelectContent>
      </Select>
    </Field>
  );
}
