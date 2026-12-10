import { RESULTS_WINDOW_DAYS } from "./retention";
import { RHYTHM_REASONS, type FollowUpAction, type FollowUpReason } from "./followUp";
import type { EngineVisit } from "./types";

/**
 * El caso de seguimiento (docs/SEGUIMIENTO_REDISENO.md): lo que pasó con un cliente desde que se le contactó
 * —o se le apartó para medir— hasta que volvió o se cerró su ventana. No se guarda un estado: se deduce de lo
 * que se habló con él y de la agenda, así «Volvió» y «No volvió» nunca dependen de que alguien lo marque.
 */

/** Lo que el cliente contestó o cómo fue la llamada. */
export type FollowUpResponse = "booked" | "noAnswer" | "declined" | "later" | "notYet";
export const FOLLOW_UP_RESPONSES: readonly FollowUpResponse[] = ["booked", "later", "notYet", "declined", "noAnswer"];

export type FollowUpCaseStatus = "waiting" | "returned" | "notReturned";
export const FOLLOW_UP_CASE_STATUSES: readonly FollowUpCaseStatus[] = ["waiting", "returned", "notReturned"];

export interface CaseContact {
  id: string;
  at: string;
  channel: "whatsapp" | "call";
  /** `sent`: salió el mensaje; `heldOut`: se apartó para medir; lo demás, la respuesta o la llamada. */
  outcome: "sent" | "heldOut" | FollowUpResponse;
  by: string;
  reason: FollowUpReason | null;
  /** Lo que llevaba el mensaje (recordatorio, descuento, corte de regalo); sin él, un contacto de antes de las reglas. */
  action?: FollowUpAction;
  /** Salió solo, por una regla automática. */
  auto?: boolean;
}

export interface CaseVisit extends EngineVisit {
  /** Lo cobrado; sin él la visita cuenta como vuelta pero no suma dinero. */
  total?: number;
}

export interface FollowUpCase {
  id: string;
  startedAt: string;
  windowEndsAt: string;
  reason: FollowUpReason | null;
  /** Apartado para medir: no se le contactó. */
  heldOut: boolean;
  /** Cómo se le contactó primero: mensaje o llamada (`null` si se apartó). */
  channel: "message" | "call" | null;
  by: string;
  /** La última respuesta registrada. */
  response: FollowUpResponse | null;
  /** Mensajes y llamadas del caso. */
  attempts: number;
  status: FollowUpCaseStatus;
  /** La cita que lo trajo de vuelta: la visita completada o la reserva. */
  returnedAt: string | null;
  /** Lo cobrado de sus visitas dentro de la ventana. */
  revenue: number;
  /** Lo que llevaba el primer mensaje del caso; `null` si se apartó, se le llamó o es de antes de las reglas. */
  action: FollowUpAction | null;
  /** El primer mensaje salió solo. */
  auto: boolean;
  /** El último contacto del caso (mensaje, llamada o respuesta anotada). */
  lastContactAt: string;
}

const DAY_MS = 86_400_000;
const time = (iso: string) => new Date(iso).getTime();

const isResponse = (outcome: CaseContact["outcome"]): outcome is FollowUpResponse => outcome !== "sent" && outcome !== "heldOut";

/**
 * La visita que lo trajo de vuelta tras `from`: completada dentro de la ventana, o reservada. Una reserva cuenta si es
 * para dentro de la ventana o si la ventana sigue abierta (reservó por el mensaje, aunque sea para después); una
 * reserva de meses más tarde no convierte en «volvió» un caso que ya se cerró.
 */
function returnOf(visits: readonly CaseVisit[], from: number, until: number, now: number): CaseVisit | null {
  const back = visits
    .filter((visit) => (visit.status === "completed" && time(visit.start) > from && time(visit.start) <= until) || (visit.status === "booked" && time(visit.start) > from && (time(visit.start) <= until || now < until)))
    .sort((a, b) => time(a.start) - time(b.start));
  return back[0] ?? null;
}

function statusOf(input: { returned: boolean; response: FollowUpResponse | null; windowEndsAt: number; now: Date }): FollowUpCaseStatus {
  if (input.returned) return "returned";
  if (input.response === "declined") return "notReturned";
  return input.now.getTime() < input.windowEndsAt ? "waiting" : "notReturned";
}

/**
 * Los casos de un cliente, del más nuevo al más viejo. Un contacto abre caso si no hay uno con la ventana
 * abierta; si lo hay, se suma a él (un segundo mensaje, la respuesta, la llamada). La ventana cuenta desde el
 * primer contacto: así no se estira a fuerza de escribirle.
 */
export function followUpCasesOf(contacts: readonly CaseContact[], visits: readonly CaseVisit[], now: Date, windowDays: number = RESULTS_WINDOW_DAYS): FollowUpCase[] {
  const groups: CaseContact[][] = [];
  for (const contact of [...contacts].sort((a, b) => time(a.at) - time(b.at))) {
    const current = groups[groups.length - 1];
    if (current && time(contact.at) < time(current[0].at) + windowDays * DAY_MS) current.push(contact);
    else groups.push([contact]);
  }
  return groups
    .map((group) => {
      const [first] = group;
      const from = time(first.at);
      const until = from + windowDays * DAY_MS;
      const responses = group.filter((contact) => isResponse(contact.outcome));
      const response = (responses[responses.length - 1]?.outcome ?? null) as FollowUpResponse | null;
      const back = returnOf(visits, from, until, now.getTime());
      const revenue = visits.filter((visit) => visit.status === "completed" && time(visit.start) > from && time(visit.start) <= until).reduce((sum, visit) => sum + (visit.total ?? 0), 0);
      const heldOut = first.outcome === "heldOut";
      return {
        id: first.id,
        startedAt: first.at,
        windowEndsAt: new Date(until).toISOString(),
        reason: group.find((contact) => contact.reason !== null)?.reason ?? null,
        heldOut,
        channel: heldOut ? null : first.channel === "call" ? "call" : "message",
        by: first.by,
        response,
        attempts: group.filter((contact) => contact.outcome !== "heldOut").length,
        status: statusOf({ returned: back !== null, response, windowEndsAt: until, now }),
        returnedAt: back?.start ?? null,
        revenue,
        action: heldOut ? null : (group.find((contact) => contact.action)?.action ?? null),
        auto: !heldOut && first.auto === true,
        lastContactAt: group[group.length - 1].at,
      } satisfies FollowUpCase;
    })
    .reverse();
}

/**
 * Lo que un seguimiento abierto le pide a una persona (docs/SEGUIMIENTO_REDISENO.md, «Por hacer»):
 * - `reschedule`: contestó que sí o que quiere otra hora y todavía no tiene cita: hay que agendarlo;
 * - `callBack`: se le escribió por su ritmo, no contestó y ya pasaron unos días: vale la pena llamarlo.
 * Lo demás espera solo: Volvió y No volvió los pone la agenda y el reloj.
 */
export type FollowUpTask = "callBack" | "reschedule";
/** Días sin contestar el mensaje a partir de los cuales se le llama. */
export const CALL_BACK_AFTER_DAYS = 3;

export function followUpTaskOf(latest: Pick<FollowUpCase, "status" | "heldOut" | "channel" | "response" | "reason" | "lastContactAt">, now: Date): FollowUpTask | null {
  if (latest.status !== "waiting" || latest.heldOut) return null;
  if (latest.response === "later" || latest.response === "booked") return "reschedule";
  const silentDays = (now.getTime() - time(latest.lastContactAt)) / DAY_MS;
  // Un saludo de cumpleaños o un gracias sin respuesta no pide llamada: solo lo que busca que vuelva.
  const seeksReturn = latest.reason === null || RHYTHM_REASONS.includes(latest.reason);
  return latest.response === null && latest.channel === "message" && seeksReturn && silentDays >= CALL_BACK_AFTER_DAYS ? "callBack" : null;
}
