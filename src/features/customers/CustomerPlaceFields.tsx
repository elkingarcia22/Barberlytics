import { useAppT } from "@/app/i18n";
import { Field, SearchableSelect } from "@/components/forms";
import { Input } from "@/components/ui/input";
import { usePlaces, type PlaceScope } from "./places";

export interface CustomerPlace {
  country: string;
  state: string;
  city: string;
}

interface PlaceFieldProps {
  label: string;
  /** Lo que se lee mientras no se ha elegido el de arriba. */
  waiting?: string;
  scope: PlaceScope | null;
  value: string;
  onChange: (value: string) => void;
  testId: string;
}

/** Un lugar de la lista. Si no hay lista (o no se pudo traer), se escribe. Lo ya guardado se conserva aunque no esté en ella. */
function PlaceField({ label, waiting, scope, value, onChange, testId }: PlaceFieldProps) {
  const t = useAppT();
  const { data, isError } = usePlaces(scope);
  const isFree = isError || data?.length === 0;
  const names = data ?? [];
  const shown = value && !names.includes(value) ? [value, ...names] : names;
  return (
    <Field label={label}>
      {isFree ? (
        <Input autoComplete="off" value={value} onChange={(event) => onChange(event.target.value)} data-testid={testId} />
      ) : (
        <SearchableSelect
          aria-label={label}
          options={shown.map((name) => ({ value: name, label: name }))}
          value={value}
          onValueChange={onChange}
          placeholder={scope ? t("customers.form.placePick") : waiting}
          disabled={!scope || !data}
        />
      )}
    </Field>
  );
}

/** País, estado y ciudad: cada uno abre el siguiente, y cambiar uno vacía los de abajo. */
export function CustomerPlaceFields({ value, onChange }: { value: CustomerPlace; onChange: (value: CustomerPlace) => void }) {
  const t = useAppT();
  const { country, state, city } = value;
  return (
    <>
      <PlaceField label={t("customers.form.country")} scope={{}} value={country} onChange={(next) => next !== country && onChange({ country: next, state: "", city: "" })} testId="customer-form-country" />
      <PlaceField label={t("customers.form.state")} waiting={t("customers.form.placeCountryFirst")} scope={country ? { country } : null} value={state} onChange={(next) => next !== state && onChange({ country, state: next, city: "" })} testId="customer-form-state" />
      <PlaceField label={t("customers.form.city")} waiting={t("customers.form.placeStateFirst")} scope={country && state ? { country, state } : null} value={city} onChange={(next) => onChange({ country, state, city: next })} testId="customer-form-city" />
    </>
  );
}
