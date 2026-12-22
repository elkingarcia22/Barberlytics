import { format } from "date-fns";

import { firstName } from "./agendaModel";

/** La cita que se está atendiendo. La próxima no va aquí: para eso está el widget. */
export interface LiveVisit {
  id: string;
  clientName: string;
  service: string;
  startsAt: Date;
  endsAt: Date;
  /** La que viene después. */
  next?: { startsAt: Date; clientName: string };
}

/** Lo que viaja a la pantalla bloqueada: texto y números, sin fechas (se pierden por el camino). */
export interface VisitActivityProps {
  client: string;
  service: string;
  startsAt: number;
  endsAt: number;
  /** «Camilo a las 11:30». */
  next?: string;
  finished: boolean;
  accent: string;
}

export function visitProps(visit: LiveVisit, accent: string, finished = false): VisitActivityProps {
  return {
    client: firstName(visit.clientName),
    service: visit.service,
    startsAt: visit.startsAt.getTime(),
    endsAt: visit.endsAt.getTime(),
    next: visit.next && `${firstName(visit.next.clientName)} a las ${format(visit.next.startsAt, "H:mm")}`,
    finished,
    accent,
  };
}

/** El aviso fijo de Android dice la hora de salida: no puede contar solo hacia atrás. */
export function visitNotice(visit: LiveVisit, finished = false): { title: string; body: string } {
  const { client, next } = visitProps(visit, "");
  const after = next ? ` Sigue ${next}.` : "";
  return finished ? { title: `${client}: listo para cobrar`, body: `${visit.service}.${after}` } : { title: `${client}, hasta las ${format(visit.endsAt, "H:mm")}`, body: `${visit.service}.${after}` };
}
