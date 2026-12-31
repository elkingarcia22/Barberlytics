import { parseISO } from "date-fns";
import * as React from "react";

import { canOpen } from "@/features/access/access";
import { metricsTabsFor, NO_MEMBER } from "@/features/metrics/metricsTabs";
import { ALL_BARBERS, ALL_BRANCHES, type MetricsGranularity, type MetricsParams } from "@/features/metrics/types";
import { useNow } from "~/agenda/useNow";
import { dayKey } from "~/data/calendar";
import { useSession } from "~/session/SessionProvider";

interface View {
  /** De qué sesión y sucursal son estos filtros: en otra se empieza de cero. */
  scope: string;
  granularity: MetricsGranularity;
  /** `null`: el periodo en curso. */
  date: string | null;
  barberId: string;
  allBranches: boolean;
}

const fresh = (scope: string): View => ({ scope, granularity: "month", date: null, barberId: ALL_BARBERS, allBranches: false });

/** El periodo y el barbero elegidos: los comparten la portada y sus temas, así «Atrás» no los pierde. */
let current: View = fresh("");
const listeners = new Set<() => void>();
const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => void listeners.delete(listener);
};
const read = () => current;

/** Qué se mira en Métricas y qué puede ver cada rol, con las reglas de la web (`features/metrics`). */
export function useMetricsView() {
  const { access, branch, scopeKey, status } = useSession();
  const now = useNow();
  const stored = React.useSyncExternalStore(subscribe, read, read);
  const scope = `${scopeKey}:${branch?.id ?? ""}`;
  const view = stored.scope === scope ? stored : fresh(scope);
  const set = (patch: Partial<Omit<View, "scope">>) => {
    current = { ...view, ...patch };
    listeners.forEach((listener) => listener());
  };

  const isOwn = access.scope === "own";
  const isManager = access.role === "owner" || access.role === "admin";
  const allBranches = access.role === "owner" && view.allBranches;
  // Un barbero mira siempre lo suyo; sin ficha de equipo no hay cifras de nadie que enseñar.
  const barberId = isOwn ? (access.member?.id ?? NO_MEMBER) : view.barberId;
  const today = dayKey(now);
  const params: MetricsParams = { granularity: view.granularity, date: view.date ?? today, barberId, branchId: allBranches ? ALL_BRANCHES : (branch?.id ?? "") };

  return {
    isDemo: status === "demo",
    forbidden: status === "demo" || canOpen(access, "metrics") ? undefined : "Las métricas las ven el dueño, la administración y cada barbero, las suyas.",
    tabs: metricsTabsFor(access.role),
    isOwn,
    isManager,
    canSeeAll: access.role === "owner",
    allBranches,
    barberId,
    granularity: view.granularity,
    date: view.date ? parseISO(view.date) : now,
    params,
    setGranularity: (granularity: MetricsGranularity) => set({ granularity }),
    setDate: (date: Date) => set({ date: dayKey(date) === today ? null : dayKey(date) }),
    setBarberId: (id: string) => set({ barberId: id }),
    /** Los barberos son de una sucursal: al sumarlas todas se quita el que estaba puesto. */
    setAllBranches: (value: boolean) => set({ allBranches: value, barberId: ALL_BARBERS }),
    clear: () => set({ barberId: ALL_BARBERS, allBranches: false }),
  };
}

export type MetricsView = ReturnType<typeof useMetricsView>;
