import type * as React from "react";
import { useAppT } from "@/app/i18n";
import { MultiSelect } from "@/components/forms";
import { SingleSelect } from "@/components/forms/SingleSelect";
import type { HistoryFilters, HistoryStatus } from "../historyModel";
import { STATUS_STYLE } from "./journeyEventStyle";
import { FilterPanel, FilterPanelSwitch } from "@/components/filters";
import { FilterField as Field } from "../FilterSheetRow";

const ALL = "__all";
const STATUSES: readonly HistoryStatus[] = ["completed", "cancelled", "noShow", "booked"];

interface VisitFiltersPopoverProps {
  /** Sin `onBarberChange`, el barbero no va en el panel (la pantalla lo pone suelto en la barra). */
  barbers?: readonly { value: string; label: string }[];
  barberId?: string | null;
  onBarberChange?: (barberId: string | null) => void;
  /** Las sedes donde ha ido; con menos de dos, no se pinta el filtro. */
  branches?: readonly { value: string; label: string }[];
  branchId?: string | null;
  onBranchChange?: (branchId: string | null) => void;
  services: readonly string[];
  selectedServices: readonly string[];
  onServicesChange: (services: string[]) => void;
  /** Estado y «solo con hitos» de las citas; sin ellos (otras sub-pestañas) el panel solo trae barbero y servicios. */
  history?: { filters: HistoryFilters; onChange: (patch: Partial<HistoryFilters>) => void };
  /** Las formas de pago, en la sub-pestaña de pagos. */
  methods?: { options: { value: string; label: string }[]; value: readonly string[]; onChange: (next: string[]) => void };
  /** El periodo, cuando va dentro del panel (pantalla chica) y si hay uno puesto. */
  period?: { field: React.ReactNode; active: boolean };
  onClear: () => void;
}

/**
 * Los filtros del historial en un solo botón, como en la agenda: barbero, sede, servicios, estado y «solo con hitos» dentro de
 * un panel; el botón dice cuántos hay puestos. Lo marcado también sale como chips bajo la barra.
 */
export function VisitFiltersPopover({ barbers = [], barberId = null, onBarberChange, branches = [], branchId = null, onBranchChange, services, selectedServices, onServicesChange, history, methods, period, onClear }: VisitFiltersPopoverProps) {
  const t = useAppT();
  // Cuenta solo lo que vive dentro del panel: lo que va suelto en la barra ya se ve allí.
  const active = (period?.active ? 1 : 0) + (onBarberChange && barberId ? 1 : 0) + (onBranchChange && branchId ? 1 : 0) + selectedServices.length + (methods?.value.length ?? 0) + (history ? history.filters.statuses.length + (history.filters.milestonesOnly ? 1 : 0) : 0);

  return (
    <FilterPanel count={active} onClear={onClear} label={t("calendar.filters.button")} ariaLabel={t("book.v2.explorer.filtersTitle")} clearLabel={t("calendar.filters.clear")} testId="visits-filters" triggerTestId="visits-filters" contentTestId="visits-filters-panel" triggerClassName="h-10 max-lg:h-11 max-lg:shrink-0">
        {period && <Field label={t("book.ret.scope.dates")}>{period.field}</Field>}
        {onBarberChange && (
          <Field label={t("book.v2.explorer.barber")}>
            <SingleSelect
              options={[{ value: ALL, label: t("book.v2.explorer.allBarbers") }, ...barbers]}
              value={barberId ?? ALL}
              onValueChange={(value) => onBarberChange(value === ALL ? null : value)}
              searchPlaceholder={t("book.v2.explorer.searchBarber")}
            />
          </Field>
        )}
        {branches.length > 1 && onBranchChange && (
          <Field label={t("book.v2.explorer.branch")}>
            <SingleSelect options={[{ value: ALL, label: t("book.v2.explorer.allBranches") }, ...branches]} value={branchId ?? ALL} onValueChange={(value) => onBranchChange(value === ALL ? null : value)} data-testid="visits-filter-branch" />
          </Field>
        )}
        <Field label={t("book.v2.visits.service")}>
          <MultiSelect
            className="min-h-9 px-3 py-1.5"
            ariaLabel={t("book.v2.visits.services")}
            placeholder={t("book.v2.visits.allServices")}
            options={services.map((name) => ({ value: name, label: name }))}
            value={[...selectedServices]}
            onValueChange={onServicesChange}
            data-testid="visits-filter-services"
          />
        </Field>
        {methods && (
          <Field label={t("transactions.column.method")}>
            <MultiSelect
              className="min-h-9 px-3 py-1.5"
              ariaLabel={t("transactions.methodFilter")}
              placeholder={t("transactions.methodAll")}
              options={methods.options}
              value={[...methods.value]}
              onValueChange={methods.onChange}
              data-testid="visits-filter-method"
            />
          </Field>
        )}
        {history && (
          <>
            <Field label={t("book.v2.explorer.statusLabel")}>
              <MultiSelect
                className="min-h-9 px-3 py-1.5"
                ariaLabel={t("book.v2.explorer.statusLabel")}
                placeholder={t("book.v2.explorer.anyStatus")}
                options={STATUSES.map((status) => ({ value: status, label: t(STATUS_STYLE[status].key) }))}
                value={[...history.filters.statuses]}
                onValueChange={(statuses) => history.onChange({ statuses: statuses as HistoryStatus[] })}
                data-testid="journey-filter-status"
              />
            </Field>
            <FilterPanelSwitch label={t("book.v2.explorer.milestonesOnly")} checked={history.filters.milestonesOnly} onCheckedChange={(milestonesOnly) => history.onChange({ milestonesOnly })} />
          </>
        )}
    </FilterPanel>
  );
}
