import * as React from "react";

import { SOURCE_KEYS } from "@/features/customers/customerLabels";
import { CUSTOMER_SOURCES } from "@/features/customers/loyaltyModel";
import { RESTRICTION_KEYS, RESTRICTIONS, STAGE_KEYS, STAGES, tagCountsOf, UNKNOWN_SOURCE, type BookFilters } from "@/features/customers2/bookModel";
import type { BookBarber, BookRow } from "@/features/customers2/types";
import { t } from "~/i18n";
import { useSession } from "~/session/SessionProvider";
import { FilterChip, FilterSheet, FilterTiles, type ActiveFilter } from "~/vaho/filters";
import { Field } from "~/vaho/forms";
import { Select, type SelectOption } from "~/vaho/selection";

import { CONDITION_VOCABULARY } from "./customerText";
import type { CustomerListState, CustomerOrder } from "./useCustomerList";

const ANY = "any";
type SheetKey = "stage" | "barber" | "branch" | "source" | "tag" | "restriction";

interface Criterion {
  key: SheetKey;
  label: string;
  any: string;
  options: readonly SelectOption[];
}

/** Lo que se puede filtrar, según lo que quien mira tiene delante: sin etiquetas en uso no hay filtro de etiqueta. */
function useCriteria(rows: readonly BookRow[], barbers: readonly BookBarber[]): readonly Criterion[] {
  const { access, branches } = useSession();
  return React.useMemo(() => {
    const isOwn = access.scope === "own";
    const all: Criterion[] = [
      { key: "stage", label: t("book.column.stage"), any: t("book.filter.anyStage"), options: STAGES.map((value) => ({ value, label: t(STAGE_KEYS[value]) })) },
      { key: "barber", label: "Barbero", any: t("book.filter.anyBarber"), options: isOwn ? [] : barbers.map(({ id, name }) => ({ value: id, label: name })) },
      { key: "branch", label: t("book.column.branch"), any: t("book.filter.anyBranch"), options: !isOwn && branches.length > 1 ? branches.map(({ id, name }) => ({ value: id, label: name })) : [] },
      { key: "source", label: "Cómo llegó", any: t("customers.origin.any"), options: [...CUSTOMER_SOURCES.map((value) => ({ value, label: t(SOURCE_KEYS[value]) })), { value: UNKNOWN_SOURCE, label: t("customers.origin.none") }] },
      { key: "tag", label: "Etiqueta", any: "Cualquier etiqueta", options: tagCountsOf(rows).map(([value]) => ({ value, label: value })) },
      { key: "restriction", label: t("book.filter.restriction"), any: t("book.filter.anyRestriction"), options: RESTRICTIONS.map((value) => ({ value, label: t(RESTRICTION_KEYS[value]) })) },
    ];
    return all.filter((criterion) => criterion.options.length > 0);
  }, [access.scope, branches, barbers, rows]);
}

/** «Cualquiera» es no filtrar. */
const valueOf = (key: SheetKey, value: string) => (value === ANY ? null : value) as BookFilters[typeof key];

interface CustomerFiltersProps {
  rows: readonly BookRow[];
  barbers: readonly BookBarber[];
  list: CustomerListState;
  showMoney: boolean;
}

/** «Filtros y orden»: el botón y su hoja. Con `iconOnly` cierra la fila de acciones; si no, abre la tira de condiciones. */
export function CustomerFilterSheet({ rows, barbers, list, showMoney, iconOnly }: CustomerFiltersProps & { iconOnly?: boolean }) {
  const criteria = useCriteria(rows, barbers);
  const { filters, setFilter, order, setOrder } = list;
  const count = criteria.filter(({ key }) => filters[key] !== null).length;
  const orders: readonly SelectOption<CustomerOrder>[] = [
    { value: "name", label: "Nombre" },
    { value: "lastVisit", label: "Última visita" },
    { value: "next", label: "Próxima cita" },
    { value: "visits", label: "Más visitas" },
    ...(showMoney ? [{ value: "ltv" as const, label: t("book.column.ltv") }] : []),
  ];

  return (
    <FilterSheet label="Filtros y orden" iconOnly={iconOnly} count={count} resultCount={list.visible.length} noun="cliente" onClear={list.clearFilters}>
      <Field label="Ordenar por">
        <Select options={orders} value={order} onValueChange={setOrder} inSheet />
      </Field>
      {criteria.map(({ key, label, any, options }) => (
        <Field key={key} label={label}>
          <Select options={[{ value: ANY, label: any }, ...options]} value={filters[key] ?? ANY} onValueChange={(value) => setFilter(key, valueOf(key, value))} inSheet />
        </Field>
      ))}
    </FilterSheet>
  );
}

export function CustomerFilters({ hasSheet, loading, ...props }: CustomerFiltersProps & { hasSheet: boolean; loading: boolean }) {
  const { rows, barbers, list } = props;
  const criteria = useCriteria(rows, barbers);
  const { filters, setFilter } = list;
  const active = criteria.flatMap(({ key, options }): ActiveFilter[] => {
    const value = filters[key];
    if (value === null) return [];
    return [{ id: key, label: options.find((option) => option.value === value)?.label ?? value, onRemove: () => setFilter(key, null) }];
  });

  return (
    <FilterTiles
      label={t("book.column.condition")}
      loading={loading}
      leading={
        <>
          {hasSheet ? <CustomerFilterSheet {...props} /> : null}
          {active.map((filter) => (
            <FilterChip key={filter.id} filter={filter} />
          ))}
        </>
      }
      items={list.tiles.map(({ value, count }) => ({ value, count, label: value === "all" ? t("book.stage.all") : (CONDITION_VOCABULARY[value].label ?? value) }))}
      value={filters.condition ?? "all"}
      onValueChange={(value) => setFilter("condition", value === "all" ? null : value)}
    />
  );
}
