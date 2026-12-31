import * as React from "react";
import { parseISO } from "date-fns";
import { toast } from "sonner";
import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";

interface RolloverState {
  dateKey: string;
  setDate: (date: Date) => void;
}

/**
 * A medianoche (la de la sede) cambia el día con la agenda abierta. Quien miraba hoy pasa al nuevo día; quien miraba
 * otro se queda donde estaba. A los dos se les dice. `place` es la sede con su zona.
 */
export function useDayRollover(place: string, todayKey: string, state: RolloverState): void {
  const t = useAppT();
  const { formatDate } = useLocale();
  const last = React.useRef({ place, todayKey, dateKey: state.dateKey });

  React.useEffect(() => {
    const previous = last.current;
    last.current = { place, todayKey, dateKey: state.dateKey };
    // Al llegar la zona de la sede, o al cambiar de sede, el día también puede cambiar: eso no es medianoche.
    if (place !== previous.place || todayKey <= previous.todayKey) return;
    const today = parseISO(todayKey);
    const wasToday = previous.dateKey === previous.todayKey;
    if (wasToday) state.setDate(today);
    toast.info(t("calendar.rollover.title", { day: formatDate(today, { weekday: "long", day: "numeric" }) }), {
      description: t(wasToday ? "calendar.rollover.moved" : "calendar.rollover.stayed"),
      ...(wasToday ? {} : { action: { label: t("calendar.rollover.go"), onClick: () => state.setDate(today) } }),
    });
  }, [place, todayKey, state, t, formatDate]);
}
