import * as React from "react";
import { ListFilter } from "@/icons/glyphs/ListFilter";
import { useAppT } from "@/app/i18n";
import { MultiSelect } from "@/components/forms";
import { SingleSelect } from "@/components/forms/SingleSelect";
import { Text } from "@/components/typography";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Switch } from "@/components/ui/switch";
import type { HistoryFilters, HistoryStatus } from "../historyModel";
import { STATUS_STYLE } from "./journeyEventStyle";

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
  onClear: () => void;
}

/**
 * Los filtros del historial en un solo botón, como en la agenda: barbero, sede, servicios, estado y «solo con hitos» dentro de
 * un panel; el botón dice cuántos hay puestos. Lo marcado también sale como chips bajo la barra.
 */
export function VisitFiltersPopover({ barbers = [], barberId = null, onBarberChange, branches = [], branchId = null, onBranchChange, services, selectedServices, onServicesChange, history, onClear }: VisitFiltersPopoverProps) {
  const t = useAppT();
  const milestonesId = React.useId();
  // Cuenta solo lo que vive dentro del panel: lo que va suelto en la barra ya se ve allí.
  const active = (onBarberChange && barberId ? 1 : 0) + (onBranchChange && branchId ? 1 : 0) + selectedServices.length + (history ? history.filters.statuses.length + (history.filters.milestonesOnly ? 1 : 0) : 0);

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="outline" className="h-10" aria-label={t("book.v2.explorer.filtersTitle")} data-testid="visits-filters">
          <ListFilter className="text-text-muted" />
          {t("calendar.filters.button")}
          {active > 0 && (
            <span className="rounded-full bg-primary px-1.5 text-xs font-semibold tabular-nums text-primary-foreground" data-testid="visits-filters-count">
              {active}
            </span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-80 space-y-4 p-3" data-testid="visits-filters-panel">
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
            <div className="flex items-center justify-between gap-3">
              <label htmlFor={milestonesId}>
                <Text as="span" variant="label">
                  {t("book.v2.explorer.milestonesOnly")}
                </Text>
              </label>
              <Switch id={milestonesId} checked={history.filters.milestonesOnly} onCheckedChange={(milestonesOnly) => history.onChange({ milestonesOnly })} />
            </div>
          </>
        )}
        {active > 0 && (
          <Button variant="ghost" size="sm" onClick={onClear} data-testid="visits-filters-clear">
            {t("calendar.filters.clear")}
          </Button>
        )}
      </PopoverContent>
    </Popover>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <Text as="span" variant="label" className="block">
        {label}
      </Text>
      {children}
    </div>
  );
}
