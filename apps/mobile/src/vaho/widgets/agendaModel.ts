import { endOfDay, format, isSameDay } from "date-fns";

/** Una cita, con lo justo para el widget. */
export interface AgendaVisit {
  id: string;
  startsAt: Date;
  endsAt: Date;
  clientName: string;
  service: string;
}

/**
 * Lo que recibe el widget. Vive en la pantalla de inicio, a la vista de cualquiera: solo el nombre de pila,
 * nunca el teléfono ni lo que se cobra. Las palabras van aquí porque el widget no puede leer la app.
 */
export interface AgendaWidgetProps {
  title: string;
  updatedAt: string;
  /** El color de la barbería, del tema. */
  accent: string;
  next?: { time: string; client: string; service: string };
  /** «Quedan 4 hoy», «Terminaste por hoy», «Abre la app para ver tu agenda». */
  summary: string;
  href: string;
}

export interface AgendaWidgetEntry {
  date: Date;
  props: AgendaWidgetProps;
}

export interface AgendaSource {
  visits: readonly AgendaVisit[];
  branchName: string;
  accent: string;
}

export const firstName = (name: string): string => name.trim().split(/\s+/)[0] ?? "";

const AGENDA_URL = "vaho:///agenda";

/** Cómo se ve el widget en un momento del día: la próxima es la primera que aún no empieza. */
export function agendaAt({ visits, branchName, accent }: AgendaSource, now: Date, updatedAt = now): AgendaWidgetProps {
  const today = visits.filter((visit) => isSameDay(visit.startsAt, now)).sort((a, b) => a.startsAt.getTime() - b.startsAt.getTime());
  const left = today.filter((visit) => visit.startsAt > now);
  const [next] = left;
  const rest = left.length - 1;
  const summary = next ? (rest > 0 ? `Y ${rest} más hoy` : "Es la última de hoy") : today.length > 0 ? "No te quedan citas hoy" : "Hoy no tienes citas";
  return {
    title: branchName,
    updatedAt: format(updatedAt, "H:mm"),
    accent,
    next: next && { time: format(next.startsAt, "H:mm"), client: firstName(next.clientName), service: next.service },
    summary,
    href: AGENDA_URL,
  };
}

/** Sin sesión, nada de nadie. */
export const signedOutAgenda = (accent: string): AgendaWidgetProps => ({ title: "Barberlytics", updatedAt: "", accent, summary: "Entra a la app para ver tu agenda", href: "vaho:///" });

/**
 * Las vistas del día que iOS cambia solo, sin abrir la app: una ahora, una al empezar cada cita que queda y
 * una a medianoche, cuando lo de hoy deja de valer.
 */
export function agendaTimeline(source: AgendaSource, now: Date): AgendaWidgetEntry[] {
  const starts = source.visits.map((visit) => visit.startsAt).filter((date) => date > now && isSameDay(date, now));
  const midnight = new Date(endOfDay(now).getTime() + 1);
  const moments = [now, ...[...starts].sort((a, b) => a.getTime() - b.getTime()), midnight];
  return moments
    .filter((date, index) => index === 0 || date.getTime() !== moments[index - 1].getTime())
    .map((date) => ({ date, props: agendaAt(source, date, now) }));
}
