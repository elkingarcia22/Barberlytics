import { useLocalSearchParams, useNavigation } from "expo-router";
import * as React from "react";

import { calendarAccess } from "@/features/calendar/calendarAccess";
import { STAGES } from "@/features/calendar/calendarModel";
import type { TeamFilter } from "@/features/calendar/types";
import { dayKey } from "~/data/calendar";
import { useSession } from "~/session/SessionProvider";

import type { AgendaFocus } from "./agendaGrid";
import { NO_PICKS } from "./agendaPicks";
import { AGENDA_VIEWS, setAgendaPrefs, useAgendaPrefs, type AgendaView } from "./agendaPrefs";
import { newAppointment, newBlock, type AgendaTarget } from "./agendaRoutes";
import { dateOfRoute } from "./agendaText";
import type { AgendaViewProps } from "./agendaView";
import { DayAgenda } from "./DayAgenda";
import { ListAgenda } from "./ListAgenda";
import { MonthAgenda } from "./MonthAgenda";
import { isPreset } from "./TeamStrip";
import { WeekAgenda } from "./WeekAgenda";

interface AgendaParams {
  /** Un atajo del icono de la app: «nueva» o «bloquear». */
  accion?: string;
  /** Desde el resumen del día: qué día enseñar, en qué vista y de quién. */
  fecha?: string;
  vista?: string;
  barbero?: string;
  /** Desde el asistente o una cita: en qué momento fijarse, o resaltar las enlazadas. */
  momento?: string;
  enlazadas?: string;
  /** Desde la ficha de una ausencia o de un bloqueo: verla sola en su día. */
  ausencia?: string;
  bloqueo?: string;
}
type ParamName = keyof AgendaParams;

const FOCUSES: readonly AgendaFocus[] = [...STAGES, "closed"];
const isView = (value: string | undefined): value is AgendaView => AGENDA_VIEWS.some((view) => view === value);

/**
 * Lo que llega por la ruta se atiende una vez y se quita de esta pantalla. Con `router.setParams` el parámetro se
 * quedaba, y al cambiar de día se volvía a abrir la hoja.
 */
function useRouteEntry(date: string, canBlock: boolean, onShow: (date: string, target: AgendaTarget) => void) {
  const { accion, fecha, vista, barbero, momento, enlazadas, ausencia, bloqueo } = useLocalSearchParams<Record<ParamName, string>>();
  const { status } = useSession();
  const navigation = useNavigation<{ setParams: (params: AgendaParams) => void }>();
  React.useEffect(() => {
    if (status !== "authenticated" || !(accion || fecha)) return;
    navigation.setParams({ accion: undefined, fecha: undefined, vista: undefined, barbero: undefined, momento: undefined, enlazadas: undefined, ausencia: undefined, bloqueo: undefined });
    if (accion === "nueva") newAppointment({ date });
    if (accion === "bloquear" && canBlock) newBlock(date);
    if (fecha) {
      if (isView(vista)) setAgendaPrefs({ view: vista });
      onShow(dateOfRoute(fecha), { barberId: barbero, focus: FOCUSES.find((item) => item === momento), linked: Boolean(enlazadas), timeOff: ausencia ? { type: "absence", id: ausencia } : bloqueo ? { type: "block", id: bloqueo } : undefined });
    }
  }, [accion, fecha, vista, barbero, momento, enlazadas, ausencia, bloqueo, status, date, canBlock, onShow, navigation]);
}

/** La agenda, en la vista elegida: el día por columnas, su lista, la semana o el mes. */
export function AgendaScreen() {
  const { access } = useSession();
  const { view } = useAgendaPrefs();
  const [dateKey, setDateKey] = React.useState(() => dayKey(new Date()));
  const [scope, setScope] = React.useState<TeamFilter>("working");
  const [focus, setFocus] = React.useState<AgendaFocus>("all");
  const [picks, setPicks] = React.useState(NO_PICKS);
  const { canCreateBlock } = React.useMemo(() => calendarAccess(access), [access]);

  const show = React.useCallback((date: string, { barberId: barber, focus: nextFocus = "all", linked = false, timeOff }: AgendaTarget) => {
    setDateKey(date);
    setFocus(nextFocus);
    setPicks({ ...NO_PICKS, linked, timeOff: timeOff ?? null });
    setScope(barber ?? "working");
  }, []);
  useRouteEntry(dateKey, canCreateBlock, show);

  const props: AgendaViewProps = {
    dateKey,
    onDate: (next) => {
      setDateKey(dayKey(next));
      setFocus("all");
    },
    scope,
    onScope: setScope,
    team: isPreset(scope) ? null : scope,
    focus,
    onFocus: setFocus,
    // Lo elegido sigue puesto al cambiar de día: se ve en las fichas y se quita de un toque.
    // Una ausencia sola se mira en la rejilla; en las otras vistas no hay dónde.
    picks: view === "day" ? picks : { ...picks, timeOff: null },
    onPicks: setPicks,
  };
  if (view === "list") return <ListAgenda {...props} />;
  if (view === "week") return <WeekAgenda {...props} />;
  if (view === "month") return <MonthAgenda {...props} />;
  return <DayAgenda {...props} />;
}
