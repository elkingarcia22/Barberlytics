import * as React from "react";
import { useAppT } from "@/app/i18n";
import { Field, MultiSelect } from "@/components/forms";
import { SingleSelect } from "@/components/forms/SingleSelect";
import { SegmentedControl } from "@/components/selection";
import { Input } from "@/components/ui/input";
import { MULTI_SEPARATOR, fieldLabelKey, isLiteralOption, optionLabelKey, splitMulti, type FormulaField } from "./formulaFields";

/** El valor con que se marca «Otra…» en un desplegable o en los segmentos. */
const OTHER = "__other";
const MAX_FIELD = 200;

/**
 * Un campo de la fórmula con la pieza que le va: segmentos para pocas opciones cortas, desplegable para una lista,
 * selección múltiple (que deja crear) para varias y un input para lo que solo se escribe. En segmentos y desplegable,
 * «Otra…» abre un campo para escribir lo que no esté. `onChange` recibe cómo pasar del valor vigente al nuevo.
 */
export function FormulaFieldInput({ field, value, onChange }: { field: FormulaField; value: string; onChange: (next: (current: string) => string) => void }) {
  const t = useAppT();
  const label = t(fieldLabelKey(field.key));
  const options = (field.options ?? []).map((option) => (isLiteralOption(option) ? option : t(optionLabelKey(option))));
  const isCustom = value !== "" && !options.includes(value);
  const [writing, setWriting] = React.useState(isCustom);
  const set = (text: string) => onChange(() => text.slice(0, MAX_FIELD));

  if (field.kind === "text") {
    return (
      <Field label={label}>
        <Input value={value} onChange={(event) => set(event.target.value)} placeholder={t(`customers.formula.placeholder.${field.key}` as never)} autoComplete="off" data-testid={`formula-field-${field.key}`} />
      </Field>
    );
  }

  if (field.kind === "multi") {
    return (
      <Field label={label}>
        <MultiSelect
          options={options.map((option) => ({ value: option, label: option }))}
          value={splitMulti(value)}
          onValueChange={(next) => set(next.join(MULTI_SEPARATOR))}
          onCreate={(text) => text.trim().slice(0, 40) || null}
          createLabel={(text) => t("customers.formula.create", { value: text })}
          placeholder={t("customers.formula.pickSome")}
          searchPlaceholder={t("customers.formula.searchOrType")}
          data-testid={`formula-field-${field.key}`}
        />
      </Field>
    );
  }

  // Elegir «Otra…» abre el campo; elegir una opción lo cierra.
  const choose = (next: string) => {
    if (next === OTHER) {
      setWriting(true);
      if (!isCustom) set("");
      return;
    }
    setWriting(false);
    set(next);
  };
  const current = writing || isCustom ? OTHER : value;
  const other = (
    <Input autoFocus={writing && !isCustom} value={isCustom ? value : ""} onChange={(event) => set(event.target.value)} placeholder={t("customers.formula.other")} aria-label={t("customers.formula.otherFor", { field: label })} autoComplete="off" className="mt-2" />
  );

  if (field.kind === "segmented") {
    return (
      <Field label={label}>
        <div data-testid={`formula-field-${field.key}`}>
          {/* En el celular no caben todos los segmentos: se desplazan de lado dentro del campo, sin mover la página. */}
          <div className="overflow-x-auto">
            <SegmentedControl
              ariaLabel={label}
              size="sm"
              fullWidth
              className="min-w-max sm:min-w-0"
              value={current}
              onChange={choose}
              options={[...options.map((option) => ({ value: option, label: option })), { value: OTHER, label: t("customers.formula.otherChip") }]}
            />
          </div>
          {current === OTHER && other}
        </div>
      </Field>
    );
  }

  return (
    <Field label={label}>
      <div data-testid={`formula-field-${field.key}`}>
        <SingleSelect
          value={current}
          onValueChange={choose}
          placeholder={t("customers.formula.pickOne")}
          searchPlaceholder={t("customers.formula.searchOrType")}
          options={[...options.map((option) => ({ value: option, label: option })), { value: OTHER, label: t("customers.formula.other") }]}
        />
        {current === OTHER && other}
      </div>
    </Field>
  );
}
