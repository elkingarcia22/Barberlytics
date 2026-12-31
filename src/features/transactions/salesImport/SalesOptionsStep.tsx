import * as React from "react";
import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { Field, SearchableSelect } from "@/components/forms";
import { PanelFooter } from "@/components/overlays";
import { RadioCardGroup } from "@/components/selection";
import { Text } from "@/components/typography";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { describeError } from "@/lib/api";
import { saveSalesDecisions, type NameMatches, type SalesDecisions, type SalesImport, type SalesMappingResult } from "./salesImportApi";

interface SalesOptionsStepProps {
  mapping: SalesMappingResult;
  onBack: () => void;
  onDone: (item: SalesImport) => void;
}

/** Lo que el archivo no resuelve solo: los clientes que no existen, las ventas sin celular y los nombres que no coinciden. */
export function SalesOptionsStep({ mapping, onBack, onDone }: SalesOptionsStepProps) {
  const t = useAppT();
  const { formatNumber } = useLocale();
  const { phones, canCreateClients, options } = mapping;
  const saved = mapping.import.decisions;
  const [createClients, setCreateClients] = React.useState(saved?.createClients ?? canCreateClients);
  // Sin elegir por nadie: de esto depende que esas ventas entren o no.
  const [noPhone, setNoPhone] = React.useState<SalesDecisions["noPhone"]>(saved?.noPhone ?? null);
  const [barber, setBarber] = React.useState(saved?.defaultBarberId ?? "");
  const [service, setService] = React.useState(saved?.defaultServiceId ?? "");
  const [saving, setSaving] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const isReady = barber !== "" && service !== "" && (phones.missing === 0 || noPhone !== null);
  const switchId = React.useId();

  const save = async (): Promise<void> => {
    setSaving(true);
    setError(null);
    try {
      onDone(await saveSalesDecisions(mapping.import.id, { createClients: canCreateClients && createClients, noPhone: phones.missing === 0 ? null : noPhone, defaultBarberId: barber, defaultServiceId: service }));
    } catch (failure: unknown) {
      setError(describeError(failure).description);
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6" data-testid="sales-import-options">
      {canCreateClients && (
        <div className="flex items-start justify-between gap-4">
          <label htmlFor={switchId} className="min-w-0 space-y-1">
            <Text weight="medium">{t("transactions.import.createClients")}</Text>
            <Text variant="muted">{t("transactions.import.createClientsHint")}</Text>
          </label>
          <Switch id={switchId} checked={createClients} onCheckedChange={setCreateClients} data-testid="sales-import-create-clients" />
        </div>
      )}
      {phones.missing > 0 && (
        <div data-testid="sales-import-no-phone">
          <RadioCardGroup
            label={t("transactions.import.noPhone", { count: phones.missing, sales: formatNumber(phones.missing) })}
            value={noPhone ?? ""}
            onChange={(value) => setNoPhone(value === "skip" ? "skip" : "generic")}
            options={[
              { value: "generic", label: t("transactions.import.noPhoneGeneric"), description: t("transactions.import.noPhoneGenericHint") },
              { value: "skip", label: t("transactions.import.noPhoneSkip"), description: t("transactions.import.noPhoneSkipHint") },
            ]}
          />
        </div>
      )}
      {phones.withoutPrefix > 0 && <Text variant="muted">{t("transactions.import.country", { count: phones.withoutPrefix, phones: formatNumber(phones.withoutPrefix), country: phones.country })}</Text>}
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label={t("transactions.import.defaultBarber")} description={useMatchText(mapping.barbers, "barbers")} required>
          <SearchableSelect options={options.barbers.map(({ id, name }) => ({ value: id, label: name }))} value={barber} onValueChange={setBarber} placeholder={t("transactions.import.chooseBarber")} data-testid="sales-import-barber" />
        </Field>
        <Field label={t("transactions.import.defaultService")} description={useMatchText(mapping.services, "services")} required>
          <SearchableSelect options={options.services.map(({ id, name }) => ({ value: id, label: name }))} value={service} onValueChange={setService} placeholder={t("transactions.import.chooseService")} data-testid="sales-import-service" />
        </Field>
      </div>
      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}
      <PanelFooter>
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={onBack} disabled={saving}>
            {t("common.back")}
          </Button>
          <Button onClick={() => void save()} disabled={!isReady || saving} data-testid="sales-import-options-next">
            {t("transactions.import.next")}
          </Button>
        </div>
      </PanelFooter>
    </div>
  );
}

/** Cuántos nombres del archivo existen aquí y, de los que no, unos ejemplos. */
function useMatchText({ total, known, unknown }: NameMatches, what: "barbers" | "services"): string {
  const t = useAppT();
  if (total === 0) return t(what === "barbers" ? "transactions.import.match.noBarbers" : "transactions.import.match.noServices");
  if (known === total) return t("transactions.import.match.all", { count: total });
  return t("transactions.import.match.some", { known, total, names: unknown.join(", ") });
}
