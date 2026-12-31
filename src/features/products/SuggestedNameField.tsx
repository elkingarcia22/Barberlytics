import { Field, SearchableSelect } from "@/components/forms";

export interface SuggestedNameFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  /** Los nombres que ya usan los demás productos; se quitan los vacíos y los repetidos. */
  names: readonly (string | null)[];
  placeholder: string;
  /** La opción que deja el campo vacío. */
  noneLabel: string;
  emptyMessage: string;
}

/** El id de «ninguna»: nadie llama así a una marca. */
const NONE = "__none__";

/** Una marca o un distribuidor: se elige de los que ya existen o se crea al escribirlo. */
export function SuggestedNameField({ label, value, onChange, names, placeholder, noneLabel, emptyMessage }: SuggestedNameFieldProps) {
  const known = new Map<string, string>();
  for (const name of [value, ...names]) {
    if (name && !known.has(name.toLocaleLowerCase())) known.set(name.toLocaleLowerCase(), name);
  }
  const options = [...known.values()].sort((a, b) => a.localeCompare(b, "es", { sensitivity: "base" })).map((name) => ({ value: name, label: name }));
  return (
    <Field label={label}>
      <SearchableSelect
        aria-label={label}
        options={value ? [{ value: NONE, label: noneLabel }, ...options] : options}
        value={value || undefined}
        onValueChange={(next) => onChange(next === NONE ? "" : next)}
        onCreate={(text) => text}
        placeholder={placeholder}
        emptyMessage={emptyMessage}
      />
    </Field>
  );
}
