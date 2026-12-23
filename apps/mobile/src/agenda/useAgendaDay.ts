import { parseISO } from "date-fns";
import * as React from "react";

import { calendarAccess, scopeCatalog, type CalendarAccess } from "@/features/calendar/calendarAccess";
import { DEFAULT_CARD_PREFS } from "@/features/calendar/calendarCardDefaults";
import { applyDayHours, type ModelContext } from "@/features/calendar/calendarModel";
import type { CalendarDay } from "@/features/calendar/types";
import { moneyText } from "~/customers/customerText";
import { useCalendarCatalog, useCalendarDay } from "~/data/calendar";
import { t } from "~/i18n";
import { useSession } from "~/session/SessionProvider";
import { DATE_LOCALE } from "~/vaho/date/dateText";

import { useNow } from "./useNow";

/** En la columna de un teléfono el precio y el paso siguiente no caben: se ven al abrir la cita. */
const PHONE_CARD = { ...DEFAULT_CARD_PREFS, nextStep: false, price: false };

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
      card: PHONE_CARD,
      access: can,
    };
  }, [catalog.data, day.data?.hours, date, now, can, branch?.currency]);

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
