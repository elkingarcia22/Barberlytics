import { delay, http, HttpResponse } from "msw";
import { db } from "../db";
import { forbidden, isBarber, isManager, sessionOf, unauthorized, type MockSession } from "../session";
import type { MockClient } from "../calendar/seed";
import { memberName } from "../team/seed";
import { branchSendPlace, promoWindowOf } from "../settings/branchRules";
import { nextShopSlot } from "@/features/legal/sendWindow";
import { MAX_MESSAGE_LENGTH, fillMessage, offerActionOf, DEFAULT_PLAY_DEFAULTS, DEFAULT_QUIET, QUIET_HOURS, MAX_NEXT_OFFERS, offerFor, type OfferStep, ANNIVERSARY_MILESTONES, DEFAULT_EXPIRING, EXPIRING_KINDS, MAX_EXPIRING_DAYS, expiringOf, type ExpiringItem, DEFAULT_FIRST_THANKS, MAX_FIRST_THANKS_DAYS, VISIT_MILESTONES, DEFAULT_VISIT_MILESTONE, DEFAULT_ANNIVERSARY, DEFAULT_BIRTHDAY, DEFAULT_UNRELIABLE, MAX_BIRTHDAY_DAYS, UNRELIABLE_DAYS_OPTIONS, UNRELIABLE_MISSES_OPTIONS, anniversaryOf, firstVisitOf, isMomentReason, inFollowUpScope, quietOf, FOLLOW_UP_SCOPES, type FollowUpScope, MAX_AFTER_DAYS, escalationOf, PLAY_SENDERS, baseSenderOf, DEFAULT_FOLLOW_UP_RULES, DEFAULT_PLAYS, MAX_DISCOUNT_PCT, MAX_CREDIT_AMOUNT, FOLLOW_UP_ACTIONS, PLAY_REASONS, RESULTS_WINDOW_DAYS, followUpTaskOf, isPlayDue, isPlayReason, playOf, type FollowUpAction, type FollowUpPlay, type PlayReason, RHYTHM_REASONS, followUpCasesOf, keepsBooked, missesIn, otherReasonOf, assigneeOf, channelOf, followUpReasonOf, leftOutReasonOf, type FollowUpAssignee, type FollowUpChannel, type FollowUpReason, type FollowUpRules, type LeftOutReason, type MomentReason } from "@/features/customers/engine";
import { barbersList, bookClients, ledgerOf, rowOf, type BookRow } from "./book";
import { profileOf } from "./handlers";
import { promoNear } from "./promoCap";
import { applyGrant, grantOf, type FollowUpGrant } from "./followUpGrant";
import { nextVisitOf } from "./rhythm";
import { automationRules } from "../marketing/automations";
import { satisfactionReport } from "./satisfaction";
import type { QueueComplaint } from "@/features/customers2/followUpTypes";
import { mainComplaintOf } from "@/features/customers2/satisfaction/satisfactionModel";
import { daysToBirthday } from "@/features/customers/groupFilter";
import { activePackages } from "../booking/packages";
import { personalCouponsOf } from "../marketing/coupons";
import { recipientsOf, storedCampaigns } from "../marketing/campaignResults";
import { MIN_PROMOS_TO_IGNORE, NO_TOUCH_FILTERS, TOUCH_WINDOW_DAYS, broughtByOf, isMomentGoal, momentImpactOf, momentOutcomeOf, type AttributableVisit, type MomentGoalId, type PromoResponse, type Touch, type LoyaltyTouchKind, type TouchSummaryFilters, type TouchedClient } from "@/features/customers2/touches";
import { idempotent } from "../idempotency";
import { mockLatency } from "../latency";

/**
 * El seguimiento de «Clientes 2» (docs/SEGUIMIENTO_REDISENO.md): un caso por cliente. «Por hacer» es quien
 * pasó su ventana y no tiene cita (con los pausados aparte); «Resultados», lo que pasó con cada uno desde que
 * se le escribió, se le llamó o se le apartó para medir. Volvió y No volvió no se guardan: salen de la agenda
 * y del reloj. Ver docs/API_CONTRACT.md, «Clientes 2».
 */

/**
 * El historial de cada cliente, una sola vez por pedido: armar la cola pasa por el grupo para medir, lo automático y
 * la cola misma, y cada paso leía las visitas de toda la clientela otra vez. El historial no depende de lo que esos
 * pasos guardan (contactos), solo de la agenda, así que dentro de un pedido se puede reusar.
 */
let ledgerCache: Map<string, ReturnType<typeof ledgerOf>> | null = null;
/** El hueco que se le ofrece a cada cliente: buscarlo es lo más caro de armar la cola, así que también va una vez por pedido. */
let offerCache: Map<string, ReturnType<typeof nextVisitOf>> | null = null;
function nextVisitFor(client: MockClient): ReturnType<typeof nextVisitOf> {
  if (!offerCache) return nextVisitOf(client);
  if (offerCache.has(client.id)) return offerCache.get(client.id) ?? null;
  const next = nextVisitOf(client);
  offerCache.set(client.id, next);
  return next;
}
function ledgerFor(client: MockClient, now: Date): ReturnType<typeof ledgerOf> {
  if (!ledgerCache) return ledgerOf(client, now);
  const cached = ledgerCache.get(client.id);
  if (cached) return cached;
  const visits = ledgerOf(client, now);
  ledgerCache.set(client.id, visits);
  return visits;
}
function withLedgerCache<T>(work: () => T): T {
  ledgerCache = new Map();
  offerCache = new Map();
  caching = true;
  try {
    return work();
  } finally {
    ledgerCache = null;
    offerCache = null;
    caching = false;
    complaintCache = null;
  }
}

/**
 * El momento abierto de cada cliente (cumpleaños, aniversario…), para filtrar la lista de Clientes: el mismo
 * caso que sale en Fidelización › Momentos, de toda la barbería.
 */
export function openMomentsAt(now: Date): Map<string, MomentReason> {
  return withLedgerCache(() => {
    const rules = followUpRules();
    const map = new Map<string, MomentReason>();
    for (const client of bookClients()) {
      const reason = build(client, now, rules, false).item?.reason;
      if (reason && isMomentReason(reason)) map.set(client.id, reason);
    }
    return map;
  });
}

/**
 * Quiénes tienen hoy un caso de recuperar abierto (Clientes › Seguimiento): en «Por hacer» o esperando respuesta
 * dentro de su plazo. Una campaña no les llega por defecto: ya se les está escribiendo para que vuelvan.
 */
export function openRecoveryAt(now: Date): Set<string> {
  return withLedgerCache(() => {
    const rules = followUpRules();
    const byClient = new Map<string, MockFollowUpContact[]>();
    for (const contact of stateOf().contacts) byClient.set(contact.clientId, [...(byClient.get(contact.clientId) ?? []), contact]);
    const open = new Set<string>();
    for (const client of bookClients()) {
      const reason = build(client, now, rules, false).item?.reason;
      if (reason && !isMomentReason(reason)) {
        open.add(client.id);
        continue;
      }
      const contacts = byClient.get(client.id);
      if (contacts && followUpCasesOf(contacts, ledgerFor(client, now), now, RESULTS_WINDOW_DAYS).some((item) => item.status === "waiting" && inFollowUpScope(item.reason, "recovery"))) open.add(client.id);
    }
    return open;
  });
}

/** Quiénes tienen una queja sin resolver (Satisfacción): no reciben promociones hasta que se atienda. */
export const complaintClientsAt = (now: Date): Set<string> => new Set(withLedgerCache(() => complaintsAt(now)).keys());

/**
 * Las quejas sin resolver de cada cliente (Fidelización › Satisfacción): una mala que nadie ha cerrado, la más
 * reciente. Quien tiene una no recibe un «te extrañamos» ni una promoción: primero se le llama por su queja.
 */
let caching = false;
let complaintCache: Map<string, QueueComplaint> | null = null;
function complaintsAt(now: Date): Map<string, QueueComplaint> {
  if (caching && complaintCache) return complaintCache;
  const map = new Map<string, QueueComplaint>();
  // De la más nueva a la más vieja: la primera sin resolver de cada cliente es la que cuenta.
  for (const item of satisfactionReport(now).items) {
    if (!item.recovery || item.recovery.status === "resolved" || map.has(item.clientId)) continue;
    map.set(item.clientId, { responseId: item.id, rating: item.rating, answeredAt: item.answeredAt, barberName: item.barberName, comment: item.comment, theme: mainComplaintOf(item), status: item.recovery.status });
  }
  if (caching) complaintCache = map;
  return map;
}

const BASE = "*/api";
const LATENCY_MS = mockLatency(200);

export type CallOutcome = "booked" | "noAnswer" | "declined" | "later" | "notYet";
const CALL_OUTCOMES: readonly CallOutcome[] = ["booked", "noAnswer", "declined", "later", "notYet"];
/** «Aún no» (pelo, viaje): el caso se pausa este tiempo para no insistir. */
const NOT_YET_PAUSE_DAYS = 30;
/** El largo máximo de la nota de una respuesta anotada. */
const NOTE_MAX = 280;
/** Quien firma en el historial lo que sale solo por una regla automática. */
const AUTO_BY = "Automático";

export interface MockFollowUpCase {
  clientId: string;
  /** Ya no se usa: las llamadas son filas de «Por hacer». Se lee por compatibilidad con datos guardados. */
  status: "calling" | null;
  reason: FollowUpReason | null;
  batchId: string | null;
  openedAt: string;
  pausedUntil: string | null;
  pausedBy: string | null;
  /** Descartado: no se le sigue más hasta que alguien lo reabra. */
  discardedAt?: string | null;
  discardedBy?: string | null;
}

export interface MockFollowUpContact {
  id: string;
  clientId: string;
  at: string;
  channel: "whatsapp" | "call";
  /** `sent`: el mensaje salió a la cola; `heldOut`: se apartó para medir y no se le escribió. */
  outcome: "sent" | "heldOut" | CallOutcome;
  by: string;
  reason: FollowUpReason | null;
  batchId: string | null;
  body?: string;
  /** Lo que contestó, en palabras de quien lo anotó. */
  note?: string;
  /** Salió solo, por una regla automática. */
  auto?: boolean;
  /** Lo que llevaba el mensaje: recordatorio, descuento, regalo, saldo o la pregunta. */
  action?: FollowUpAction;
  /** Lo que se le dejó en su billetera al escribirle. */
  grant?: FollowUpGrant;
}

export interface MockFollowUpBatch {
  id: string;
  at: string;
  by: string;
  sent: number;
  calls: number;
  heldOut: number;
}

export interface MockFollowUpState {
  cases: Record<string, MockFollowUpCase>;
  contacts: MockFollowUpContact[];
  batches: MockFollowUpBatch[];
  rules?: FollowUpRules;
  /** Para el grupo de medir: a quién ya se miró en su ciclo (cliente → su última visita) y cuántos van. */
  screened?: Record<string, string>;
  screenedCount?: number;
  /** Ya trae la historia de momentos de la demo (las sesiones de antes no la tenían). */
  demoMoments?: boolean;
  /** Ya trae las llamadas de la demo (las sesiones de antes solo tenían mensajes). */
  demoCalls?: boolean;
}

/** La historia de la demo va de hace un año a hace 50 días: nada que cuente para la espera entre mensajes de hoy. */
const HISTORY_FROM_DAYS = 365;
const HISTORY_UNTIL_DAYS = 50;
/** Solo los huecos largos entre dos visitas tienen un seguimiento detrás. */
const HISTORY_MIN_GAP_DAYS = 21;
const DAY = 86_400_000;
/** Dos acciones por motivo para que haya con qué comparar; la primera funciona algo mejor. */
const DEMO_ACTIONS: Readonly<Record<PlayReason, readonly [FollowUpAction, FollowUpAction]>> = { late: ["reminder", "discount"], noSecond: ["discount", "reminder"], slipping: ["discount", "gift"], lost: ["gift", "discount"] };

/**
 * Lo que la demo ya «hizo» en los últimos meses, para que Resultados y «Qué funciona» tengan de dónde leer. Se coloca
 * sobre las visitas reales de cada cliente: en un hueco largo entre dos visitas, un mensaje unos días antes de que
 * volviera (volvió) o semanas antes (no volvió dentro de su ventana), o un apartado para medir. Así «volvió» sale de
 * la agenda como en cualquier caso, y nada de esto toca la cola de hoy.
 */
function demoHistory(now: Date): MockFollowUpContact[] {
  const from = now.getTime() - HISTORY_FROM_DAYS * DAY;
  const until = now.getTime() - HISTORY_UNTIL_DAYS * DAY;
  const contacts: MockFollowUpContact[] = [];
  for (const client of bookClients()) {
    const done = ledgerFor(client, now)
      .filter((visit) => visit.status === "completed")
      .sort((a, b) => new Date(a.start).getTime() - new Date(b.start).getTime());
    done.forEach((next, index) => {
      const prev = done[index - 1];
      if (!prev) return;
      const prevAt = new Date(prev.start).getTime();
      const nextAt = new Date(next.start).getTime();
      const gap = (nextAt - prevAt) / DAY;
      if (gap < HISTORY_MIN_GAP_DAYS || prevAt < from || nextAt > until) return;
      const hash = hashOf(`${client.id}:${prev.start}`);
      const reason: PlayReason = gap >= 90 ? "lost" : gap >= 60 ? "slipping" : index < 2 ? "noSecond" : "late";
      const heldOut = hash % 7 === 0;
      const pick = (hash >> 3) % 2;
      const action = DEMO_ACTIONS[reason][pick];
      // La primera acción de cada motivo trae de vuelta a 6 de cada 10; la segunda, a 4; sin mensaje, a 3.
      const returned = (hash >> 5) % 10 < (heldOut ? 3 : pick === 0 ? 6 : 4);
      // Volvió: unos días antes de su visita. No volvió: poco después de la anterior, lejos de la siguiente.
      const at = returned ? nextAt - (3 + (hash % 8)) * DAY : prevAt + (3 + (hash % 3)) * DAY;
      // Un caso por hueco y sin pisarse: dos contactos de la misma ventana serían un solo caso.
      const lastAt = contacts.filter((contact) => contact.clientId === client.id).at(-1)?.at;
      if (at <= prevAt + 2 * DAY || (lastAt && at - new Date(lastAt).getTime() < 2 * RESULTS_WINDOW_DAYS * DAY)) return;
      const id = `fuc_demo_${client.id}_${index}`;
      contacts.push(
        heldOut
          ? { id, clientId: client.id, at: new Date(at).toISOString(), channel: "whatsapp", outcome: "heldOut", by: HOLDOUT_BY, reason, batchId: null }
          : { id, clientId: client.id, at: new Date(at).toISOString(), channel: "whatsapp", outcome: "sent", by: hash % 3 === 0 ? AUTO_BY : shopName(), reason, batchId: null, action, ...(hash % 3 === 0 ? { auto: true } : {}) },
      );
    });
  }
  return contacts.sort((a, b) => new Date(b.at).getTime() - new Date(a.at).getTime());
}

/** Dos acciones por momento para que haya con qué comparar. */
const MOMENT_DEMO_ACTIONS: Readonly<Record<"birthday" | "firstThanks" | "anniversary" | "visitMilestone", readonly [FollowUpAction, FollowUpAction]>> = { birthday: ["gift", "discount"], firstThanks: ["discount", "reminder"], anniversary: ["credit", "reminder"], visitMilestone: ["gift", "credit"] };
const ANNIVERSARY_DEMO_MONTHS = [6, 12, 24] as const;
const VISIT_MILESTONE_DEMO = [10, 25] as const;

/** El último cumpleaños antes de hoy, a partir de su fecha de nacimiento. */
function lastBirthday(birthDate: string, now: Date): number {
  const [, month, day] = birthDate.split("-").map(Number);
  const thisYear = new Date(now.getFullYear(), month - 1, day, 10).getTime();
  return thisYear <= now.getTime() ? thisYear : new Date(now.getFullYear() - 1, month - 1, day, 10).getTime();
}

/**
 * Los momentos que la demo ya «envió» en el último año —cumpleaños, gracias por la primera, aniversario e hito de
 * visitas—, en su fecha de verdad y sobre las visitas reales de cada cliente: si cumplió la meta sale de su agenda.
 * Unos pocos se apartaron para medir (más entre los que de todos modos no venían, como pasaría si el momento ayuda).
 * Nada a menos de 50 días: la cola de hoy no se entera.
 */
function demoMoments(now: Date, existing: readonly MockFollowUpContact[]): MockFollowUpContact[] {
  const from = now.getTime() - HISTORY_FROM_DAYS * DAY;
  const until = now.getTime() - HISTORY_UNTIL_DAYS * DAY;
  const taken = new Map<string, number[]>();
  for (const contact of existing) taken.set(contact.clientId, [...(taken.get(contact.clientId) ?? []), new Date(contact.at).getTime()]);
  const contacts: MockFollowUpContact[] = [];
  for (const client of bookClients()) {
    const ledger = ledgerFor(client, now);
    const done = ledger.filter((visit) => visit.status === "completed").sort((a, b) => new Date(a.start).getTime() - new Date(b.start).getTime());
    if (done.length === 0) continue;
    const first = new Date(done[0].start).getTime();
    const birthDate = profileOf(client).birthDate;
    const candidates: { reason: keyof typeof MOMENT_DEMO_ACTIONS; at: number }[] = [
      { reason: "firstThanks", at: first + 3 * DAY },
      ...(birthDate ? [{ reason: "birthday" as const, at: lastBirthday(birthDate, now) - (BIRTHDAY_DEMO_DAYS_BEFORE * DAY) }] : []),
      ...ANNIVERSARY_DEMO_MONTHS.map((months) => {
        const date = new Date(first);
        date.setMonth(date.getMonth() + months);
        return { reason: "anniversary" as const, at: date.getTime() };
      }),
      ...VISIT_MILESTONE_DEMO.filter((count) => done[count - 1]).map((count) => ({ reason: "visitMilestone" as const, at: new Date(done[count - 1].start).getTime() + DAY })),
    ];
    candidates.forEach(({ reason, at }, index) => {
      if (at < from || at > until || at <= first) return;
      const mine = taken.get(client.id) ?? [];
      // Un caso por ventana: dos contactos cerca serían un solo caso en Resultados.
      if (mine.some((other) => Math.abs(other - at) < 2 * RESULTS_WINDOW_DAYS * DAY)) return;
      const iso = new Date(at).toISOString();
      const { outcome } = momentOutcomeOf(reason, iso, ledger, now);
      const hash = hashOf(`moment:${client.id}:${reason}:${index}`);
      const heldOut = outcome === "met" ? hash % 5 === 0 : outcome === "missed" ? hash % 2 === 0 : hash % 5 === 0;
      // La primera acción de cada momento cumple algo más a menudo.
      const pick = (hash >> 4) % 100 < (outcome === "met" ? 65 : 40) ? 0 : 1;
      const id = `fuc_demo_mom_${client.id}_${reason}_${index}`;
      contacts.push(
        heldOut
          ? { id, clientId: client.id, at: iso, channel: "whatsapp", outcome: "heldOut", by: HOLDOUT_BY, reason, batchId: null }
          : { id, clientId: client.id, at: iso, channel: "whatsapp", outcome: "sent", by: AUTO_BY, reason, batchId: null, action: MOMENT_DEMO_ACTIONS[reason][pick], auto: true },
      );
      taken.set(client.id, [...mine, at]);
    });
  }
  return contacts;
}
const BIRTHDAY_DEMO_DAYS_BEFORE = 6;

/** Cada cuántos clientes que hoy van tarde, uno ya tiene un seguimiento en curso en la demo. */
const OPEN_DEMO_EVERY = 5;
const OPEN_DEMO_MAX = 9;

/**
 * Seguimientos en curso para que «Por hacer» tenga de todo: a unos se les escribió hace días y no contestaron (hay
 * que llamarlos), otros contestaron que quieren otra hora (hay que agendarlos) y otros apenas esperan. Solo clientes
 * que hoy van tarde y no tienen cita, como pasaría de verdad.
 */
function demoOpenFollowUps(now: Date): MockFollowUpContact[] {
  const at = (days: number) => new Date(now.getTime() - days * DAY).toISOString();
  const eligible = bookClients()
    .map((client) => ({ client, row: rowOf(client, ledgerFor(client, now), now) }))
    .filter(({ row }) => row.state.nextAppointment === null && !row.restrictions.includes("blocked"))
    .map(({ client, row }) => ({ client, reason: followUpReasonOf(row.state, DEFAULT_FOLLOW_UP_RULES) }))
    .filter((entry): entry is { client: MockClient; reason: PlayReason } => entry.reason !== null && RHYTHM_REASONS.includes(entry.reason))
    .filter(({ client }) => hashOf(`open:${client.id}`) % OPEN_DEMO_EVERY === 0)
    .slice(0, OPEN_DEMO_MAX);
  return eligible.flatMap(({ client, reason }, index): MockFollowUpContact[] => {
    const sent = (days: number): MockFollowUpContact => ({ id: `fuc_open_${client.id}`, clientId: client.id, at: at(days), channel: "whatsapp", outcome: "sent", by: shopName(), reason, batchId: null, action: DEMO_ACTIONS[reason][0] });
    switch (index % 3) {
      case 0:
        return [sent(4 + (index % 4))];
      case 1:
        return [{ id: `fuc_open_r_${client.id}`, clientId: client.id, at: at(3), channel: "whatsapp", outcome: "later", by: shopName(), reason, batchId: null, note: index % 2 === 0 ? "Prefiere la tarde, después de las 5" : "Esta semana no puede; la próxima sí" }, sent(5)];
      default:
        return [sent(1)];
    }
  });
}

/** De los que escribió el equipo, uno de cada cuántos fue en realidad una llamada. */
const CALL_DEMO_EVERY = 4;
const CALL_DEMO_MISSED: readonly CallOutcome[] = ["noAnswer", "noAnswer", "later", "declined"];

/**
 * Parte de la historia de la demo se hizo por teléfono, para que «por canal» tenga con qué comparar. Lo que se anotó
 * de la llamada va con lo que pasó después: agendó si volvió; si no, no contestó, lo dejó para luego o dijo que no.
 */
function withDemoCalls(contacts: readonly MockFollowUpContact[], now: Date): MockFollowUpContact[] {
  const clients = new Map(bookClients().map((client) => [client.id, client]));
  return contacts.map((contact) => {
    const client = clients.get(contact.clientId);
    const fromHistory = contact.id.startsWith("fuc_demo_") && !contact.id.startsWith("fuc_demo_mom_");
    const hash = hashOf(`call:${contact.id}`);
    if (!client || !fromHistory || contact.auto || contact.outcome !== "sent" || hash % CALL_DEMO_EVERY !== 0) return contact;
    const returned = followUpCasesOf([contact], ledgerFor(client, now), now, RESULTS_WINDOW_DAYS)[0].status === "returned";
    const outcome = returned ? "booked" : CALL_DEMO_MISSED[(hash >> 3) % CALL_DEMO_MISSED.length];
    // Una llamada no lleva oferta: así «Qué funciona» sigue comparando solo mensajes.
    return { ...contact, channel: "call", outcome, action: undefined };
  });
}

const byNewest = (a: MockFollowUpContact, b: MockFollowUpContact) => new Date(b.at).getTime() - new Date(a.at).getTime();

const stateOf = (): MockFollowUpState => {
  const current = db.customers.followUps;
  const now = new Date();
  if (current && !(current.demoMoments && current.demoCalls)) {
    // Las sesiones de antes no tenían los momentos o las llamadas de la demo: se suman una vez, sin tocar lo demás.
    const moments = current.demoMoments ? [] : demoMoments(now, current.contacts);
    const history = current.demoCalls ? current.contacts : withDemoCalls(current.contacts, now);
    const next: MockFollowUpState = { ...current, contacts: [...history, ...moments].sort(byNewest), demoMoments: true, demoCalls: true };
    db.customers = { ...db.customers, followUps: next };
    return next;
  }
  if (current) return current;
  const base = [...demoOpenFollowUps(now), ...withDemoCalls(demoHistory(now), now)];
  const contacts = [...base, ...demoMoments(now, base)].sort(byNewest);
  const fresh: MockFollowUpState = { cases: {}, contacts, batches: [], demoMoments: true, demoCalls: true };
  db.customers = { ...db.customers, followUps: fresh };
  return fresh;
};

const save = (next: MockFollowUpState) => {
  db.customers = { ...db.customers, followUps: next };
  db.persist();
};

/** Las reglas guardadas sobre las de siempre; cada motivo se completa con el suyo (las guardadas antes no traían `plays`). */
export const followUpRules = (): FollowUpRules => {
  const stored = stateOf().rules;
  const { lostCapDays, lostAfterLateDays, slippingAfterLateDays } = escalationOf(stored?.escalation);
  return { ...DEFAULT_FOLLOW_UP_RULES, ...stored, plays: { ...DEFAULT_PLAYS, ...stored?.plays }, escalation: { slippingAfterLateDays, lostAfterLateDays, lostCapDays } };
};

const shopName = (): string => ((db.settings.sections.company as { name?: string } | undefined)?.name ?? "").trim() || "la barbería";

/** Lo que se habló con un cliente, de lo más nuevo a lo más viejo. */
export const contactsOf = (clientId: string): MockFollowUpContact[] => stateOf().contacts.filter((item) => item.clientId === clientId);
export const caseOf = (clientId: string): MockFollowUpCase | null => stateOf().cases[clientId] ?? null;

/** El último contacto que cuenta para la espera entre mensajes: lo de esta cola o cualquier otra promoción. */
function lastContactAt(clientId: string, now: Date): string | null {
  const own = contactsOf(clientId).find((item) => item.outcome !== "heldOut")?.at ?? null;
  const promo = promoNear(clientId, now)?.sendAt ?? null;
  if (!own) return promo;
  if (!promo) return own;
  return new Date(own).getTime() > new Date(promo).getTime() ? own : promo;
}

/** Mensajes de seguimiento que salieron desde su última visita: tras los que diga la regla, se le llama. */
const attemptsOf = (clientId: string, lastVisitAt: string | null) => contactsOf(clientId).filter((item) => item.channel === "whatsapp" && item.outcome === "sent" && (lastVisitAt === null || new Date(item.at).getTime() > new Date(lastVisitAt).getTime())).length;

interface QueueItem {
  clientId: string;
  name: string;
  phone: string;
  avatarUrl: string | null;
  branchId: string;
  stage: BookRow["state"]["stage"];
  reason: FollowUpReason;
  channel: FollowUpChannel;
  assignee: FollowUpAssignee;
  lastVisitAt: string | null;
  expectedAt: string | null;
  rhythmDays: number | null;
  completedVisits: number;
  attempts: number;
  /** Faltas (no vino o canceló) en los últimos 60 días: lo que hace a alguien «falla seguido». */
  misses: number;
  /** Lo que deja una visita suya; `null` para el barbero (nunca ve dinero en el seguimiento). */
  ticket: number | null;
  offer: { start: string; barberId: string; branchId: string } | null;
  consent: boolean;
  /** El hito que cumple con la barbería, en meses, cuando el motivo es el aniversario. */
  milestoneMonths: number | null;
  /** Lo suyo que vence, cuando el motivo es «Algo suyo por vencer». */
  expiring: ExpiringItem | null;
  /** Pausado hasta esa fecha: sigue en «Por hacer», pero en su propio filtro. */
  pausedUntil: string | null;
  /** Escribirle, llamarlo, volver a llamarlo (no contestó el mensaje) o agendarlo (dijo que sí u otra hora). */
  task: "write" | "call" | "callBack" | "reschedule";
  contactedAt: string | null;
  response: CallOutcome | null;
  note: string | null;
  /** Su queja sin resolver: con ella no se le escribe, se le llama. */
  complaint: QueueComplaint | null;
}

interface LeftOutItem {
  clientId: string;
  name: string;
  reason: LeftOutReason;
  followReason: FollowUpReason;
  until: string | null;
}

interface Built {
  client: MockClient;
  row: BookRow;
  item: QueueItem | null;
  leftOut: LeftOutItem | null;
}

/**
 * Si se le escribe o se le llama. Al que falla seguido siempre se le llama (confirmar la cita, pedir anticipo); el
 * saludo de cumpleaños no necesita hueco que ofrecer; los demás, sin hueco, tampoco reciben la plantilla.
 */
function channelFor(reason: FollowUpReason | null, input: { consent: boolean; hasPhone: boolean; attempts: number; attemptsBeforeCall: number; hasOffer: boolean }): FollowUpChannel {
  if (reason === "unreliable") return "call";
  if (reason !== null && isMomentReason(reason)) return input.consent && input.hasPhone ? "message" : "call";
  return input.hasOffer ? channelOf(input) : "call";
}

/** Lo suyo que puede vencer: las sesiones que le quedan de sus paquetes y sus cupones personales sin usar. */
function walletOf(clientId: string, now: Date): ExpiringItem[] {
  const today = now.toISOString().slice(0, 10);
  const packages = activePackages(clientId, now).map((item) => ({ kind: "package" as const, name: item.name.replace(/^Regalo: /, ""), expiresAt: item.expiresAt }));
  const coupons = personalCouponsOf(clientId, today).map((item) => ({ kind: "coupon" as const, name: item.code, expiresAt: `${item.validTo}T23:59:59` }));
  return [...packages, ...coupons];
}

function build(client: MockClient, now: Date, rules: FollowUpRules, showMoney: boolean): Built {
  const visits = ledgerFor(client, now);
  const row = rowOf(client, visits, now);
  const profile = profileOf(client);
  const wallet = walletOf(client.id, now);
  const reason = followUpReasonOf(row.state, rules) ?? otherReasonOf({ state: row.state, visits, birthdayInDays: daysToBirthday(profile.birthDate, now), rules, now, wallet });
  const open = caseOf(client.id);
  const empty: Built = { client, row, item: null, leftOut: null };
  if (!reason) return empty;
  // Su regla dice a los cuántos días de entrar al motivo se actúa: antes de eso todavía no entra a la cola.
  if (isPlayReason(reason) && !isPlayDue(rules.plays[reason], reason, row.state.lastVisitAt, row.state.rhythmDays, now, rules.escalation)) return empty;
  // El hueco, con quien firma si puede: «tengo libre…» tiene que ser verdad.
  const assignee = assigneeOf(row.state);
  const options = nextVisitFor(client)?.options ?? [];
  const offer = options.find((option) => option.barberId === assignee.barberId) ?? options[0] ?? null;
  const attempts = attemptsOf(client.id, row.state.lastVisitAt);
  const consent = profile.marketingConsent?.accepted === true;
  const complaint = complaintsAt(now).get(client.id) ?? null;
  // Con una queja sin resolver no sale un mensaje (ni solo ni en tanda): se le llama, y primero por su queja.
  const channel = complaint ? "call" : channelFor(reason, { consent, hasPhone: Boolean(client.phone), attempts, attemptsBeforeCall: rules.attemptsBeforeCall, hasOffer: offer !== null });
  const item: QueueItem = {
    clientId: client.id,
    name: client.name,
    phone: client.phone,
    avatarUrl: client.avatarUrl ?? null,
    branchId: row.branchId,
    stage: row.state.stage,
    reason,
    channel,
    assignee,
    lastVisitAt: row.state.lastVisitAt,
    expectedAt: row.state.condition?.expectedAt ?? null,
    rhythmDays: row.state.rhythmDays,
    completedVisits: row.state.completedVisits,
    attempts,
    misses: missesIn(visits, now),
    ticket: showMoney && row.state.completedVisits > 0 ? Math.round(row.ltv / row.state.completedVisits) : null,
    offer: offer ? { start: offer.start, barberId: offer.barberId, branchId: row.branchId } : null,
    consent,
    milestoneMonths: reason === "anniversary" ? anniversaryOf(firstVisitOf(visits), now, rules.anniversary) : null,
    expiring: reason === "expiring" ? expiringOf(wallet, now, rules.expiring) : null,
    pausedUntil: null,
    task: channel === "message" ? "write" : "call",
    contactedAt: null,
    response: null,
    note: null,
    complaint,
  };
  const heldOutAt = contactsOf(client.id).find((item) => item.outcome === "heldOut")?.at ?? null;
  const left =
    leftOutReasonOf({ state: row.state, blocked: row.restrictions.includes("blocked"), discarded: Boolean(open?.discardedAt), pausedUntil: open?.pausedUntil ?? null, lastContactAt: lastContactAt(client.id, now), heldOutAt, ignoreBooking: keepsBooked(item.reason), now, waitDays: rules.waitDays }) ??
    // Felicitar es promoción: sin permiso no; y si ya lo hace el mensaje automático, no dos veces.
    (item.reason === "birthday" ? (automationRules().birthday.enabled ? "automatic" : !consent ? "noConsent" : null) : isMomentReason(item.reason) && !consent ? "noConsent" : null);
  // El pausado no sale de «Por hacer»: queda en su filtro con la fecha en que vuelve.
  if (left === "paused") return { ...empty, item: { ...item, pausedUntil: open?.pausedUntil ?? null } };
  // Ya se le contactó y el seguimiento sigue abierto: vuelve a «Por hacer» solo si pide algo a una persona.
  if (left === "recent") {
    const followUp = pendingTaskOf(client.id, visits, now);
    if (followUp) return { ...empty, item: { ...item, channel: "call", ...followUp } };
  }
  if (left) {
    const until = left === "booked" ? (row.state.nextAppointment?.start ?? null) : left === "heldOut" && heldOutAt ? new Date(new Date(heldOutAt).getTime() + rules.waitDays * 86_400_000).toISOString() : null;
    return { ...empty, leftOut: { clientId: client.id, name: client.name, reason: left, followReason: item.reason, until } };
  }
  return { ...empty, item };
}

/** Volver a llamarlo o agendarlo, según su seguimiento en curso (ver `followUpTaskOf`). */
function pendingTaskOf(clientId: string, visits: ReturnType<typeof ledgerOf>, now: Date): Pick<QueueItem, "task" | "contactedAt" | "response" | "note"> | null {
  const contacts = contactsOf(clientId);
  const latest = followUpCasesOf(contacts, visits, now, RESULTS_WINDOW_DAYS)[0];
  const task = latest ? followUpTaskOf(latest, now) : null;
  if (!latest || !task) return null;
  const note = contacts.find((contact) => contact.note && new Date(contact.at).getTime() >= new Date(latest.startedAt).getTime())?.note ?? null;
  return { task, contactedAt: latest.lastContactAt, response: latest.response, note };
}

/** Lo que le toca a cada quien: el barbero, lo suyo (sus clientes ganados o los que lo prefieren); los demás, todo. */
function visibleTo(session: MockSession, built: Built): boolean {
  if (!isBarber(session)) return true;
  return built.row.state.relationship.barberId === session.memberId || built.row.preferredBarberId === session.memberId;
}

const byReason: Readonly<Record<FollowUpReason, number>> = { slipping: 0, late: 1, noSecond: 2, lost: 3, unreliable: 4, birthday: 5, anniversary: 6, visitMilestone: 7, firstThanks: 8, expiring: 9 };

/** `?scope=recovery|moments|all`: qué parte de la cola. Sin él, la de Seguimiento (recuperar). */
const scopeOf = (request: Request): FollowUpScope => {
  const raw = new URL(request.url).searchParams.get("scope");
  return (FOLLOW_UP_SCOPES as readonly string[]).includes(raw ?? "") ? (raw as FollowUpScope) : "recovery";
};

function queueFor(session: MockSession, now: Date, scope: FollowUpScope = "recovery") {
  const rules = followUpRules();
  const all = bookClients()
    .map((client) => build(client, now, rules, !isBarber(session)))
    .filter((built) => visibleTo(session, built))
    .filter((built) => inFollowUpScope(built.item?.reason ?? built.leftOut?.followReason ?? null, scope));
  const order = (a: QueueItem, b: QueueItem) => byReason[a.reason] - byReason[b.reason] || a.name.localeCompare(b.name, "es");
  return {
    items: all.flatMap((built) => (built.item ? [built.item] : [])).sort(order),
    leftOut: all.flatMap((built) => (built.leftOut ? [built.leftOut] : [])).sort((a, b) => a.name.localeCompare(b.name, "es")),
    rules,
  };
}

/**
 * El grupo para medir se decide al abrir el caso, no al enviar: así medir funciona igual si se le escribe a uno
 * que a cincuenta. De cada cinco que entran por su ritmo, uno queda apartado (nunca un VIP ni dos veces
 * seguidas) y espera como si se le hubiera escrito. El orden en que se miran sale de un hash, así que quién cae
 * es al azar pero estable. Los que se llaman por una cita o un cumpleaños no se apartan.
 */
const HOLDOUT_BY = "Seguimiento";
const HOLDOUT_EVERY = 5;

function hashOf(value: string): number {
  let hash = 0;
  for (let index = 0; index < value.length; index++) hash = (hash * 31 + value.charCodeAt(index)) >>> 0;
  return hash;
}

function openCases(now: Date) {
  const rules = followUpRules();
  if (!rules.holdout) return;
  const state = stateOf();
  const screened = { ...state.screened };
  let count = state.screenedCount ?? 0;
  const entering = bookClients()
    .map((client) => build(client, now, rules, false).item)
    .filter((item): item is QueueItem => item !== null && !item.pausedUntil && (item.task === "write" || item.task === "call") && RHYTHM_REASONS.includes(item.reason) && item.stage !== "vip")
    .filter((item) => screened[item.clientId] !== (item.lastVisitAt ?? "none"))
    .sort((a, b) => hashOf(`${a.clientId}:${a.lastVisitAt}`) - hashOf(`${b.clientId}:${b.lastVisitAt}`));
  if (entering.length === 0) return;
  const opened: MockFollowUpContact[] = [];
  for (const item of entering) {
    screened[item.clientId] = item.lastVisitAt ?? "none";
    if (contactsOf(item.clientId)[0]?.outcome === "heldOut") continue;
    count += 1;
    if (count % HOLDOUT_EVERY !== 0) continue;
    opened.push({ id: `fuc_hold_${now.getTime().toString(36)}_${item.clientId}`, clientId: item.clientId, at: now.toISOString(), channel: "whatsapp", outcome: "heldOut", by: HOLDOUT_BY, reason: item.reason, batchId: null });
  }
  save({ ...state, screened, screenedCount: count, contacts: [...opened, ...state.contacts] });
}

const nameOfMember = (id: string | null) => {
  const member = db.team.members.find((item) => item.id === id);
  return member ? memberName(member) : null;
};

const oneOf = <T,>(options: readonly T[], value: unknown, fallback: T): T => (options.includes(value as T) ? (value as T) : fallback);

/** Las reglas por motivo que llegan; lo que falte o no sirva queda como el de siempre. */
function readPlays(input: unknown): Record<PlayReason, FollowUpPlay> {
  const source = input && typeof input === "object" ? (input as Record<string, unknown>) : {};
  const plays = { ...DEFAULT_PLAYS };
  for (const reason of PLAY_REASONS) plays[reason] = readPlay(source[reason], DEFAULT_PLAYS[reason]);
  return plays;
}

const asRecord = (input: unknown): Record<string, unknown> => (input && typeof input === "object" ? (input as Record<string, unknown>) : {});
const intIn = (value: unknown, min: number, max: number, fallback: number): number => (typeof value === "number" && Number.isInteger(value) && value >= min && value <= max ? value : fallback);

/** Una regla que llega (de un motivo o de un momento); lo que falte o no sirva queda como el de siempre. */
function readPlay(input: unknown, base: FollowUpPlay): FollowUpPlay {
  const value = asRecord(input);
  return {
    action: oneOf(FOLLOW_UP_ACTIONS, value.action, base.action),
    discountPct: typeof value.discountPct === "number" && Number.isInteger(value.discountPct) && value.discountPct >= 1 && value.discountPct <= MAX_DISCOUNT_PCT ? value.discountPct : base.discountPct,
    // Cualquier número entero de días entre 0 y el tope; si no, el de siempre.
    afterDays: typeof value.afterDays === "number" && Number.isInteger(value.afterDays) && value.afterDays >= 0 && value.afterDays <= MAX_AFTER_DAYS ? value.afterDays : base.afterDays,
    auto: typeof value.auto === "boolean" ? value.auto : base.auto,
    askContext: typeof value.askContext === "boolean" ? value.askContext : base.askContext,
    sender: oneOf(PLAY_SENDERS, value.sender, base.sender),
    // Solo un servicio o un producto que exista en el catálogo; si no, el de siempre.
    giftServiceId: typeof value.giftServiceId === "string" && db.services.items.some((item) => item.id === value.giftServiceId) ? value.giftServiceId : null,
    giftProductId: typeof value.giftProductId === "string" && db.products.items.some((item) => item.id === value.giftProductId) ? value.giftProductId : null,
    creditAmount: typeof value.creditAmount === "number" && value.creditAmount > 0 && value.creditAmount <= MAX_CREDIT_AMOUNT ? Math.round(value.creditAmount * 100) / 100 : base.creditAmount,
    // La escalera: hasta dos escalones, cada uno con su acción válida; lo que no sirva se queda como la regla.
    // El texto propio: hasta el largo permitido y con algo escrito; si no, el de siempre.
    message: typeof value.message === "string" && value.message.trim() !== "" && value.message.length <= MAX_MESSAGE_LENGTH ? value.message.trim() : value.message === null ? null : base.message,
    nextOffers: Array.isArray(value.nextOffers) ? value.nextOffers.slice(0, MAX_NEXT_OFFERS).map((step) => offerStepOf(step, base)) : base.nextOffers,
  };
}

/** Un escalón que llega: la acción y su detalle, dentro de lo permitido. */
function offerStepOf(input: unknown, base: FollowUpPlay): OfferStep {
  const { action, discountPct, giftServiceId, giftProductId, creditAmount } = readPlay({ ...asRecord(input), nextOffers: [] }, { ...base, nextOffers: [] });
  return { action, discountPct, giftServiceId, giftProductId, creditAmount };
}

/** Cumpleaños, aniversario y falla seguido: sus números dentro de lo permitido y su regla. */
/** Los valores por defecto de los motivos; lo que no sirva, el de siempre. */
function readDefaults(value: Record<string, unknown>): FollowUpRules["defaults"] {
  return {
    auto: typeof value.auto === "boolean" ? value.auto : DEFAULT_PLAY_DEFAULTS.auto,
    askContext: typeof value.askContext === "boolean" ? value.askContext : DEFAULT_PLAY_DEFAULTS.askContext,
    afterDays: intIn(value.afterDays, 0, MAX_AFTER_DAYS, DEFAULT_PLAY_DEFAULTS.afterDays),
  };
}

/** Los días y horas de la barbería: días de 0 a 6 sin repetir y una franja de al menos una hora dentro de lo permitido. */
function readQuiet(value: Record<string, unknown>): FollowUpRules["quiet"] {
  const offDays = Array.isArray(value.offDays) ? [...new Set(value.offDays.filter((day): day is number => Number.isInteger(day) && (day as number) >= 0 && (day as number) <= 6))].sort((a, b) => a - b) : DEFAULT_QUIET.offDays;
  const fromHour = intIn(value.fromHour, QUIET_HOURS.min, QUIET_HOURS.max, DEFAULT_QUIET.fromHour);
  const toHour = intIn(value.toHour, QUIET_HOURS.min, QUIET_HOURS.max, DEFAULT_QUIET.toHour);
  // Una semana sin un solo día o una franja vacía no dejaría salir nada: vuelve a la de siempre.
  if (offDays.length >= 7 || fromHour >= toHour) return DEFAULT_QUIET;
  return { offDays, fromHour, toHour };
}

function readMoments(value: Record<string, unknown>): Pick<FollowUpRules, "defaults" | "quiet" | "expiring" | "firstThanks" | "birthday" | "anniversary" | "visitMilestone" | "unreliable"> {
  const birthday = asRecord(value.birthday);
  const anniversary = asRecord(value.anniversary);
  const unreliable = asRecord(value.unreliable);
  const visitMilestone = asRecord(value.visitMilestone);
  const firstThanks = asRecord(value.firstThanks);
  const expiring = asRecord(value.expiring);
  const kinds = Array.isArray(expiring.kinds) ? EXPIRING_KINDS.filter((kind) => (expiring.kinds as unknown[]).includes(kind)) : DEFAULT_EXPIRING.kinds;
  const visits = Array.isArray(visitMilestone.milestones) ? [...new Set(visitMilestone.milestones.filter((count): count is number => (VISIT_MILESTONES as readonly unknown[]).includes(count)))].sort((a, b) => a - b) : DEFAULT_VISIT_MILESTONE.milestones;
  const milestones = Array.isArray(anniversary.milestones) ? [...new Set(anniversary.milestones.filter((months): months is number => (ANNIVERSARY_MILESTONES as readonly unknown[]).includes(months)))].sort((a, b) => a - b) : DEFAULT_ANNIVERSARY.milestones;
  return {
    birthday: { daysBefore: intIn(birthday.daysBefore, 0, MAX_BIRTHDAY_DAYS, DEFAULT_BIRTHDAY.daysBefore), play: readPlay(birthday.play, DEFAULT_BIRTHDAY.play) },
    anniversary: { milestones, everyYear: typeof anniversary.everyYear === "boolean" ? anniversary.everyYear : DEFAULT_ANNIVERSARY.everyYear, play: readPlay(anniversary.play, DEFAULT_ANNIVERSARY.play) },
    expiring: { daysBefore: intIn(expiring.daysBefore, 1, MAX_EXPIRING_DAYS, DEFAULT_EXPIRING.daysBefore), kinds: [...kinds], play: readPlay(expiring.play, DEFAULT_EXPIRING.play) },
    firstThanks: { daysAfter: intIn(firstThanks.daysAfter, 1, MAX_FIRST_THANKS_DAYS, DEFAULT_FIRST_THANKS.daysAfter), play: readPlay(firstThanks.play, DEFAULT_FIRST_THANKS.play) },
    visitMilestone: { milestones: visits, everyTen: typeof visitMilestone.everyTen === "boolean" ? visitMilestone.everyTen : DEFAULT_VISIT_MILESTONE.everyTen, play: readPlay(visitMilestone.play, DEFAULT_VISIT_MILESTONE.play) },
    quiet: readQuiet(asRecord(value.quiet)),
    defaults: readDefaults(asRecord(value.defaults)),
    unreliable: { misses: oneOf(UNRELIABLE_MISSES_OPTIONS, unreliable.misses, DEFAULT_UNRELIABLE.misses), days: oneOf(UNRELIABLE_DAYS_OPTIONS, unreliable.days, DEFAULT_UNRELIABLE.days) },
  };
}

/**
 * El horario y la firma de los momentos. Unas reglas guardadas antes de que Fidelización tuviera los suyos no los
 * traen: copian los del seguimiento, que es lo que usaban.
 */
function readMomentSchedule(value: Record<string, unknown>): FollowUpRules["moments"] {
  const own = asRecord(value.moments);
  const sender = own.sender === "shop" || own.sender === "barber" ? own.sender : value.sender === "shop" ? "shop" : "barber";
  return { sender, quiet: readQuiet(asRecord(own.quiet ?? value.quiet)) };
}

/** La escalada que llega: cada número tiene que ser una de sus opciones; si no, queda el de siempre. */
function readEscalation(input: unknown): FollowUpRules["escalation"] {
  const { slippingAfterLateDays, lostAfterLateDays, lostCapDays } = escalationOf(input && typeof input === "object" ? (input as Partial<FollowUpRules["escalation"]>) : null);
  return { slippingAfterLateDays, lostAfterLateDays, lostCapDays };
}

function readRules(input: unknown): FollowUpRules | null {
  if (!input || typeof input !== "object") return null;
  const value = input as Record<string, unknown>;
  const rules: FollowUpRules = {
    sender: value.sender === "shop" ? "shop" : "barber",
    includeSlipping: value.includeSlipping !== false,
    includeLost: value.includeLost !== false,
    waitDays: value.waitDays === 14 || value.waitDays === 45 ? value.waitDays : 30,
    attemptsBeforeCall: value.attemptsBeforeCall === 1 || value.attemptsBeforeCall === 3 ? value.attemptsBeforeCall : 2,
    holdout: value.holdout !== false,
    includeUnreliable: value.includeUnreliable !== false,
    includeBirthday: value.includeBirthday !== false,
    includeAnniversary: value.includeAnniversary !== false,
    includeVisitMilestone: value.includeVisitMilestone !== false,
    includeFirstThanks: value.includeFirstThanks !== false,
    includeExpiring: value.includeExpiring !== false,
    ...readMoments(value),
    plays: readPlays(value.plays),
    moments: readMomentSchedule(value),
    escalation: readEscalation(value.escalation),
  };
  return rules;
}

/** Quién firma: su barbero si el hueco es suyo (o el del hueco, si lo sigue recepción); si no, la barbería. */
function signerFor(item: QueueItem, rules: FollowUpRules): string {
  const birthday = isMomentReason(item.reason);
  // El saludo de cumpleaños o aniversario no ofrece hueco: lo firma su barbero si lo tiene.
  const offerBarber = birthday ? null : (item.offer?.barberId ?? null);
  const ownSlot = birthday || item.assignee.barberId === null || item.assignee.barberId === offerBarber;
  // Cada motivo puede tener su firma (los perdidos, la barbería); si no, la general.
  return baseSenderOf(rules, item.reason) === "barber" && ownSlot ? (nameOfMember(item.assignee.barberId ?? offerBarber) ?? shopName()) : shopName();
}

/** Un mensaje a la cola de salida y su contacto en el caso: igual si lo aprobó el dueño o salió solo. */
function deliver(item: QueueItem, rules: FollowUpRules, now: Date, batchId: string, body: string, auto: boolean) {
  const birthday = item.reason === "birthday";
  const moment = isMomentReason(item.reason);
  const signer = signerFor(item, rules);
  // Lleva la oferta del intento: la del motivo o, si ya se le escribió sin respuesta, la del escalón que toca.
  const rule = playOf(rules, item.reason);
  const play = rule ? offerFor(rule, item.attempts) : null;
  const action = play?.action;
  // Lo que la regla le deja (el regalo, el saldo) queda en su billetera al salir el mensaje: la caja lo cobra sola.
  const offered = play ? grantOf(item.clientId, play, now) : null;
  const grant = offered ? applyGrant(item.clientId, offered, `${batchId}_${item.clientId}`) : null;
  // Es promoción: sale en la franja legal de la sede; si ahora no se puede, a la próxima apertura.
  // …y dentro de los días y horas que eligió la barbería: si hoy no se puede, a la primera hora que se pueda.
  const sendAt = nextShopSlot(branchSendPlace(item.offer?.branchId ?? item.branchId), quietOf(rules, item.reason), now).toISOString();
  const message = { id: `msg_${batchId}_${item.clientId}`, appointmentId: "", clientId: item.clientId, to: item.phone, channel: "whatsapp" as const, kind: birthday ? ("birthday" as const) : ("reactivation" as const), sendAt, status: "scheduled" as const, by: signer, body, ...(moment || !item.offer ? {} : { offer: item.offer }) };
  const contact: MockFollowUpContact = { id: `fuc_${batchId}_${item.clientId}`, clientId: item.clientId, at: now.toISOString(), channel: "whatsapp", outcome: "sent", by: auto ? AUTO_BY : signer, reason: item.reason, batchId, body, ...(auto ? { auto: true } : {}), ...(action ? { action } : {}), ...(grant ? { grant } : {}) };
  return { message, contact };
}

/** Lo que se regala, por su nombre en el catálogo: el servicio o el producto de la regla. */
function giftNameOf(play: FollowUpPlay): string | null {
  if (play.action === "gift") return db.services.items.find((item) => item.id === play.giftServiceId)?.name.toLocaleLowerCase() ?? null;
  if (play.action === "product") return db.products.items.find((item) => item.id === play.giftProductId)?.name.toLocaleLowerCase() ?? null;
  return null;
}

/** «6 meses», «un año», «2 años». */
function milestoneText(months: number): string {
  if (months % 12 !== 0) return `${months} meses`;
  const years = months / 12;
  return years === 1 ? "un año" : `${years} años`;
}

/** La línea que la regla le suma al mensaje automático, igual que la vista previa. */
function extraLineOf(play: FollowUpPlay): string {
  switch (play.action) {
    case "discount":
      return ` Esta vez te guardo un ${play.discountPct} % de descuento.`;
    case "gift":
    case "product":
      return ` Y esta vez va por nuestra cuenta: te regalamos ${giftNameOf(play) ?? "el corte"}.`;
    case "credit":
      return ` Te dejamos ${play.creditAmount} a favor para tu próxima visita.`;
    case "askWhy":
      return " ¿Nos cuentas qué pasó? Nos ayuda a mejorar.";
    default:
      return "";
  }
}

const OFFER_DAY: Intl.DateTimeFormatOptions = { weekday: "long", day: "numeric", month: "long", hour: "numeric", minute: "2-digit" };

/**
 * El texto de lo que sale solo. En producción lo escribe la plantilla de la barbería; aquí basta uno sencillo con
 * lo mismo que la vista previa: el saludo, el hueco, lo que lleva (descuento o corte de regalo) y, si la regla lo
 * pide, la salida de decir «aún no» (un viaje, el pelo o lo que sea).
 */
function autoBody(item: QueueItem, play: FollowUpPlay, signer: string): string {
  const name = item.name.trim().split(/\s+/)[0] ?? item.name;
  // El texto que escribió la barbería, con sus campos; detrás, lo que lleva y, en los de ritmo, la salida de «aún no».
  if (play.message) {
    const custom = fillMessage(play.message, {
      nombre: name,
      barbero: signer,
      barberia: shopName(),
      dia: item.offer ? new Date(item.offer.start).toLocaleString("es", OFFER_DAY) : "",
      tiempo: milestoneText(item.milestoneMonths ?? 12),
      visitas: String(item.completedVisits),
      que: item.expiring ? (item.expiring.kind === "package" ? `tu sesión de «${item.expiring.name}»` : `tu cupón ${item.expiring.name}`) : "",
      fecha: item.expiring ? new Date(item.expiring.expiresAt).toLocaleDateString("es", { weekday: "long", day: "numeric", month: "long" }) : "",
      oferta: offerActionOf(play.action) ? extraLineOf(play).trim() : "",
    });
    // Todo el texto es suyo (la salida de «aún no» incluida); si lleva algo y no puso {oferta}, va al final.
    return offerActionOf(play.action) && !play.message.includes("{oferta}") ? `${custom}${extraLineOf(play)}` : custom;
  }
  // Los momentos son un saludo, no un «te extrañamos»: sin hueco ni la salida de «aún no».
  if (item.reason === "birthday") return `¡Feliz cumpleaños, ${name}! Un abrazo de ${signer}.${extraLineOf(play)}`;
  if (item.reason === "expiring" && item.expiring) return `Hola ${name}, soy ${signer}. Te aviso que ${item.expiring.kind === "package" ? `tu sesión de «${item.expiring.name}»` : `tu cupón ${item.expiring.name}`} vence el ${new Date(item.expiring.expiresAt).toLocaleDateString("es", { weekday: "long", day: "numeric", month: "long" })}. ¿Te guardo una hora para usarlo?${extraLineOf(play)}`;
  if (item.reason === "firstThanks") return `¡Hola, ${name}! Soy ${signer}. Gracias por venir; espero que te haya gustado el corte.${extraLineOf(play)}`;
  if (item.reason === "visitMilestone") return `¡${name}, esta fue tu visita número ${item.completedVisits}! Gracias por volver siempre con ${signer}.${extraLineOf(play)}`;
  if (item.reason === "anniversary") return `¡${name}, ya son ${milestoneText(item.milestoneMonths ?? 12)} con nosotros! Gracias por confiar en ${signer}.${extraLineOf(play)}`;
  // Quien pregunta qué pasó no ofrece hueco ni repite la salida de «aún no»: la pregunta es el mensaje.
  const asks = play.action === "askWhy";
  const day = item.offer && !asks ? ` Tengo libre el ${new Date(item.offer.start).toLocaleString("es", OFFER_DAY)}.` : "";
  const extra = extraLineOf(play);
  const context = play.askContext && !asks ? " Si por ahora no te queda bien, cuéntame: andas de viaje, te estás dejando el pelo o lo que sea. Así no te escribo más por un tiempo." : "";
  return `Hola ${name}, soy ${signer}. Hace rato que no te vemos por aquí.${day}${extra}${context}`;
}

/**
 * Las reglas automáticas: a cada quien de «Por hacer» cuyo motivo sale solo, con mensaje y sin pausa, se le
 * escribe sin pasar por el dueño. Corre al pedir la cola o los resultados, como el grupo para medir; quien ya
 * recibió el mensaje sale de la cola por la espera entre mensajes, así que no se le escribe dos veces.
 */
function autoSend(now: Date) {
  const rules = followUpRules();
  if (!PLAY_REASONS.some((reason) => rules.plays[reason].auto) && !rules.birthday.play.auto && !rules.anniversary.play.auto && !rules.visitMilestone.play.auto && !rules.firstThanks.play.auto && !rules.expiring.play.auto) return;
  const due = bookClients()
    .map((client) => build(client, now, rules, false).item)
    // Los momentos no ofrecen hueco: salen solos aunque no lo haya.
    .filter((item): item is QueueItem => item !== null && !item.pausedUntil && item.channel === "message" && (item.offer !== null || isMomentReason(item.reason)) && playOf(rules, item.reason)?.auto === true);
  if (due.length === 0) return;
  const batchId = `fua_${now.getTime().toString(36)}`;
  const state = stateOf();
  const sent = due.map((item) => deliver(item, rules, now, batchId, autoBody(item, offerFor(playOf(rules, item.reason) as FollowUpPlay, item.attempts), signerFor(item, rules)), true));
  db.booking.outbox = [...sent.map((out) => out.message), ...(db.booking.outbox ?? [])];
  const batch: MockFollowUpBatch = { id: batchId, at: now.toISOString(), by: AUTO_BY, sent: sent.length, calls: 0, heldOut: 0 };
  save({ ...state, contacts: [...sent.map((out) => out.contact), ...state.contacts], batches: [batch, ...state.batches] });
}

/** Cuántos salieron solos hoy. */
const autoToday = (now: Date, scope: FollowUpScope = "recovery"): number => stateOf().contacts.filter((item) => item.auto && inFollowUpScope(item.reason ?? null, scope) && new Date(item.at).toDateString() === now.toDateString()).length;

/** «Resultados»: un caso por contacto (o apartado), con lo que pasó, para quien mira. */
function resultCasesFor(session: MockSession, now: Date, scope: FollowUpScope = "recovery") {
  const rules = followUpRules();
  const manager = isManager(session);
  const byClient = new Map<string, MockFollowUpContact[]>();
  for (const contact of stateOf().contacts) byClient.set(contact.clientId, [...(byClient.get(contact.clientId) ?? []), contact]);
  return bookClients().flatMap((client) => {
    const contacts = byClient.get(client.id);
    if (!contacts) return [];
    const built = build(client, now, rules, false);
    if (!visibleTo(session, built)) return [];
    const visits = ledgerFor(client, now);
    return followUpCasesOf(contacts, visits, now, RESULTS_WINDOW_DAYS)
      .filter((item) => (manager || !item.heldOut) && inFollowUpScope(item.reason, scope))
      .map((item) => ({
        ...item,
        revenue: manager ? item.revenue : null,
        clientId: client.id,
        name: client.name,
        avatarUrl: client.avatarUrl ?? null,
        branchId: built.row.branchId,
        stage: built.row.state.stage,
        assignee: assigneeOf(built.row.state),
        // Cuándo vuelve a «Por hacer» si no volvió: tras la espera entre mensajes.
        againAt: new Date(new Date(item.startedAt).getTime() + rules.waitDays * 86_400_000).toISOString(),
      }));
  });
}

const notFound = () => HttpResponse.json({ code: "not_found", message: "Ese cliente no existe." }, { status: 404 });

export const followUpHandlers = [
  http.get(`${BASE}/customers-v2/follow-ups`, async ({ request }) => {
    await delay(LATENCY_MS);
    const session = sessionOf(request);
    if (!session) return unauthorized();
    const branchId = new URL(request.url).searchParams.get("branchId") ?? "ma";
    const now = new Date();
    const queue = withLedgerCache(() => {
      openCases(now);
      autoSend(now);
      return queueFor(session, now, scopeOf(request));
    });
    return HttpResponse.json({ ...queue, shopName: shopName(), barbers: barbersList(), lastBatch: stateOf().batches[0] ?? null, window: promoWindowOf(branchId), canApprove: isManager(session), autoToday: autoToday(now, scopeOf(request)) });
  }),

  /**
   * Escribir (dueño o administrador), a uno o a varios: a cada elegido que está en «Por hacer», sin pausa y con
   * canal de mensaje, se le escribe en nombre de su barbero. A los que hay que llamar no se les escribe: se
   * devuelven en `skipped`. El grupo para medir ya se apartó al abrir el caso.
   */
  http.post(`${BASE}/customers-v2/follow-ups/batch`, idempotent(async ({ request }) => {
    await delay(LATENCY_MS);
    const session = sessionOf(request);
    if (!session) return unauthorized();
    if (!isManager(session)) return forbidden("Los mensajes los envía el dueño o el administrador.");
    const input = (await request.json().catch(() => null)) as { items?: unknown } | null;
    const wanted = new Map<string, string>();
    for (const entry of Array.isArray(input?.items) ? input.items : []) {
      const { clientId, body } = (entry ?? {}) as { clientId?: unknown; body?: unknown };
      if (typeof clientId === "string") wanted.set(clientId, typeof body === "string" ? body.slice(0, 1000) : "");
    }
    if (wanted.size === 0) return HttpResponse.json({ code: "validation", message: "Elige al menos un cliente." }, { status: 422 });
    const now = new Date();
    const at = now.toISOString();
    const rules = followUpRules();
    const { items } = withLedgerCache(() => queueFor(session, now, "all"));
    const batchId = `fub_${now.getTime().toString(36)}`;
    const state = stateOf();
    const contacts: MockFollowUpContact[] = [];
    const outbox = [...(db.booking.outbox ?? [])];
    const skipped: { clientId: string; reason: "notInQueue" | "paused" | "call" }[] = [];
    for (const clientId of wanted.keys()) {
      const item = items.find((entry) => entry.clientId === clientId);
      if (!item) skipped.push({ clientId, reason: "notInQueue" });
      else if (item.pausedUntil) skipped.push({ clientId, reason: "paused" });
      else if (item.channel === "call" || (!isMomentReason(item.reason) && !item.offer)) skipped.push({ clientId, reason: "call" });
    }
    let sent = 0;
    for (const item of items.filter((entry) => wanted.has(entry.clientId) && !skipped.some((skip) => skip.clientId === entry.clientId))) {
      const out = deliver(item, rules, now, batchId, wanted.get(item.clientId) ?? "", false);
      outbox.unshift(out.message);
      contacts.push(out.contact);
      sent += 1;
    }
    const batch: MockFollowUpBatch = { id: batchId, at, by: session.account.user.name, sent, calls: 0, heldOut: 0 };
    db.booking.outbox = outbox;
    save({ ...state, contacts: [...contacts, ...state.contacts], batches: sent > 0 ? [batch, ...state.batches] : state.batches });
    return HttpResponse.json({ ...batch, skipped });
  })),

  /**
   * Pausar (o reanudar) hasta una fecha, o descartar (o reabrir): quien gestiona, recepción o su barbero. Lo que
   * no venga en el cuerpo se queda como estaba.
   */
  http.patch(`${BASE}/customers-v2/follow-ups/:clientId`, async ({ request, params }) => {
    await delay(LATENCY_MS);
    const session = sessionOf(request);
    if (!session) return unauthorized();
    const client = bookClients().find((item) => item.id === params.clientId);
    if (!client) return notFound();
    const built = build(client, new Date(), followUpRules(), false);
    if (!visibleTo(session, built)) return forbidden("Ese cliente no es tuyo.");
    const input = (await request.json().catch(() => null)) as { pausedUntil?: unknown; discarded?: unknown } | null;
    const state = stateOf();
    const current = state.cases[client.id];
    const now = new Date().toISOString();
    const base: MockFollowUpCase = current ?? { clientId: client.id, status: null, reason: built.item?.reason ?? null, batchId: null, openedAt: now, pausedUntil: null, pausedBy: null };
    let next: MockFollowUpCase = { ...base, status: null };
    if (input && "pausedUntil" in input) {
      const pausedUntil = typeof input.pausedUntil === "string" && !Number.isNaN(Date.parse(input.pausedUntil)) ? input.pausedUntil : null;
      next = { ...next, pausedUntil, pausedBy: pausedUntil ? session.account.user.name : null };
    }
    if (input && typeof input.discarded === "boolean") next = { ...next, discardedAt: input.discarded ? now : null, discardedBy: input.discarded ? session.account.user.name : null };
    save({ ...state, cases: { ...state.cases, [client.id]: next } });
    return HttpResponse.json({ case: next });
  }),

  /**
   * Anotar un contacto: cómo fue una llamada (`channel: "call"`, la de siempre) o lo que respondió al mensaje
   * (`channel: "whatsapp"`). Se suma a su caso; una llamada también cuenta para la espera entre mensajes.
   */
  http.post(`${BASE}/customers-v2/follow-ups/:clientId/contact`, idempotent(async ({ request, params }) => {
    await delay(LATENCY_MS);
    const session = sessionOf(request);
    if (!session) return unauthorized();
    const client = bookClients().find((item) => item.id === params.clientId);
    if (!client) return notFound();
    const built = build(client, new Date(), followUpRules(), false);
    if (!visibleTo(session, built)) return forbidden("Ese cliente no es tuyo.");
    const input = (await request.json().catch(() => null)) as { outcome?: unknown; channel?: unknown; note?: unknown } | null;
    const outcome = CALL_OUTCOMES.find((item) => item === input?.outcome);
    const channel = input?.channel === "whatsapp" ? "whatsapp" : "call";
    if (!outcome) return HttpResponse.json({ code: "validation", message: channel === "call" ? "Di cómo fue la llamada." : "Di qué respondió." }, { status: 422 });
    const state = stateOf();
    const open = state.cases[client.id];
    // La nota es texto libre de quien anota: se recorta y se limita, y vacía no se guarda.
    const note = typeof input?.note === "string" ? input.note.trim().slice(0, NOTE_MAX) : "";
    const contact: MockFollowUpContact = { id: `fuc_${Date.now().toString(36)}_${client.id}`, clientId: client.id, at: new Date().toISOString(), channel, outcome, by: session.account.user.name, reason: built.item?.reason ?? contactsOf(client.id)[0]?.reason ?? open?.reason ?? null, batchId: null, ...(note ? { note } : {}) };
    const cases = { ...state.cases };
    if (open) cases[client.id] = { ...open, status: null };
    // «Aún no» (se está dejando crecer el pelo, anda de viaje): no se le insiste; vuelve a la cola en un mes.
    if (outcome === "notYet") {
      const base: MockFollowUpCase = cases[client.id] ?? { clientId: client.id, status: null, reason: contact.reason, batchId: null, openedAt: contact.at, pausedUntil: null, pausedBy: null };
      cases[client.id] = { ...base, pausedUntil: new Date(Date.now() + NOT_YET_PAUSE_DAYS * 86_400_000).toISOString(), pausedBy: session.account.user.name };
    }
    save({ ...state, cases, contacts: [contact, ...state.contacts] });
    return HttpResponse.json({ contact });
  })),

  /** Lo que se habló con un cliente y su caso abierto, para la ficha. */
  http.get(`${BASE}/customers-v2/:clientId/follow-up`, async ({ request, params }) => {
    await delay(LATENCY_MS);
    const session = sessionOf(request);
    if (!session) return unauthorized();
    const client = bookClients().find((item) => item.id === params.clientId);
    if (!client) return notFound();
    if (!visibleTo(session, build(client, new Date(), followUpRules(), false))) return forbidden("Ese cliente no es tuyo.");
    const open = caseOf(client.id);
    // Una pausa vencida ya no cuenta: el cliente volvió a la cola.
    const current = open && open.pausedUntil && new Date(open.pausedUntil).getTime() <= Date.now() ? { ...open, pausedUntil: null, pausedBy: null } : open;
    const now = new Date();
    const contacts = contactsOf(client.id);
    // Sus seguimientos, cortados igual que en «Resultados»; el dinero, solo para quien lo ve.
    const rounds = withLedgerCache(() => followUpCasesOf(contacts, ledgerFor(client, now), now, RESULTS_WINDOW_DAYS)).map((round) => ({ ...round, revenue: isManager(session) ? round.revenue : null }));
    return HttpResponse.json({ case: current, contacts, rounds });
  }),

  /**
   * «Resultados»: un caso por contacto (o apartado), del más nuevo al más viejo, con lo que pasó. El barbero ve
   * solo los suyos; recepción y el barbero, sin dinero; los apartados para medir, solo quien gestiona.
   */
  // El momento abierto de cada cliente, para filtrar la lista de Clientes: va aparte de la lista porque cuesta,
  // y solo lo piden el dueño y el administrador (los momentos son de Fidelización).
  http.get(`${BASE}/customers-v2/open-moments`, async ({ request }) => {
    await delay(LATENCY_MS);
    const session = sessionOf(request);
    if (!session) return unauthorized();
    if (!isManager(session)) return forbidden("Los momentos los ven el dueño y el administrador.");
    const items = [...openMomentsAt(new Date())].map(([clientId, reason]) => ({ clientId, reason }));
    return HttpResponse.json({ items });
  }),

  http.get(`${BASE}/customers-v2/follow-ups/results`, async ({ request }) => {
    await delay(LATENCY_MS);
    const session = sessionOf(request);
    if (!session) return unauthorized();
    const now = new Date();
    const cases = withLedgerCache(() => {
      openCases(now);
      autoSend(now);
      return resultCasesFor(session, now, scopeOf(request));
    });
    cases.sort((a, b) => new Date(b.startedAt).getTime() - new Date(a.startedAt).getTime());
    return HttpResponse.json({ windowDays: RESULTS_WINDOW_DAYS, cases });
  }),

  /**
   * Lo que dejó cada momento (docs/FIDELIZACION.md): a cuántos se les escribió, cuántos cumplieron su meta en su plazo
   * y lo mismo de los apartados, para comparar. Los mismos filtros que el Resumen: `from`/`to` (`AAAA-MM-DD`, por el
   * día del mensaje) y `barber` y `service` (repetido), que acotan a la clientela que ha venido así. Solo quien gestiona.
   */
  http.get(`${BASE}/customers-v2/follow-ups/moments`, async ({ request }) => {
    await delay(LATENCY_MS);
    const session = sessionOf(request);
    if (!session) return unauthorized();
    if (!isManager(session)) return forbidden("Los momentos los mide el dueño o el administrador.");
    const url = new URL(request.url);
    const filters = { from: url.searchParams.get("from"), to: url.searchParams.get("to"), barberId: url.searchParams.get("barber"), services: url.searchParams.getAll("service") };
    const now = new Date();
    return HttpResponse.json({ items: withLedgerCache(() => momentImpact(now, filters)) });
  }),

  /**
   * Lo que trajo cada cosa (el Resumen de Fidelización), por defecto en el último año. Filtros: `from`/`to`
   * (`AAAA-MM-DD`), `barber` y `service` (repetido): acotan a la clientela de ese barbero o esos servicios. Solo quien gestiona.
   */
  http.get(`${BASE}/customers-v2/touches/summary`, async ({ request }) => {
    await delay(LATENCY_MS);
    const session = sessionOf(request);
    if (!session) return unauthorized();
    if (!isManager(session)) return forbidden("Lo que trajo cada cosa lo ve el dueño o el administrador.");
    const url = new URL(request.url);
    const filters = { from: url.searchParams.get("from"), to: url.searchParams.get("to"), barberId: url.searchParams.get("barber"), services: url.searchParams.getAll("service") };
    return HttpResponse.json(withLedgerCache(() => touchSummary(new Date(), filters)));
  }),

  /** Todo lo que se le hizo a un cliente —seguimientos, momentos y campañas—, para decir qué trajo cada visita. */
  http.get(`${BASE}/customers-v2/:clientId/touches`, async ({ request, params }) => {
    await delay(LATENCY_MS);
    const session = sessionOf(request);
    if (!session) return unauthorized();
    const client = bookClients().find((item) => item.id === params.clientId);
    if (!client) return notFound();
    if (!visibleTo(session, build(client, new Date(), followUpRules(), false))) return forbidden("Ese cliente no es tuyo.");
    return HttpResponse.json({ windowDays: TOUCH_WINDOW_DAYS, touches: touchesOf(client.id, new Date()) });
  }),

  http.get(`${BASE}/customers-v2/follow-ups/rules`, async ({ request }) => {
    await delay(LATENCY_MS);
    const session = sessionOf(request);
    if (!session) return unauthorized();
    return HttpResponse.json({ rules: followUpRules() });
  }),

  http.put(`${BASE}/customers-v2/follow-ups/rules`, async ({ request }) => {
    await delay(LATENCY_MS);
    const session = sessionOf(request);
    if (!session) return unauthorized();
    if (!isManager(session)) return forbidden("Las reglas del seguimiento las cambia el dueño o el administrador.");
    const rules = readRules(await request.json().catch(() => null));
    if (!rules) return HttpResponse.json({ code: "validation", message: "Revisa las reglas." }, { status: 422 });
    save({ ...stateOf(), rules });
    return HttpResponse.json({ rules });
  }),
];

/** Los toques de campaña de todos, por cliente: cada campaña se recorre una sola vez. */
export function campaignTouchIndex(now: Date): Map<string, Touch[]> {
  const index = new Map<string, Touch[]>();
  for (const campaign of storedCampaigns(now)) {
    for (const person of recipientsOf(campaign, now)) {
      if (person.message !== "sent" || !person.sentAt) continue;
      const touch: Touch = { id: `${campaign.id}:${person.clientId}`, kind: "campaign", reason: null, at: person.sentAt, action: null, campaignId: campaign.id, campaignName: campaign.name, couponCode: campaign.couponCode, auto: false, channel: "message" };
      index.set(person.clientId, [...(index.get(person.clientId) ?? []), touch]);
    }
  }
  return index;
}

/** Lo que mandaron solas las automatizaciones (felicitación de cumpleaños y gracias por la primera visita) y ya salió. */
const AUTOMATION_REASON = { birthday: "birthday", thanks: "firstThanks" } as const;
export function automationTouchesOf(clientId: string): Touch[] {
  return (db.booking.outbox ?? [])
    .filter((item) => item.clientId === clientId && item.status === "sent" && (item.kind === "birthday" || item.kind === "thanks"))
    .map((item) => ({ id: `auto:${item.id}`, kind: "moment" as const, reason: AUTOMATION_REASON[item.kind as "birthday" | "thanks"], at: item.sentAt ?? item.sendAt, action: null, campaignId: null, campaignName: null, couponCode: null, auto: true, channel: "message" as const }));
}

/**
 * Los toques de un cliente, del más nuevo al más viejo: sus seguimientos y momentos (sin los apartados), lo que
 * mandaron las automatizaciones y las campañas que le llegaron. `campaigns`: el índice ya armado, para muchos clientes.
 */
export function touchesOf(clientId: string, now: Date, campaigns: ReadonlyMap<string, readonly Touch[]> = campaignTouchIndex(now)): Touch[] {
  const followUps: Touch[] = contactsOf(clientId)
    .filter((contact) => contact.outcome !== "heldOut")
    .map((contact) => ({
      id: contact.id,
      kind: contact.reason !== null && isMomentGoal(contact.reason) ? "moment" : "followUp",
      reason: contact.reason,
      at: contact.at,
      action: contact.action ?? null,
      campaignId: null,
      campaignName: null,
      couponCode: null,
      auto: contact.auto === true,
      channel: contact.channel === "call" ? "call" : "message",
    }));
  return [...followUps, ...automationTouchesOf(clientId), ...(campaigns.get(clientId) ?? [])].sort((a, b) => new Date(b.at).getTime() - new Date(a.at).getTime());
}

/** Promociones (campañas y momentos) que le llegaron en el último año y cuántas trajeron una visita. `null` sin ninguna. */
export function promoResponseOf(clientId: string, visits: readonly AttributableVisit[], now: Date, campaigns: ReadonlyMap<string, readonly Touch[]>): PromoResponse | null {
  const since = now.getTime() - PROMO_LOOKBACK_DAYS * DAY;
  const touches = touchesOf(clientId, now, campaigns).filter((touch) => touch.kind !== "followUp" && new Date(touch.at).getTime() >= since);
  if (touches.length === 0) return null;
  const brought = new Set([...broughtByOf(visits, touches).values()].map((touch) => touch.id));
  return { sent: touches.length, brought: brought.size };
}
const PROMO_LOOKBACK_DAYS = 365;

/**
 * «Todo junto» de Fidelización: en el último año, cuánto trajo cada cosa —seguimiento, momentos, campañas—, por
 * etapa del cliente, y cuántos responden a las promociones y cuántos no.
 */
const monthKeyOf = (date: Date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;

/** Los meses (`AAAA-MM`) que toca el plazo, del más viejo al de ahora. */
function lastMonthsOf(now: Date, days: number): string[] {
  const months: string[] = [];
  const cursor = new Date(now.getTime() - days * DAY);
  cursor.setDate(1);
  while (cursor <= now) {
    months.push(monthKeyOf(cursor));
    cursor.setMonth(cursor.getMonth() + 1);
  }
  return months;
}

/** `AAAA-MM-DD` como el principio (o, con `end`, el final) de ese día en la hora local. */
function dayOf(value: string | null, end: boolean): Date | null {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const [year, month, day] = value.split("-").map(Number);
  return end ? new Date(year, month - 1, day, 23, 59, 59, 999) : new Date(year, month - 1, day);
}

/** Los meses que toca `[from, to]`, del más viejo al último. */
function monthsBetween(from: Date, to: Date): string[] {
  const months: string[] = [];
  const cursor = new Date(from.getFullYear(), from.getMonth(), 1);
  while (cursor <= to) {
    months.push(monthKeyOf(cursor));
    cursor.setMonth(cursor.getMonth() + 1);
  }
  return months;
}

/** Lo que dejó cada momento con los filtros del Resumen: los mensajes del periodo, a la clientela de ese barbero o esos servicios. */
function momentImpact(now: Date, filters: TouchSummaryFilters = NO_TOUCH_FILTERS) {
  const since = dayOf(filters.from, false)?.getTime() ?? Number.NEGATIVE_INFINITY;
  const until = dayOf(filters.to, true)?.getTime() ?? Number.POSITIVE_INFINITY;
  const scoped = filters.barberId !== null || filters.services.length > 0;
  const inScope = (visit: { barberId: string | null; service: string }) => (filters.barberId === null || visit.barberId === filters.barberId) && (filters.services.length === 0 || filters.services.includes(visit.service));
  const clients = new Map(bookClients().map((client) => [client.id, client]));
  const visitsOf = (clientId: string) => {
    const client = clients.get(clientId);
    return client ? ledgerFor(client, now) : [];
  };
  const touches = stateOf()
    .contacts.filter((contact): contact is MockFollowUpContact & { reason: MomentGoalId } => isMomentGoal(contact.reason))
    .map((contact) => ({ clientId: contact.clientId, reason: contact.reason, at: contact.at, heldOut: contact.outcome === "heldOut", action: contact.action ?? null }));
  // Lo que mandaron solas las automatizaciones también cuenta (sin apartados: no los tienen).
  const automatic = [...clients.keys()].flatMap((clientId) => automationTouchesOf(clientId).map((touch) => ({ clientId, reason: touch.reason as MomentGoalId, at: touch.at, heldOut: false, action: null })));
  const shown = [...touches, ...automatic].filter((touch) => {
    const at = new Date(touch.at).getTime();
    if (at < since || at > until) return false;
    return !scoped || visitsOf(touch.clientId).some((visit) => visit.status === "completed" && inScope(visit));
  });
  return momentImpactOf(shown, visitsOf, now);
}

function touchSummary(now: Date, filters: TouchSummaryFilters = NO_TOUCH_FILTERS) {
  const to = dayOf(filters.to, true) ?? now;
  const from = dayOf(filters.from, false) ?? new Date(to.getTime() - PROMO_LOOKBACK_DAYS * DAY);
  const since = from.getTime();
  const until = Math.min(to.getTime(), now.getTime());
  const scoped = filters.barberId !== null || filters.services.length > 0;
  // Una visita de la clientela que se mira: con ese barbero y de esos servicios.
  const inScope = (visit: { barberId: string | null; service: string }) => (filters.barberId === null || visit.barberId === filters.barberId) && (filters.services.length === 0 || filters.services.includes(visit.service));
  const campaigns = campaignTouchIndex(now);
  const kinds = new Map<LoyaltyTouchKind, { touches: number; clients: Set<string>; brought: number; revenue: number }>();
  const stages = new Map<string, { touched: number; brought: number }>();
  // Mes a mes (por el día de la visita traída): de dónde salió y lo que dejó.
  const monthly = new Map<string, { moment: number; campaign: number; revenue: number }>();
  const people: TouchedClient[] = [];
  let responds = 0;
  let ignores = 0;
  for (const client of bookClients()) {
    const visits = ledgerFor(client, now);
    // Con barbero o servicio, solo los clientes que han venido así.
    if (scoped && !visits.some((visit) => visit.status === "completed" && inScope(visit))) continue;
    const touches = touchesOf(client.id, now, campaigns).filter((touch) => {
      const at = new Date(touch.at).getTime();
      return at >= since && at <= until;
    });
    // Fidelización cuenta sus momentos y sus campañas; el seguimiento es de Clientes y no entra.
    const loyaltyTouches = touches.filter((touch): touch is Touch & { kind: LoyaltyTouchKind } => touch.kind !== "followUp");
    if (loyaltyTouches.length === 0) continue;
    // De lo que trajimos, las visitas dentro del periodo y de esa clientela. Se atribuye con todo lo que se le hizo:
    // si lo último antes de volver fue un seguimiento, esa visita es del seguimiento y aquí no se cuenta.
    const brought = new Map(
      [...broughtByOf(visits, touches)].filter((entry): entry is [string, Touch & { kind: LoyaltyTouchKind }] => {
        const [visitId, touch] = entry;
        const visit = visits.find((item) => item.id === visitId);
        const at = visit ? new Date(visit.start).getTime() : Number.NaN;
        return touch.kind !== "followUp" && visit !== undefined && at >= since && at <= until && inScope(visit);
      }),
    );
    for (const touch of loyaltyTouches) {
      const row = kinds.get(touch.kind) ?? { touches: 0, clients: new Set<string>(), brought: 0, revenue: 0 };
      kinds.set(touch.kind, { ...row, touches: row.touches + 1, clients: row.clients.add(client.id) });
    }
    const broughtVisits: TouchedClient["visits"] = [];
    for (const [visitId, touch] of brought) {
      const visit = visits.find((item) => item.id === visitId);
      const row = kinds.get(touch.kind);
      if (!row || !visit) continue;
      const revenue = visit.status === "completed" ? visit.total : 0;
      broughtVisits.push({ id: visit.id, kind: touch.kind, reason: touch.reason, campaignName: touch.campaignName, start: visit.start, total: revenue });
      kinds.set(touch.kind, { ...row, brought: row.brought + 1, revenue: row.revenue + revenue });
      const month = monthKeyOf(new Date(visit.start));
      const byMonth = monthly.get(month) ?? { moment: 0, campaign: 0, revenue: 0 };
      monthly.set(month, { ...byMonth, [touch.kind]: byMonth[touch.kind] + 1, revenue: byMonth.revenue + revenue });
    }
    const stage = rowOf(client, visits, now).state.stage;
    const byStage = stages.get(stage) ?? { touched: 0, brought: 0 };
    stages.set(stage, { touched: byStage.touched + 1, brought: byStage.brought + (brought.size > 0 ? 1 : 0) });
    const promo = promoResponseOf(client.id, visits, now, campaigns);
    if (promo && promo.brought > 0) responds += 1;
    else if (promo && promo.sent >= MIN_PROMOS_TO_IGNORE) ignores += 1;
    people.push({ clientId: client.id, name: client.name, avatarUrl: client.avatarUrl ?? null, stage, visits: broughtVisits, promo });
  }
  return {
    days: Math.max(1, Math.round((until - since) / DAY)),
    kinds: (["moment", "campaign"] as const).map((kind) => {
      const row = kinds.get(kind);
      return { kind, touches: row?.touches ?? 0, clients: row?.clients.size ?? 0, brought: row?.brought ?? 0, revenue: row?.revenue ?? 0 };
    }),
    stages: [...stages.entries()].map(([stage, row]) => ({ stage, ...row })),
    monthly: (filters.from || filters.to ? monthsBetween(from, new Date(until)) : lastMonthsOf(now, PROMO_LOOKBACK_DAYS)).map((month) => ({ month, ...(monthly.get(month) ?? { moment: 0, campaign: 0, revenue: 0 }) })),
    responds,
    ignores,
    people,
  };
}
