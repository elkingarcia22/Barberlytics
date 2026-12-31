import * as React from "react";
import { useSearchParams } from "react-router";
import { fromIsoDate, toIsoDate, type PeriodGranularity } from "@/components/date";
import { useAccess } from "@/features/access";
import { allBranchesParam, readsAllBranches, useAllBranches } from "@/features/branches";
import { useBranchId } from "@/features/team/teamUtils";
import { ALL_BARBERS, ALL_BRANCHES, periodGranularitySchema, type MetricsParams } from "./types";
import { NO_MEMBER, metricsTabsFor, type MetricsTab } from "./metricsTabs";

export * from "./metricsTabs";

/**
 * Lo que decide qué se ve, en la URL: la pestaña, el grano del periodo, la
 * fecha ancla y el barbero. Copiar el enlace reproduce el mismo tablero y
 * las flechas de periodo funcionan con «atrás».
 *
 * La fecha solo se escribe cuando no es hoy: así el enlace del menú se queda
 * limpio y siempre abre el periodo actual.
 *
 * Un barbero (alcance «own») mira siempre sus cifras: el barbero queda fijo
 * en su ficha y `?barber=` se ignora, así que un enlace ajeno no abre las de
 * otro. Una pestaña que su rol no tiene cae en Negocio.
 */
export function useMetricsFilters() {
  const [searchParams, setSearchParams] = useSearchParams();
  const access = useAccess();
  const tabs = metricsTabsFor(access.role);
  const isOwn = access.scope === "own";

  const tabParam = searchParams.get("tab");
  const tab: MetricsTab = tabs.includes(tabParam as MetricsTab) ? (tabParam as MetricsTab) : "business";
  const granularityParam = searchParams.get("period");
  const granularity: PeriodGranularity = periodGranularitySchema.safeParse(granularityParam).success
    ? (granularityParam as PeriodGranularity)
    : "month";
  const date = React.useMemo(() => fromIsoDate(searchParams.get("date")) ?? new Date(), [searchParams]);
  const barberId = isOwn ? (access.member?.id ?? NO_MEMBER) : (searchParams.get("barber") ?? ALL_BARBERS);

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

  // La sucursal de la cabecera viaja en la consulta: cada una tiene sus cifras. El dueño puede ver todas sumadas.
  const headerBranch = useBranchId();
  const { isAll: headerAll } = useAllBranches();
  const canSeeAll = access.role === "owner";
  const allBranches = canSeeAll && readsAllBranches(searchParams, headerAll);
  const branchId = allBranches ? ALL_BRANCHES : headerBranch;
  const params: MetricsParams = { granularity, date: toIsoDate(date), barberId, branchId };
  const today = toIsoDate(new Date());

  return {
    tabs,
    /** Solo sus cifras: sin selector de barbero. */
    isOwn,
    tab,
    granularity,
    date,
    barberId,
    params,
    /** El dueño mira todas las sucursales sumadas (la cabecera en «Todas» o `?sucursales=todas`). */
    canSeeAll,
    allBranches,
    setAllBranches: (value: boolean) => set({ sucursales: allBranchesParam(value, headerAll), barber: undefined }),
    setTab: (value: MetricsTab) => set({ tab: value === "business" ? undefined : value }),
    setGranularity: (value: PeriodGranularity) => set({ period: value === "month" ? undefined : value }),
    setDate: (value: Date) => {
      const iso = toIsoDate(value);
      set({ date: iso === today ? undefined : iso });
    },
    setBarberId: (value: string) => set({ barber: value === ALL_BARBERS ? undefined : value }),
  };
}
