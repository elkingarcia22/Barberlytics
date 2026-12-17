import type { AppMessageKey } from "@/app/i18n/types";
import { BIRTHDAY_DAYS, DEFAULT_FOLLOW_UP_RULES, UNRELIABLE_MISSES, followUpReasonOf, isMomentReason, missesIn, type EngineVisit, type FollowUpReason } from "@/features/customers/engine";
import { LOYALTY_PATH } from "@/features/loyalty/loyaltyRoutes";
import type { BookRow } from "./types";

/**
 * La siguiente mejor acción con un cliente, en su ficha de «Clientes 2». La decide una regla sobre lo que calcula el
 * motor —no la IA—, con el mismo orden que la cola de Seguimiento: lo que no se hace (bloqueado), lo que ya está en
 * marcha (una cita), lo que tiene fecha (cumpleaños) y lo que sale del ritmo. Si no toca nada, lo dice: también es
 * una respuesta.
 */

export type NextActionId = "blocked" | "firstVisit" | "confirm" | "booked" | "birthday" | "remind" | "second" | "winBack" | "soon" | "none" | "wait";

export interface NextAction {
  id: NextActionId;
  /** El motivo de Seguimiento al que lleva, si es trabajo de la cola. */
  followUp: FollowUpReason | null;
  /** Qué botón ofrece: ir a la cola con ese motivo, crear su cita o ninguno. */
  cta: "followUp" | "book" | null;
}

export interface NextActionInput {
  row: Pick<BookRow, "restrictions" | "state">;
  visits: readonly EngineVisit[];
  /** Días que faltan para su cumpleaños; `null` si no lo dejó. */
  birthdayInDays: number | null;
  now: Date;
}

const action = (id: NextActionId, followUp: FollowUpReason | null = null, cta: NextAction["cta"] = followUp ? "followUp" : null): NextAction => ({ id, followUp, cta });

const RHYTHM_ACTION: Readonly<Record<"slipping" | "late" | "noSecond" | "lost", NextActionId>> = { slipping: "remind", late: "remind", noSecond: "second", lost: "winBack" };

export function nextActionOf({ row, visits, birthdayInDays, now }: NextActionInput): NextAction {
  const { state } = row;
  if (row.restrictions.includes("blocked")) return action("blocked");
  if (state.nextAppointment !== null) return missesIn(visits, now) >= UNRELIABLE_MISSES ? action("confirm", "unreliable") : action("booked");
  if (state.completedVisits === 0) return action("firstVisit", null, "book");
  if (birthdayInDays !== null && birthdayInDays < BIRTHDAY_DAYS) return action("birthday", "birthday");
  const reason = followUpReasonOf(state, DEFAULT_FOLLOW_UP_RULES);
  if (reason === "slipping" || reason === "late" || reason === "noSecond" || reason === "lost") return action(RHYTHM_ACTION[reason], reason);
  if (state.condition?.kind === "lost") return action("winBack", null, null);
  if (state.condition?.kind === "due") return action("soon");
  if (state.condition?.kind === "onRhythm") return action("none");
  return action("wait");
}

export const NEXT_ACTION_KEYS: Readonly<Record<NextActionId, { title: AppMessageKey; hint: AppMessageKey }>> = {
  blocked: { title: "book.next.blocked", hint: "book.next.blockedHint" },
  firstVisit: { title: "book.next.firstVisit", hint: "book.next.firstVisitHint" },
  confirm: { title: "book.next.confirm", hint: "book.next.confirmHint" },
  booked: { title: "book.next.booked", hint: "book.next.bookedHint" },
  birthday: { title: "book.next.birthday", hint: "book.next.birthdayHint" },
  remind: { title: "book.next.remind", hint: "book.next.remindHint" },
  second: { title: "book.next.second", hint: "book.next.secondHint" },
  winBack: { title: "book.next.winBack", hint: "book.next.winBackHint" },
  soon: { title: "book.next.soon", hint: "book.next.soonHint" },
  none: { title: "book.next.none", hint: "book.next.noneHint" },
  wait: { title: "book.next.wait", hint: "book.next.waitHint" },
};

/**
 * A dónde lleva el botón de la acción: un momento (cumpleaños…) vive en Fidelización › Momentos y lo de recuperar
 * en Clientes › Seguimiento, cada uno con su motivo filtrado (docs/FIDELIZACION.md: no se mezclan).
 */
export function followUpLinkOf(reason: FollowUpReason): { path: string; label: AppMessageKey } {
  const query = `?motivo=${reason}`;
  return isMomentReason(reason) ? { path: `${LOYALTY_PATH.moments}${query}`, label: "book.next.goMoments" } : { path: `/clientes/seguimiento${query}`, label: "book.next.goFollowUp" };
}
