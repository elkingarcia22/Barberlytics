import type { Widget } from "expo-widgets";
import { Platform } from "react-native";

import { tolerant } from "~/vaho/device/tolerant";

import { agendaAt, agendaTimeline, signedOutAgenda, type AgendaSource, type AgendaWidgetProps } from "./agendaModel";

/**
 * home-widget (ola I, solo móvil): «Mi agenda de hoy» en la pantalla de inicio. La app lo pone al día cada
 * vez que lee la agenda; en iOS, además, avanza solo de una cita a la siguiente.
 */
const load = tolerant<Widget<AgendaWidgetProps> | null>(() => (require("./agendaWidget") as { default: Widget<AgendaWidgetProps> | null }).default);

export function updateAgendaWidget(source: AgendaSource, now = new Date()): void {
  const widget = load();
  if (!widget) return;
  if (Platform.OS === "ios") widget.updateTimeline(agendaTimeline(source, now));
  else widget.updateSnapshot(agendaAt(source, now));
}

/** Al cerrar sesión: el widget deja de decir a quién atiende. */
export function clearAgendaWidget(accent: string): void {
  load()?.updateSnapshot(signedOutAgenda(accent));
}
