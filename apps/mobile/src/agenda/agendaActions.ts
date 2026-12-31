import type { CalendarAccess } from "@/features/calendar/calendarAccess";
import { t } from "~/i18n";
import type { RailAction } from "~/vaho/actions";

import { newAppointment, newBlock, openAgendaSearch, openAgendaSettings, openAssistant, openDayPanel, openTimeOff, openWaitlist } from "./agendaRoutes";

export interface AgendaActionsInput {
  /** El día que se mira: «2026-12-22». */
  dateKey: string;
  /** El barbero elegido, para agendar o bloquear ya con él. */
  barberId?: string;
  can: CalendarAccess;
  isOffline: boolean;
  /** Los filtros de esta vista, si tiene. */
  filters?: RailAction;
  onRefresh: () => void;
}

/** Lo que se hace desde la agenda, igual en las cuatro vistas: crear es lo principal; lo demás va junto a la fecha. La vista se elige en los ajustes. */
export function agendaActions({ dateKey, barberId, can, isOffline, filters, onRefresh }: AgendaActionsInput): RailAction[] {
  const scope: RailAction["scope"] = ["screen"];
  return [
    ...(can.canCreateAppointments ? [{ id: "create", label: t("calendar.create.title"), icon: "plus" as const, scope, primary: true, create: true, blockedReason: isOffline ? "Sin conexión. Crear una cita necesita internet." : null, onSelect: () => newAppointment({ date: dateKey, barberId }) }] : []),
    ...(filters ? [filters] : []),
    { id: "search", label: t("calendar.search.label"), icon: "search", scope, group: "view", onSelect: openAgendaSearch },
    { id: "refresh", label: "Actualizar", icon: "refresh", scope, group: "view", onSelect: onRefresh },
    { id: "day-panel", label: "Resumen del día", icon: "chart", scope, group: "do", onSelect: () => openDayPanel(dateKey) },
    { id: "assistant", label: t("calendar.assistant.title"), icon: "sparkles", scope, group: "do", onSelect: () => openAssistant(dateKey) },
    { id: "waitlist", label: t("calendar.action.waitlist"), icon: "users", scope, group: "do", onSelect: () => openWaitlist(dateKey) },
    { id: "time-off", label: t("calendar.action.timeOff"), icon: "sun", scope, group: "do", onSelect: () => openTimeOff() },
    ...(can.canCreateBlock ? [{ id: "block", group: "do" as const, label: t("calendar.block.title"), icon: "lock" as const, scope, blockedReason: isOffline ? "Sin conexión. Bloquear un rato necesita internet." : null, onSelect: () => newBlock(dateKey, barberId) }] : []),
    { id: "settings", label: t("calendar.view.title"), icon: "sliders", scope, group: "settings", onSelect: openAgendaSettings },
  ];
}
