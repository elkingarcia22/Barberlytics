import * as React from "react";
import { View } from "react-native";

import { usesListFilters } from "@/features/customers/groupFilter";
import { CONDITIONS, fromGroupFilters } from "@/features/customers2/bookModel";
import type { ResultCase } from "@/features/customers2/followUpTypes";
import type { BookConditionKind, BookRow } from "@/features/customers2/types";
import { NO_CRITERIA, rowsMatching, toggleAll, type AudienceCriteria } from "@/features/marketing/campaignAudienceModel";
import { CONDITION_VOCABULARY, rowText } from "~/customers/customerText";
import { useCustomerGroups } from "~/data/campaigns";
import { useCustomers } from "~/data/customers";
import { t } from "~/i18n";
import { Avatar } from "~/vaho/data-display";
import { EmptyState } from "~/vaho/feedback";
import { FilterTiles } from "~/vaho/filters";
import { Field } from "~/vaho/forms";
import { Button } from "~/vaho/primitives";
import { SearchField } from "~/vaho/search";
import { Checkbox, Select, SelectableRow } from "~/vaho/selection";

const PAGE_SIZE = 30;
const ALL_CLIENTS = "all";
const NO_CASES: ReadonlyMap<string, ResultCase> = new Map();
const EMPTY: readonly BookRow[] = [];
type Tile = "all" | "selected" | BookConditionKind;

/** A quiénes: filtrar solo enseña, la campaña va a los marcados. Lo marcado se conserva al cambiar de filtro. */
export function RecipientsStep({ selected, onSelected }: { selected: ReadonlySet<string>; onSelected: (next: ReadonlySet<string>) => void }) {
  const rows = useCustomers().data?.items ?? EMPTY;
  const groups = (useCustomerGroups().data?.items ?? []).filter((group) => !usesListFilters(group.filters));
  const [search, setSearch] = React.useState("");
  const [groupId, setGroupId] = React.useState(ALL_CLIENTS);
  const [tile, setTile] = React.useState<Tile>(selected.size > 0 ? "selected" : "all");
  const [shown, setShown] = React.useState(PAGE_SIZE);
  const restart = <T,>(run: (value: T) => void) => (value: T) => {
    run(value);
    setShown(PAGE_SIZE);
  };

  const group = groups.find(({ id }) => id === groupId);
  const criteria: AudienceCriteria = group ? { ...fromGroupFilters(group.filters), followUp: null } : NO_CRITERIA;
  const matching = rowsMatching(rows, criteria, NO_CASES, search);
  const inTile = (row: BookRow, value: Tile) => value === "all" || (value === "selected" ? selected.has(row.id) : row.state.condition?.kind === value);
  const countOf = (value: Tile) => matching.filter((row) => inTile(row, value)).length;
  const active = tile !== "all" && countOf(tile) === 0 ? "all" : tile;
  const visible = matching.filter((row) => inTile(row, active));
  const ids = visible.map((row) => row.id);
  const isAllIn = ids.length > 0 && ids.every((id) => selected.has(id));
  const tiles: readonly Tile[] = ["all", "selected", ...CONDITIONS];

  return (
    <>
      <SearchField value={search} onChangeText={restart(setSearch)} placeholder={t("campaigns.who.search")} />
      {groups.length > 0 ? (
        <Field label={t("campaigns.who.fromGroup")}>
          <Select inSheet value={groupId} onValueChange={restart(setGroupId)} options={[{ value: ALL_CLIENTS, label: "Todos los clientes" }, ...groups.map(({ id, name }) => ({ value: id, label: name }))]} />
        </Field>
      ) : null}
      <View className="-mx-page">
        <FilterTiles
          label={t("campaigns.who.filters")}
          value={active}
          onValueChange={restart(setTile)}
          items={tiles.filter((value) => value === "all" || countOf(value) > 0).map((value) => ({ value, count: countOf(value), label: value === "all" ? "Todos" : value === "selected" ? "Elegidos" : (CONDITION_VOCABULARY[value].label ?? value) }))}
        />
      </View>
      {visible.length === 0 ? (
        <EmptyState icon="search" title={search.trim() ? `Nadie coincide con «${search.trim()}»` : "Ningún cliente en este grupo"} />
      ) : (
        <View className="gap-2">
          <Checkbox
            checked={isAllIn}
            onCheckedChange={() => onSelected(toggleAll(selected, ids))}
            label={isAllIn ? "Quitar a todos los que se ven" : ids.length === 1 ? "Elegir al que se ve" : `Elegir a los ${ids.length} que se ven`}
            description={t("campaigns.who.count", { selected: selected.size, visible: ids.length })}
          />
          {visible.slice(0, shown).map((row) => (
            <SelectableRow key={row.id} role="checkbox" size="sm" checked={selected.has(row.id)} label={row.name} description={rowText(row)} leading={<Avatar name={row.name} src={row.avatarUrl} />} onPress={() => onSelected(toggleAll(selected, [row.id]))} />
          ))}
          {shown < visible.length ? (
            <Button variant="outline" onPress={() => setShown((count) => count + PAGE_SIZE)}>
              {`Ver ${Math.min(PAGE_SIZE, visible.length - shown)} más`}
            </Button>
          ) : null}
        </View>
      )}
    </>
  );
}
