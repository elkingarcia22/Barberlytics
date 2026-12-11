import { useAppT } from "@/app/i18n";
import type { ActiveFilter } from "@/components/filters";
import type { HistoryFilters } from "../historyModel";
import { STATUS_STYLE } from "./journeyEventStyle";

/** Los chips de los filtros activos del historial de citas (estado y «solo con hitos»), cada uno con su forma de quitarse. */
export function useHistoryChips(filters: HistoryFilters, update: (patch: Partial<HistoryFilters>) => void): ActiveFilter[] {
  const t = useAppT();
  return [
    ...filters.statuses.map((status) => ({ id: `status-${status}`, label: t("book.v2.explorer.statusLabel"), value: t(STATUS_STYLE[status].key), onRemove: () => update({ statuses: filters.statuses.filter((item) => item !== status) }) })),
    ...(filters.milestonesOnly ? [{ id: "milestones", label: t("book.v2.explorer.milestonesOnly"), onRemove: () => update({ milestonesOnly: false }) }] : []),
    ...(filters.broughtOnly ? [{ id: "brought", label: t("book.brought.only"), onRemove: () => update({ broughtOnly: false }) }] : []),
  ];
}
