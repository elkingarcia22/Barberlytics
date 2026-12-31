import * as React from "react";
import { parseISO } from "date-fns";
import { useSettingsList } from "@/features/settings/settingsQueries";
import { branchSchema } from "@/features/settings/settingsTypes";
import { isTimeZone, wallClock } from "@/lib/time/zoned";

const MINUTE_MS = 60_000;

export interface BranchClock {
  /** La hora de pared de la sede, como una fecha local: se compara con las citas, que se guardan sin zona. */
  now: Date;
  /** Su zona («America/New_York»), o `null` si no tiene una válida: entonces manda la hora del dispositivo. */
  timeZone: string | null;
  /** Ya se sabe cuál es la sede y le falta la zona. */
  missingZone: boolean;
  /** La sede va a otra hora que el dispositivo. */
  differs: boolean;
}

/** El reloj de una sede, al minuto. `fixed` lo deja quieto (pruebas y ejemplos). */
export function useBranchClock(branchId: string, fixed?: Date): BranchClock {
  const branches = useSettingsList("branches", branchSchema);
  const branch = branches.data?.items.find((item) => item.id === branchId);
  const timeZone = isTimeZone(branch?.timezone) ? branch.timezone : null;
  const [instant, setInstant] = React.useState(() => new Date());

  React.useEffect(() => {
    if (fixed) return;
    let timer = 0;
    const update = () => {
      window.clearTimeout(timer);
      setInstant(new Date());
      timer = window.setTimeout(update, MINUTE_MS - (Date.now() % MINUTE_MS));
    };
    // Una pestaña dormida atrasa los temporizadores: al volver se pone en hora.
    const onVisible = () => document.visibilityState === "visible" && update();
    timer = window.setTimeout(update, MINUTE_MS - (Date.now() % MINUTE_MS));
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [fixed]);

  const now = React.useMemo(() => fixed ?? (timeZone ? parseISO(wallClock(timeZone, instant)) : instant), [fixed, timeZone, instant]);
  const differs = React.useMemo(() => !fixed && timeZone !== null && wallClock(timeZone, instant) !== wallClock(Intl.DateTimeFormat().resolvedOptions().timeZone, instant), [fixed, timeZone, instant]);
  return { now, timeZone, missingZone: Boolean(branch) && !timeZone, differs };
}
