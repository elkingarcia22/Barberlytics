import * as React from "react";
import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { Field } from "@/components/forms";
import { PHONE_COUNTRIES } from "@/components/forms/phoneCountries";
import { PanelFooter } from "@/components/overlays";
import { Text } from "@/components/typography";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { describeError } from "@/lib/api";
import { saveImportMapping, saveImportPrefix, type CustomerImport, type ImportMappingResult } from "../importApi";
import { IMPORT_FIELDS, rowFrom, type ColumnMap, type ImportField } from "../importColumns";
import { columnMapOfImport, FIELD_KEYS, isMapReady } from "./importLabels";

const NONE = "none";

interface ImportColumnsStepProps {
  item: CustomerImport;
  onBack: () => void;
  onDone: (result: ImportMappingResult) => void;
}

/** Qué columna es cada dato: llega adivinado y se corrige aquí, viendo cómo queda el primer cliente. */
export function ImportColumnsStep({ item, onBack, onDone }: ImportColumnsStepProps) {
  const t = useAppT();
  const { formatNumber } = useLocale();
  const [map, setMap] = React.useState<ColumnMap>(() => columnMapOfImport(item));
  const [saving, setSaving] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const ready = isMapReady(map);
  const example = rowFrom(
    item.columns.map((column) => column.samples[0] ?? ""),
    map
  );

  const setColumn = (field: ImportField, value: string): void =>
    setMap((current) => {
      const column = value === NONE ? undefined : Number(value);
      // Una columna es un solo dato: al dársela a otro, el anterior la suelta.
      const rest = Object.fromEntries(Object.entries(current).filter(([key, used]) => key !== field && used !== column));
      return column === undefined ? rest : { ...rest, [field]: column };
    });

  const save = async (): Promise<void> => {
    setSaving(true);
    setError(null);
    try {
      onDone(await saveImportMapping(item, map));
    } catch (failure: unknown) {
      setError(describeError(failure).description);
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5" data-testid="customer-import-columns">
      <Text variant="muted">{t("customers.import.loaded", { name: item.fileName, count: item.total, rows: formatNumber(item.total) })}</Text>
      <div className="grid gap-3 sm:grid-cols-2">
        {IMPORT_FIELDS.map((field) => (
          <Field key={field} label={t(FIELD_KEYS[field])} required={field === "phone"}>
            <Select value={map[field] === undefined ? NONE : String(map[field])} onValueChange={(value) => setColumn(field, value)}>
              <SelectTrigger data-testid={`customer-import-map-${field}`}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={NONE}>{t("customers.import.notInFile")}</SelectItem>
                {item.columns.map((column, index) => (
                  <SelectItem key={column.key} value={String(index)}>
                    {column.name || t("customers.import.column", { number: index + 1 })}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
        ))}
      </div>
      {ready ? (
        <section aria-label={t("customers.import.example")} className="space-y-1" data-testid="customer-import-example">
          <Text variant="label">{t("customers.import.example")}</Text>
          <Text tabular>{[example.name, example.phone, example.email, example.birthDate].filter(Boolean).join(" · ") || "—"}</Text>
        </section>
      ) : (
        <Alert>
          <AlertDescription>{t("customers.import.needs")}</AlertDescription>
        </Alert>
      )}
      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}
      <PanelFooter>
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={onBack} disabled={saving}>
            {t("customers.import.otherFile")}
          </Button>
          <Button onClick={() => void save()} disabled={!ready || saving} data-testid="customer-import-columns-next">
            {t("customers.import.next")}
          </Button>
        </div>
      </PanelFooter>
    </div>
  );
}

interface ImportCountryStepProps {
  item: CustomerImport;
  phones: ImportMappingResult["phones"];
  suggestedPrefix: string;
  onBack: () => void;
  onDone: (item: CustomerImport) => void;
}

/** De qué país son los celulares que vienen sin indicativo. Solo sale si hay alguno. */
export function ImportCountryStep({ item, phones, suggestedPrefix, onBack, onDone }: ImportCountryStepProps) {
  const t = useAppT();
  const { formatNumber } = useLocale();
  // Se elige el país y no el indicativo: Estados Unidos y República Dominicana comparten «+1».
  const [code, setCode] = React.useState<string>(() => [...PHONE_COUNTRIES].reverse().find((country) => country.dialCode === suggestedPrefix)?.code ?? "");
  const [saving, setSaving] = React.useState(false);
  const [error, setError] = React.useState<string>();
  const prefix = PHONE_COUNTRIES.find((country) => country.code === code)?.dialCode;

  const save = async (): Promise<void> => {
    if (!prefix) return;
    setSaving(true);
    setError(undefined);
    try {
      onDone(await saveImportPrefix(item.id, prefix));
    } catch (failure: unknown) {
      setError(describeError(failure).description);
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5" data-testid="customer-import-country">
      <div className="space-y-1">
        <Text weight="semibold">{t("customers.import.withoutPrefix", { count: phones.withoutPrefix, phones: formatNumber(phones.withoutPrefix) })}</Text>
        {phones.withPrefix > 0 && <Text variant="muted">{t("customers.import.withPrefix", { count: phones.withPrefix, phones: formatNumber(phones.withPrefix) })}</Text>}
      </div>
      <Field label={t("customers.import.country")} description={t("customers.import.countryHint")} error={error}>
        <Select value={code} onValueChange={setCode}>
          <SelectTrigger data-testid="customer-import-country-select">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {PHONE_COUNTRIES.map((country) => (
              <SelectItem key={country.code} value={country.code}>
                {country.name} ({country.dialCode})
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </Field>
      <PanelFooter>
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={onBack} disabled={saving}>
            {t("common.back")}
          </Button>
          <Button onClick={() => void save()} disabled={!prefix || saving} data-testid="customer-import-country-next">
            {t("customers.import.next")}
          </Button>
        </div>
      </PanelFooter>
    </div>
  );
}
