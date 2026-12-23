import * as React from "react";
import { View } from "react-native";

import { SOURCE_KEYS } from "@/features/customers/customerLabels";
import { CUSTOMER_SOURCES } from "@/features/customers/loyaltyModel";
import { RESTRICTION_KEYS, RESTRICTIONS, STAGE_KEYS, STAGES, tagCountsOf, UNKNOWN_SOURCE, type BookFilters } from "@/features/customers2/bookModel";
import type { BookBarber, BookRow } from "@/features/customers2/types";
import { t } from "~/i18n";
import { useSession } from "~/session/SessionProvider";
import { FilterChips, FilterSheet, FilterTiles, type ActiveFilter } from "~/vaho/filters";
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

export function CustomerFilters({ rows, barbers, list, showMoney, loading }: { rows: readonly BookRow[]; barbers: readonly BookBarber[]; list: CustomerListState; showMoney: boolean; loading: boolean }) {
  const criteria = useCriteria(rows, barbers);
  const { filters, setFilter, order, setOrder } = list;
  const set = (key: SheetKey, value: string) => setFilter(key, (value === ANY ? null : value) as BookFilters[SheetKey]);
  const active = criteria.flatMap(({ key, options }): ActiveFilter[] => {
    const value = filters[key];
    if (value === null) return [];
    return [{ id: key, label: options.find((option) => option.value === value)?.label ?? value, onRemove: () => set(key, ANY) }];
  });
  const orders: readonly SelectOption<CustomerOrder>[] = [
    { value: "name", label: "Nombre" },
    { value: "lastVisit", label: "Última visita" },
    { value: "next", label: "Próxima cita" },
    { value: "visits", label: "Más visitas" },
    ...(showMoney ? [{ value: "ltv" as const, label: t("book.column.ltv") }] : []),
  ];

  return (
    <View className="gap-3">
      <FilterTiles
        label={t("book.column.condition")}
        loading={loading}
        items={list.tiles.map(({ value, count }) => ({ value, count, label: value === "all" ? t("book.stage.all") : (CONDITION_VOCABULARY[value].label ?? value) }))}
        value={filters.condition ?? "all"}
        onChange={(value) => setFilter("condition", value === "all" ? null : value)}
      />
      <View className="flex-row items-center">
        <View className="pl-4">
          <FilterSheet label="Filtros y orden" count={active.length} resultCount={list.visible.length} noun="cliente" onClear={list.clearFilters}>
            <Field label="Ordenar por">
              <Select options={orders} value={order} onValueChange={setOrder} inSheet />
            </Field>
            {criteria.map(({ key, label, any, options }) => (
              <Field key={key} label={label}>
                <Select options={[{ value: ANY, label: any }, ...options]} value={filters[key] ?? ANY} onValueChange={(value) => set(key, value)} inSheet />
              </Field>
            ))}
          </FilterSheet>
        </View>
        <View className="flex-1">
          <FilterChips filters={active} onClear={list.clearFilters} />
        </View>
      </View>
    </View>
  );
}
