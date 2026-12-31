import * as React from "react";

import { isActive, matchesFilters, type ModelContext } from "@/features/calendar/calendarModel";
import type { PeriodLens } from "@/features/calendar/periodLens";
import { dayPulse } from "@/features/calendar/pulseModel";
import type { Appointment } from "@/features/calendar/types";
import { useAgendaResources } from "~/data/calendar";

import { focusTiles } from "./agendaGrid";
import { hasPicks, NO_RESOURCES, pickMatcher, pickOptions } from "./agendaPicks";
import type { AgendaViewProps } from "./agendaView";
import { useAgendaFilters } from "./useAgendaFilters";

interface PeriodFiltersInput extends Pick<AgendaViewProps, "focus" | "onFocus" | "picks" | "onPicks" | "team"> {
  ctx: ModelContext | null;
  /** Las del periodo; sin ellas, todavía cargan. */
  appointments: readonly Appointment[] | undefined;
}

const NONE: readonly Appointment[] = [];

/** Los filtros de la semana y del mes: los mismos del día, contados sobre todo el periodo. */
export function usePeriodFilters({ ctx, appointments, team, focus, onFocus, picks, onPicks }: PeriodFiltersInput): ReturnType<typeof useAgendaFilters> & { lens: PeriodLens } {
  const { data: resources = NO_RESOURCES } = useAgendaResources();
  const own = React.useMemo(() => (appointments ?? NONE).filter((item) => !team || item.barberId === team), [appointments, team]);
  const lens = React.useMemo<PeriodLens>(() => {
    if (!ctx || (focus === "all" && !hasPicks(picks))) return { mode: "load", matches: isActive };
    const picked = pickMatcher(picks, { ctx, appointments: own, resources });
    const inFocus = (item: Appointment) => (focus === "closed" ? !isActive(item) : isActive(item) && (focus === "all" || matchesFilters(item, { stages: [focus], serviceIds: [] }, ctx.now)));
    return { mode: "match", matches: (item) => inFocus(item) && picked(item) };
  }, [ctx, focus, picks, own, resources]);
  const isLoaded = Boolean(appointments);
  const loaded = React.useMemo(() => (ctx && isLoaded ? { ctx, appointments: own, resources } : null), [ctx, isLoaded, own, resources]);
  const options = React.useMemo(() => (loaded ? pickOptions(loaded) : null), [loaded]);
  const tiles = loaded ? focusTiles({ pulse: dayPulse(own, loaded.ctx.catalog, loaded.ctx.now), closed: own.filter((item) => !isActive(item)).length }, focus) : undefined;
  return { ...useAgendaFilters({ tiles, focus, onFocus, resultCount: lens.mode === "match" ? own.filter(lens.matches).length : own.filter(isActive).length, picks: options ? { value: picks, onChange: onPicks, options } : undefined }), lens };
}
