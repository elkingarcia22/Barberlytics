import { parseISO } from "date-fns";
import * as React from "react";

import { calendarAccess, scopeCatalog, type CalendarAccess } from "@/features/calendar/calendarAccess";
import { applyDayHours, type ModelContext } from "@/features/calendar/calendarModel";
import type { CalendarDay } from "@/features/calendar/types";
import { moneyText } from "~/customers/customerText";
import { useCalendarCatalog, useCalendarDay } from "~/data/calendar";
import { t } from "~/i18n";
import { useSession } from "~/session/SessionProvider";
import { DATE_LOCALE } from "~/vaho/date/dateText";

import { cardOf, useAgendaPrefs } from "./agendaPrefs";
import { useNow } from "./useNow";

export interface AgendaDay {
  /** «2026-12-22». */
  dateKey: string;
  date: Date;
  now: Date;
  can: CalendarAccess;
  /** El catálogo con el horario de ese día y todo lo que la lógica compartida pide. `null` mientras carga. */
  ctx: ModelContext | null;
  day: CalendarDay | undefined;
  /** Solo si no hay nada que enseñar: con datos viejos en pantalla, un fallo al refrescar no los quita. */
  error: unknown;
  isPending: boolean;
  updatedAt: Date | undefined;
  refetch: () => Promise<unknown>;
}

/** Un día de la agenda con su contexto. `dateKey` es «2026-12-22». */
export function useAgendaDay(dateKey: string): AgendaDay {
  const { access, branch } = useSession();
  const catalog = useCalendarCatalog();
  const day = useCalendarDay(dateKey);
  const now = useNow();
  const prefs = useAgendaPrefs();
  const date = React.useMemo(() => parseISO(dateKey), [dateKey]);
  const can = React.useMemo(() => calendarAccess(access), [access]);

  const ctx = React.useMemo<ModelContext | null>(() => {
    if (!catalog.data) return null;
    return {
      t,
      intl: DATE_LOCALE,
      formatMoney: (value) => moneyText(value, branch?.currency),
      catalog: scopeCatalog({ ...catalog.data, barbers: applyDayHours(catalog.data.barbers, date, day.data?.hours) }, can.ownBarberId),
      now,
      card: cardOf(prefs),
      colorBy: prefs.colorBy,
      access: can,
    };
  }, [catalog.data, day.data?.hours, date, now, can, prefs, branch?.currency]);

  const hasAll = Boolean(catalog.data && day.data);
  return {
    dateKey,
    date,
    now,
    can,
    ctx,
    day: day.data,
    error: hasAll ? null : (catalog.error ?? day.error),
    isPending: !hasAll,
    updatedAt: day.dataUpdatedAt ? new Date(day.dataUpdatedAt) : undefined,
    refetch: () => Promise.all([catalog.refetch(), day.refetch()]),
  };
}
