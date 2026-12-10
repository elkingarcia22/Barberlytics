import * as React from "react";
import { useAppT } from "@/app/i18n";
import type { AppMessageKey } from "@/app/i18n/types";
import { Field } from "@/components/forms";
import { MultiSelect } from "@/components/forms/MultiSelect";
import { SingleSelect } from "@/components/forms/SingleSelect";
import { ThemaTabs } from "@/components/navigation";
import { Text } from "@/components/typography";
import { branchName } from "@/features/customers/customersUtils";
import { CONDITIONS, CONDITION_KEYS, QUEUE_REASONS, REASON_KEYS, STAGES, STAGE_KEYS } from "@/features/customers2/bookModel";
import { SHOWN_STATUSES, STATUS_KEYS } from "@/features/customers2/followUpResultsModel";
import { useBookQuery, useFollowUpResultsQuery } from "@/features/customers2/queries";
import { NO_CRITERIA, lastCaseByClient, rowsMatching, type AudienceCriteria } from "./campaignAudienceModel";

const ANY = "any";
type Mode = "filters" | "people";

/** Lo que el armador entrega al cajón: a quiénes y cómo nombrarlos («VIP · No volvió»). */
export interface BuiltAudience {
  clientIds: string[];
  label: string | null;
}

export interface CampaignAudienceBuilderProps {
  onChange: (audience: BuiltAudience) => void;
}

/**
 * Armar a quién va la campaña sin salir del cajón: por filtros de Clientes (etapa, condición, motivo, cómo quedó su
 * último seguimiento, barbero, sede) o eligiendo personas una a una. Cuenta en vivo con los datos de la lista.
 */
export function CampaignAudienceBuilder({ onChange }: CampaignAudienceBuilderProps) {
  const t = useAppT();
  const book = useBookQuery();
  const results = useFollowUpResultsQuery();
  const [mode, setMode] = React.useState<Mode>("filters");
  const [criteria, setCriteria] = React.useState<AudienceCriteria>(NO_CRITERIA);
  const [people, setPeople] = React.useState<string[]>([]);

  const rows = React.useMemo(() => book.data?.items ?? [], [book.data]);
  const lastCase = React.useMemo(() => lastCaseByClient(results.data?.cases ?? []), [results.data]);
  const matched = React.useMemo(() => rowsMatching(rows, criteria, lastCase), [rows, criteria, lastCase]);
  const barbers = book.data?.barbers ?? [];
  const branchIds = [...new Set(rows.map((row) => row.branchId))];

  const criteriaLabel = [
    criteria.stage && t(STAGE_KEYS[criteria.stage]),
    criteria.condition && t(CONDITION_KEYS[criteria.condition]),
    criteria.reason && t(REASON_KEYS[criteria.reason]),
    criteria.followUp && t(STATUS_KEYS[criteria.followUp]),
    criteria.barber && barbers.find((barber) => barber.id === criteria.barber)?.name,
    criteria.branch && branchName(criteria.branch),
  ]
    .filter(Boolean)
    .join(" · ");

  const ids = mode === "filters" ? matched.map((row) => row.id) : people;
  const label = mode === "filters" ? criteriaLabel || null : null;
  const key = `${mode}|${ids.join(",")}|${label}`;
  // Avisa al cajón solo cuando cambia a quiénes (los datos llegan después de abrir: no basta con los clics).
  const report = React.useEffectEvent(() => onChange({ clientIds: ids, label }));
  React.useEffect(() => report(), [key]);

  const set = <K extends keyof AudienceCriteria>(name: K) => (value: string) => setCriteria((current) => ({ ...current, [name]: value === ANY ? null : value }));
  const select = (name: keyof AudienceCriteria, labelKey: AppMessageKey, options: { value: string; label: string }[]) => (
    <Field label={t(labelKey)}>
      <SingleSelect value={criteria[name] ?? ANY} onValueChange={set(name)} options={[{ value: ANY, label: t("campaigns.build.any") }, ...options]} data-testid={`campaign-build-${name}`} />
    </Field>
  );

  return (
    <div className="space-y-4 rounded-xl border border-border/60 p-4" data-testid="campaign-builder">
      <ThemaTabs
        className="mb-0"
        fitContent
        tabs={[
          { id: "filters", label: t("campaigns.build.byFilters") },
          { id: "people", label: t("campaigns.build.byPeople") },
        ]}
        activeTabId={mode}
        onTabChange={(id) => setMode(id as Mode)}
      />
      {mode === "filters" ? (
        <>
          <div className="grid gap-3 sm:grid-cols-2">
            {select("stage", "book.column.stage", STAGES.map((stage) => ({ value: stage, label: t(STAGE_KEYS[stage]) })))}
            {select("condition", "book.column.condition", CONDITIONS.map((condition) => ({ value: condition, label: t(CONDITION_KEYS[condition]) })))}
            {select("reason", "book.filter.reason", QUEUE_REASONS.map((reason) => ({ value: reason, label: t(REASON_KEYS[reason]) })))}
            {select("followUp", "campaigns.build.followUp", SHOWN_STATUSES.map((status) => ({ value: status, label: t(STATUS_KEYS[status]) })))}
            {barbers.length > 0 && select("barber", "campaigns.build.barber", barbers.map((barber) => ({ value: barber.id, label: barber.name })))}
            {branchIds.length > 1 && select("branch", "book.column.branch", branchIds.map((id) => ({ value: id, label: branchName(id) })))}
          </div>
          <Text size="sm" tone={matched.length > 0 ? "default" : "muted"} data-testid="campaign-build-count">
            {!criteriaLabel ? t("campaigns.build.pickOne") : matched.length === 0 ? t("campaigns.build.none") : t("campaigns.build.matched", { count: matched.length })}
          </Text>
        </>
      ) : (
        <Field label={t("campaigns.build.people")} description={t("campaigns.build.peopleHint")}>
          <MultiSelect
            value={people}
            onValueChange={setPeople}
            options={rows.map((row) => ({ value: row.id, label: row.name, description: row.phone }))}
            placeholder={t("campaigns.build.peoplePlaceholder")}
            searchPlaceholder={t("campaigns.build.peopleSearch")}
            ariaLabel={t("campaigns.build.people")}
          />
        </Field>
      )}
    </div>
  );
}
