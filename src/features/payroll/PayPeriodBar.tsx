import { CalendarRange } from "@/icons/glyphs/CalendarRange";
import { ChevronLeft } from "@/icons/glyphs/ChevronLeft";
import { ChevronRight } from "@/icons/glyphs/ChevronRight";
import { Store } from "@/icons/glyphs/Store";
import { useAppT } from "@/app/i18n";
import type { AppMessageKey } from "@/app/i18n/types";
import { useLocale } from "@/i18n";
import { PageActions } from "@/components/blocks";
import { Text } from "@/components/typography";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PeriodOrRange } from "@/features/period";
import type { PayCycle } from "./payCycle";
import type { usePayrollFilters } from "./usePayrollFilters";

const CYCLE_KEYS: Readonly<Record<PayCycle, AppMessageKey>> = { weekly: "payroll.cycle.weekly", biweekly: "payroll.cycle.biweekly", monthly: "payroll.cycle.monthly" };
const CYCLE_KIND_KEYS: Readonly<Record<PayCycle, AppMessageKey>> = { weekly: "payroll.cycleKind.weekly", biweekly: "payroll.cycleKind.biweekly", monthly: "payroll.cycleKind.monthly" };

type PayrollFilters = ReturnType<typeof usePayrollFilters>;

export interface PayPeriodBarProps {
  filters: PayrollFilters;
  /** Deja sumar todas las sucursales a quien puede verlas: en Nómina sí, en «Lo que llevo» no. */
  withBranches?: boolean;
}

/**
 * Qué periodo de pago se mira, igual en Nómina y en «Lo que llevo»: abre en el ciclo de pago
 * (semana, quincena o mes, con sus fechas), salta a uno de los últimos doce y deja mirar un día,
 * una semana, un mes o dos fechas libres. Debajo dice dónde corta el ciclo.
 */
export function PayPeriodBar({ filters, withBranches = false }: PayPeriodBarProps) {
  const t = useAppT();
  const cut = useCutText(filters);
  return (
    <div className="mb-section shrink-0 space-y-2" role="group" aria-label={t("payroll.periodAria")}>
      <div className="flex flex-wrap items-center justify-between gap-stack">
        <div className="flex flex-wrap items-center gap-stack">{filters.byCycle ? <CyclePeriod filters={filters} /> : <OtherPeriod filters={filters} />}</div>
        {withBranches && filters.canSeeAll && (
          <Select value={filters.allBranches ? "todas" : "esta"} onValueChange={(value) => filters.setAllBranches(value === "todas")}>
            <SelectTrigger className="w-[200px]" aria-label={t("metrics.branchScope")} data-testid="payroll-branches">
              <Store className="size-4 text-text-muted" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="esta">{t("metrics.thisBranch")}</SelectItem>
              <SelectItem value="todas">{t("metrics.allBranches")}</SelectItem>
            </SelectContent>
          </Select>
        )}
      </div>
      {cut && (
        // En el teléfono solo se dice cuando algo no cuadra: las fechas ya están arriba.
        <Text variant="caption" className={filters.matchesCycle ? "max-lg:hidden" : undefined} data-testid="payroll-cycle-cut">
          {cut}
        </Text>
      )}
    </div>
  );
}

/** Dónde corta el ciclo; si lo que se mira no es un ciclo, lo avisa. En fechas libres lo dice el aviso de consulta. */
function useCutText({ isRange, matchesCycle, cycle, startDay, from, to }: PayrollFilters): string | null {
  const t = useAppT();
  const { formatDate } = useLocale();
  if (isRange) return null;
  if (!matchesCycle) return t("payroll.cut.mismatch", { cycle: t(CYCLE_KIND_KEYS[cycle]) });
  const weekday = (iso: string) => formatDate(new Date(`${iso}T12:00:00`), { weekday: "long" });
  if (cycle === "weekly") return t("payroll.cut.weekly", { from: weekday(from), to: weekday(to) });
  if (cycle === "biweekly") return startDay === 1 ? t("payroll.cut.biweeklyFirst") : t("payroll.cut.biweekly", { day: startDay });
  return startDay === 1 ? t("payroll.cut.monthlyFirst") : t("payroll.cut.monthly", { day: startDay, end: startDay - 1 });
}

/** El ciclo que se liquida: las flechas y, al tocar las fechas, los últimos doce. */
function CyclePeriod({ filters }: { filters: PayrollFilters }) {
  const t = useAppT();
  const { formatDate } = useLocale();
  const label = ({ from, to }: { from: string; to: string }) =>
    `${formatDate(new Date(`${from}T12:00:00`), { day: "numeric", month: "short" })} – ${formatDate(new Date(`${to}T12:00:00`), { day: "numeric", month: "short", year: "numeric" })}`;
  const current = filters.recentCycles[0]?.from;
  const viewed = { from: filters.from, to: filters.to };
  // Con las flechas se llega más atrás de los doce: el que se mira siempre está en la lista.
  const options = filters.recentCycles.some((item) => item.from === viewed.from) ? filters.recentCycles : [viewed, ...filters.recentCycles];
  return (
    <div className="flex min-w-0 flex-wrap items-center gap-2" data-testid="payroll-cycle">
      {/* Las flechas y el periodo no se separan: en el teléfono la segunda caía a otra línea. */}
      <div className="flex min-w-0 max-w-full items-center gap-2">
        <Button variant="outline" size="icon-sm" onClick={() => filters.stepCycle(-1)} aria-label={t("metrics.period.previous")}>
          <ChevronLeft />
        </Button>
        <Select value={viewed.from} onValueChange={filters.setCycle}>
          <SelectTrigger size="sm" className="w-auto min-w-0 gap-2 font-medium max-lg:px-3" aria-label={t("payroll.pickCycle")} data-testid="payroll-cycle-pick">
            <SelectValue>{`${t(CYCLE_KEYS[filters.cycle])} · ${label(viewed)}`}</SelectValue>
          </SelectTrigger>
          <SelectContent>
            {options.map((item) => (
              <SelectItem key={item.from} value={item.from}>
                {item.from === current ? t("payroll.currentCycle", { period: label(item) }) : label(item)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Button variant="outline" size="icon-sm" onClick={() => filters.stepCycle(1)} disabled={!filters.nextCycleStarted} aria-label={t("metrics.period.next")}>
          <ChevronRight />
        </Button>
      </div>
      <PageActions actions={[{ id: "other-period", label: t("payroll.otherPeriod"), icon: <CalendarRange />, quiet: true, textOnly: true, group: "view", onSelect: () => filters.setGranularity("month"), testId: "payroll-other-period" }]} />
    </div>
  );
}

/** Un día, una semana, un mes o dos fechas libres. */
function OtherPeriod({ filters }: { filters: PayrollFilters }) {
  const t = useAppT();
  return (
    <>
      <PeriodOrRange
        granularity={filters.granularity}
        isRange={filters.isRange}
        date={filters.date}
        from={filters.from}
        to={filters.to}
        onGranularityChange={filters.setGranularity}
        onShowRange={filters.showRange}
        onDateChange={filters.setDate}
        onRangeChange={filters.setRange}
      />
      <PageActions actions={[{ id: "by-cycle", label: t("payroll.byCycle"), icon: <CalendarRange />, quiet: true, textOnly: true, group: "view", onSelect: filters.showCycle, testId: "payroll-cycle-back" }]} />
    </>
  );
}
