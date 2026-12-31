import * as React from "react";
import { useSearchParams } from "react-router";
import { useAccess } from "@/features/access";
import { allBranchesParam, readsAllBranches, useActiveBranchId, useAllBranches, useBranches } from "@/features/branches";
import { fromIsoDate, periodRange, toIsoDate, type PeriodGranularity } from "@/components/date";
import { FREE_RANGE, parseRange, type FreeRange } from "@/features/period";
import { useSettingsSection } from "@/features/settings/settingsQueries";
import { payrollCycleSchema } from "@/features/settings/settingsTypes";
import { payoutSchema, type Payout } from "./types";
import { payCycleWindow, recentPayCycles, shiftPayCycle, type PayCycleSettings } from "./payCycle";

const GRANULARITIES: readonly PeriodGranularity[] = ["day", "week", "month"];
const RECENT_CYCLES = 12;

/**
 * Lo que decide qué nómina se ve, en la URL: el periodo, la forma de pago y
 * el barbero abierto en el panel. Por defecto, el **ciclo de pago** de
 * Configuración › Nómina (la semana, la quincena del 1 al 15 o del 16 a fin
 * de mes, o el mes) que contiene la fecha; con `?periodo=` se mira un día,
 * una semana o un mes cualquiera, o dos fechas libres. Un rango libre y «todas las sucursales»
 * (solo el dueño) son de consulta: se aprueba y se paga una sucursal, por su periodo.
 */
export function usePayrollFilters() {
  const [searchParams, setSearchParams] = useSearchParams();

  const cycleData = useSettingsSection("payrollCycle", payrollCycleSchema, useActiveBranchId()).data;
  const settings = React.useMemo<PayCycleSettings>(() => ({ cycle: cycleData?.cycle ?? "weekly", startDay: cycleData?.startDay ?? 1 }), [cycleData]);
  const granularityParam = searchParams.get("periodo");
  const isRange = granularityParam === FREE_RANGE;
  const isGranularity = GRANULARITIES.includes(granularityParam as PeriodGranularity);
  const byCycle = !isRange && !isGranularity;
  const granularity: PeriodGranularity = !isGranularity ? (settings.cycle === "monthly" ? "month" : "week") : (granularityParam as PeriodGranularity);
  const dateParam = searchParams.get("fecha");
  const date = React.useMemo(() => fromIsoDate(dateParam) ?? new Date(), [dateParam]);
  const payoutParam = searchParams.get("pago");
  const payout: Payout = payoutSchema.safeParse(payoutParam).success ? (payoutParam as Payout) : "commission";
  const memberId = searchParams.get("miembro");

  const set = React.useCallback(
    (patch: Record<string, string | undefined>) => {
      setSearchParams(
        (current) => {
          const next = new URLSearchParams(current);
          for (const [key, value] of Object.entries(patch)) {
            if (value === undefined) next.delete(key);
            else next.set(key, value);
          }
          return next;
        },
        { replace: true }
      );
    },
    [setSearchParams]
  );

  const today = toIsoDate(new Date());
  const cycleRange = payCycleWindow(date, settings);
  const range = isRange ? (parseRange(searchParams.get("desde"), searchParams.get("hasta")) ?? cycleRange) : byCycle ? cycleRange : periodRange(date, granularity);
  const from = toIsoDate(range.from);
  const to = toIsoDate(range.to);

  const access = useAccess();
  const branches = useBranches();
  const { isAll: headerAll } = useAllBranches();
  const canSeeAll = access.role === "owner" && branches.length > 1;
  const allBranches = canSeeAll && readsAllBranches(searchParams, headerAll);

  return {
    granularity,
    /** Se mira un ciclo de pago (por defecto) y no un día, una semana o un mes cualquiera. */
    byCycle,
    cycle: settings.cycle,
    startDay: settings.startDay,
    /** El periodo que se mira es justo el de pago, aunque se haya llegado por «Mes» o «Semana». */
    matchesCycle: toIsoDate(payCycleWindow(range.from, settings).from) === from && toIsoDate(payCycleWindow(range.from, settings).to) === to,
    /** Los últimos doce ciclos, del actual hacia atrás. */
    recentCycles: recentPayCycles(new Date(), settings, RECENT_CYCLES).map((item) => ({ from: toIsoDate(item.from), to: toIsoDate(item.to) })),
    /** Dos fechas libres: solo para consultar. */
    isRange,
    /** Quien mira puede sumar todas las sucursales (el dueño, si hay más de una). */
    canSeeAll,
    allBranches,
    setAllBranches: (value: boolean) => set({ sucursales: allBranchesParam(value, headerAll), miembro: undefined }),
    date,
    payout,
    memberId,
    from,
    to,
    setGranularity: (value: PeriodGranularity) => set({ periodo: value, desde: undefined, hasta: undefined, ...(isRange && { fecha: to === today ? undefined : to }) }),
    /** Pasa a fechas libres desde lo que se está mirando, sin pasar de hoy. */
    showRange: () => set({ periodo: FREE_RANGE, desde: from > today ? today : from, hasta: to > today ? today : to }),
    setRange: (next: FreeRange) => set({ periodo: FREE_RANGE, desde: toIsoDate(next.from), hasta: toIsoDate(next.to) }),
    /** Volver a mirar por ciclo de pago. */
    showCycle: () => set({ periodo: undefined, desde: undefined, hasta: undefined }),
    /** Salta al ciclo que empieza ese día. */
    setCycle: (start: string) => set({ fecha: start === toIsoDate(payCycleWindow(new Date(), settings).from) ? undefined : start }),
    /** El ciclo anterior o el siguiente. */
    stepCycle: (delta: -1 | 1) => {
      const next = toIsoDate(shiftPayCycle(date, settings, delta).from);
      set({ fecha: next === today ? undefined : next });
    },
    /** El ciclo que sigue al que se mira ya empezó (no se avanza a un ciclo futuro). */
    nextCycleStarted: toIsoDate(shiftPayCycle(date, settings, 1).from) <= today,
    setDate: (value: Date) => {
      const iso = toIsoDate(value);
      set({ fecha: iso === today ? undefined : iso });
    },
    setPayout: (value: string) => set({ pago: value === "commission" ? undefined : value }),
    openMember: (id: string | null) => set({ miembro: id ?? undefined }),
  };
}
