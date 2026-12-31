import * as React from "react";
import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { Field } from "@/components/forms";
import { PanelFooter } from "@/components/overlays";
import { Text } from "@/components/typography";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { describeError } from "@/lib/api";
import { saveSalesMapping, type SalesImport, type SalesMappingResult } from "./salesImportApi";
import { REQUIRED_SALES_FIELDS, SALES_FIELDS, type SalesColumnMap, type SalesField } from "./salesColumns";
import { columnMapOfSales, SALES_ENABLES_KEYS, SALES_FIELD_KEYS } from "./salesImportLabels";

const NONE = "none";

interface SalesColumnsStepProps {
  item: SalesImport;
  onBack: () => void;
  onDone: (result: SalesMappingResult) => void;
}

/** Qué columna es cada dato: llega adivinado, con un ejemplo del archivo y para qué sirve traerlo. */
export function SalesColumnsStep({ item, onBack, onDone }: SalesColumnsStepProps) {
  const t = useAppT();
  const { formatNumber } = useLocale();
  const [map, setMap] = React.useState<SalesColumnMap>(() => columnMapOfSales(item));
  const [saving, setSaving] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const isReady = REQUIRED_SALES_FIELDS.every((field) => map[field] !== undefined);

  const setColumn = (field: SalesField, value: string): void =>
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
      onDone(await saveSalesMapping(item, map));
    } catch (failure: unknown) {
      setError(describeError(failure).description);
      setSaving(false);
    }
  };

  const hintOf = (field: SalesField): string | undefined => {
    const column = map[field];
    const sample = column === undefined ? undefined : item.columns[column]?.samples.find(Boolean);
    if (sample) return t("transactions.import.sample", { value: sample });
    const enables = SALES_ENABLES_KEYS[field];
    return enables ? t(enables) : undefined;
  };

  return (
    <div className="space-y-5" data-testid="sales-import-columns">
      <Text variant="muted">{t("transactions.import.loaded", { name: item.fileName, count: item.total, rows: formatNumber(item.total) })}</Text>
      <div className="grid gap-4 sm:grid-cols-2">
        {SALES_FIELDS.map((field) => (
          <Field key={field} label={t(SALES_FIELD_KEYS[field])} required={REQUIRED_SALES_FIELDS.includes(field)} description={hintOf(field)}>
            <Select value={map[field] === undefined ? NONE : String(map[field])} onValueChange={(value) => setColumn(field, value)}>
              <SelectTrigger data-testid={`sales-import-map-${field}`}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={NONE}>{t("transactions.import.notInFile")}</SelectItem>
                {item.columns.map((column, index) => (
                  <SelectItem key={column.key} value={String(index)}>
                    {column.name || t("transactions.import.column", { number: index + 1 })}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
        ))}
      </div>
      {!isReady && (
        <Alert variant="warning">
          <AlertDescription>{t("transactions.import.needs")}</AlertDescription>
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
            {t("transactions.import.otherFile")}
          </Button>
          <Button onClick={() => void save()} disabled={!isReady || saving} data-testid="sales-import-columns-next">
            {t("transactions.import.next")}
          </Button>
        </div>
      </PanelFooter>
    </div>
  );
}
