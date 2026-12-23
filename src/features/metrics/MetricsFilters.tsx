import { Users } from "@/icons/glyphs/Users";
import { Store } from "@/icons/glyphs/Store";
import { formatPeriodLabel, isCurrentPeriod, PeriodNavigator, PeriodStepper, shiftPeriod, type PeriodGranularity } from "@/components/date";
import { FilterPanel, FilterPanelAction, FilterPanelSelect } from "@/components/filters";
import { SegmentedControl } from "@/components/selection";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useLocale } from "@/i18n";
import { useAppT } from "@/app/i18n";
import { useCompactViewport } from "@/lib/viewport";
import { ALL_BARBERS } from "./types";

interface MetricsFiltersProps {
  granularity: PeriodGranularity;
  onGranularityChange: (value: PeriodGranularity) => void;
  date: Date;
  onDateChange: (date: Date) => void;
  barberId: string;
  onBarberChange: (id: string) => void;
  /** Quién atiende; llega con la primera respuesta, así que puede faltar. */
  barbers: readonly { id: string; name: string }[];
  /** Un barbero solo ve sus cifras: sin selector. */
  showBarber?: boolean;
  /** El dueño: esta sucursal o todas sumadas. Sin él, no sale el selector. */
  allBranches?: boolean;
  onAllBranchesChange?: (value: boolean) => void;
}

/**
 * La fila de filtros del tablero: el periodo y el barbero. La sucursal es el
 * espacio de trabajo y se cambia desde la cabecera; el dueño puede además
 * ver todas sumadas («Todas las sucursales»).
 *
 * En pantalla chica es una sola línea: el periodo, que es lo que más se mueve, y «Filtros» con lo demás.
 */
export function MetricsFilters(props: MetricsFiltersProps) {
  return useCompactViewport() ? <CompactMetricsFilters {...props} /> : <WideMetricsFilters {...props} />;
}

const GRANULARITIES: readonly PeriodGranularity[] = ["day", "week", "month"];

function CompactMetricsFilters({ granularity, onGranularityChange, date, onDateChange, barberId, onBarberChange, barbers, showBarber = true, allBranches = false, onAllBranchesChange }: MetricsFiltersProps) {
  const t = useAppT();
  const { current } = useLocale();
  const isCurrent = isCurrentPeriod(date, granularity);
  const byBarber = showBarber && barberId !== ALL_BARBERS;
  const clear = () => {
    if (byBarber) onBarberChange(ALL_BARBERS);
    if (allBranches) onAllBranchesChange?.(false);
  };
  return (
    <div className="flex min-w-0 items-center gap-2" role="group" aria-label={t("metrics.filters")} data-testid="metrics-filter-row">
      <PeriodStepper
        variant="spread"
        className="min-w-0 flex-1"
        label={formatPeriodLabel(date, granularity, current.intl)}
        onStep={(direction) => onDateChange(shiftPeriod(date, granularity, direction))}
        previousLabel={t("metrics.period.previous")}
        nextLabel={t("metrics.period.next")}
        nextDisabled={isCurrent}
      />
      <FilterPanel count={(byBarber ? 1 : 0) + (allBranches ? 1 : 0)} onClear={clear} label={t("metrics.filters")} clearLabel={t("calendar.filters.clear")} testId="metrics-panel" triggerClassName="h-11 shrink-0">
        <SegmentedControl
          fullWidth
          label={t("metrics.period.aria")}
          value={granularity}
          onChange={(value) => onGranularityChange(value as PeriodGranularity)}
          options={GRANULARITIES.map((value) => ({ value, label: t(PERIOD_KEYS[value]) }))}
        />
        {!isCurrent && <FilterPanelAction onClick={() => onDateChange(new Date())}>{t("metrics.period.today")}</FilterPanelAction>}
        {onAllBranchesChange && (
          <FilterPanelSelect
            id="metrics-branches"
            label={t("metrics.branchScope")}
            value={allBranches ? "todas" : null}
            anyLabel={t("metrics.thisBranch")}
            options={[{ value: "todas", label: t("metrics.allBranches") }]}
            onChange={(value) => onAllBranchesChange(value === "todas")}
          />
        )}
        {showBarber && (
          <FilterPanelSelect
            id="metrics-barber"
            label={t("metrics.barber")}
            value={byBarber ? barberId : null}
            anyLabel={t("metrics.allBarbers")}
            options={barbers.map((barber) => ({ value: barber.id, label: barber.name }))}
            onChange={(value) => onBarberChange(value ?? ALL_BARBERS)}
          />
        )}
      </FilterPanel>
    </div>
  );
}

const PERIOD_KEYS = { day: "metrics.period.day", week: "metrics.period.week", month: "metrics.period.month" } as const;

function WideMetricsFilters({ granularity, onGranularityChange, date, onDateChange, barberId, onBarberChange, barbers, showBarber = true, allBranches = false, onAllBranchesChange }: MetricsFiltersProps) {
  const t = useAppT();
  const { current } = useLocale();

  return (
    <div className="flex flex-wrap items-center justify-between gap-stack" role="group" aria-label={t("metrics.filters")}>
      <PeriodNavigator
        granularity={granularity}
        onGranularityChange={onGranularityChange}
        date={date}
        onDateChange={onDateChange}
        locale={current.intl}
        labels={{
          day: t("metrics.period.day"),
          week: t("metrics.period.week"),
          month: t("metrics.period.month"),
          today: t("metrics.period.today"),
          previous: t("metrics.period.previous"),
          next: t("metrics.period.next"),
          aria: t("metrics.period.aria"),
        }}
      />

      <div className="flex flex-wrap items-center gap-2">
      {onAllBranchesChange && (
        <Select value={allBranches ? "todas" : "esta"} onValueChange={(value) => onAllBranchesChange(value === "todas")}>
          <SelectTrigger className="w-[200px]" aria-label={t("metrics.branchScope")} data-testid="metrics-branches">
            <Store className="size-4 text-text-muted" />
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="esta">{t("metrics.thisBranch")}</SelectItem>
            <SelectItem value="todas">{t("metrics.allBranches")}</SelectItem>
          </SelectContent>
        </Select>
      )}
      {showBarber && (
        <Select value={barberId} onValueChange={onBarberChange}>
          <SelectTrigger className="w-[200px]" aria-label={t("metrics.barber")} data-testid="metrics-barber">
            <Users className="size-4 text-text-muted" />
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL_BARBERS}>{t("metrics.allBarbers")}</SelectItem>
            {barbers.map((barber) => (
              <SelectItem key={barber.id} value={barber.id}>
                {barber.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      )}
      </div>
    </div>
  );
}
