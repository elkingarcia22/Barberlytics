import { t } from "~/i18n";
import type { RailAction } from "~/vaho/actions";
import { FilterChips, useFilterSheet, type ActiveFilter, type FilterTileItem } from "~/vaho/filters";
import { Field } from "~/vaho/forms";
import { MultiSelect, RadioGroup, Switch, type SelectOption } from "~/vaho/selection";

import type { AgendaFocus } from "./agendaGrid";
import { NO_PICKS, type AgendaPicks, type PickOptions } from "./agendaPicks";

export interface AgendaFiltersInput {
  /** Los momentos con alguna cita. Sin ellos (mientras carga), no se filtra por momento. */
  tiles?: readonly FilterTileItem<AgendaFocus>[];
  focus: AgendaFocus;
  onFocus: (focus: AgendaFocus) => void;
  resultCount?: number;
  /** Servicio, equipo, tipo de cliente y enlazadas. Sin ellos (mientras carga), no se ofrecen. */
  picks?: { value: AgendaPicks; onChange: (picks: AgendaPicks) => void; options: PickOptions };
}

/** Una ficha por cada cosa elegida: tocarla quita solo esa. */
function chipsOf({ value, onChange, options }: NonNullable<AgendaFiltersInput["picks"]>): ActiveFilter[] {
  const chips = <K extends "serviceIds" | "resourceIds" | "clientTypes">(key: K, choices: readonly SelectOption[]): ActiveFilter[] =>
    choices.filter((option) => (value[key] as readonly string[]).includes(option.value)).map((option) => ({ id: `${key}-${option.value}`, label: option.label, onRemove: () => onChange({ ...value, [key]: (value[key] as readonly string[]).filter((id) => id !== option.value) }) }));
  return [
    ...chips("serviceIds", options.services),
    ...chips("resourceIds", options.resources),
    ...chips("clientTypes", options.clientTypes),
    ...(value.linked ? [{ id: "linked", label: t("calendar.link.linked"), onRemove: () => onChange({ ...value, linked: false }) }] : []),
    ...(value.timeOff ? [{ id: "time-off", label: value.timeOff.type === "absence" ? "Solo esta ausencia" : "Solo este bloqueo", onRemove: () => onChange({ ...value, timeOff: null }) }] : []),
  ];
}

function PickFields({ value, onChange, options }: NonNullable<AgendaFiltersInput["picks"]>) {
  return (
    <>
      <Field label={t("calendar.filters.service")}>
        <MultiSelect inSheet options={options.services} value={value.serviceIds} onValueChange={(serviceIds) => onChange({ ...value, serviceIds })} placeholder={t("calendar.filters.anyService")} />
      </Field>
      {options.resources.length ? (
        <Field label={t("calendar.filters.resource")}>
          <MultiSelect inSheet options={options.resources} value={value.resourceIds} onValueChange={(resourceIds) => onChange({ ...value, resourceIds })} placeholder={t("calendar.filters.anyResource")} />
        </Field>
      ) : null}
      <Field label={t("calendar.filters.clientType")}>
        <MultiSelect inSheet options={options.clientTypes} value={value.clientTypes} onValueChange={(clientTypes) => onChange({ ...value, clientTypes })} placeholder={t("calendar.filters.anyClient")} />
      </Field>
      {options.linkedCount || value.linked ? <Switch checked={value.linked} onCheckedChange={(linked) => onChange({ ...value, linked })} label={t("calendar.filters.linked")} description={t("calendar.filters.linkedHint")} /> : null}
    </>
  );
}

/** Los filtros de una vista (a quién se mira va en la tira): su botón junto a la fecha y, si hay algo puesto, las fichas para verlo y quitarlo. */
export function useAgendaFilters({ tiles, focus, onFocus, resultCount, picks }: AgendaFiltersInput): { action?: RailAction; chips: React.ReactNode } {
  const applied = tiles?.find((item) => item.value === focus);
  const active: ActiveFilter[] = [
    ...(applied && focus !== "all" ? [{ id: "focus", label: `${applied.label}, ${applied.count}`, onRemove: () => onFocus("all") }] : []),
    ...(picks ? chipsOf(picks) : []),
  ];
  const clear = () => {
    onFocus("all");
    picks?.onChange(NO_PICKS);
  };
  const open = useFilterSheet({
    title: "Filtros",
    count: active.length,
    resultCount,
    noun: "cita",
    nounPlural: "citas",
    onClear: clear,
    render: () => (
      <>
        {tiles ? (
          <Field label="Momento de la cita">
            <RadioGroup aria-label={t("calendar.pulse.aria")} options={tiles.map(({ value, label, count }) => ({ value, label: `${label}, ${count}` }))} value={focus} onValueChange={(next) => onFocus(next as AgendaFocus)} />
          </Field>
        ) : null}
        {picks ? <PickFields {...picks} /> : null}
      </>
    ),
  });
  const hasFilters = Boolean(tiles) || Boolean(picks);
  return {
    action: hasFilters ? { id: "filters", label: t("calendar.filters.button"), icon: "filter", scope: ["screen"], group: "view", value: active.length ? t("calendar.compact.filtersOn", { count: active.length }) : undefined, onSelect: open } : undefined,
    // Un filtro puesto se ve y se quita aquí: sin él, la agenda recortada parecería vacía.
    chips: active.length ? <FilterChips filters={active} onClear={clear} /> : null,
  };
}
