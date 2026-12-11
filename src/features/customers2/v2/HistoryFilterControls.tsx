import { useAppT } from "@/app/i18n";
import { MultiSelect } from "@/components/forms";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import type { HistoryFilters, HistoryStatus } from "../historyModel";
import { STATUS_STYLE } from "./journeyEventStyle";

const STATUSES: readonly HistoryStatus[] = ["completed", "cancelled", "noShow", "booked"];

/** Los filtros propios del historial de citas: el estado de la visita y «solo con hitos» (la búsqueda la pone la barra). */
export function HistoryFilterControls({ filters, onChange }: { filters: HistoryFilters; onChange: (patch: Partial<HistoryFilters>) => void }) {
  const t = useAppT();
  return (
    <>
      <MultiSelect
        className="w-full py-1.5 sm:w-32"
        ariaLabel={t("book.v2.explorer.statusLabel")}
        placeholder={t("book.v2.explorer.statusLabel")}
        options={STATUSES.map((status) => ({ value: status, label: t(STATUS_STYLE[status].key) }))}
        value={[...filters.statuses]}
        onValueChange={(statuses) => onChange({ statuses: statuses as HistoryStatus[] })}
        data-testid="journey-filter-status"
      />
      <div className="flex items-center gap-2 whitespace-nowrap sm:pl-2">
        <Switch id="journey-milestones" checked={filters.milestonesOnly} onCheckedChange={(milestonesOnly) => onChange({ milestonesOnly })} />
        <Label htmlFor="journey-milestones" className="text-sm font-normal">
          {t("book.v2.explorer.milestonesOnly")}
        </Label>
      </div>
      <div className="flex items-center gap-2 whitespace-nowrap sm:pl-2">
        <Switch id="journey-brought" checked={filters.broughtOnly === true} onCheckedChange={(broughtOnly) => onChange({ broughtOnly })} data-testid="journey-filter-brought" />
        <Label htmlFor="journey-brought" className="text-sm font-normal">
          {t("book.brought.only")}
        </Label>
      </div>
    </>
  );
}
